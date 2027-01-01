package main

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"sync"
	"testing"
)

func TestVisits(t *testing.T) {
	path := filepath.Join(t.TempDir(), "count")
	h := counter(path)
	call := func(handler http.Handler, method string, header string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(method, "/api/visits", nil)
		req.Header.Set("X-Shio-Visit", header)
		w := httptest.NewRecorder()
		handler.ServeHTTP(w, req)
		return w
	}
	if call(h, "POST", "").Code != 403 || call(h, "GET", "").Body.String() != `{"count":0}` {
		t.Fatal("initial count")
	}
	var wg sync.WaitGroup
	for range 30 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			if call(h, "POST", "1").Code != 200 {
				t.Error("post failed")
			}
		}()
	}
	wg.Wait()
	if call(counter(path), "GET", "").Body.String() != `{"count":30}` {
		t.Fatal("lost visits")
	}
	if err := os.WriteFile(path, []byte("bad"), 0600); err != nil {
		t.Fatal(err)
	}
	if call(h, "POST", "1").Code != 503 {
		t.Fatal("overwrote invalid data")
	}
}
