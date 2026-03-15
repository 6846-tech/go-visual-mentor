// Code tracer data for: Timers (Concurrency)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt" "time")', desc: 'Loads "fmt" for I/O and "time" for timer functionality.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'new-timer1', label: 'timer1 := time.NewTimer(2 * time.Second)', desc: 'Creates a single-use alarm clock set for 2 seconds. The timer starts counting immediately and will send on its .C channel when it fires.', icon: '⏱️', output: null },
  { id: 'wait-timer1', label: '<-timer1.C', desc: 'Blocks here, waiting for timer1 to fire. After 2 seconds, the timer sends a time value on its .C channel, unblocking this receive. This is how you "sleep" with cancellation support.', icon: '⏳', output: null },
  { id: 'print-timer1', label: 'fmt.Println("Timer 1 fired")', desc: 'Timer 1 has fired after its 2-second duration. Unlike time.Sleep, timers can be stopped before they fire.', icon: '💬', output: 'Timer 1 fired' },
  { id: 'new-timer2', label: 'timer2 := time.NewTimer(time.Second)', desc: 'Creates a second timer set for 1 second. We will demonstrate cancelling this timer before it fires.', icon: '⏱️', output: null },
  { id: 'goroutine', label: 'go func() { <-timer2.C; ... }()', desc: 'Launches a goroutine waiting for timer2 to fire. But we are about to cancel it, so this goroutine will never print -- it will be cleaned up when main exits.', icon: '🧵', output: null },
  { id: 'stop-timer2', label: 'stop2 := timer2.Stop()', desc: 'Cancels timer2 before it fires. Stop() returns true if the timer was active and is now stopped. The goroutine waiting on timer2.C will never receive.', icon: '🛑', output: null },
  { id: 'check-stop', label: 'if stop2 { ... }', desc: 'stop2 is true because the timer was successfully cancelled before firing. This confirms the timer was active when Stop() was called.', icon: '🔍', output: null },
  { id: 'print-stopped', label: 'fmt.Println("Timer 2 stopped")', desc: 'Prints confirmation that the timer was cancelled. This pattern is useful for timeouts you want to cancel early.', icon: '💬', output: 'Timer 2 stopped' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Key takeaway: timers fire once, can be cancelled with Stop(), and are more flexible than time.Sleep for cancellable delays.', icon: '✅', output: null },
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
  { text: '    timer1 := time.NewTimer(2 * time.Second)', stepIdx: 3 },
  { text: '    <-timer1.C', stepIdx: 4 },
  { text: '    fmt.Println("Timer 1 fired")', stepIdx: 5 },
  { text: '', stepIdx: -1 },
  { text: '    timer2 := time.NewTimer(time.Second)', stepIdx: 6 },
  { text: '    go func() {', stepIdx: 7 },
  { text: '        <-timer2.C', stepIdx: 7 },
  { text: '        fmt.Println("Timer 2 fired")', stepIdx: 7 },
  { text: '    }()', stepIdx: 7 },
  { text: '    stop2 := timer2.Stop()', stepIdx: 8 },
  { text: '    if stop2 {', stepIdx: 9 },
  { text: '        fmt.Println("Timer 2 stopped")', stepIdx: 10 },
  { text: '    }', stepIdx: 9 },
  { text: '}', stepIdx: 11 },
];
