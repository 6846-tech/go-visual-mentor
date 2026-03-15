// Code tracer data for: WaitGroups (Concurrency)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt" "sync" "time")', desc: 'Loads "fmt" for I/O, "sync" for WaitGroup, and "time" to simulate work.', icon: '📥', output: null },
  { id: 'worker-func', label: 'func worker(id int, wg *sync.WaitGroup)', desc: 'Defines a worker that takes a WaitGroup pointer. Critical: must be a pointer (*sync.WaitGroup), not a value. Passing by value copies the counter and Done() would decrement the wrong copy.', icon: '🔧', output: null },
  { id: 'defer-done', label: 'defer wg.Done()', desc: 'Defers wg.Done() to run when worker returns. defer guarantees Done() is called even if the function panics. This decrements the WaitGroup counter by 1.', icon: '📝', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'declare-wg', label: 'var wg sync.WaitGroup', desc: 'Declares a WaitGroup. Its internal counter starts at 0. Think of it as a team checklist -- we will add names and wait for everyone to check off.', icon: '📋', output: null },
  { id: 'loop-add', label: 'for i := 1; i <= 5; i++ { wg.Add(1); go worker(i, &wg) }', desc: 'Loops 5 times. Each iteration: Add(1) increments the counter (now tracking one more goroutine), then launches the worker. Add MUST be called before go, not inside the goroutine.', icon: '🧵', output: null },
  { id: 'workers-start', label: 'workers starting (concurrent)', desc: 'All 5 workers start concurrently. They print their starting message, simulate work with time.Sleep, then print their done message. Order is non-deterministic.', icon: '⚙️', output: 'Worker 1 starting\nWorker 2 starting\nWorker 3 starting\nWorker 4 starting\nWorker 5 starting' },
  { id: 'wg-wait', label: 'wg.Wait()', desc: 'Blocks the main goroutine until the WaitGroup counter reaches 0. Each worker calls Done() (via defer), decrementing the counter. When all 5 have called Done(), Wait() unblocks.', icon: '⏳', output: null },
  { id: 'workers-done', label: 'workers finishing (concurrent)', desc: 'All workers finish their simulated work. Each deferred Done() fires, decrementing the counter: 5 -> 4 -> 3 -> 2 -> 1 -> 0. At 0, Wait() unblocks.', icon: '🏁', output: 'Worker 1 done\nWorker 2 done\nWorker 3 done\nWorker 4 done\nWorker 5 done' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. WaitGroup is the simplest way to wait for a batch of goroutines. No channels needed -- just Add, Done, Wait.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "sync"', stepIdx: 1 },
  { text: '    "time"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func worker(id int, wg *sync.WaitGroup) {', stepIdx: 2 },
  { text: '    defer wg.Done()', stepIdx: 3 },
  { text: '    fmt.Printf("Worker %d starting\\n", id)', stepIdx: 2 },
  { text: '    time.Sleep(time.Second)', stepIdx: 2 },
  { text: '    fmt.Printf("Worker %d done\\n", id)', stepIdx: 2 },
  { text: '}', stepIdx: 2 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 4 },
  { text: '    var wg sync.WaitGroup', stepIdx: 5 },
  { text: '    for i := 1; i <= 5; i++ {', stepIdx: 6 },
  { text: '        wg.Add(1)', stepIdx: 6 },
  { text: '        go worker(i, &wg)', stepIdx: 6 },
  { text: '    }', stepIdx: 6 },
  { text: '    wg.Wait()', stepIdx: 8 },
  { text: '}', stepIdx: 10 },
];
