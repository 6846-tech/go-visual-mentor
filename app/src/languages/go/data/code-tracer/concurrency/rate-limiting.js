// Code tracer data for: Rate Limiting (Concurrency)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt" "time")', desc: 'Loads "fmt" for I/O and "time" for rate limiting with tickers.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'make-requests', label: 'requests := make(chan int, 5)', desc: 'Creates a buffered channel to hold 5 requests. Think of it as a queue of people waiting to enter a club.', icon: '📡', output: null },
  { id: 'fill-requests', label: 'for i := 1; i <= 5; i++ { requests <- i }', desc: 'Fills the channel with 5 requests. All 5 are queued up and ready to be processed. Then closes the channel so range can drain it.', icon: '📤', output: null },
  { id: 'close-requests', label: 'close(requests)', desc: 'Closes the requests channel. The 5 buffered values are still available to receive. This lets range iterate through all of them.', icon: '🔒', output: null },
  { id: 'make-limiter', label: 'limiter := time.Tick(200 * time.Millisecond)', desc: 'Creates a ticker channel that sends a value every 200ms. This is the bouncer -- it only lets one request through every 200ms, regardless of how many are waiting.', icon: '⏱️', output: null },
  { id: 'rate-req1', label: '<-limiter; request 1 processed', desc: 'Blocks until the limiter ticks (200ms). Then processes request 1. The <-limiter receive is the throttle -- it enforces the rate.', icon: '🚦', output: 'request 1 2024-01-01 00:00:00.2 +0000 UTC' },
  { id: 'rate-req2', label: '<-limiter; request 2 processed', desc: 'Waits another 200ms, then processes request 2. Each request is spaced exactly 200ms apart -- 5 requests per second max.', icon: '🚦', output: 'request 2 2024-01-01 00:00:00.4 +0000 UTC' },
  { id: 'rate-req3', label: '<-limiter; request 3 processed', desc: 'Third request at ~600ms. The pattern is simple: receive from limiter (blocks until next tick), then do work. This is the core of rate limiting.', icon: '🚦', output: 'request 3 2024-01-01 00:00:00.6 +0000 UTC' },
  { id: 'rate-req4', label: '<-limiter; request 4 processed', desc: 'Fourth request at ~800ms. Rate limiting is essential for API calls, database queries, and any resource you do not want to overwhelm.', icon: '🚦', output: 'request 4 2024-01-01 00:00:00.8 +0000 UTC' },
  { id: 'rate-req5', label: '<-limiter; request 5 processed', desc: 'Fifth and final request at ~1000ms. All 5 requests processed at a steady 200ms interval. Total time: ~1 second for 5 requests.', icon: '🚦', output: 'request 5 2024-01-01 00:00:01.0 +0000 UTC' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Rate limiting with time.Tick is simple but effective. For bursty rate limiting, use a buffered channel pre-filled with tokens.', icon: '✅', output: null },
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
  { text: '    requests := make(chan int, 5)', stepIdx: 3 },
  { text: '    for i := 1; i <= 5; i++ {', stepIdx: 4 },
  { text: '        requests <- i', stepIdx: 4 },
  { text: '    }', stepIdx: 4 },
  { text: '    close(requests)', stepIdx: 5 },
  { text: '', stepIdx: -1 },
  { text: '    limiter := time.Tick(200 * time.Millisecond)', stepIdx: 6 },
  { text: '    for req := range requests {', stepIdx: 7 },
  { text: '        <-limiter', stepIdx: 7 },
  { text: '        fmt.Println("request", req, time.Now())', stepIdx: 7 },
  { text: '    }', stepIdx: 7 },
  { text: '}', stepIdx: 12 },
];
