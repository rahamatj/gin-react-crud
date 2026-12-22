package todo

import "time"

// Todo is a single task.
type Todo struct {
	ID        int64     `json:"id"`
	Title     string    `json:"title"`
	Completed bool      `json:"completed"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// CreateRequest is the body for POST /todos.
type CreateRequest struct {
	Title string `json:"title"`
}

// UpdateRequest is a partial update for PATCH /todos/:id.
// Nil fields are left unchanged.
type UpdateRequest struct {
	Title     *string `json:"title"`
	Completed *bool   `json:"completed"`
}

// ErrorResponse is returned when a request fails.
type ErrorResponse struct {
	Error string `json:"error"`
}
