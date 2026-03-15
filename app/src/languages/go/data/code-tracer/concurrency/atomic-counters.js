// Code tracer data for: Atomic Counters (Concurrency)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt" "sync" "sync/atomic")', desc: 'Loads "fmt" for I/O, "sync" for WaitGroup, and "sync/atomic" for lock-free atomic operations.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'declare-ops', label: 'var ops atomic.Uint64', desc: 'Declares an atomic counter. Unlike a regular uint64, atomic.Uint64 provides methods (Add, Load, Store) that are safe for concurrent access without locks. Like a turnstile counter -- each click is indivisible.', icon: '🔢', output: null },
  { id: 'declare-wg', label: 'var wg sync.WaitGroup', desc: 'Declares a WaitGroup to track when all goroutines have finished. We need to wait for all increments to complete before reading the final value.', icon: '📋', output: null },
  { id: 'launch-goroutines', label: 'for i := 0; i < 50; i++ { wg.Add(1); go func() { ... }() }', desc: 'Launches 50 goroutines. Each will increment the counter 1000 times. That is 50,000 total increments happening concurrently -- a race condition waiting to happen with a normal variable.', icon: '🧵', output: null },
  { id: 'atomic-add', label: 'ops.Add(1) (x1000 per goroutine)', desc: 'Each goroutine calls ops.Add(1) exactly 1000 times. Add is atomic -- it reads, increments, and writes as a single CPU instruction. No goroutine can see a "half-updated" value.', icon: '⚡', output: null },
  { id: 'wg-done', label: 'wg.Done()', desc: 'Each goroutine calls Done() after its 1000 increments. The WaitGroup counter decrements from 50 down toward 0.', icon: '🏁', output: null },
  { id: 'wg-wait', label: 'wg.Wait()', desc: 'Blocks until all 50 goroutines have called Done(). At this point, all 50,000 increments are complete.', icon: '⏳', output: null },
  { id: 'print-result', label: 'fmt.Println("ops:", ops.Load())', desc: 'Reads the final counter value with Load(). The result is exactly 50000 -- every single increment was counted. With a non-atomic counter, you would see a smaller, random number due to race conditions.', icon: '💬', output: 'ops: 50000' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Atomic operations are faster than mutexes for simple counters. Use atomics for counters/flags, mutexes for protecting complex shared state.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "sync"', stepIdx: 1 },
  { text: '    "sync/atomic"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    var ops atomic.Uint64', stepIdx: 3 },
  { text: '    var wg sync.WaitGroup', stepIdx: 4 },
  { text: '    for i := 0; i < 50; i++ {', stepIdx: 5 },
  { text: '        wg.Add(1)', stepIdx: 5 },
  { text: '        go func() {', stepIdx: 5 },
  { text: '            for c := 0; c < 1000; c++ {', stepIdx: 6 },
  { text: '                ops.Add(1)', stepIdx: 6 },
  { text: '            }', stepIdx: 6 },
  { text: '            wg.Done()', stepIdx: 7 },
  { text: '        }()', stepIdx: 5 },
  { text: '    }', stepIdx: 5 },
  { text: '    wg.Wait()', stepIdx: 8 },
  { text: '    fmt.Println("ops:", ops.Load()) // 50000', stepIdx: 9 },
  { text: '}', stepIdx: 10 },
];
