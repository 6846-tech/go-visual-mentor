export default {
  'worker-pools': {
    explanation: `Think of a worker pool like a restaurant kitchen: you don't hire a new cook for every single order — you have a fixed crew, and orders come in on tickets. That's exactly how Go worker pools work.

## What's a Worker Pool?

A **worker pool** is a concurrency pattern where a fixed number of goroutines (the "workers") pull tasks from a shared **jobs channel**, process them, and send results to a **results channel**. It gives you **bounded concurrency** — you decide exactly how many operations run at once.

Without a pool? Launching one goroutine per task is like hiring a million cooks. Your kitchen (and your RAM) catches fire.

## The Three Moving Parts

- A \`jobs\` channel that feeds work into the pool
- A \`results\` channel that collects output
- A fixed set of **worker goroutines** that \`range\` over the jobs channel

Each worker loops, grabs a job, processes it, and sends back the result. When all jobs are submitted, the producer calls \`close(jobs)\`, which causes every worker's \`range\` loop to exit naturally.

## Why This Is So "Go"

This pattern is pure **"share memory by communicating."** Workers don't touch any shared mutable state. Each job is owned by exactly one worker at a time, passed through a channel. No mutex, no lock contention, no race condition. The channel handles all the synchronization for you.

## Goroutines Are Cheap — But Not Free

Worker pools in Go are the equivalent of thread pools in Java, but *way* cheaper. A goroutine starts at roughly **2-8 KB** of stack space vs. **1-8 MB** for an OS thread. You can comfortably run thousands of workers.

> The right pool size depends on your bottleneck: CPU-bound work? Use \`runtime.NumCPU()\` workers. I/O-bound work (HTTP calls, DB queries)? Go bigger — workers spend most of their time waiting anyway.

## Graceful Shutdown

Production worker pools use \`context.Context\` to support clean shutdowns. Workers check \`ctx.Done()\` inside their loop and exit early when the context is canceled. This is essential for services that need to drain in-flight work during a \`SIGTERM\`.`,

    realWorld: [
      {
        title: 'Image processing pipeline',
        description: 'A media service receives thousands of uploaded images that need resizing, watermarking, and format conversion. A worker pool of 8-16 goroutines pulls image jobs from a channel, processes each one using the image standard library or a C binding like libvips, and writes the result to object storage. Without the pool, launching one goroutine per image would exhaust memory from concurrent image buffers. The pool bounds memory usage to roughly pool-size times max-image-size.',
      },
      {
        title: 'Batch API caller',
        description: 'A data enrichment service needs to call an external API for 100,000 records. The API rate-limits at 50 concurrent requests. A worker pool of 50 goroutines consumes record IDs from a jobs channel, makes the HTTP call, and sends the enriched record to a results channel. This naturally caps concurrency at 50 without any separate rate limiter. If any call fails, the worker can retry or send the error through the results channel for the consumer to handle.',
      },
      {
        title: 'Database migration runner',
        description: 'A migration tool needs to backfill a new column for 10 million rows. It reads primary key ranges from a jobs channel and a pool of workers each processes a batch of rows using UPDATE statements. The pool size is tuned to the database connection pool size — typically 10-20 workers matching 10-20 connections. This prevents overwhelming the database with 10 million concurrent queries while still completing the migration in reasonable time.',
      },
    ],

    patterns: [
      {
        name: 'Basic worker pool',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\nfunc worker(id int, jobs <-chan int, results chan<- int, wg *sync.WaitGroup) {\n    defer wg.Done()\n    for j := range jobs {\n        fmt.Printf("worker %d processing job %d\\n", id, j)\n        results <- j * 2\n    }\n}\n\nfunc main() {\n    const numWorkers = 3\n    jobs := make(chan int, 100)\n    results := make(chan int, 100)\n    var wg sync.WaitGroup\n\n    // Start workers\n    for w := 1; w <= numWorkers; w++ {\n        wg.Add(1)\n        go worker(w, jobs, results, &wg)\n    }\n\n    // Send jobs\n    for j := 1; j <= 9; j++ {\n        jobs <- j\n    }\n    close(jobs)\n\n    // Wait for all workers, then close results\n    go func() {\n        wg.Wait()\n        close(results)\n    }()\n\n    // Collect results\n    for r := range results {\n        fmt.Println("result:", r)\n    }\n}`,
        description: 'The foundational worker pool pattern. Workers range over the jobs channel, which exits when jobs is closed. A WaitGroup tracks when all workers finish so the results channel can be safely closed. The results collector ranges over results until it is closed.',
      },
      {
        name: 'Worker pool with context cancellation',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "sync"\n    "time"\n)\n\nfunc worker(ctx context.Context, id int, jobs <-chan int, wg *sync.WaitGroup) {\n    defer wg.Done()\n    for {\n        select {\n        case <-ctx.Done():\n            fmt.Printf("worker %d: shutting down\\n", id)\n            return\n        case j, ok := <-jobs:\n            if !ok {\n                return\n            }\n            fmt.Printf("worker %d: processing job %d\\n", id, j)\n            time.Sleep(100 * time.Millisecond) // simulate work\n        }\n    }\n}\n\nfunc main() {\n    ctx, cancel := context.WithTimeout(context.Background(), 500*time.Millisecond)\n    defer cancel()\n\n    jobs := make(chan int, 50)\n    var wg sync.WaitGroup\n\n    for w := 0; w < 3; w++ {\n        wg.Add(1)\n        go worker(ctx, w, jobs, &wg)\n    }\n\n    // Send jobs until context expires\n    for j := 0; j < 100; j++ {\n        select {\n        case jobs <- j:\n        case <-ctx.Done():\n            fmt.Println("producer: context expired, stopping job submission")\n            goto done\n        }\n    }\ndone:\n    close(jobs)\n    wg.Wait()\n}`,
        description: 'Production worker pools use context for graceful shutdown. Workers check ctx.Done() in their select loop, exiting when the context is canceled or times out. The producer also checks the context to stop submitting new jobs. This pattern is essential for HTTP servers and long-running services.',
      },
      {
        name: 'Bounded concurrency with semaphore channel',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n    "time"\n)\n\nfunc main() {\n    items := []string{"a", "b", "c", "d", "e", "f", "g", "h"}\n    maxConcurrency := 3\n    sem := make(chan struct{}, maxConcurrency)\n    var wg sync.WaitGroup\n\n    for _, item := range items {\n        wg.Add(1)\n        sem <- struct{}{} // acquire slot (blocks if full)\n        go func(s string) {\n            defer wg.Done()\n            defer func() { <-sem }() // release slot\n            fmt.Printf("processing %s\\n", s)\n            time.Sleep(200 * time.Millisecond)\n        }(item)\n    }\n\n    wg.Wait()\n    fmt.Println("all done")\n}`,
        description: 'A simpler alternative to a full worker pool when you just need to cap concurrency. A buffered channel acts as a counting semaphore. Each goroutine acquires a slot before starting and releases it when done. Unlike a worker pool, this creates a new goroutine per task, but limits how many run simultaneously.',
      },
      {
        name: 'Generic worker pool with typed jobs and results',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\ntype Job[T any, R any] struct {\n    Input T\n}\n\ntype Result[R any] struct {\n    Output R\n    Err    error\n}\n\nfunc Pool[T any, R any](numWorkers int, jobs []T, fn func(T) (R, error)) []Result[R] {\n    jobCh := make(chan T, len(jobs))\n    resCh := make(chan Result[R], len(jobs))\n    var wg sync.WaitGroup\n\n    for w := 0; w < numWorkers; w++ {\n        wg.Add(1)\n        go func() {\n            defer wg.Done()\n            for input := range jobCh {\n                out, err := fn(input)\n                resCh <- Result[R]{Output: out, Err: err}\n            }\n        }()\n    }\n\n    for _, j := range jobs {\n        jobCh <- j\n    }\n    close(jobCh)\n\n    go func() {\n        wg.Wait()\n        close(resCh)\n    }()\n\n    var results []Result[R]\n    for r := range resCh {\n        results = append(results, r)\n    }\n    return results\n}\n\nfunc main() {\n    inputs := []int{1, 2, 3, 4, 5}\n    results := Pool(3, inputs, func(n int) (int, error) {\n        return n * n, nil\n    })\n    for _, r := range results {\n        fmt.Println(r.Output)\n    }\n}`,
        description: 'A reusable generic worker pool using Go 1.18+ generics. It accepts any input type, any output type, and a processing function. This eliminates boilerplate when you need worker pools in multiple places with different job types.',
      },
    ],

    bestPractices: [
      'Size your worker pool based on the bottleneck, not the CPU count. For CPU-bound work use runtime.NumCPU() workers. For I/O-bound work (HTTP calls, database queries), use more workers since they spend most of their time blocked. Profile to find the sweet spot.',
      'Always close the jobs channel after all jobs are submitted. This signals workers to exit their range loop. Without closing, workers block forever waiting for more jobs, causing a goroutine leak.',
      'Use a separate goroutine to wait on the WaitGroup and close the results channel. This avoids deadlock where the main goroutine is blocked draining results while also needing to call wg.Wait() to close the results channel.',
      'Use directional channel types in worker function signatures (jobs <-chan T, results chan<- T) to enforce that workers only read from jobs and only write to results. This catches usage errors at compile time.',
      'Buffer the jobs channel to at least the number of workers so the producer does not block on every job submission. For known job counts, buffering the full count eliminates producer blocking entirely.',
      'Pass context.Context to workers for graceful shutdown. In production services, you need workers to stop when the server receives SIGTERM. Workers should select on ctx.Done() alongside the jobs channel.',
      'Avoid sharing any mutable state between workers. Each job should contain all the data needed for processing. If workers need a shared resource like a database connection, use a connection pool (like *sql.DB) which handles its own internal synchronization.',
      'Return errors through the results channel rather than logging and swallowing them inside workers. The consumer can then decide how to handle failures — retry, skip, or abort the entire batch.',
      'Consider using errgroup.Group from golang.org/x/sync/errgroup for simpler pool patterns. It combines WaitGroup semantics with error propagation and context cancellation in a single construct.',
      'Monitor your pool by tracking metrics: jobs submitted, jobs completed, jobs failed, current queue depth, and processing latency. In production, emit these as Prometheus metrics or structured log fields.',
    ],

    mistakes: [
      'Forgetting to close the jobs channel — workers range over the channel and will block forever if it is never closed. This causes a goroutine leak where worker goroutines accumulate and never get garbage collected, eventually exhausting memory in long-running services.',
      'Closing the results channel before all workers finish — this causes a panic (send on closed channel) when a still-running worker tries to send a result. Always use a WaitGroup to wait for all workers before closing the results channel.',
      'Launching one goroutine per task without any limit — if you have 1 million tasks and launch 1 million goroutines, you will exhaust memory and overwhelm downstream services. Always use a worker pool or semaphore to bound concurrency.',
      'Forgetting to call wg.Add(1) before launching each worker goroutine — if Add is called after the goroutine starts, there is a race where Wait() might return before all workers are accounted for. Always call Add before the go statement.',
      'Passing the loop variable directly to a goroutine closure before Go 1.22 — in Go versions before 1.22, the loop variable is shared across iterations, so all goroutines see the final value. Pass it as a function argument or use Go 1.22+ where the loop variable is per-iteration.',
      'Blocking the main goroutine trying to both send jobs and receive results on unbuffered channels — this deadlocks. Either buffer the channels or use separate goroutines for producing and consuming.',
      'Not handling panics inside workers — a panic in one worker kills the entire program. Use recover() in a deferred function inside each worker to catch panics, log them, and continue processing remaining jobs.',
      'Using a single shared slice to collect results from multiple workers without synchronization — this is a data race. Either send results through a channel or protect the slice with a mutex. The channel approach is more idiomatic.',
      'Setting the pool size too large for database-backed work — if you have 100 workers all hitting a database with a connection pool of 10, 90 workers are just waiting for connections. Match your worker pool size to the downstream resource capacity.',
      'Not draining the results channel — if the consumer stops reading results early (say, after finding the first error), workers will block trying to send results, causing a goroutine leak. Either drain the channel fully or use a context to cancel remaining workers.',
    ],
  },

  'waitgroups': {
    explanation: `Imagine you're a team lead who sends five people off to do tasks. You need to know when *everyone* is back before you move on. That's \`sync.WaitGroup\` — Go's built-in "are we done yet?" counter.

## The Three Magic Methods

A **WaitGroup** is really just a thread-safe counter with three methods:

- \`Add(n)\` — "I'm sending n people out to work"
- \`Done()\` — "One person just finished" (same as \`Add(-1)\`)
- \`Wait()\` — "I'll sit here until the counter hits zero"

The typical flow: call \`Add(1)\` before launching each goroutine, \`defer wg.Done()\` inside the goroutine, and \`wg.Wait()\` in the parent to block until everyone's done.

## Why Add() Goes *Before* the go Statement

This one's subtle but critical. If you call \`Add(1)\` *inside* the goroutine, there's a race: the parent might call \`Wait()\` before the goroutine even starts, and \`Wait()\` sees a counter of zero and says "cool, we're done!" — while work hasn't even begun.

> Always call \`wg.Add(1)\` **before** the \`go\` keyword. This guarantees the counter is incremented before \`Wait()\` could ever see it.

## When to Use WaitGroup

WaitGroup is perfect when you need to **fan out work and wait for completion** without collecting results. It lives on the "share memory" side of Go's concurrency spectrum — it uses internal atomics and a semaphore under the hood.

If you need to collect **results or errors** from your goroutines, check out \`errgroup.Group\` from \`golang.org/x/sync\`. It wraps WaitGroup with error handling and context cancellation — basically WaitGroup with superpowers.

## Don't Copy That WaitGroup

A WaitGroup **must not be copied** after first use. Always pass it to functions as a pointer (\`*sync.WaitGroup\`), never by value. A copy gets its own independent counter, and \`Done()\` on the copy never decrements the original. The \`go vet\` tool will catch you if you slip up.`,

    realWorld: [
      {
        title: 'Parallel health checks at startup',
        description: 'A microservice needs to verify that all its dependencies (database, Redis, message broker, external APIs) are reachable before accepting traffic. Each health check runs as a goroutine, and a WaitGroup ensures the service waits for all checks to complete. If any check fails, the service logs the failure and exits with a non-zero code rather than starting in a degraded state.',
      },
      {
        title: 'Fan-out data processing',
        description: 'A report generation service splits a large dataset into chunks and processes each chunk in a separate goroutine. A WaitGroup tracks all the chunk-processing goroutines. Once all chunks are processed, the main goroutine merges the partial results into the final report. This is common in ETL pipelines, log analyzers, and batch processing systems.',
      },
      {
        title: 'Graceful HTTP server shutdown',
        description: 'When a server receives SIGTERM, it stops accepting new connections but needs to wait for in-flight requests to complete. A WaitGroup is incremented when a request starts and decremented when it finishes. The shutdown handler calls Wait() with a timeout to give in-flight requests time to complete before forcefully terminating. The standard http.Server.Shutdown does this internally.',
      },
    ],

    patterns: [
      {
        name: 'Basic WaitGroup pattern',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n    "time"\n)\n\nfunc main() {\n    var wg sync.WaitGroup\n\n    for i := 1; i <= 5; i++ {\n        wg.Add(1)\n        go func(id int) {\n            defer wg.Done()\n            fmt.Printf("goroutine %d starting\\n", id)\n            time.Sleep(time.Duration(id) * 100 * time.Millisecond)\n            fmt.Printf("goroutine %d done\\n", id)\n        }(i)\n    }\n\n    wg.Wait()\n    fmt.Println("all goroutines finished")\n}`,
        description: 'The canonical WaitGroup usage. Add(1) is called before each goroutine launch. Each goroutine defers Done() to guarantee it runs even if the goroutine panics. Wait() blocks until the counter reaches zero. Note the loop variable is passed as a function argument to avoid closure capture issues in pre-Go 1.22.',
      },
      {
        name: 'Passing WaitGroup to functions',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\nfunc processItem(id int, wg *sync.WaitGroup) {\n    defer wg.Done()\n    fmt.Printf("processing item %d\\n", id)\n}\n\nfunc main() {\n    var wg sync.WaitGroup\n    items := []int{1, 2, 3, 4, 5}\n\n    for _, item := range items {\n        wg.Add(1)\n        go processItem(item, &wg)\n    }\n\n    wg.Wait()\n    fmt.Println("all items processed")\n}`,
        description: 'When workers are separate functions, pass the WaitGroup as a pointer. Passing by value copies the WaitGroup, causing the original counter to never decrement. The go vet tool catches this mistake. Always use *sync.WaitGroup in function signatures.',
      },
      {
        name: 'WaitGroup with error collection',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\nfunc main() {\n    var wg sync.WaitGroup\n    var mu sync.Mutex\n    var errs []error\n\n    urls := []string{"https://example.com", "https://invalid.test", "https://go.dev"}\n\n    for _, url := range urls {\n        wg.Add(1)\n        go func(u string) {\n            defer wg.Done()\n            // Simulate HTTP fetch\n            if u == "https://invalid.test" {\n                mu.Lock()\n                errs = append(errs, fmt.Errorf("failed to fetch %s", u))\n                mu.Unlock()\n                return\n            }\n            fmt.Printf("fetched %s\\n", u)\n        }(url)\n    }\n\n    wg.Wait()\n\n    if len(errs) > 0 {\n        fmt.Printf("%d errors occurred:\\n", len(errs))\n        for _, e := range errs {\n            fmt.Println(" -", e)\n        }\n    }\n}`,
        description: 'Collecting errors from concurrent goroutines requires a mutex-protected slice since WaitGroup alone does not propagate errors. For cleaner error handling, prefer errgroup.Group which combines WaitGroup semantics with first-error capture and context cancellation.',
      },
      {
        name: 'Using errgroup for WaitGroup with error handling',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n\n    "golang.org/x/sync/errgroup"\n)\n\nfunc main() {\n    g, ctx := errgroup.WithContext(context.Background())\n\n    urls := []string{"https://example.com", "https://go.dev", "https://invalid.test"}\n\n    for _, url := range urls {\n        u := url\n        g.Go(func() error {\n            // Check context before proceeding\n            select {\n            case <-ctx.Done():\n                return ctx.Err()\n            default:\n            }\n            if u == "https://invalid.test" {\n                return fmt.Errorf("fetch failed: %s", u)\n            }\n            fmt.Printf("fetched %s\\n", u)\n            return nil\n        })\n    }\n\n    if err := g.Wait(); err != nil {\n        fmt.Println("error:", err)\n    }\n}`,
        description: 'errgroup.Group is the production-grade alternative to WaitGroup when you need error handling. It automatically cancels the context when any goroutine returns an error, signaling other goroutines to stop. g.Wait() returns the first error encountered. You can also set concurrency limits with g.SetLimit(n).',
      },
    ],

    bestPractices: [
      'Always call wg.Add(1) before the go statement, never inside the goroutine. If Add is called inside the goroutine, the launching goroutine might call Wait() before the new goroutine runs, causing Wait to return prematurely.',
      'Use defer wg.Done() as the first statement in every goroutine. This guarantees Done is called even if the goroutine panics, preventing Wait() from blocking forever.',
      'Pass WaitGroup by pointer (*sync.WaitGroup) when passing to functions. Passing by value creates a copy whose counter is independent from the original, so Done() on the copy never decrements the original.',
      'Prefer errgroup.Group from golang.org/x/sync/errgroup when goroutines can fail. It wraps WaitGroup with automatic error capture and context cancellation, reducing boilerplate and eliminating the need for a separate error-collecting mutex.',
      'Do not reuse a WaitGroup before the previous Wait() has returned. The internal counter must reach zero before Add is called again for a new batch of work. Reusing prematurely causes undefined behavior.',
      'Use wg.Add(n) with the total count before launching all goroutines when the count is known upfront. This is cleaner than calling Add(1) in each loop iteration and has the same effect.',
      'Combine WaitGroup with context.Context for cancellable work. Pass a cancelable context to goroutines so they can exit early when the work is no longer needed, while WaitGroup still tracks their completion.',
      'Avoid nesting WaitGroups deeply. If you find yourself with WaitGroups inside WaitGroups, consider restructuring with a pipeline pattern or using errgroup which handles hierarchical concurrency more cleanly.',
    ],

    mistakes: [
      'Calling wg.Add(1) inside the goroutine instead of before the go statement — this creates a race condition where Wait() can return before all goroutines have registered themselves, causing the program to proceed while work is still in progress.',
      'Passing WaitGroup by value instead of pointer — this silently copies the WaitGroup. The goroutine calls Done() on its copy, which never affects the original. Wait() on the original blocks forever. The go vet tool detects this.',
      'Forgetting to call Done() — if any goroutine path skips Done(), the counter never reaches zero and Wait() blocks forever, hanging the program. Always use defer wg.Done() to guarantee execution.',
      'Calling Wait() and Add() concurrently when the counter is zero — the WaitGroup documentation states that if the counter is zero, Add must happen-before Wait. Calling them concurrently when the counter might be zero causes a panic. This typically happens when trying to reuse a WaitGroup too eagerly.',
      'Using WaitGroup when you need results or errors — WaitGroup only signals completion, it does not transport data. If you need to collect results from goroutines, use channels or errgroup. Using a shared slice without a mutex to collect results is a data race.',
      'Calling wg.Add with a negative number that makes the counter go below zero — this causes a panic: "sync: negative WaitGroup counter". This typically happens when Done() is called more times than Add(), indicating a logic error.',
      'Using time.Sleep instead of WaitGroup to wait for goroutines — this is fragile because you are guessing how long the work takes. Under load or on slow machines, the sleep may be too short. WaitGroup waits for the actual completion signal.',
      'Not recovering from panics inside goroutines tracked by WaitGroup — a panic in a goroutine crashes the entire program even if Done was deferred. Add a deferred recover() before the deferred Done() to catch and handle panics gracefully.',
      'Creating a WaitGroup per goroutine instead of sharing one — each goroutine having its own WaitGroup defeats the purpose. You need a single WaitGroup that all goroutines share so Wait() knows when all are done.',
    ],
  },

  'rate-limiting': {
    explanation: `Rate limiting is the bouncer at the club door — it controls how many requests get through and how fast. Without it, your services get trampled by traffic stampedes.

## The Simple Approach: Ticker-Based Limiting

The easiest way to rate-limit in Go is with \`time.NewTicker\`. It creates a channel that delivers a value at regular intervals. Receive from it before each operation, and boom — your requests are evenly spaced.

Want one request per 200ms? Create a ticker with a 200ms interval and \`<-limiter.C\` before each request. Simple, predictable, and a little rigid — this is a **fixed-rate limiter** that allows exactly one operation per tick.

> Use \`time.NewTicker\` (not \`time.Tick\`) in production code. \`time.Tick\` can never be stopped, which leaks a goroutine. Always \`defer ticker.Stop()\`.

## Bursty Limiting: The Token Bucket

Real traffic is bursty. A fixed-rate limiter makes users wait even when the system is idle. Enter the **token bucket algorithm**: imagine a bucket that holds tokens. A background process drops in a token at a steady rate. Each request grabs a token — if the bucket's empty, you wait.

In Go, you can model this with a **buffered channel**. The buffer size is your burst capacity. Pre-fill it for immediate burst, then refill with a ticker. This lets you handle traffic spikes gracefully while maintaining a steady average rate.

## The Production-Grade Solution: \`golang.org/x/time/rate\`

For serious work, use \`rate.NewLimiter\`. It implements a token bucket with nanosecond precision and three methods:

- \`Allow()\` — returns \`true\`/\`false\` immediately (great for HTTP middleware)
- \`Wait(ctx)\` — blocks until a token is available (great for background jobs)
- \`Reserve()\` — tells you *how long* to wait without blocking

Configure it with a rate (tokens per second) and a burst size. It's safe for concurrent use across goroutines.

## Distributed Rate Limiting

A single \`rate.Limiter\` only works within one process. If you have N instances each allowing 100 req/s, your downstream sees N * 100 req/s. For distributed limiting, you'll need Redis-backed solutions (sliding window or token bucket via Lua scripts). The local limiter still works great as a first line of defense.

## Rate Limiting != Concurrency Limiting

These are independent concerns! A **rate limiter** controls throughput (operations per second). A **worker pool** controls concurrency (simultaneous operations). You might allow 10 concurrent requests but only 5 per second. Many real systems need both.`,

    realWorld: [
      {
        title: 'External API client',
        description: 'When calling a third-party API with a rate limit of 100 requests per second, your Go HTTP client wraps each call with rate.Limiter.Wait(ctx). This prevents 429 Too Many Requests responses that could trigger exponential backoff and cascade into much slower throughput than the allowed rate. The burst parameter handles bursty traffic patterns while respecting the average rate.',
      },
      {
        title: 'HTTP middleware rate limiter',
        description: 'An API gateway applies per-client rate limiting using a map of rate.Limiter instances keyed by client IP or API key. Each incoming request looks up the client limiter, calls Allow(), and returns HTTP 429 if the limit is exceeded. A cleanup goroutine periodically removes limiters for clients that have not been seen recently to prevent memory growth.',
      },
      {
        title: 'Database query throttle',
        description: 'A background job processor queries a database to find work. Without rate limiting, it could issue hundreds of SELECT queries per second when the queue is empty, wasting database resources. A rate limiter ensures the polling query runs at most once per second during idle periods, while allowing bursts of processing when work is available.',
      },
    ],

    patterns: [
      {
        name: 'Simple rate limiting with time.Ticker',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    requests := make(chan int, 5)\n    for i := 1; i <= 5; i++ {\n        requests <- i\n    }\n    close(requests)\n\n    // Rate limit: 1 request per 200ms\n    limiter := time.NewTicker(200 * time.Millisecond)\n    defer limiter.Stop()\n\n    for req := range requests {\n        <-limiter.C // wait for tick\n        fmt.Println("request", req, time.Now().Format(\"15:04:05.000\"))\n    }\n}`,
        description: 'The simplest rate limiter. time.NewTicker sends a value on its channel at regular intervals. By receiving from the ticker before processing each request, operations are spaced evenly. Always defer Stop() on the ticker to prevent goroutine leaks. Use NewTicker instead of time.Tick in production code since time.Tick cannot be stopped.',
      },
      {
        name: 'Bursty rate limiting with buffered channel',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    requests := make(chan int, 10)\n    for i := 1; i <= 10; i++ {\n        requests <- i\n    }\n    close(requests)\n\n    // Bursty limiter: allows bursts of 3, then 1 per 200ms\n    burstyLimiter := make(chan time.Time, 3)\n\n    // Pre-fill burst capacity\n    for i := 0; i < 3; i++ {\n        burstyLimiter <- time.Now()\n    }\n\n    // Refill at steady rate\n    go func() {\n        for t := range time.NewTicker(200 * time.Millisecond).C {\n            burstyLimiter <- t\n        }\n    }()\n\n    for req := range requests {\n        <-burstyLimiter\n        fmt.Println("request", req, time.Now().Format(\"15:04:05.000\"))\n    }\n}`,
        description: 'A buffered channel acts as a token bucket. The buffer size (3) is the burst capacity. Pre-filling allows the first 3 requests to proceed immediately. The background goroutine refills one token per interval. This allows bursts followed by steady-state rate limiting.',
      },
      {
        name: 'Production rate limiting with golang.org/x/time/rate',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "time"\n\n    "golang.org/x/time/rate"\n)\n\nfunc main() {\n    // 5 events per second, burst of 10\n    limiter := rate.NewLimiter(rate.Limit(5), 10)\n\n    ctx := context.Background()\n\n    for i := 0; i < 20; i++ {\n        // Wait blocks until a token is available\n        if err := limiter.Wait(ctx); err != nil {\n            fmt.Println("rate limit error:", err)\n            return\n        }\n        fmt.Printf("request %d at %s\\n\", i, time.Now().Format(\"15:04:05.000\"))\n    }\n}`,
        description: 'rate.NewLimiter creates a token bucket with a steady rate and burst capacity. Wait(ctx) blocks until a token is available, respecting the context deadline. Use rate.Every(duration) as an alternative to specifying tokens per second — rate.Every(200*time.Millisecond) equals 5 per second.',
      },
      {
        name: 'Per-client rate limiting middleware',
        code: `package main\n\nimport (\n    "net/http"\n    "sync"\n\n    "golang.org/x/time/rate"\n)\n\ntype clientLimiter struct {\n    limiter  *rate.Limiter\n    lastSeen time.Time\n}\n\nvar (\n    mu      sync.Mutex\n    clients = make(map[string]*clientLimiter)\n)\n\nfunc getLimiter(ip string) *rate.Limiter {\n    mu.Lock()\n    defer mu.Unlock()\n\n    cl, exists := clients[ip]\n    if !exists {\n        limiter := rate.NewLimiter(rate.Limit(10), 20) // 10 req/s, burst 20\n        clients[ip] = &clientLimiter{limiter: limiter, lastSeen: time.Now()}\n        return limiter\n    }\n    cl.lastSeen = time.Now()\n    return cl.limiter\n}\n\nfunc rateLimitMiddleware(next http.Handler) http.Handler {\n    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n        limiter := getLimiter(r.RemoteAddr)\n        if !limiter.Allow() {\n            http.Error(w, \"rate limit exceeded\", http.StatusTooManyRequests)\n            return\n        }\n        next.ServeHTTP(w, r)\n    })\n}`,
        description: 'Per-client rate limiting using a map of rate.Limiter instances keyed by IP address. Allow() is used instead of Wait() because you want to immediately reject over-limit requests rather than queuing them. In production, add a cleanup goroutine to remove stale entries and prevent unbounded memory growth.',
      },
      {
        name: 'Rate limiter with Reserve for scheduling',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n\n    "golang.org/x/time/rate"\n)\n\nfunc main() {\n    limiter := rate.NewLimiter(rate.Every(100*time.Millisecond), 1)\n\n    for i := 0; i < 10; i++ {\n        r := limiter.Reserve()\n        if !r.OK() {\n            fmt.Println("rate limiter cannot provide token")\n            return\n        }\n        delay := r.Delay()\n        fmt.Printf("request %d: waiting %v\\n\", i, delay)\n        time.Sleep(delay)\n        fmt.Printf("request %d: executed at %s\\n\", i, time.Now().Format(\"15:04:05.000\"))\n    }\n}`,
        description: 'Reserve() returns a Reservation that tells you exactly how long to wait without blocking the goroutine. This is useful when you need to know the delay upfront for timeout decisions or logging. If the delay is too long, you can call r.Cancel() to return the token.',
      },
    ],

    bestPractices: [
      'Use golang.org/x/time/rate for production rate limiting. The manual ticker and buffered channel approaches are educational but lack features like burst configuration, reservation, and nanosecond precision that rate.Limiter provides.',
      'Choose the right method: Allow() for immediate accept/reject (HTTP middleware), Wait(ctx) for blocking until allowed (background jobs), Reserve() for scheduling with advance knowledge of delay.',
      'Always pass a context with a timeout or deadline to Wait(). Without a context deadline, Wait can block indefinitely if the rate is very low. Context cancellation lets callers control how long they are willing to wait.',
      'Use rate.Every(duration) instead of computing tokens per second manually. rate.Every(200*time.Millisecond) is clearer than rate.Limit(5) and less error-prone.',
      'Set burst size to at least 1. A burst of 0 means no requests are ever allowed. The burst should reflect your tolerance for request spikes — a higher burst absorbs traffic spikes better but allows short periods of high load.',
      'Clean up per-client limiters periodically. A map of limiters without cleanup grows unboundedly as new clients arrive. Run a background goroutine that removes entries not seen in the last few minutes.',
      'Use time.NewTicker instead of time.Tick in long-running code. time.Tick returns a channel but provides no way to stop the underlying ticker, causing a goroutine leak. NewTicker returns a *Ticker with a Stop() method.',
      'Combine rate limiting with circuit breakers for external service calls. Rate limiting controls your outbound request rate, while circuit breakers detect when the downstream service is failing and stop sending requests entirely.',
      'Log rate limit events with client identifiers so you can diagnose which clients are hitting limits and whether your limits are appropriately configured.',
      'For distributed rate limiting across multiple service instances, use Redis-backed solutions. A local rate.Limiter only limits within one process, so N instances each allowing 100 req/s means 100*N total.',
    ],

    mistakes: [
      'Using time.Tick in a function that returns — time.Tick creates a ticker that can never be stopped, leaking a goroutine and timer for the lifetime of the process. Use time.NewTicker and defer Stop() instead.',
      'Setting burst to 0 on rate.Limiter — a burst of 0 means the limiter never allows any events. The burst must be at least 1 for the limiter to function. This is a common source of confusion where all requests are rejected.',
      'Not checking the context error after Wait returns — if Wait returns because the context was canceled rather than a token becoming available, you should not proceed with the operation. Always check the returned error.',
      'Applying the same rate limiter instance to multiple independent resources — if you want to limit API calls to Service A at 10/s and Service B at 5/s, use separate rate.Limiter instances. A single shared limiter conflates unrelated rate limits.',
      'Forgetting that rate limiting and concurrency limiting are different concerns — a rate limiter controls throughput (operations per second), while a semaphore or worker pool controls concurrency (simultaneous operations). You often need both.',
      'Implementing per-client rate limiting without a cleanup mechanism — the clients map grows indefinitely as new IPs connect. In a public-facing service, this becomes a memory leak. Add a goroutine that periodically sweeps entries older than a threshold.',
      'Using a fixed-rate limiter when a token bucket is needed — a fixed-rate limiter (one request per interval) cannot handle legitimate traffic bursts. Most real APIs allow short bursts as long as the average rate is within limits. Use burst > 1 to accommodate this.',
      'Rate limiting on the wrong identifier — rate limiting by IP address fails behind load balancers where all requests appear from the same IP. Use X-Forwarded-For headers, API keys, or user IDs for more accurate client identification.',
      'Ignoring rate limiter overhead in hot paths — while rate.Limiter is efficient, calling it millions of times per second adds overhead. For extremely high-throughput paths, consider sampling or batch-checking rather than per-event limiting.',
    ],
  },

  'atomic-counters': {
    explanation: `Atomic operations are the ninjas of concurrency — they're fast, invisible, and get the job done in a single, indivisible move. No other goroutine can ever catch an atomic operation halfway through.

## What Makes Them "Atomic"?

The \`sync/atomic\` package provides low-level operations that execute as a **single, indivisible unit**. When you atomically increment a counter, no goroutine will ever see a half-updated value. This makes them safe for concurrent access **without mutexes** — and significantly faster for simple operations.

## The Classic API vs. The Modern API

The old-school function-based API (\`atomic.AddInt64\`, \`atomic.LoadInt64\`, etc.) works but is clunky — you pass pointers around, and alignment bugs on 32-bit platforms can cause panics.

**Go 1.19+ introduced typed wrappers** — and they're the way to go:

- \`atomic.Int64\` — methods: \`Add()\`, \`Load()\`, \`Store()\`, \`Swap()\`, \`CompareAndSwap()\`
- \`atomic.Bool\` — perfect for feature flags and shutdown signals
- \`atomic.Pointer[T]\` — lock-free pointer swaps (great for config reloading)

Zero value is ready to use. No initialization needed. No alignment footguns.

## The Four Core Operations

- **Add** — atomically increment/decrement a counter (single hardware instruction!)
- **Load** — read a value, guaranteed to see a complete, consistent snapshot
- **Store** — write a value atomically
- **CompareAndSwap (CAS)** — "if the value is still X, swap it to Y" — the building block for lock-free algorithms

## When to Use Atomics (and When Not To)

Atomics are perfect for **simple shared state**: counters, flags, status indicators, single-value caches.

They're *not* the right tool when you need to update multiple related fields consistently. If you need to read a value, compute something, and write it back as one operation, you need either a **mutex** or a **CAS loop**.

> Rule of thumb: if it's a single counter or flag, use atomics. If it's a struct with related fields, reach for a mutex or \`atomic.Pointer[T]\` to swap the whole struct at once.

## Memory Ordering

The typed wrappers provide **sequential consistency** — all goroutines agree on the order of atomic operations. For most application code, this is all you need. The Go memory model gets more nuanced for non-atomic accesses around atomic operations, but the typed wrappers keep things sane.`,

    realWorld: [
      {
        title: 'Request counter for metrics',
        description: 'An HTTP server increments an atomic counter for every request received. A separate goroutine periodically reads the counter (using Load) and reports it to a metrics system like Prometheus. Using an atomic counter instead of a mutex avoids lock contention on the hot path of every request, keeping latency low even under high throughput.',
      },
      {
        title: 'Feature flag toggle',
        description: 'A configuration system uses atomic.Bool to store feature flag state. A background goroutine polls the configuration service and calls Store(newValue) when a flag changes. Request handlers call Load() to check the flag. Atomic access ensures handlers always see a complete bool value without needing a mutex on every request.',
      },
      {
        title: 'Connection pool statistics',
        description: 'A database connection pool tracks active connections, idle connections, and total connections created using atomic counters. These are incremented and decremented as connections are acquired, released, and created. Monitoring systems read these counters without locking, providing real-time visibility into pool utilization without impacting connection acquisition latency.',
      },
    ],

    patterns: [
      {
        name: 'Typed atomic counter (Go 1.19+)',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n    "sync/atomic"\n)\n\nfunc main() {\n    var counter atomic.Int64\n    var wg sync.WaitGroup\n\n    for i := 0; i < 1000; i++ {\n        wg.Add(1)\n        go func() {\n            defer wg.Done()\n            counter.Add(1)\n        }()\n    }\n\n    wg.Wait()\n    fmt.Println("final count:", counter.Load()) // always 1000\n}`,
        description: 'The modern way to use atomic counters in Go 1.19+. atomic.Int64 is a struct with Add, Load, Store, Swap, and CompareAndSwap methods. No pointer arithmetic, no alignment concerns. The zero value is ready to use.',
      },
      {
        name: 'Classic atomic functions (pre-1.19 style)',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n    "sync/atomic"\n)\n\nfunc main() {\n    var counter int64\n    var wg sync.WaitGroup\n\n    for i := 0; i < 1000; i++ {\n        wg.Add(1)\n        go func() {\n            defer wg.Done()\n            atomic.AddInt64(&counter, 1)\n        }()\n    }\n\n    wg.Wait()\n    fmt.Println("final count:", atomic.LoadInt64(&counter))\n}`,
        description: 'The older function-based API. You pass a pointer to the value. This still works but the typed wrappers (atomic.Int64) are preferred in new code because they prevent misuse and are more readable.',
      },
      {
        name: 'Atomic Bool for shutdown flag',
        code: `package main\n\nimport (\n    "fmt"\n    "sync/atomic"\n    "time"\n)\n\nfunc main() {\n    var shutdown atomic.Bool\n\n    // Worker goroutine\n    go func() {\n        for !shutdown.Load() {\n            fmt.Println("working...")\n            time.Sleep(200 * time.Millisecond)\n        }\n        fmt.Println("worker stopped")\n    }()\n\n    time.Sleep(1 * time.Second)\n    shutdown.Store(true)\n    time.Sleep(300 * time.Millisecond) // let worker notice\n    fmt.Println("main done")\n}`,
        description: 'atomic.Bool provides a thread-safe boolean flag. Common uses include shutdown signals, feature toggles, and initialization-once flags. The zero value is false and ready to use without initialization.',
      },
      {
        name: 'CompareAndSwap for lock-free updates',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n    "sync/atomic"\n)\n\nfunc main() {\n    var maxSeen atomic.Int64\n    var wg sync.WaitGroup\n\n    values := []int64{42, 17, 99, 3, 88, 101, 55}\n\n    for _, v := range values {\n        wg.Add(1)\n        go func(val int64) {\n            defer wg.Done()\n            for {\n                current := maxSeen.Load()\n                if val <= current {\n                    return // not a new max\n                }\n                if maxSeen.CompareAndSwap(current, val) {\n                    return // successfully updated\n                }\n                // CAS failed, another goroutine updated; retry\n            }\n        }(v)\n    }\n\n    wg.Wait()\n    fmt.Println("maximum value seen:", maxSeen.Load()) // 101\n}`,
        description: 'CompareAndSwap (CAS) atomically updates a value only if it still equals the expected value. If another goroutine changed it, CAS returns false and you retry with the new value. This CAS loop pattern enables lock-free algorithms for operations more complex than simple addition.',
      },
      {
        name: 'atomic.Pointer for lock-free config reload',
        code: `package main\n\nimport (\n    "fmt"\n    "sync/atomic"\n    "time"\n)\n\ntype Config struct {\n    MaxConns int\n    Timeout  time.Duration\n    Debug    bool\n}\n\nfunc main() {\n    var configPtr atomic.Pointer[Config]\n\n    // Set initial config\n    initial := &Config{MaxConns: 10, Timeout: 5 * time.Second, Debug: false}\n    configPtr.Store(initial)\n\n    // Simulate config reload\n    go func() {\n        time.Sleep(500 * time.Millisecond)\n        newCfg := &Config{MaxConns: 20, Timeout: 10 * time.Second, Debug: true}\n        configPtr.Store(newCfg)\n        fmt.Println("config reloaded")\n    }()\n\n    // Readers always get a consistent snapshot\n    for i := 0; i < 5; i++ {\n        cfg := configPtr.Load()\n        fmt.Printf("maxConns=%d timeout=%v debug=%v\\n\", cfg.MaxConns, cfg.Timeout, cfg.Debug)\n        time.Sleep(200 * time.Millisecond)\n    }\n}`,
        description: 'atomic.Pointer[T] (Go 1.19+) provides lock-free access to a pointer to any type. Writers store a pointer to a new config struct, readers load the current pointer. Each reader gets a consistent snapshot because the entire struct is replaced atomically. The old struct is garbage collected when no readers reference it.',
      },
    ],

    bestPractices: [
      'Use the typed wrappers (atomic.Int64, atomic.Bool, atomic.Pointer[T]) instead of the function-based API. They are safer, more readable, and prevent alignment bugs that can cause panics on 32-bit architectures.',
      'Use atomics for simple shared state only: counters, flags, and single-value caches. For complex state that requires reading multiple fields, computing, and writing back, use a mutex instead.',
      'Prefer atomic.Int64.Add for counters over a CAS loop. Add is a single hardware instruction on most architectures and cannot fail, while CAS loops add complexity and can spin under contention.',
      'Use atomic.Pointer[T] for lock-free configuration reloading. Store a pointer to an immutable config struct. Readers load the pointer and use the struct without locks. Writers create a new struct and store the pointer.',
      'Never mix atomic and non-atomic access to the same variable. If any goroutine uses atomic operations on a variable, all goroutines must use atomic operations. Mixing causes data races that the race detector will catch.',
      'Use the race detector (go test -race) to verify your atomic usage is correct. The race detector understands atomic operations and will flag non-atomic accesses to variables that are also accessed atomically.',
      'Document why you chose atomics over a mutex. Atomics are an optimization, and premature optimization obscures code. If the performance difference does not matter, a mutex with a clear critical section is easier to understand and maintain.',
      'Remember that atomic.Value can store any type but requires type assertions on Load. For type safety, prefer atomic.Pointer[T] (Go 1.19+) which returns *T directly from Load without assertion.',
    ],

    mistakes: [
      'Using regular variable access instead of atomic operations for shared state — incrementing a plain int64 from multiple goroutines is a data race. The value can be corrupted, updates can be lost, and the race detector will flag it. Use atomic.Int64.Add or a mutex.',
      'Mixing atomic and non-atomic reads/writes on the same variable — if one goroutine uses atomic.StoreInt64 but another reads the variable directly, it is still a data race. All accesses must be atomic.',
      'Using atomics for multi-field updates that must be consistent — if you need to update both "count" and "sum" atomically, two separate atomic operations are not sufficient because another goroutine could read between them. Use a mutex or atomic.Pointer to a struct.',
      'Forgetting alignment requirements with the function API on 32-bit platforms — atomic.AddInt64 requires the int64 to be 8-byte aligned. On 32-bit architectures, struct fields may not be naturally aligned, causing a panic. The typed wrappers (atomic.Int64) handle alignment automatically.',
      'Using CompareAndSwap without a retry loop — CAS can fail spuriously when another goroutine updates the value between your Load and CAS. Without a loop, you silently drop the update. Always wrap CAS in a for loop that retries on failure.',
      'Decrementing an unsigned atomic counter below zero — atomic.Uint64.Add with a negative delta (via two\'s complement) wraps around to a huge number instead of going negative. If you need to decrement, ensure the counter is above zero first, or use a signed atomic.',
      'Using atomic.Value.Store with different concrete types across calls — atomic.Value panics if you store a value of a different type than the first Store call. The type is locked on first use. Use atomic.Pointer[T] for type-safe pointer storage.',
      'Assuming atomics are always faster than mutexes — under high contention, CAS loops can spin wastefully while a mutex would put waiting goroutines to sleep. For counters, atomics are faster. For complex critical sections, mutexes are often better.',
      'Modifying data pointed to by an atomic.Pointer after storing it — the pointer is stored atomically, but the data it points to is not protected. If you modify the struct after Store, readers may see partially-updated data. Always create a new struct and store a pointer to it, treating the stored data as immutable.',
    ],
  },

  'mutexes': {
    explanation: `A mutex is like a bathroom lock — only one person can be inside at a time. Everyone else waits their turn. Simple concept, essential tool.

## How It Works

\`sync.Mutex\` gives you two methods: \`Lock()\` and \`Unlock()\`. When a goroutine calls \`Lock()\`, it either grabs the lock instantly (nobody's in there) or blocks until the current holder calls \`Unlock()\`. The code between Lock and Unlock is called the **critical section** — only one goroutine runs it at a time.

> **The golden rule:** Always \`defer mu.Unlock()\` immediately after \`Lock()\`. This guarantees the lock is released even if your code panics. No exceptions.

## RWMutex: The Smart Upgrade

\`sync.RWMutex\` distinguishes between **readers** and **writers**:

- Multiple goroutines can hold **read locks** simultaneously (\`RLock()\`/\`RUnlock()\`)
- A **write lock** (\`Lock()\`/\`Unlock()\`) is exclusive — no readers or other writers allowed

This is a big win when reads vastly outnumber writes. Think: a config map read by every request but updated every few minutes, or a cache queried thousands of times per second but refreshed periodically.

## Mutexes Are Not "Bad Go"

You've probably heard "don't communicate by sharing memory." That doesn't mean mutexes are wrong! It means prefer channels when they naturally fit. Mutexes are the *right* choice for shared data structures with quick read/write operations — like an in-memory cache backed by a \`map\`.

## The Deadlock Trap: Lock Ordering

When locking **multiple mutexes**, always acquire them in the same order. If goroutine A locks X then Y, while goroutine B locks Y then X — deadlock. Each one's waiting for the other, forever.

> If you find yourself juggling multiple locks, consider whether the design could be simplified with a single lock or a channel-based approach.

## Quick Facts

- **Zero value is ready to use** — no initialization needed
- **Never copy a Mutex** after first use (pass by pointer, embed in structs passed by pointer)
- \`go vet\` catches accidental copies
- \`sync.Mutex\` is **not reentrant** — locking it twice from the same goroutine deadlocks`,

    realWorld: [
      {
        title: 'In-memory cache with concurrent access',
        description: 'A web service maintains a map of cached API responses. Request handlers read from the cache concurrently, and a background goroutine periodically refreshes entries. sync.RWMutex protects the map: handlers use RLock for reads, the refresher uses Lock for writes. This avoids the "concurrent map read and map write" panic that Go raises on unprotected map access.',
      },
      {
        title: 'Connection pool management',
        description: 'A custom connection pool uses a mutex to protect its internal slice of available connections and its bookkeeping counters (active count, idle count). Acquire() locks the mutex, checks for an idle connection, updates counters, and returns the connection. Release() locks the mutex, puts the connection back in the idle slice, and updates counters. The critical section is fast (no I/O), so lock contention is low.',
      },
      {
        title: 'Metrics aggregation',
        description: 'A metrics collector aggregates histogram buckets, counters, and gauges across multiple goroutines. Each metric type has its own mutex, allowing independent concurrent updates to different metric types. When the metrics endpoint is scraped, it acquires read locks on all metric types to produce a consistent snapshot for the Prometheus scraper.',
      },
    ],

    patterns: [
      {
        name: 'Basic Mutex with defer Unlock',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\ntype SafeCounter struct {\n    mu sync.Mutex\n    v  map[string]int\n}\n\nfunc (c *SafeCounter) Inc(key string) {\n    c.mu.Lock()\n    defer c.mu.Unlock()\n    c.v[key]++\n}\n\nfunc (c *SafeCounter) Get(key string) int {\n    c.mu.Lock()\n    defer c.mu.Unlock()\n    return c.v[key]\n}\n\nfunc main() {\n    c := SafeCounter{v: make(map[string]int)}\n    var wg sync.WaitGroup\n\n    for i := 0; i < 1000; i++ {\n        wg.Add(1)\n        go func() {\n            defer wg.Done()\n            c.Inc("somekey")\n        }()\n    }\n\n    wg.Wait()\n    fmt.Println("count:", c.Get("somekey")) // always 1000\n}`,
        description: 'The canonical mutex pattern. The mutex is embedded in the struct alongside the data it protects. Always use defer mu.Unlock() immediately after Lock() to guarantee the lock is released even if the function panics. The mutex is unexported (lowercase mu) because it is an implementation detail.',
      },
      {
        name: 'RWMutex for read-heavy workloads',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n    "time"\n)\n\ntype Cache struct {\n    mu    sync.RWMutex\n    items map[string]string\n}\n\nfunc (c *Cache) Get(key string) (string, bool) {\n    c.mu.RLock()\n    defer c.mu.RUnlock()\n    val, ok := c.items[key]\n    return val, ok\n}\n\nfunc (c *Cache) Set(key, value string) {\n    c.mu.Lock()\n    defer c.mu.Unlock()\n    c.items[key] = value\n}\n\nfunc main() {\n    cache := &Cache{items: make(map[string]string)}\n    cache.Set("greeting", "hello")\n\n    var wg sync.WaitGroup\n    // Many concurrent readers\n    for i := 0; i < 100; i++ {\n        wg.Add(1)\n        go func() {\n            defer wg.Done()\n            val, _ := cache.Get("greeting")\n            _ = val\n        }()\n    }\n\n    // Occasional writer\n    wg.Add(1)\n    go func() {\n        defer wg.Done()\n        time.Sleep(10 * time.Millisecond)\n        cache.Set("greeting", "updated")\n    }()\n\n    wg.Wait()\n    val, _ := cache.Get("greeting")\n    fmt.Println("final:", val)\n}`,
        description: 'RWMutex allows multiple concurrent readers (RLock) but exclusive writers (Lock). Use this when reads significantly outnumber writes. If your workload is 95% reads and 5% writes, RWMutex provides much better throughput than a plain Mutex since readers do not block each other.',
      },
      {
        name: 'Mutex with method-level locking',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\ntype Account struct {\n    mu      sync.Mutex\n    balance int64\n}\n\nfunc (a *Account) Deposit(amount int64) {\n    a.mu.Lock()\n    defer a.mu.Unlock()\n    a.balance += amount\n}\n\nfunc (a *Account) Withdraw(amount int64) error {\n    a.mu.Lock()\n    defer a.mu.Unlock()\n    if a.balance < amount {\n        return fmt.Errorf("insufficient funds: have %d, need %d", a.balance, amount)\n    }\n    a.balance -= amount\n    return nil\n}\n\nfunc (a *Account) Balance() int64 {\n    a.mu.Lock()\n    defer a.mu.Unlock()\n    return a.balance\n}\n\nfunc Transfer(from, to *Account, amount int64) error {\n    // Always lock in consistent order to avoid deadlock\n    // Use pointer address as a tiebreaker for ordering\n    first, second := from, to\n    if uintptr(unsafe.Pointer(from)) > uintptr(unsafe.Pointer(to)) {\n        first, second = to, from\n    }\n    first.mu.Lock()\n    defer first.mu.Unlock()\n    second.mu.Lock()\n    defer second.mu.Unlock()\n\n    if from.balance < amount {\n        return fmt.Errorf("insufficient funds")\n    }\n    from.balance -= amount\n    to.balance += amount\n    return nil\n}`,
        description: 'When a function needs to lock two mutexes, always acquire them in a consistent global order to prevent deadlock. Here, pointer addresses provide a deterministic ordering. Without consistent ordering, two concurrent Transfer calls (A to B and B to A) can deadlock.',
      },
      {
        name: 'Protecting a map with sync.Map alternative',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\nfunc main() {\n    // Option 1: Manual mutex + map (preferred for most cases)\n    var mu sync.RWMutex\n    m := make(map[string]int)\n\n    var wg sync.WaitGroup\n    for i := 0; i < 10; i++ {\n        wg.Add(1)\n        go func(n int) {\n            defer wg.Done()\n            key := fmt.Sprintf("key%d", n%3)\n            mu.Lock()\n            m[key] = n\n            mu.Unlock()\n        }(i)\n    }\n    wg.Wait()\n\n    mu.RLock()\n    for k, v := range m {\n        fmt.Printf("%s = %d\\n\", k, v)\n    }\n    mu.RUnlock()\n\n    // Option 2: sync.Map (for specific use cases)\n    var sm sync.Map\n    sm.Store("key1", 42)\n    val, ok := sm.Load("key1")\n    if ok {\n        fmt.Println("sync.Map value:", val.(int))\n    }\n}`,
        description: 'For most concurrent maps, a mutex-protected regular map is preferred because it is type-safe and well-understood. sync.Map is only better in two specific scenarios: when keys are mostly written once and read many times, or when multiple goroutines read/write disjoint key sets. sync.Map uses interface{} types, losing compile-time type safety.',
      },
    ],

    bestPractices: [
      'Always defer mu.Unlock() immediately after mu.Lock(). This prevents deadlocks from early returns, panics, or forgotten Unlock calls. The one-line gap between Lock and defer Unlock makes the pattern visually scannable.',
      'Keep critical sections as short as possible. Only hold the lock while accessing shared state. Compute derived values, format strings, and perform I/O outside the lock. Long critical sections increase contention and reduce concurrency.',
      'Embed the mutex in the struct it protects and keep both unexported. This makes the relationship between the lock and the data clear. Name the field "mu" by convention: type Cache struct { mu sync.Mutex; items map[string]string }.',
      'Use RWMutex only when reads significantly outnumber writes (10:1 or more). RWMutex has higher overhead than Mutex per operation due to its more complex state tracking. For balanced read/write workloads, a plain Mutex is often faster.',
      'When locking multiple mutexes, always acquire them in the same global order to prevent deadlocks. Document the expected order in comments. Consider whether the design can be simplified to use a single lock.',
      'Never hold a mutex while performing blocking I/O (network calls, disk reads). Other goroutines waiting for the lock will be blocked for the duration of the I/O. Fetch the data first, then lock the mutex to update shared state.',
      'Use go vet and the race detector (go test -race) to catch mutex issues. The race detector finds data races at runtime, including cases where you forgot to lock before accessing shared state.',
      'Consider whether channels would be a cleaner solution. If the protected state is logically "owned" by one goroutine and others send requests to it, the stateful goroutine pattern (channel-based) avoids mutexes entirely and is often easier to reason about.',
      'Never copy a Mutex or RWMutex after first use. Embedding in a struct that is passed by value copies the mutex, breaking its internal state. Always use pointer receivers and pass structs by pointer.',
      'Avoid recursive locking — sync.Mutex is not reentrant. If a method that holds the lock calls another method that also tries to lock the same mutex, it deadlocks. Extract the shared logic into an unexported method that assumes the lock is held.',
    ],

    mistakes: [
      'Forgetting to unlock — if any code path exits without calling Unlock(), all future Lock() calls on that mutex block forever. This is the most common mutex bug and is prevented by always using defer mu.Unlock() immediately after Lock().',
      'Locking multiple mutexes in inconsistent order — if goroutine 1 locks A then B, and goroutine 2 locks B then A, they deadlock. This is subtle because it only happens under specific timing. Always acquire locks in a globally consistent order.',
      'Holding a lock during I/O or expensive operations — locking a mutex while making an HTTP call means all other goroutines waiting for that lock are blocked for the entire network round trip. Lock only around the shared state access, not around the work.',
      'Copying a mutex by passing a struct by value — the copied mutex has independent state, so locking the copy does not protect the original. The go vet tool reports "copies lock value" for this. Use pointer receivers and pass by pointer.',
      'Using RWMutex when writes are frequent — RWMutex has higher per-operation overhead than Mutex. If writes are more than about 10% of operations, a plain Mutex is often faster due to lower bookkeeping cost.',
      'Calling RUnlock on a Mutex or Unlock on an RLock — sync.Mutex does not have RLock/RUnlock. Confusing Mutex and RWMutex methods causes compile errors at best, or calling Unlock without a preceding Lock, which panics.',
      'Attempting recursive locking — sync.Mutex is not reentrant. A goroutine that calls Lock on a mutex it already holds will deadlock. Restructure code so that internal methods assume the lock is already held and do not re-acquire it.',
      'Using a global mutex for unrelated data — a single mutex protecting multiple unrelated data structures serializes all access unnecessarily. Use separate mutexes for independent data to allow concurrent access to different resources.',
      'Locking inside a loop that should lock once — locking and unlocking a mutex on every iteration of a tight loop adds significant overhead. If the entire loop operates on shared state, lock once before the loop and unlock after.',
      'Not protecting reads — reading shared state without holding the lock is a data race even if all writes are locked. On modern CPUs, concurrent reads and writes to non-atomic values can produce torn (partially updated) values.',
    ],
  },

  'stateful-goroutines': {
    explanation: `What if instead of a bunch of people fighting over a whiteboard (mutex), you had one dedicated person who *owns* the whiteboard and everyone else just sends them sticky notes? That's the stateful goroutine pattern — and it's peak Go.

## The Big Idea

Instead of protecting shared state with locks, you give **one goroutine exclusive ownership** of the state. Other goroutines communicate with it by sending requests through channels and receiving responses. The state goroutine processes requests one at a time in a \`select\` loop. Since only one goroutine ever touches the data, there are **zero data races** — no mutex needed.

> This is Go's "share memory by communicating" philosophy in its purest form. It's similar to the Actor model in Erlang or the event loop in Node.js.

## The Three Ingredients

- **Request/response types** — structs that include a response channel so the state goroutine knows where to send the answer
- **The state goroutine** — runs an infinite \`select\` loop, reads/modifies its private state, sends results back on the response channel
- **Client goroutines** — create a request with an embedded response channel, send it, and wait for the reply

The state goroutine's code reads like normal, sequential, single-threaded code. No lock ordering. No deadlocks. No race conditions.

## The Tradeoff

Every interaction requires creating a request struct, sending it through a channel, and receiving the response. That's more overhead than a simple \`mu.Lock()\` / \`mu.Unlock()\` pair.

**Use stateful goroutines when:**
- State operations are complex (multi-step transactions, state machines)
- You need a built-in event loop with timers and cleanup
- Reasoning about lock ordering is getting hairy

**Use mutexes/atomics when:**
- It's a simple counter or cache
- You need raw speed over elegance

## Scaling With Sharding

The pattern scales by **sharding** state across multiple goroutines — for example, routing keys by first character to one of 26 state goroutines. Each shard is independently sequential, eliminating contention between them. This is how some high-performance Go systems hit millions of ops/sec without a single lock.

## Natural State Machines

Stateful goroutines are a perfect fit for **state machines**. Each state is a case in the \`select\`, transitions happen by processing messages, and the whole thing is easy to test — just send a sequence of messages and verify the transitions.`,

    realWorld: [
      {
        title: 'Session manager in a web server',
        description: 'A session manager goroutine owns a map of session ID to session data. HTTP handlers send lookup requests (session ID plus response channel) to get session data, and update requests to modify sessions. The session goroutine processes these sequentially, eliminating race conditions. It also runs a periodic cleanup sweep inside its select loop using a time.Ticker to expire old sessions.',
      },
      {
        title: 'Game state coordinator',
        description: 'A multiplayer game server has a goroutine that owns the game state (player positions, scores, inventory). Player action messages arrive on a channel, and the state goroutine validates each action, updates the state, and broadcasts the result to all connected players. This sequential processing ensures game state consistency without any locking, and the event loop naturally serializes conflicting actions.',
      },
      {
        title: 'Rate limiter with dynamic configuration',
        description: 'A rate limiting goroutine owns token buckets for each client. Request goroutines send "check if allowed" messages and receive true/false responses. An admin goroutine sends configuration update messages to change rate limits for specific clients. Because all state mutations happen inside one goroutine, there is no race between configuration changes and rate limit checks.',
      },
    ],

    patterns: [
      {
        name: 'Basic stateful goroutine',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\ntype readReq struct {\n    key  string\n    resp chan int\n}\n\ntype writeReq struct {\n    key  string\n    val  int\n    resp chan bool\n}\n\nfunc stateManager(reads <-chan readReq, writes <-chan writeReq) {\n    state := make(map[string]int) // private state, no mutex needed\n    for {\n        select {\n        case r := <-reads:\n            r.resp <- state[r.key]\n        case w := <-writes:\n            state[w.key] = w.val\n            w.resp <- true\n        }\n    }\n}\n\nfunc main() {\n    reads := make(chan readReq)\n    writes := make(chan writeReq)\n\n    go stateManager(reads, writes)\n\n    var wg sync.WaitGroup\n\n    // 10 writers\n    for i := 0; i < 10; i++ {\n        wg.Add(1)\n        go func(n int) {\n            defer wg.Done()\n            resp := make(chan bool)\n            writes <- writeReq{key: \"count\", val: n, resp: resp}\n            <-resp\n        }(i)\n    }\n\n    wg.Wait()\n\n    // Read final value\n    resp := make(chan int)\n    reads <- readReq{key: \"count\", resp: resp}\n    fmt.Println(\"final value:\", <-resp)\n}`,
        description: 'The foundational pattern. Each request type includes a response channel for the caller to receive the answer. The stateManager goroutine owns the state exclusively and processes requests sequentially in a select loop. No mutex is needed because only one goroutine accesses the state.',
      },
      {
        name: 'Stateful goroutine with shutdown',
        code: `package main\n\nimport (\n    "fmt"\n)\n\ntype command struct {\n    action string\n    key    string\n    value  int\n    result chan interface{}\n}\n\ntype Store struct {\n    cmds chan command\n    done chan struct{}\n}\n\nfunc NewStore() *Store {\n    s := &Store{\n        cmds: make(chan command),\n        done: make(chan struct{}),\n    }\n    go s.run()\n    return s\n}\n\nfunc (s *Store) run() {\n    data := make(map[string]int)\n    for {\n        select {\n        case cmd := <-s.cmds:\n            switch cmd.action {\n            case \"get\":\n                cmd.result <- data[cmd.key]\n            case \"set\":\n                data[cmd.key] = cmd.value\n                cmd.result <- true\n            case \"keys\":\n                keys := make([]string, 0, len(data))\n                for k := range data {\n                    keys = append(keys, k)\n                }\n                cmd.result <- keys\n            }\n        case <-s.done:\n            return\n        }\n    }\n}\n\nfunc (s *Store) Get(key string) int {\n    result := make(chan interface{})\n    s.cmds <- command{action: \"get\", key: key, result: result}\n    return (<-result).(int)\n}\n\nfunc (s *Store) Set(key string, value int) {\n    result := make(chan interface{})\n    s.cmds <- command{action: \"set\", key: key, value: value, result: result}\n    <-result\n}\n\nfunc (s *Store) Close() {\n    close(s.done)\n}\n\nfunc main() {\n    store := NewStore()\n    defer store.Close()\n\n    store.Set(\"x\", 42)\n    store.Set(\"y\", 99)\n    fmt.Println(\"x =\", store.Get(\"x\"))\n    fmt.Println(\"y =\", store.Get(\"y\"))\n}`,
        description: 'A production-ready stateful goroutine wrapped in a clean API. The Store type hides the channel-based communication behind Get/Set methods. A done channel enables graceful shutdown. Callers use the Store like a normal Go type without knowing it is channel-based internally.',
      },
      {
        name: 'Mutex vs stateful goroutine comparison',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\n// Approach 1: Mutex-based\ntype MutexCache struct {\n    mu    sync.RWMutex\n    items map[string]string\n}\n\nfunc (c *MutexCache) Get(key string) string {\n    c.mu.RLock()\n    defer c.mu.RUnlock()\n    return c.items[key]\n}\n\nfunc (c *MutexCache) Set(key, val string) {\n    c.mu.Lock()\n    defer c.mu.Unlock()\n    c.items[key] = val\n}\n\n// Approach 2: Stateful goroutine\ntype ChannelCache struct {\n    getCh chan getReq\n    setCh chan setReq\n}\n\ntype getReq struct {\n    key  string\n    resp chan string\n}\ntype setReq struct {\n    key, val string\n    resp     chan struct{}\n}\n\nfunc NewChannelCache() *ChannelCache {\n    c := &ChannelCache{\n        getCh: make(chan getReq),\n        setCh: make(chan setReq),\n    }\n    go func() {\n        items := make(map[string]string)\n        for {\n            select {\n            case r := <-c.getCh:\n                r.resp <- items[r.key]\n            case r := <-c.setCh:\n                items[r.key] = r.val\n                r.resp <- struct{}{}\n            }\n        }\n    }()\n    return c\n}\n\nfunc (c *ChannelCache) Get(key string) string {\n    resp := make(chan string)\n    c.getCh <- getReq{key: key, resp: resp}\n    return <-resp\n}\n\nfunc (c *ChannelCache) Set(key, val string) {\n    resp := make(chan struct{})\n    c.setCh <- setReq{key: key, val: val, resp: resp}\n    <-resp\n}`,
        description: 'Side-by-side comparison of mutex vs stateful goroutine approaches. Both are correct. Mutexes are simpler and faster for simple data structures. Stateful goroutines shine when state operations are complex, when you need a built-in event loop (timers, cleanup), or when reasoning about lock ordering becomes difficult.',
      },
      {
        name: 'Stateful goroutine as a state machine',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\ntype State int\n\nconst (\n    Idle State = iota\n    Processing\n    Cooldown\n)\n\nfunc (s State) String() string {\n    return [...]string{\"Idle\", \"Processing\", \"Cooldown\"}[s]\n}\n\ntype event struct {\n    kind string\n    resp chan string\n}\n\nfunc stateMachine(events <-chan event) {\n    state := Idle\n    for e := range events {\n        switch state {\n        case Idle:\n            if e.kind == \"submit\" {\n                state = Processing\n                e.resp <- \"accepted: now processing\"\n            } else {\n                e.resp <- fmt.Sprintf(\"ignored %s in Idle state\", e.kind)\n            }\n        case Processing:\n            if e.kind == \"complete\" {\n                state = Cooldown\n                e.resp <- \"completed: entering cooldown\"\n                go func() {\n                    time.Sleep(500 * time.Millisecond)\n                    events.(chan event) <- event{kind: \"cooldown_done\", resp: make(chan string, 1)}\n                }()\n            } else {\n                e.resp <- fmt.Sprintf(\"busy: cannot handle %s while processing\", e.kind)\n            }\n        case Cooldown:\n            if e.kind == \"cooldown_done\" {\n                state = Idle\n                e.resp <- \"cooldown complete: ready\"\n            } else {\n                e.resp <- fmt.Sprintf(\"cooling down: %s must wait\", e.kind)\n            }\n        }\n    }\n}`,
        description: 'Stateful goroutines naturally model state machines. The select loop processes events, and state transitions are explicit switch/case logic. Each state determines which events are valid. This pattern is common in protocol implementations, workflow engines, and game logic where state transitions must be serialized.',
      },
    ],

    bestPractices: [
      'Include a response channel in every request struct so the caller can synchronously wait for the result. Without a response channel, the caller has no way to know when the operation completed or what value was produced.',
      'Wrap the channel-based API in methods (Get, Set, Close) so callers use the stateful goroutine like a normal Go type. The channel communication is an implementation detail that should be hidden.',
      'Always provide a shutdown mechanism. Use a done channel, context cancellation, or close the request channel to signal the state goroutine to exit. Without shutdown, the goroutine leaks when it is no longer needed.',
      'Use buffered response channels (make(chan T, 1)) to prevent the state goroutine from blocking if the caller has already timed out and stopped listening. An unbuffered response channel can cause the state goroutine to block permanently.',
      'Prefer stateful goroutines when the state operations are complex (multi-step transactions, state machines) or when you need a built-in event loop with timers and cleanup. For simple maps and counters, a mutex is simpler and faster.',
      'Keep the event loop goroutine simple and non-blocking. All heavy processing should happen outside the state goroutine, with only the state mutation happening inside. This prevents the event loop from becoming a bottleneck.',
      'Add timeout support using select with a time.After or context deadline. If the state goroutine is overloaded, callers should not block indefinitely waiting for a response.',
      'Shard state across multiple goroutines for higher throughput. For example, use the first character of the key to route to one of 26 state goroutines, each owning its own portion of the data.',
      'Test stateful goroutines by sending a sequence of requests and verifying the responses. This is often easier to test than mutex-based code because the sequential message processing makes behavior deterministic.',
    ],

    mistakes: [
      'Forgetting to include a response channel in the request — without it, the caller has no way to get the result or know when the operation completed. The caller either blocks forever or proceeds without knowing if the write succeeded.',
      'Accessing the state from outside the owning goroutine — this defeats the entire purpose of the pattern. If you read or write the map from another goroutine, you have a data race. All access must go through channels.',
      'Not providing a shutdown mechanism — the state goroutine runs forever if there is no way to signal it to stop. This causes goroutine leaks in tests and when the component is no longer needed in production.',
      'Using unbuffered response channels without guaranteed receivers — if the caller times out and stops listening, the state goroutine blocks trying to send on the response channel. Use a buffered channel of size 1 or select with a default case.',
      'Making the event loop do heavy computation — if the state goroutine spends 100ms processing each request, all other requests queue up behind it. Process data outside the goroutine, then send only the result to be stored.',
      'Creating too many response channels — allocating a new channel for every request generates garbage collection pressure. For very high throughput, consider using a pool of response channels or a different synchronization strategy.',
      'Using this pattern for simple counters — the channel overhead (allocation, goroutine scheduling, context switching) makes stateful goroutines significantly slower than atomic.Int64 or a mutex for trivial operations. Reserve this pattern for complex state.',
      'Deadlocking by having the state goroutine send a request to itself — if the state goroutine sends a message on its own input channel, it blocks forever because it is the only goroutine reading from that channel but it is currently trying to write to it.',
      'Not handling channel closure — if the request channel is closed while the state goroutine is selecting on it, the goroutine spins in a hot loop reading zero values. Use the comma-ok idiom (msg, ok := <-ch) or range over the channel to detect closure.',
    ],
  },
};
