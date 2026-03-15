// Code tracer data for: TCP Server (System & Net)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Entry point package for the executable.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("fmt", "net", "os")', desc: 'net for low-level TCP networking, fmt and os are used but suppressed with blank identifiers in this example.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program starts. A TCP server is like a telephone operator -- listening for incoming calls and dispatching handlers.', icon: '🚪', output: null },
  { id: 'listen', label: 'l, _ := net.Listen("tcp", ":8080")', desc: 'Creates a TCP listener on port 8080. This binds the port but does not accept connections yet. Like picking up the phone and waiting.', icon: '📡', output: null },
  { id: 'deferclose', label: 'defer l.Close()', desc: 'Ensures the listener is closed when main() exits, releasing the port back to the OS.', icon: '🔒', output: null },
  { id: 'forloop', label: 'for { ... }', desc: 'Infinite loop! The server runs forever, accepting one connection at a time and spawning a handler for each.', icon: '🔄', output: null },
  { id: 'accept', label: 'conn, _ := l.Accept()', desc: 'BLOCKS until a client connects. Returns a net.Conn representing the TCP connection. Each call handles one new client.', icon: '🤝', output: null },
  { id: 'goroutine', label: 'go func(c net.Conn) { ... }(conn)', desc: 'Spawns a goroutine for each connection! This is the key pattern -- handle each client concurrently so one slow client does not block others.', icon: '🚀', output: null },
  { id: 'deferconn', label: 'defer c.Close()', desc: 'Closes this specific connection when the goroutine finishes. Each connection is independently managed.', icon: '🔒', output: null },
  { id: 'write', label: 'c.Write([]byte("hello\\n"))', desc: 'Sends "hello" bytes to the connected client over TCP. c.Write takes a byte slice, not a string.', icon: '✉️', output: null },
  { id: 'exit', label: 'server runs indefinitely', desc: 'The accept loop runs forever. Each connection gets its own goroutine. This is Go\'s classic concurrent server pattern.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "net"', stepIdx: 1 },
  { text: '    "os"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    l, _ := net.Listen("tcp", ":8080")', stepIdx: 3 },
  { text: '    defer l.Close()', stepIdx: 4 },
  { text: '    for {', stepIdx: 5 },
  { text: '        conn, _ := l.Accept()', stepIdx: 6 },
  { text: '        go func(c net.Conn) {', stepIdx: 7 },
  { text: '            defer c.Close()', stepIdx: 8 },
  { text: '            c.Write([]byte("hello\\n"))', stepIdx: 9 },
  { text: '        }(conn)', stepIdx: 7 },
  { text: '    }', stepIdx: 5 },
  { text: '    _ = fmt.Println; _ = os.Exit', stepIdx: 1 },
  { text: '}', stepIdx: 10 },
];
