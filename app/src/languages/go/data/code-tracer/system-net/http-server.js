// Code tracer data for: HTTP Server (System & Net)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Entry point package for the executable.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("fmt", "net/http")', desc: 'net/http provides both client and server functionality. fmt.Fprintf writes formatted output to the response.', icon: '📥', output: null },
  { id: 'hellofunc', label: 'func hello(w, req)', desc: 'Defines a handler function. w is the ResponseWriter (where you write the response), req contains the incoming request details.', icon: '🔧', output: null },
  { id: 'hellowrite', label: 'fmt.Fprintf(w, "hello\\n")', desc: 'Writes "hello" directly to the HTTP response body. The client will see this text when they visit /hello.', icon: '✏️', output: null },
  { id: 'headersfunc', label: 'func headers(w, req)', desc: 'Another handler that echoes back all request headers. Each handler is like a different station in a restaurant kitchen.', icon: '🔧', output: null },
  { id: 'headerloop', label: 'for name, headers := range req.Header', desc: 'req.Header is a map[string][]string. Each header name can have multiple values, so we loop through both levels.', icon: '🔄', output: null },
  { id: 'headerwrite', label: 'fmt.Fprintf(w, "%v: %v\\n", name, h)', desc: 'Writes each header key-value pair to the response. Useful for debugging what the client is sending.', icon: '✏️', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program starts. This is where we wire up routes and start the server.', icon: '🚪', output: null },
  { id: 'handlehello', label: 'http.HandleFunc("/hello", hello)', desc: 'Registers the hello handler for the /hello URL path. Any GET/POST/etc to /hello will call this function.', icon: '🗺️', output: null },
  { id: 'handleheaders', label: 'http.HandleFunc("/headers", headers)', desc: 'Registers the headers handler for /headers. You can register as many routes as you need.', icon: '🗺️', output: null },
  { id: 'listen', label: 'http.ListenAndServe(":8090", nil)', desc: 'Starts listening on port 8090. This BLOCKS forever, handling incoming requests. nil uses the default ServeMux router.', icon: '📡', output: 'Server listening on :8090...' },
  { id: 'exit', label: 'server runs indefinitely', desc: 'The server runs until killed. Each request is handled in its own goroutine automatically. For production, use timeouts and TLS.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "net/http"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func hello(w http.ResponseWriter, req *http.Request) {', stepIdx: 2 },
  { text: '    fmt.Fprintf(w, "hello\\n")', stepIdx: 3 },
  { text: '}', stepIdx: 2 },
  { text: 'func headers(w http.ResponseWriter, req *http.Request) {', stepIdx: 4 },
  { text: '    for name, headers := range req.Header {', stepIdx: 5 },
  { text: '        for _, h := range headers {', stepIdx: 5 },
  { text: '            fmt.Fprintf(w, "%v: %v\\n", name, h)', stepIdx: 6 },
  { text: '        }', stepIdx: 5 },
  { text: '    }', stepIdx: 5 },
  { text: '}', stepIdx: 4 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 7 },
  { text: '    http.HandleFunc("/hello", hello)', stepIdx: 8 },
  { text: '    http.HandleFunc("/headers", headers)', stepIdx: 9 },
  { text: '    http.ListenAndServe(":8090", nil)', stepIdx: 10 },
  { text: '}', stepIdx: 11 },
];
