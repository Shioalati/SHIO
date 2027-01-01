package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"
)

func counter(path string) http.Handler {
	var mu sync.Mutex
	mux := http.NewServeMux()
	mux.HandleFunc("/api/visits", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		if r.Method != "GET" && r.Method != "POST" {
			w.Header().Set("Allow", "GET, POST")
			http.Error(w, "method not allowed", 405)
			return
		}
		// Require a custom header so cross-origin forms cannot increment.
		if r.Method == "POST" && r.Header.Get("X-Shio-Visit") != "1" {
			http.Error(w, "invalid visit", 403)
			return
		}
		n, err := func() (uint64, error) {
			mu.Lock()
			defer mu.Unlock()
			var n uint64
			data, err := os.ReadFile(path)
			if err == nil {
				n, err = strconv.ParseUint(strings.TrimSpace(string(data)), 10, 64)
			}
			if err != nil && !os.IsNotExist(err) {
				return 0, err
			}
			if r.Method == "GET" {
				return n, nil
			}
			n++
			// Never truncate the last good count on a failed write.
			tmp := path + ".tmp"
			if err = os.WriteFile(tmp, []byte(strconv.FormatUint(n, 10)), 0600); err != nil {
				return 0, err
			}
			return n, os.Rename(tmp, path)
		}()
		if err != nil {
			log.Print(err)
			http.Error(w, "counter unavailable", 503)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		fmt.Fprintf(w, `{"count":%d}`, n)
	})
	return mux
}

func main() {
	server := http.Server{Addr: "127.0.0.1:8787", Handler: counter("visits.txt"), ReadHeaderTimeout: 5 * time.Second, WriteTimeout: 10 * time.Second, IdleTimeout: 30 * time.Second}
	log.Fatal(server.ListenAndServe())
}
