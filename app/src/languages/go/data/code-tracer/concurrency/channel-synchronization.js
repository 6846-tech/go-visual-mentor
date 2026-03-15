// Code tracer data for: Channel Synchronization (Concurrency)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt", "time")', desc: 'Loads "fmt" for I/O and "time" for simulating work with Sleep.', icon: '📥', output: null },
  { id: 'funcworker', label: 'func worker(done chan bool)', desc: 'Defines a worker function that accepts a "done" channel. This channel acts as a relay baton -- the worker sends on it when finished.', icon: '🔧', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here on the main goroutine.', icon: '🚪', output: null },
  { id: 'make-done', label: 'done := make(chan bool, 1)', desc: 'Creates a buffered done channel (capacity 1). Buffered so the worker can send without blocking even if main hasn\'t reached the receive yet.', icon: '📡', output: null },
  { id: 'go-worker', label: 'go worker(done)', desc: 'Launches worker as a goroutine. Main continues to the next line immediately -- it does NOT wait for worker to finish here.', icon: '🚀', output: null },
  { id: 'working', label: 'fmt.Print("working...")', desc: 'Inside the goroutine: prints "working..." to signal work has started.', icon: '💬', output: 'working...' },
  { id: 'sleep', label: 'time.Sleep(time.Second)', desc: 'Simulates 1 second of work. In real code, this would be an actual task like an HTTP request or computation.', icon: '⏳', output: null },
  { id: 'print-done', label: 'fmt.Println("done")', desc: 'Worker prints "done" to signal the work is complete.', icon: '💬', output: 'done' },
  { id: 'send-done', label: 'done <- true', desc: 'Worker sends true on the done channel -- this is the "baton pass." It signals to main that the work is complete.', icon: '📤', output: null },
  { id: 'recv-done', label: '<-done', desc: 'Main blocks here until it receives from done. Once the worker sends, main unblocks and continues. This is channel-based synchronization -- no mutexes needed.', icon: '📥', output: null },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Without <-done, main might exit before the worker finishes, losing its output.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "time"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func worker(done chan bool) {', stepIdx: 2 },
  { text: '    fmt.Print("working...")', stepIdx: 6 },
  { text: '    time.Sleep(time.Second)', stepIdx: 7 },
  { text: '    fmt.Println("done")', stepIdx: 8 },
  { text: '    done <- true', stepIdx: 9 },
  { text: '}', stepIdx: 9 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 3 },
  { text: '    done := make(chan bool, 1)', stepIdx: 4 },
  { text: '    go worker(done)', stepIdx: 5 },
  { text: '    <-done // wait for worker', stepIdx: 10 },
  { text: '}', stepIdx: 11 },
];
