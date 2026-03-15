// Code tracer data for: Timeouts (Concurrency)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt", "time")', desc: 'Loads "fmt" for I/O and "time" for Sleep and After utilities.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here on the main goroutine.', icon: '🚪', output: null },
  { id: 'make-c1', label: 'c1 := make(chan string, 1)', desc: 'Creates a buffered channel. The buffer lets the goroutine send even if nobody receives -- prevents goroutine leaks on timeout.', icon: '📡', output: null },
  { id: 'goroutine1', label: 'go func() { Sleep(2s); c1 <- "result 1" }()', desc: 'Launches a goroutine that takes 2 seconds to produce a result. This simulates a slow operation like a database query.', icon: '🚀', output: null },
  { id: 'select-timeout', label: 'select { case <-c1, case <-time.After(1s) }', desc: 'select races two channels: c1 (the result) vs time.After(1s) (a timer). Whichever fires first wins. The timer fires at 1s, but c1 needs 2s...', icon: '📞', output: null },
  { id: 'timeout-fires', label: 'case <-time.After(1 * time.Second)', desc: 'The timeout wins! time.After returns a channel that receives after 1s. Since c1 needs 2s, the timeout case executes first. The slow result is abandoned.', icon: '⏰', output: 'timeout 1' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Timeouts prevent goroutines from blocking forever -- essential for network calls, database queries, and any I/O that might hang.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "time"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    c1 := make(chan string, 1)', stepIdx: 3 },
  { text: '    go func() {', stepIdx: 4 },
  { text: '        time.Sleep(2 * time.Second)', stepIdx: 4 },
  { text: '        c1 <- "result 1"', stepIdx: 4 },
  { text: '    }()', stepIdx: 4 },
  { text: '    select {', stepIdx: 5 },
  { text: '    case res := <-c1:', stepIdx: 5 },
  { text: '        fmt.Println(res)', stepIdx: 5 },
  { text: '    case <-time.After(1 * time.Second):', stepIdx: 6 },
  { text: '        fmt.Println("timeout 1")', stepIdx: 6 },
  { text: '    }', stepIdx: 5 },
  { text: '}', stepIdx: 7 },
];
