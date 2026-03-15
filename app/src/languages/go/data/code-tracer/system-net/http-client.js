// Code tracer data for: HTTP Client (System & Net)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Entry point package for the executable.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("bufio", "fmt", "net/http")', desc: 'net/http for making HTTP requests, bufio for efficient line-by-line reading of the response body.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program starts. Making an HTTP request is like ordering food online -- you send a request and wait for a response.', icon: '🚪', output: null },
  { id: 'httpget', label: 'resp, err := http.Get("https://...")', desc: 'Sends an HTTP GET request. This blocks until the server responds. Returns a response object and any error.', icon: '🌐', output: null },
  { id: 'errcheck', label: 'if err != nil { panic(err) }', desc: 'Always check for network errors -- DNS failures, timeouts, connection refused. panic here for simplicity; production code handles gracefully.', icon: '🛡️', output: null },
  { id: 'deferclose', label: 'defer resp.Body.Close()', desc: 'CRITICAL: Always close the response body! Forgetting this leaks connections. defer ensures it runs when main() returns.', icon: '🔒', output: null },
  { id: 'printstatus', label: 'fmt.Println("Status:", resp.Status)', desc: 'resp.Status is the HTTP status string like "200 OK". resp.StatusCode gives just the integer 200.', icon: '💬', output: 'Status: 200 OK' },
  { id: 'scanner', label: 'scanner := bufio.NewScanner(resp.Body)', desc: 'Creates a scanner to read the response body line by line, rather than loading the entire body into memory at once.', icon: '📖', output: null },
  { id: 'scanloop', label: 'for i := 0; scanner.Scan() && i < 5; i++', desc: 'Reads up to 5 lines from the response. scanner.Scan() returns false at EOF or on error.', icon: '🔄', output: null },
  { id: 'printlines', label: 'fmt.Println(scanner.Text())', desc: 'Prints each line of the HTML response. In practice you would parse HTML or JSON instead of printing raw lines.', icon: '💬', output: '<!DOCTYPE html>\n<html>\n  <head>\n    <title>Go by Example</title>\n    <meta charset="utf-8">' },
  { id: 'exit', label: 'program exits', desc: 'For more control, use http.NewRequest + http.Client.Do to set headers, timeouts, and other options.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "bufio"', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "net/http"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    resp, err := http.Get("https://gobyexample.com")', stepIdx: 3 },
  { text: '    if err != nil { panic(err) }', stepIdx: 4 },
  { text: '    defer resp.Body.Close()', stepIdx: 5 },
  { text: '', stepIdx: -1 },
  { text: '    fmt.Println("Status:", resp.Status)', stepIdx: 6 },
  { text: '    scanner := bufio.NewScanner(resp.Body)', stepIdx: 7 },
  { text: '    for i := 0; scanner.Scan() && i < 5; i++ {', stepIdx: 8 },
  { text: '        fmt.Println(scanner.Text())', stepIdx: 9 },
  { text: '    }', stepIdx: 8 },
  { text: '}', stepIdx: 10 },
];
