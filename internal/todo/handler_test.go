package todo

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"gin-todos/internal/db"

	"github.com/gin-gonic/gin"
)

func TestTodoAPI(t *testing.T) {
	gin.SetMode(gin.TestMode)

	database, err := db.Open(":memory:")
	if err != nil {
		t.Fatalf("open db: %v", err)
	}
	t.Cleanup(func() { _ = database.Close() })

	router := gin.New()
	Register(router, NewStore(database))

	body := postJSON(t, router, "/todos", `{"title":"  buy milk  "}`, http.StatusCreated)
	if body["title"] != "buy milk" {
		t.Fatalf("title = %#v", body["title"])
	}
	if body["completed"] != false {
		t.Fatalf("completed = %#v", body["completed"])
	}
	id, _ := body["id"].(float64)
	if id != 1 {
		t.Fatalf("id = %v", body["id"])
	}

	list := getJSONArray(t, router, "/todos", http.StatusOK)
	if len(list) != 1 {
		t.Fatalf("list len = %d", len(list))
	}

	updated := patchJSON(t, router, "/todos/1", `{"completed":true}`, http.StatusOK)
	if updated["completed"] != true {
		t.Fatalf("completed = %#v", updated["completed"])
	}
	if updated["title"] != "buy milk" {
		t.Fatalf("title changed: %#v", updated["title"])
	}

	open := getJSONArray(t, router, "/todos?completed=false", http.StatusOK)
	if len(open) != 0 {
		t.Fatalf("open todos = %d", len(open))
	}
	done := getJSONArray(t, router, "/todos?completed=true", http.StatusOK)
	if len(done) != 1 {
		t.Fatalf("done todos = %d", len(done))
	}

	got := getJSON(t, router, "/todos/1", http.StatusOK)
	if got["id"] != float64(1) {
		t.Fatalf("get id = %#v", got["id"])
	}

	req := httptest.NewRequest(http.MethodDelete, "/todos/1", nil)
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != http.StatusNoContent {
		t.Fatalf("delete status = %d body = %s", rec.Code, rec.Body.String())
	}

	missing := getJSON(t, router, "/todos/1", http.StatusNotFound)
	if missing["error"] != "todo not found" {
		t.Fatalf("error = %#v", missing["error"])
	}
}

func TestValidation(t *testing.T) {
	gin.SetMode(gin.TestMode)

	database, err := db.Open(":memory:")
	if err != nil {
		t.Fatalf("open db: %v", err)
	}
	t.Cleanup(func() { _ = database.Close() })

	router := gin.New()
	Register(router, NewStore(database))

	postJSON(t, router, "/todos", `{}`, http.StatusBadRequest)
	postJSON(t, router, "/todos", `{"title":"   "}`, http.StatusBadRequest)
	getJSON(t, router, "/todos/nope", http.StatusBadRequest)
	getJSON(t, router, "/todos?completed=maybe", http.StatusBadRequest)
	patchJSON(t, router, "/todos/1", `{}`, http.StatusBadRequest)

	health := getJSON(t, router, "/health", http.StatusOK)
	if health["status"] != "ok" {
		t.Fatalf("health = %#v", health)
	}
}

func postJSON(t *testing.T, router http.Handler, path, payload string, want int) map[string]any {
	t.Helper()
	return sendJSON(t, router, http.MethodPost, path, payload, want)
}

func patchJSON(t *testing.T, router http.Handler, path, payload string, want int) map[string]any {
	t.Helper()
	return sendJSON(t, router, http.MethodPatch, path, payload, want)
}

func sendJSON(t *testing.T, router http.Handler, method, path, payload string, want int) map[string]any {
	t.Helper()
	req := httptest.NewRequest(method, path, bytes.NewBufferString(payload))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != want {
		t.Fatalf("%s %s status = %d, want %d, body = %s", method, path, rec.Code, want, rec.Body.String())
	}
	if rec.Body.Len() == 0 {
		return nil
	}
	var body map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("decode %s %s: %v body=%s", method, path, err, rec.Body.String())
	}
	return body
}

func getJSON(t *testing.T, router http.Handler, path string, want int) map[string]any {
	t.Helper()
	req := httptest.NewRequest(http.MethodGet, path, nil)
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != want {
		t.Fatalf("GET %s status = %d, want %d, body = %s", path, rec.Code, want, rec.Body.String())
	}
	var body map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("decode GET %s: %v body=%s", path, err, rec.Body.String())
	}
	return body
}

func getJSONArray(t *testing.T, router http.Handler, path string, want int) []map[string]any {
	t.Helper()
	req := httptest.NewRequest(http.MethodGet, path, nil)
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != want {
		t.Fatalf("GET %s status = %d, want %d, body = %s", path, rec.Code, want, rec.Body.String())
	}
	var body []map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("decode GET %s: %v body=%s", path, err, rec.Body.String())
	}
	return body
}
