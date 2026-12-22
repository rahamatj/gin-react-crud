package todo

import (
	"errors"
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
)

// Handler serves the todos REST API.
type Handler struct {
	store *Store
}

func NewHandler(store *Store) *Handler {
	return &Handler{store: store}
}

// Register mounts health and todo routes on r.
func Register(r gin.IRouter, store *Store) {
	h := NewHandler(store)
	r.GET("/health", h.Health)

	todos := r.Group("/todos")
	todos.GET("", h.List)
	todos.POST("", h.Create)
	todos.GET("/:id", h.Get)
	todos.PATCH("/:id", h.Update)
	todos.DELETE("/:id", h.Delete)
}

// Health returns API health.
// @Summary Check API health
// @Tags health
// @Produce json
// @Success 200 {object} map[string]string
// @Router /health [get]
func (h *Handler) Health(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}

// List returns todos, optionally filtered by completion status.
// @Summary List todos
// @Tags todos
// @Produce json
// @Param completed query bool false "Filter by completion status"
// @Success 200 {array} Todo
// @Failure 400 {object} ErrorResponse
// @Failure 500 {object} ErrorResponse
// @Router /todos [get]
func (h *Handler) List(c *gin.Context) {
	completed, err := parseCompletedQuery(c.Query("completed"))
	if err != nil {
		writeError(c, http.StatusBadRequest, "completed must be true or false")
		return
	}

	todos, err := h.store.List(c.Request.Context(), completed)
	if err != nil {
		writeError(c, http.StatusInternalServerError, "failed to list todos")
		return
	}
	c.JSON(http.StatusOK, todos)
}

// Create creates a todo.
// @Summary Create a todo
// @Tags todos
// @Accept json
// @Produce json
// @Param todo body CreateRequest true "Todo details"
// @Success 201 {object} Todo
// @Failure 400 {object} ErrorResponse
// @Failure 500 {object} ErrorResponse
// @Router /todos [post]
func (h *Handler) Create(c *gin.Context) {
	var req CreateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		writeError(c, http.StatusBadRequest, "title is required")
		return
	}

	item, err := h.store.Create(c.Request.Context(), req.Title)
	if errors.Is(err, ErrInvalidTitle) {
		writeError(c, http.StatusBadRequest, "title is required")
		return
	}
	if err != nil {
		writeError(c, http.StatusInternalServerError, "failed to create todo")
		return
	}

	c.Header("Location", "/todos/"+strconv.FormatInt(item.ID, 10))
	c.JSON(http.StatusCreated, item)
}

// Get returns a todo by ID.
// @Summary Get a todo
// @Tags todos
// @Produce json
// @Param id path int true "Todo ID"
// @Success 200 {object} Todo
// @Failure 400 {object} ErrorResponse
// @Failure 404 {object} ErrorResponse
// @Failure 500 {object} ErrorResponse
// @Router /todos/{id} [get]
func (h *Handler) Get(c *gin.Context) {
	id, ok := pathID(c)
	if !ok {
		return
	}

	item, err := h.store.Get(c.Request.Context(), id)
	if errors.Is(err, ErrNotFound) {
		writeError(c, http.StatusNotFound, "todo not found")
		return
	}
	if err != nil {
		writeError(c, http.StatusInternalServerError, "failed to get todo")
		return
	}
	c.JSON(http.StatusOK, item)
}

// Update changes a todo.
// @Summary Update a todo
// @Tags todos
// @Accept json
// @Produce json
// @Param id path int true "Todo ID"
// @Param todo body UpdateRequest true "Todo changes"
// @Success 200 {object} Todo
// @Failure 400 {object} ErrorResponse
// @Failure 404 {object} ErrorResponse
// @Failure 500 {object} ErrorResponse
// @Router /todos/{id} [patch]
func (h *Handler) Update(c *gin.Context) {
	id, ok := pathID(c)
	if !ok {
		return
	}

	var req UpdateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		writeError(c, http.StatusBadRequest, "invalid JSON body")
		return
	}
	if req.Title != nil {
		trimmed := strings.TrimSpace(*req.Title)
		req.Title = &trimmed
	}

	item, err := h.store.Update(c.Request.Context(), id, req)
	switch {
	case errors.Is(err, ErrEmptyUpdate):
		writeError(c, http.StatusBadRequest, "provide title or completed")
	case errors.Is(err, ErrInvalidTitle):
		writeError(c, http.StatusBadRequest, "title is required")
	case errors.Is(err, ErrNotFound):
		writeError(c, http.StatusNotFound, "todo not found")
	case err != nil:
		writeError(c, http.StatusInternalServerError, "failed to update todo")
	default:
		c.JSON(http.StatusOK, item)
	}
}

// Delete removes a todo.
// @Summary Delete a todo
// @Tags todos
// @Param id path int true "Todo ID"
// @Success 204
// @Failure 400 {object} ErrorResponse
// @Failure 404 {object} ErrorResponse
// @Failure 500 {object} ErrorResponse
// @Router /todos/{id} [delete]
func (h *Handler) Delete(c *gin.Context) {
	id, ok := pathID(c)
	if !ok {
		return
	}

	err := h.store.Delete(c.Request.Context(), id)
	if errors.Is(err, ErrNotFound) {
		writeError(c, http.StatusNotFound, "todo not found")
		return
	}
	if err != nil {
		writeError(c, http.StatusInternalServerError, "failed to delete todo")
		return
	}
	c.Status(http.StatusNoContent)
}

func pathID(c *gin.Context) (int64, bool) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil || id < 1 {
		writeError(c, http.StatusBadRequest, "invalid id")
		return 0, false
	}
	return id, true
}

func parseCompletedQuery(raw string) (*bool, error) {
	if raw == "" {
		return nil, nil
	}
	switch strings.ToLower(raw) {
	case "true":
		v := true
		return &v, nil
	case "false":
		v := false
		return &v, nil
	default:
		return nil, errors.New("invalid completed")
	}
}

func writeError(c *gin.Context, status int, message string) {
	c.AbortWithStatusJSON(status, gin.H{"error": message})
}
