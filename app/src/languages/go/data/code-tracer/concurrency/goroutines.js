// Code tracer data for: Goroutines (Concurrency)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt", "time")', desc: 'Loads "fmt" for I/O and "time" for sleep/duration utilities.', icon: '📥', output: null },
  { id: 'funcf', label: 'func f(from string)', desc: 'Defines function f that prints 3 lines. This function will be called both synchronously and as a goroutine.', icon: '🔧', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here -- this runs on the "main goroutine."', icon: '🚪', output: null },
  { id: 'direct', label: 'f("direct")', desc: 'Calls f synchronously -- main WAITS for all 3 prints to finish before moving on. This is normal blocking execution.', icon: '📞', output: 'direct : 0\ndirect : 1\ndirect : 2' },
  { id: 'go-f', label: 'go f("goroutine")', desc: 'Launches f as a goroutine -- a lightweight concurrent thread (~2KB stack). Main does NOT wait; it continues immediately to the next line.', icon: '🚀', output: null },
  { id: 'go-anon', label: 'go func(msg string) { ... }("going")', desc: 'Launches an anonymous function as another goroutine. The argument "going" is passed by value, capturing it safely.', icon: '🚀', output: null },
  { id: 'concurrent-output', label: 'goroutines run concurrently', desc: 'Both goroutines now execute concurrently with main. Their output interleaves unpredictably -- this is the nature of concurrency.', icon: '⚡', output: 'goroutine : 0\ngoing\ngoroutine : 1\ngoroutine : 2' },
  { id: 'sleep', label: 'time.Sleep(time.Second)', desc: 'Main sleeps for 1 second to let goroutines finish. This is a crude wait -- production code uses sync.WaitGroup or channels instead.', icon: '⏳', output: null },
  { id: 'done', label: 'fmt.Println("done")', desc: 'Prints "done" after the sleep. If goroutines hadn\'t finished, their output would be lost when main exits.', icon: '💬', output: 'done' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. ALL goroutines are killed immediately -- they don\'t get cleanup time. That\'s why proper synchronization matters.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "time"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func f(from string) {', stepIdx: 2 },
  { text: '    for i := 0; i < 3; i++ {', stepIdx: 2 },
  { text: '        fmt.Println(from, ":", i)', stepIdx: 2 },
  { text: '    }', stepIdx: 2 },
  { text: '}', stepIdx: 2 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 3 },
  { text: '    f("direct")       // synchronous', stepIdx: 4 },
  { text: '    go f("goroutine")  // async', stepIdx: 5 },
  { text: '    go func(msg string) {', stepIdx: 6 },
  { text: '        fmt.Println(msg)', stepIdx: 6 },
  { text: '    }("going")', stepIdx: 6 },
  { text: '    time.Sleep(time.Second)', stepIdx: 8 },
  { text: '    fmt.Println("done")', stepIdx: 9 },
  { text: '}', stepIdx: 10 },
];
