package todo

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strings"
	"time"
)

var (
	ErrNotFound     = errors.New("todo not found")
	ErrInvalidTitle = errors.New("title is required")
	ErrEmptyUpdate  = errors.New("no fields to update")
)

// Store persists todos in SQLite.
type Store struct {
	db *sql.DB
}

func NewStore(db *sql.DB) *Store {
	return &Store{db: db}
}

func (s *Store) List(ctx context.Context, completed *bool) ([]Todo, error) {
	query := `SELECT id, title, completed, created_at, updated_at FROM todos`
	var args []any
	if completed != nil {
		query += ` WHERE completed = ?`
		args = append(args, boolToInt(*completed))
	}
	query += ` ORDER BY id`

	rows, err := s.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("list todos: %w", err)
	}
	defer rows.Close()

	todos := make([]Todo, 0)
	for rows.Next() {
		item, err := scanTodo(rows)
		if err != nil {
			return nil, err
		}
		todos = append(todos, item)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("list todos: %w", err)
	}
	return todos, nil
}

func (s *Store) Get(ctx context.Context, id int64) (Todo, error) {
	row := s.db.QueryRowContext(ctx, `
		SELECT id, title, completed, created_at, updated_at
		FROM todos
		WHERE id = ?
	`, id)
	item, err := scanTodo(row)
	if errors.Is(err, sql.ErrNoRows) {
		return Todo{}, ErrNotFound
	}
	if err != nil {
		return Todo{}, fmt.Errorf("get todo: %w", err)
	}
	return item, nil
}

func (s *Store) Create(ctx context.Context, title string) (Todo, error) {
	title = strings.TrimSpace(title)
	if title == "" {
		return Todo{}, ErrInvalidTitle
	}

	now := time.Now().UTC().Format(time.RFC3339Nano)
	res, err := s.db.ExecContext(ctx, `
		INSERT INTO todos (title, completed, created_at, updated_at)
		VALUES (?, 0, ?, ?)
	`, title, now, now)
	if err != nil {
		return Todo{}, fmt.Errorf("create todo: %w", err)
	}
	id, err := res.LastInsertId()
	if err != nil {
		return Todo{}, fmt.Errorf("create todo: %w", err)
	}
	return s.Get(ctx, id)
}

func (s *Store) Update(ctx context.Context, id int64, req UpdateRequest) (Todo, error) {
	if req.Title == nil && req.Completed == nil {
		return Todo{}, ErrEmptyUpdate
	}

	sets := make([]string, 0, 3)
	args := make([]any, 0, 4)

	if req.Title != nil {
		title := strings.TrimSpace(*req.Title)
		if title == "" {
			return Todo{}, ErrInvalidTitle
		}
		sets = append(sets, "title = ?")
		args = append(args, title)
	}
	if req.Completed != nil {
		sets = append(sets, "completed = ?")
		args = append(args, boolToInt(*req.Completed))
	}
	sets = append(sets, "updated_at = ?")
	args = append(args, time.Now().UTC().Format(time.RFC3339Nano))
	args = append(args, id)

	query := "UPDATE todos SET " + strings.Join(sets, ", ") + " WHERE id = ?"
	res, err := s.db.ExecContext(ctx, query, args...)
	if err != nil {
		return Todo{}, fmt.Errorf("update todo: %w", err)
	}
	n, err := res.RowsAffected()
	if err != nil {
		return Todo{}, fmt.Errorf("update todo: %w", err)
	}
	if n == 0 {
		return Todo{}, ErrNotFound
	}
	return s.Get(ctx, id)
}

func (s *Store) Delete(ctx context.Context, id int64) error {
	res, err := s.db.ExecContext(ctx, `DELETE FROM todos WHERE id = ?`, id)
	if err != nil {
		return fmt.Errorf("delete todo: %w", err)
	}
	n, err := res.RowsAffected()
	if err != nil {
		return fmt.Errorf("delete todo: %w", err)
	}
	if n == 0 {
		return ErrNotFound
	}
	return nil
}

type scanner interface {
	Scan(dest ...any) error
}

func scanTodo(row scanner) (Todo, error) {
	var (
		item      Todo
		completed int
		created   string
		updated   string
	)
	if err := row.Scan(&item.ID, &item.Title, &completed, &created, &updated); err != nil {
		return Todo{}, err
	}
	createdAt, err := time.Parse(time.RFC3339Nano, created)
	if err != nil {
		return Todo{}, fmt.Errorf("parse created_at: %w", err)
	}
	updatedAt, err := time.Parse(time.RFC3339Nano, updated)
	if err != nil {
		return Todo{}, fmt.Errorf("parse updated_at: %w", err)
	}
	item.Completed = completed != 0
	item.CreatedAt = createdAt
	item.UpdatedAt = updatedAt
	return item, nil
}

func boolToInt(v bool) int {
	if v {
		return 1
	}
	return 0
}
