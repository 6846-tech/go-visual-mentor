import pt2 from './concurrency-pt2';
import pt3 from './concurrency-pt3';

const pt1 = {
  'goroutines': {
    explanation: `Goroutines are Go's secret weapon for concurrency — think of them as tiny, ultra-cheap workers you can spin up by the thousands without breaking a sweat.

## Launching a Goroutine

Starting one is almost comically simple: just slap the \`go\` keyword in front of a function call. That's it. \`go myFunction()\` launches \`myFunction\` in its own goroutine, running concurrently alongside everything else.

> Think of it like a restaurant kitchen. The head chef (\`main\` goroutine) doesn't cook every dish personally — they call out orders and line cooks (goroutines) work on them simultaneously. Hundreds of cooks, one tiny kitchen, somehow it all works.

## Why They're So Cheap

Unlike OS threads (which hog 1-8 MB of stack each), goroutines start with a **tiny 2-8 KB stack** that grows and shrinks as needed. This means you can run hundreds of thousands of them without your computer staging a revolt. The Go runtime multiplexes all these goroutines onto a small pool of actual OS threads using an **M:N scheduling model**.

## The GMP Scheduler

Under the hood, Go uses the **GMP model**:

- **G** = Goroutine (your lightweight function)
- **M** = Machine (an OS thread)
- **P** = Processor (a logical scheduler, one per CPU core by default)

Each **P** maintains a queue of goroutines. When one goroutine blocks on I/O or a channel, the scheduler smoothly slides another goroutine onto that thread. No expensive kernel context switches needed.

## Important Gotchas

The \`go\` keyword is a **statement, not an expression** — it doesn't return a handle or ID. You can't kill, pause, or inspect a goroutine from outside. Want one to stop? Send it a polite signal via a channel or \`context\` cancellation, and it cooperatively exits.

Here's the big one: when \`func main()\` returns, **the entire program exits immediately** — even if other goroutines are still working. No goodbye, no cleanup, just gone. You need \`sync.WaitGroup\`, channels, or other synchronization to keep \`main\` waiting.

## Scheduling: Preemptive Since Go 1.14

Since Go 1.14, goroutines are **preemptively scheduled**. Before that, a tight CPU loop with no function calls could hog a thread forever, starving other goroutines. Now the runtime can interrupt them using signals, ensuring fair scheduling even for CPU-bound work.`,

    realWorld: [
      {
        title: 'HTTP server request handling',
        description: 'The standard net/http server launches a new goroutine for every incoming HTTP request via go c.serve(). A production web server handling 10,000 concurrent connections runs 10,000 goroutines simultaneously, each consuming only a few KB of memory. The same workload with OS threads would require gigabytes of stack space. This goroutine-per-request model is why Go excels at building high-concurrency network services without needing complex async/await patterns or event loops.',
      },
      {
        title: 'Background task processing',
        description: 'Production services frequently launch goroutines for background work: flushing metrics to a monitoring system every 10 seconds, periodically refreshing a configuration cache, running health checks against downstream dependencies, or processing items from a work queue. Each of these is typically a goroutine running an infinite loop with a time.Ticker or channel receive, coordinated through context cancellation for graceful shutdown.',
      },
      {
        title: 'Fan-out parallel computation',
        description: 'When processing a batch of independent items — resizing 100 uploaded images, validating 1000 database records, or making API calls to 50 microservices — you launch a goroutine per item (or per batch) to process them concurrently. A sync.WaitGroup tracks completion and a results channel collects outputs. This pattern turns a 50-second sequential task into a 1-second parallel operation bounded only by external service latency.',
      },
    ],

    patterns: [
      {
        name: 'Basic goroutine launch',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc worker(id int) {\n    fmt.Printf("Worker %d starting\\n", id)\n    time.Sleep(time.Second)\n    fmt.Printf("Worker %d done\\n", id)\n}\n\nfunc main() {\n    for i := 1; i <= 3; i++ {\n        go worker(i)\n    }\n    // Wait for goroutines to finish\n    time.Sleep(2 * time.Second)\n    fmt.Println("All workers completed")\n}`,
        description: 'Launches three goroutines that run concurrently. The time.Sleep in main is a crude way to wait — production code should use sync.WaitGroup or channels instead. Note that goroutine execution order is not guaranteed.',
      },
      {
        name: 'Goroutines with sync.WaitGroup',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\nfunc main() {\n    var wg sync.WaitGroup\n\n    for i := 1; i <= 5; i++ {\n        wg.Add(1)\n        go func(id int) {\n            defer wg.Done()\n            fmt.Printf("Goroutine %d executing\\n", id)\n        }(i)\n    }\n\n    wg.Wait()\n    fmt.Println("All goroutines finished")\n}`,
        description: 'The idiomatic way to wait for multiple goroutines. Add(1) before launching, defer Done() inside, and Wait() blocks until the counter reaches zero. Note the loop variable is passed as a parameter to the closure to avoid the classic capture bug.',
      },
      {
        name: 'Anonymous goroutine with closure',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\nfunc main() {\n    results := make([]string, 5)\n    var wg sync.WaitGroup\n\n    for i := 0; i < 5; i++ {\n        wg.Add(1)\n        go func(idx int) {\n            defer wg.Done()\n            results[idx] = fmt.Sprintf("result-%d", idx)\n        }(i)\n    }\n\n    wg.Wait()\n    fmt.Println(results)\n}`,
        description: 'Each goroutine writes to its own index in the pre-allocated slice, so no mutex is needed. This is safe because distinct indices do not create a data race. The pattern is common for parallel map operations.',
      },
      {
        name: 'Long-running goroutine with graceful shutdown',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "time"\n)\n\nfunc poller(ctx context.Context, interval time.Duration) {\n    ticker := time.NewTicker(interval)\n    defer ticker.Stop()\n    for {\n        select {\n        case <-ctx.Done():\n            fmt.Println("Poller shutting down")\n            return\n        case <-ticker.C:\n            fmt.Println("Polling...")\n        }\n    }\n}\n\nfunc main() {\n    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)\n    defer cancel()\n\n    go poller(ctx, 500*time.Millisecond)\n\n    <-ctx.Done()\n    time.Sleep(100 * time.Millisecond) // Let poller print shutdown message\n    fmt.Println("Main exiting")\n}`,
        description: 'Production pattern for a background goroutine that runs until cancelled. The goroutine checks ctx.Done() in a select statement and exits cleanly when the context is cancelled. This is the standard way to manage goroutine lifecycle.',
      },
    ],

    bestPractices: [
      'Always ensure goroutines can terminate. Every goroutine should have a clear exit path — typically by selecting on a done channel or context.Done(). A goroutine that cannot be stopped is a goroutine leak, which slowly consumes memory over the lifetime of your program.',
      'Pass loop variables as function parameters when launching goroutines in a loop. In Go versions before 1.22, closures over loop variables capture the variable by reference, leading to all goroutines seeing the final value. Go 1.22 changed loop variable semantics, but passing as a parameter remains explicit and clear.',
      'Use sync.WaitGroup to wait for a known number of goroutines to complete. Call Add() before the go statement (not inside the goroutine) to avoid a race between Wait() and Add().',
      'Set GOMAXPROCS appropriately in containerized environments. The Go runtime defaults to the number of CPU cores visible to the OS, which in a Docker container might be the host machine CPU count rather than the container limit. Use the automaxprocs library from Uber to automatically set GOMAXPROCS based on container CPU quotas.',
      'Prefer launching goroutines from the caller rather than inside library functions. If a library function starts a goroutine, the caller has no way to control its lifecycle. Return channels or accept a context parameter instead, letting the caller decide on concurrency.',
      'Use the race detector during development and CI by running "go test -race" and "go run -race". The race detector instruments memory accesses and detects data races at runtime with approximately 2-10x slowdown, which is acceptable for testing.',
      'Keep goroutines focused on a single task. A goroutine that does too many things is hard to reason about, hard to test, and hard to shut down cleanly. If a goroutine needs to do multiple things, consider splitting it into multiple goroutines coordinated by channels.',
      'Do not communicate by sharing memory — share memory by communicating. This is Go proverb number one. Instead of protecting shared state with mutexes, prefer passing data between goroutines through channels. Channels make data ownership transfer explicit.',
      'Monitor goroutine count in production using runtime.NumGoroutine() exposed via a metrics endpoint or health check. A steadily increasing goroutine count indicates a leak. Tools like pprof provide goroutine dumps showing where goroutines are blocked.',
      'Be aware that deferred functions run when the goroutine returns, not when the parent function returns. A defer inside a goroutine executes when that goroutine completes, which may be long after the function that launched it has returned.',
    ],

    mistakes: [
      'Launching goroutines without waiting for them — if main() returns, all goroutines are killed immediately. Using time.Sleep to wait is fragile and should only appear in examples, never in production code. Use sync.WaitGroup, channels, or context for coordination.',
      'Capturing loop variables by reference in goroutine closures (pre-Go 1.22) — all goroutines end up using the final value of the loop variable. Fix: pass the variable as a parameter to the closure, or upgrade to Go 1.22+ which changed loop variable scoping.',
      'Calling wg.Add() inside the goroutine instead of before the go statement — this creates a race condition where wg.Wait() might return before wg.Add() is called, causing the program to not wait for all goroutines.',
      'Creating unbounded goroutines from external input — launching a goroutine per incoming request or message without any concurrency limit can exhaust memory under load. Use a worker pool pattern with a fixed number of goroutines reading from a shared channel.',
      'Ignoring goroutine leaks — a goroutine that blocks forever on a channel read or write that will never complete is a memory leak. This commonly happens when a producer stops sending but the consumer goroutine is still waiting. Always provide a cancellation path.',
      'Sharing data between goroutines without synchronization — concurrent reads and writes to the same variable without a mutex or channel cause data races, which lead to corrupted data, crashes, or subtly wrong results. The race detector (-race flag) catches these.',
      'Assuming goroutine execution order — goroutines are scheduled non-deterministically. Code that depends on one goroutine running before another without explicit synchronization will have intermittent bugs that are extremely difficult to reproduce.',
      'Using runtime.Goexit() instead of returning from the goroutine — Goexit terminates the goroutine after running deferred functions, but it is rarely needed. A simple return statement is cleaner and more explicit. Goexit exists primarily for testing (t.FailNow uses it).',
      'Forgetting that panic in a goroutine crashes the entire program if unrecovered — a panic in any goroutine, if not caught with recover in a deferred function within that same goroutine, terminates the whole process. Wrap goroutine bodies in a recover handler for production services.',
      'Assuming goroutines are free — while goroutines are cheap (a few KB each), they are not free. A million goroutines consume several GB of memory just for stacks, plus scheduling overhead. Design your system to use a bounded number of goroutines for workload processing.',
    ],
  },

  'channels': {
    explanation: `Channels are how goroutines talk to each other — typed pipes that carry values from one goroutine to another, with built-in synchronization baked right in.

## The Big Idea

Go's concurrency philosophy (borrowed from CSP theory) boils down to one mantra: **don't communicate by sharing memory — share memory by communicating.** Channels are how you do that. They handle both data transfer AND synchronization in a single, elegant primitive.

## Creating and Using Channels

You create a channel with \`make\`:

- \`ch := make(chan int)\` — an **unbuffered** channel carrying \`int\` values
- Send: \`ch <- value\` (arrow points INTO the channel)
- Receive: \`value := <-ch\` (arrow points OUT of the channel)

> Picture a restaurant pass counter: the cook places a dish on the counter (\`ch <- dish\`) and waits. The server picks it up (\`dish := <-ch\`). Neither can proceed until the other is ready. That's an unbuffered channel — a direct hand-off.

## Unbuffered = Synchronization Point

With an **unbuffered channel**, the sender blocks until a receiver is ready, and vice versa. When a send completes, you *know* the receiver has the value. This makes unbuffered channels perfect for coordination, not just data passing.

## First-Class Citizens

Channels are **first-class values** in Go. You can pass them as arguments, return them from functions, stuff them in structs, and even send channels through other channels. This composability lets you build powerful concurrent pipelines — chains of goroutines connected by channels, each stage reading, processing, and forwarding data.

## Nil Channels

The zero value of a channel is \`nil\`. Sending to or receiving from a \`nil\` channel **blocks forever**. This isn't a bug — it's actually useful for dynamically disabling \`select\` cases (more on that in the \`select\` topic).

## Closing Channels

You can close a channel with \`close(ch)\`. After that:

- Every receive returns the **zero value** immediately, with \`ok\` set to \`false\`: \`value, ok := <-ch\`
- Closing acts as a **broadcast** — all blocked receivers wake up at once
- **Only the sender should close a channel.** Sending on a closed channel causes a panic

The \`range\` keyword iterates over a channel until it's closed: \`for v := range ch\`. This is the cleanest way to drain all values from a producer.`,

    realWorld: [
      {
        title: 'Pipeline data processing',
        description: 'Production data pipelines use channels to connect processing stages. For example, a log processing system might have a reader goroutine that reads lines from a file and sends them to a channel, a parser goroutine that receives raw lines and sends structured log entries to another channel, and a writer goroutine that receives structured entries and batches them into a database. Each stage is independently testable and can be scaled by running multiple goroutines reading from the same input channel.',
      },
      {
        title: 'Request-response coordination',
        description: 'In microservice architectures, a handler goroutine sends a request to a worker goroutine through a channel and waits for the result on a response channel. This pattern is used in connection pools, rate limiters, and circuit breakers where a central goroutine manages shared state and other goroutines interact with it through channel-based request/response pairs rather than mutex-protected shared variables.',
      },
      {
        title: 'Event streaming and pub/sub',
        description: 'Real-time systems use channels to distribute events from producers to consumers. A WebSocket hub in a chat application receives messages from any connected client goroutine through a broadcast channel and fans them out to all subscriber goroutines. Each subscriber has its own send channel connected to its WebSocket connection. If a subscriber is slow, its channel fills up and the hub can decide to drop messages or disconnect that client.',
      },
    ],

    patterns: [
      {
        name: 'Basic channel send and receive',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    messages := make(chan string)\n\n    go func() {\n        messages <- "ping"\n    }()\n\n    msg := <-messages\n    fmt.Println(msg) // "ping"\n}`,
        description: 'The simplest channel usage. The goroutine sends "ping" into the channel, and main receives it. The main goroutine blocks on <-messages until the send occurs. Without the goroutine, sending on an unbuffered channel in main would deadlock because there is no concurrent receiver.',
      },
      {
        name: 'Channel as a pipeline stage',
        code: `package main\n\nimport "fmt"\n\nfunc generate(nums ...int) <-chan int {\n    out := make(chan int)\n    go func() {\n        for _, n := range nums {\n            out <- n\n        }\n        close(out)\n    }()\n    return out\n}\n\nfunc square(in <-chan int) <-chan int {\n    out := make(chan int)\n    go func() {\n        for n := range in {\n            out <- n * n\n        }\n        close(out)\n    }()\n    return out\n}\n\nfunc main() {\n    ch := generate(2, 3, 4)\n    out := square(ch)\n\n    for v := range out {\n        fmt.Println(v) // 4, 9, 16\n    }\n}`,
        description: 'A two-stage pipeline where generate produces values and square transforms them. Each stage owns its output channel and closes it when done. The range loop in main drains the final channel. This pattern scales to any number of stages.',
      },
      {
        name: 'Fan-out, fan-in pattern',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\nfunc fanIn(channels ...<-chan int) <-chan int {\n    var wg sync.WaitGroup\n    merged := make(chan int)\n\n    output := func(ch <-chan int) {\n        defer wg.Done()\n        for v := range ch {\n            merged <- v\n        }\n    }\n\n    wg.Add(len(channels))\n    for _, ch := range channels {\n        go output(ch)\n    }\n\n    go func() {\n        wg.Wait()\n        close(merged)\n    }()\n\n    return merged\n}\n\nfunc worker(id int, jobs <-chan int) <-chan int {\n    out := make(chan int)\n    go func() {\n        defer close(out)\n        for j := range jobs {\n            out <- j * id // simulate work\n        }\n    }()\n    return out\n}\n\nfunc main() {\n    jobs := make(chan int, 10)\n    go func() {\n        for i := 1; i <= 9; i++ {\n            jobs <- i\n        }\n        close(jobs)\n    }()\n\n    ch1 := worker(1, jobs)\n    ch2 := worker(2, jobs)\n    ch3 := worker(3, jobs)\n\n    for v := range fanIn(ch1, ch2, ch3) {\n        fmt.Println(v)\n    }\n}`,
        description: 'Fan-out: multiple workers read from the same jobs channel. Fan-in: a merge function combines multiple output channels into one. This is the standard pattern for parallel processing with bounded concurrency.',
      },
      {
        name: 'Checking if a channel is closed',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    ch := make(chan int, 3)\n    ch <- 1\n    ch <- 2\n    close(ch)\n\n    for {\n        v, ok := <-ch\n        if !ok {\n            fmt.Println("Channel closed")\n            break\n        }\n        fmt.Println("Received:", v)\n    }\n}`,
        description: 'The two-value receive form (value, ok) lets you distinguish between a real value and a zero value from a closed channel. When ok is false, the channel is closed and drained. The range loop handles this automatically, but the explicit form is useful when you need more control.',
      },
    ],

    bestPractices: [
      'Let the sender close the channel, never the receiver. Sending on a closed channel panics, so only the goroutine that writes to a channel should close it. If multiple goroutines send on the same channel, use a sync.WaitGroup to close it after all senders complete.',
      'Use directional channel types in function signatures. If a function only reads from a channel, declare it as <-chan T. If it only writes, declare it as chan<- T. This provides compile-time enforcement of intended data flow and makes code self-documenting.',
      'Prefer channels for communication and coordination between goroutines. Reserve sync.Mutex for protecting simple shared state like counters or caches where channel-based design would be unnecessarily complex.',
      'Always drain channels that producers will close. If a producer goroutine sends to a channel and the receiver stops receiving before the channel is drained, the producer will block forever — a goroutine leak. Use context cancellation to signal producers to stop.',
      'Use for-range to iterate over a channel when you want all values until the channel closes. This is cleaner than a for loop with a two-value receive and break on not-ok.',
      'Size your channels intentionally. An unbuffered channel (make(chan T)) couples sender and receiver timing. A buffered channel (make(chan T, n)) allows n sends to proceed without a receiver. Choose based on whether you need synchronization or throughput.',
      'Document channel ownership clearly. In any design, one goroutine or group should own each channel — responsible for creating it, writing to it, and closing it. Other goroutines should only read from it. Unclear ownership leads to close-on-closed panics.',
      'Use the comma-ok idiom (v, ok := <-ch) when you need to distinguish between a zero value and a closed channel. Without the ok check, receiving from a closed channel returns the zero value silently, which can mask bugs.',
      'Avoid passing channels through shared state (global variables, struct fields that multiple goroutines access). Pass channels as explicit function or goroutine parameters to make data flow visible and traceable.',
      'Consider using struct{} as the channel element type for pure signaling channels where no data is transmitted. "done := make(chan struct{})" is the idiomatic signal channel that communicates the fact of an event without any payload.',
    ],

    mistakes: [
      'Sending on a closed channel — this causes a panic at runtime. The fix is to ensure only the sender closes the channel, and to structure your code so you never send after closing.',
      'Deadlocking with unbuffered channels — sending and receiving on an unbuffered channel in the same goroutine deadlocks because the send blocks until a receiver is ready. You need at least two goroutines for unbuffered channels to work.',
      'Forgetting to close channels — if a producer never closes its channel, consumers using range will block forever. Always close channels when the producer is done sending, or use context cancellation as an alternative signal.',
      'Closing a channel multiple times — this panics. If multiple goroutines might try to close the same channel, use a sync.Once to ensure it is closed exactly once.',
      'Leaking goroutines by abandoning channel reads — if you start a goroutine that writes to a channel but the reader gives up (e.g., after a timeout), the writer goroutine blocks forever on the send. Use select with context.Done() or a buffered channel of size 1 so the send does not block.',
      'Using channels as mutexes for protecting shared state — while a buffered channel of size 1 can technically act as a mutex (send to lock, receive to unlock), this is less clear and less performant than sync.Mutex. Use the right tool for the job.',
      'Not handling the zero value from closed channels — receiving from a closed channel returns the zero value (0, "", nil, false, etc.) without blocking. If your valid data includes zero values, you must use the comma-ok form to distinguish real data from a closed channel.',
      'Creating channels inside tight loops without cleanup — each make(chan T) allocates memory. If you create channels in a hot loop without letting them be garbage collected, you leak memory. Channels are garbage collected when no goroutine references them.',
      'Passing channels by value into structs that get copied — channels are reference types (they contain a pointer internally), so copying a struct with a channel field is fine. But copying a struct with a mutex field is a bug. Know the difference.',
      'Using a channel where a simple mutex would suffice — if two goroutines need to increment a counter, a sync.Mutex is simpler and faster than a channel-based solution. Channels shine for communication and coordination, not for simple mutual exclusion.',
    ],
  },

  'channel-buffering': {
    explanation: `Buffered channels are like mailboxes with a fixed number of slots — you can drop messages in without waiting for someone to pick them up, as long as there's room.

## Unbuffered vs. Buffered

The difference comes down to one argument in \`make\`:

- \`make(chan int)\` — **unbuffered**. Sender and receiver must meet face-to-face. Direct hand-off.
- \`make(chan int, 5)\` — **buffered** with capacity 5. Up to 5 values can sit in the buffer without anyone picking them up.

> Unbuffered = handing someone a coffee in person (you wait until they grab it). Buffered = leaving it on their desk (you walk away, unless the desk is full).

## When Does It Block?

- **Send blocks** only when the buffer is full
- **Receive blocks** only when the buffer is empty
- When the buffer is neither full nor empty, both operations sail through without blocking

## Checking Buffer State

Use \`len(ch)\` to see how many items are currently buffered, and \`cap(ch)\` for the total capacity. But heads up — these are for **monitoring only**, not for synchronization logic. Between checking \`len\` and acting on it, another goroutine might sneak in.

## The Design Tradeoff

This is an important architectural choice:

- **Unbuffered** = strongest synchronization. When your send completes, you *know* the receiver has the value. Great for handoff patterns.
- **Buffered** = decoupled timing. Sender and receiver don't have to be in sync, which boosts throughput — but you lose that tight coordination guarantee.

## The Magic of Buffer Size 1

A buffered channel with capacity 1 has a superpower: it lets exactly one send proceed without blocking. This is a lifesaver for **preventing goroutine leaks**. If a goroutine sends a result that nobody might receive (say, after a timeout), a buffer of 1 means the send completes, the goroutine exits, and everybody goes home happy.

## Built-In Backpressure

Buffered channels naturally create **flow control**. A worker pool reading from a buffered job channel limits how far ahead the producer can get. Buffer full? The producer slows down to match the consumers. It's backpressure for free — no extra code needed.`,

    realWorld: [
      {
        title: 'Job queue with bounded buffer',
        description: 'A web server enqueues incoming requests into a buffered channel of size 1000. A pool of 10 worker goroutines reads from this channel and processes requests. The buffer absorbs traffic bursts: if requests arrive faster than workers can process them, the buffer fills up. Once full, the server handler blocks on the send, naturally applying backpressure. This prevents unbounded memory growth from an unconstrained queue while keeping the architecture simple.',
      },
      {
        title: 'Async logging without blocking callers',
        description: 'A structured logger uses a buffered channel to decouple log production from log writing. Application goroutines send log entries to a buffered channel (capacity 10000) and continue without waiting for disk I/O. A dedicated writer goroutine drains the channel and batch-writes entries to a file or sends them to a remote log aggregator. The buffer absorbs temporary spikes, and if logging throughput exceeds the writer capacity, the buffer fills and callers briefly block — a natural throttle.',
      },
      {
        title: 'Semaphore pattern for concurrency limiting',
        description: 'A buffered channel of capacity N acts as a counting semaphore. Before starting expensive work, a goroutine sends a token into the channel (acquiring the semaphore). After finishing, it receives from the channel (releasing the semaphore). When N goroutines are already working, the next one blocks on the send until one finishes. This is simpler than managing a pool of worker goroutines for some use cases.',
      },
    ],

    patterns: [
      {
        name: 'Unbuffered vs buffered channel behavior',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    // Buffered channel with capacity 2\n    ch := make(chan string, 2)\n\n    // These sends do not block because buffer has space\n    ch <- "first"\n    ch <- "second"\n    // ch <- "third" would block here — buffer is full\n\n    fmt.Println(<-ch) // "first"\n    fmt.Println(<-ch) // "second"\n}`,
        description: 'A buffered channel of capacity 2 allows two sends to complete without any receiver. Both sends happen in the main goroutine without deadlocking. An unbuffered channel (make(chan string)) would deadlock on the first send because there is no concurrent receiver.',
      },
      {
        name: 'Buffered channel as a semaphore',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n    "time"\n)\n\nfunc main() {\n    maxConcurrent := 3\n    sem := make(chan struct{}, maxConcurrent)\n    var wg sync.WaitGroup\n\n    for i := 1; i <= 10; i++ {\n        wg.Add(1)\n        go func(id int) {\n            defer wg.Done()\n            sem <- struct{}{} // Acquire\n            defer func() { <-sem }() // Release\n\n            fmt.Printf("Worker %d running\\n", id)\n            time.Sleep(time.Second)\n        }(i)\n    }\n\n    wg.Wait()\n    fmt.Println("All done")\n}`,
        description: 'Uses a buffered channel as a counting semaphore to limit concurrency to 3 simultaneous workers out of 10. Sending acquires a slot, receiving releases it. This is simpler than maintaining a fixed worker pool for workloads where each task is independent.',
      },
      {
        name: 'Preventing goroutine leaks with buffer of 1',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "time"\n)\n\nfunc fetchWithTimeout(ctx context.Context) (string, error) {\n    // Buffer of 1 prevents goroutine leak if we timeout\n    resultCh := make(chan string, 1)\n\n    go func() {\n        time.Sleep(2 * time.Second) // Simulate slow operation\n        resultCh <- "data from slow service"\n    }()\n\n    select {\n    case result := <-resultCh:\n        return result, nil\n    case <-ctx.Done():\n        return "", ctx.Err()\n    }\n}\n\nfunc main() {\n    ctx, cancel := context.WithTimeout(context.Background(), 1*time.Second)\n    defer cancel()\n\n    result, err := fetchWithTimeout(ctx)\n    if err != nil {\n        fmt.Println("Timed out:", err)\n        return\n    }\n    fmt.Println("Got:", result)\n}`,
        description: 'The buffer of 1 is critical here. If we timeout and abandon the receive, the goroutine can still complete its send without blocking. With an unbuffered channel, the goroutine would block on the send forever — a leak. The buffered send completes, the value is discarded, and the goroutine exits normally.',
      },
      {
        name: 'Checking buffer state',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    ch := make(chan int, 5)\n\n    for i := 0; i < 3; i++ {\n        ch <- i\n    }\n\n    fmt.Printf("Length: %d, Capacity: %d\\n", len(ch), cap(ch))\n    // Length: 3, Capacity: 5\n\n    fmt.Println(<-ch) // 0\n    fmt.Printf("After receive — Length: %d, Capacity: %d\\n", len(ch), cap(ch))\n    // Length: 2, Capacity: 5\n}`,
        description: 'len(ch) returns the number of elements currently buffered, and cap(ch) returns the total capacity. These are useful for monitoring but should not be used for synchronization decisions, as the values can change between the check and the action in concurrent code.',
      },
    ],

    bestPractices: [
      'Use unbuffered channels when you need synchronization — the sender should know the value was received before proceeding. Unbuffered channels are appropriate for handoff patterns and request-response communication.',
      'Use buffered channels when you need to decouple producer and consumer speeds. The buffer absorbs temporary bursts without blocking the producer, improving throughput in pipeline-style architectures.',
      'Choose buffer sizes based on expected burst size, not arbitrary large numbers. A buffer of 1000 should mean you expect bursts of up to 1000 items. Oversized buffers waste memory and hide backpressure problems.',
      'Use a buffered channel of size 1 when a goroutine sends exactly one result that might not be received (e.g., due to timeout or cancellation). This prevents the goroutine from leaking.',
      'Monitor buffer utilization in production. If your buffered channels are consistently full, your consumers are too slow. If they are consistently empty, the buffer is unnecessary and an unbuffered channel would provide tighter synchronization.',
      'Use the semaphore pattern (buffered channel of size N) for simple concurrency limiting. It is more lightweight than a worker pool when tasks are independent and short-lived.',
      'Do not use len(ch) and cap(ch) for synchronization logic. Between checking the length and acting on it, another goroutine may have sent or received, invalidating your check. These functions are for monitoring and debugging only.',
      'Remember that a buffered channel is still a blocking channel — it blocks when full (for sends) or empty (for receives). The buffer just delays when blocking occurs, it does not eliminate it.',
    ],

    mistakes: [
      'Using arbitrarily large buffers to "avoid deadlocks" — if your program deadlocks with an unbuffered channel, a large buffer just defers the deadlock until the buffer fills. Fix the root cause: ensure sends and receives are properly matched in concurrent goroutines.',
      'Forgetting that buffered sends can still block — a send on a full buffered channel blocks just like a send on an unbuffered channel. If all your goroutines are sending and none are receiving, you deadlock regardless of buffer size.',
      'Creating a buffered channel when an unbuffered one would be correct — buffered channels weaken the synchronization guarantee. If the sender needs to know the receiver got the value, use an unbuffered channel. Adding a buffer when you need synchronization introduces subtle ordering bugs.',
      'Using len(ch) > 0 as a condition to receive without blocking — this is a race condition. Another goroutine might receive the element between your len() check and your receive, causing you to block unexpectedly. Use select with a default case for non-blocking receives.',
      'Not closing buffered channels after the producer finishes — consumers using range will block forever waiting for more values. The buffer might drain, but without close(), range never terminates.',
      'Assuming buffer order is anything other than FIFO — buffered channels are always first-in-first-out. Values come out in the order they were sent. This is guaranteed by the language specification.',
      'Allocating huge buffers to handle slow consumers — this just adds latency and memory usage. If your consumer cannot keep up, you need more consumers, faster consumers, or a proper message queue with persistence. Large channel buffers are an in-memory queue with no durability.',
      'Using a buffered channel as a general-purpose queue — channels are for goroutine communication, not for storing data long-term. If you need a persistent queue, use a proper message broker or database-backed queue. Channel buffers are lost if the program crashes.',
    ],
  },

  'channel-synchronization': {
    explanation: `Sometimes you don't need to send data through a channel — you just need to say "hey, I'm done!" That's channel synchronization: using channels as signaling flares between goroutines.

## The Done Channel Pattern

The simplest and most common pattern: a goroutine does work, then signals completion on a channel. The waiting goroutine blocks until that signal arrives.

For pure signals (no data), the convention is \`chan struct{}\` — the zero-size empty struct. It screams "this channel carries no payload, just a notification."

\`\`\`
done := make(chan struct{})
go func() {
    // ... do work ...
    close(done) // signal completion
}()
<-done // block until the signal
\`\`\`

## Close = Broadcast

Here's where it gets interesting. **Sending** a value on a channel wakes up exactly one receiver. But **closing** a channel wakes up *all* receivers simultaneously. It's like the difference between texting one friend vs. posting on social media.

> This broadcast behavior is the foundation of \`context.Done()\` in the standard library. When a context is cancelled, its \`Done()\` channel gets closed, and every goroutine listening to it wakes up at once.

## The Happens-Before Guarantee

Channels aren't just communication pipes — they're **memory synchronization points**. A send on a channel *happens before* the corresponding receive completes. Any data the sender wrote before sending is guaranteed to be visible to the receiver. This is a fundamental ordering guarantee that makes concurrent Go programs predictable.

## Unbuffered vs. Buffered Sync

The synchronization strength differs:

- **Unbuffered**: the receive completes *before* the send returns. The sender *knows* the receiver has the value.
- **Buffered**: the send completes as soon as the value hits the buffer, *before* any receive. Weaker guarantee.

If you need to know the receiver actually got your signal, go unbuffered.

## Combining Channels for Complex Coordination

You can compose channels into powerful synchronization patterns:

- **Start gate**: multiple goroutines wait on a shared channel. Close it to release them all at once — great for benchmarks or coordinated launches.
- **Completion barrier**: wait on multiple done channels (via \`select\` or \`sync.WaitGroup\`) before proceeding to the next phase.

Channels turn messy concurrency coordination into clean, composable building blocks.`,

    realWorld: [
      {
        title: 'Graceful HTTP server shutdown',
        description: 'A production HTTP server creates a done channel and launches the server in a goroutine. The main goroutine listens for OS signals (SIGINT, SIGTERM) on a signal channel. When a signal arrives, main calls server.Shutdown() which drains active connections, then sends on the done channel. This coordinates three concerns: signal handling, connection draining, and process exit, all through channel synchronization rather than shared flags or sleep calls.',
      },
      {
        title: 'Database migration coordinator',
        description: 'A deployment tool runs database migrations before starting the application server. A migration goroutine performs schema changes and signals completion on a done channel. The server goroutine waits on this channel before binding to the HTTP port. A timeout channel provides a deadline — if migrations take too long, the deployment fails cleanly rather than hanging indefinitely.',
      },
      {
        title: 'Health check readiness gating',
        description: 'A microservice has multiple subsystems (database connection, cache warmer, config loader) that must all be ready before the service accepts traffic. Each subsystem signals readiness on its own done channel. The health check handler waits for all done channels to close before returning HTTP 200 on the readiness endpoint. The Kubernetes readiness probe uses this to know when to add the pod to the load balancer.',
      },
    ],

    patterns: [
      {
        name: 'Basic done channel synchronization',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc worker(done chan struct{}) {\n    fmt.Println("Working...")\n    time.Sleep(time.Second)\n    fmt.Println("Done working")\n    close(done) // Signal completion\n}\n\nfunc main() {\n    done := make(chan struct{})\n    go worker(done)\n\n    <-done // Block until worker signals\n    fmt.Println("Worker finished, continuing")\n}`,
        description: 'The worker closes the done channel to signal completion. Main blocks on <-done until the close occurs. Using close() instead of a send means the signal works even if multiple goroutines are waiting. Using chan struct{} signals intent: this channel carries no data.',
      },
      {
        name: 'Synchronizing multiple goroutines with close',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\nfunc main() {\n    start := make(chan struct{})\n    var wg sync.WaitGroup\n\n    for i := 1; i <= 5; i++ {\n        wg.Add(1)\n        go func(id int) {\n            defer wg.Done()\n            <-start // Wait for the start signal\n            fmt.Printf("Worker %d started\\n", id)\n        }(i)\n    }\n\n    fmt.Println("Releasing all workers...")\n    close(start) // Unblocks all waiting goroutines\n    wg.Wait()\n    fmt.Println("All workers done")\n}`,
        description: 'The start gate pattern: all goroutines wait on the same channel. Closing it releases them all simultaneously. This is useful when you need multiple goroutines to begin work at the same time, such as in benchmarks or coordinated processing.',
      },
      {
        name: 'Timeout with done channel',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc slowOperation(done chan string) {\n    time.Sleep(3 * time.Second)\n    done <- "operation result"\n}\n\nfunc main() {\n    done := make(chan string, 1) // Buffer of 1 to prevent leak\n    go slowOperation(done)\n\n    select {\n    case result := <-done:\n        fmt.Println("Got result:", result)\n    case <-time.After(1 * time.Second):\n        fmt.Println("Operation timed out")\n    }\n}`,
        description: 'Combines a done channel with time.After for timeout behavior. The select statement races between the operation completing and the timeout expiring. The buffer of 1 on the done channel prevents the goroutine from leaking if the timeout fires first.',
      },
      {
        name: 'Sequential stage coordination',
        code: `package main\n\nimport "fmt"\n\nfunc stage(name string, input <-chan struct{}, output chan<- struct{}) {\n    <-input // Wait for previous stage\n    fmt.Printf("Stage %s running\\n", name)\n    close(output) // Signal next stage\n}\n\nfunc main() {\n    a := make(chan struct{})\n    b := make(chan struct{})\n    c := make(chan struct{})\n    done := make(chan struct{})\n\n    go stage("1", a, b)\n    go stage("2", b, c)\n    go stage("3", c, done)\n\n    close(a)  // Trigger first stage\n    <-done    // Wait for last stage\n    fmt.Println("Pipeline complete")\n}`,
        description: 'Chains goroutines in sequence using channels as synchronization barriers. Each stage waits for the previous one to complete before running. This is useful for initialization sequences where steps must run in order but you want each step in its own goroutine for isolation.',
      },
    ],

    bestPractices: [
      'Use chan struct{} for pure signal channels that carry no data. The empty struct has zero size, so it communicates intent clearly and costs nothing to allocate. Send struct{}{} or close the channel to signal.',
      'Prefer close() over sending a value when you need to signal multiple waiting goroutines. A send unblocks exactly one receiver; close unblocks all receivers. This makes close ideal for broadcast signals like shutdown or readiness.',
      'Use select with time.After or context.Done to add timeouts to channel synchronization. Never wait on a channel indefinitely in production code without a cancellation or timeout path.',
      'Combine done channels with sync.WaitGroup for different needs: use WaitGroup when you know the count of goroutines and just need to wait for all of them. Use done channels when you need to signal between specific goroutines or combine waiting with other channel operations in select.',
      'Document which goroutine is responsible for closing each synchronization channel. Unclear ownership leads to close-on-closed panics or channels that are never closed.',
      'Use the start gate pattern (close a shared channel) when multiple goroutines need to begin work simultaneously. This is especially important for benchmarks where you want to measure concurrent behavior, not staggered startup.',
      'Buffer synchronization channels by 1 when a goroutine sends a single completion signal that might not be received due to timeout or cancellation. This prevents the signaling goroutine from leaking.',
    ],

    mistakes: [
      'Blocking on a channel receive without a timeout or cancellation path — if the sending goroutine panics, deadlocks, or otherwise fails to send, the receiver blocks forever. Always provide an escape hatch using select with time.After or context.Done().',
      'Sending a completion signal instead of closing the channel when multiple goroutines need to be notified — a send unblocks only one receiver. Use close() for broadcast synchronization.',
      'Closing the same done channel from multiple goroutines — this panics. Assign clear ownership: one goroutine closes each channel. If needed, use sync.Once to ensure a channel is closed exactly once.',
      'Using a boolean flag instead of a channel for goroutine coordination — a shared bool without synchronization is a data race. Even with a mutex, polling a bool in a loop wastes CPU. Channels provide both synchronization and blocking notification in one primitive.',
      'Forgetting that channel synchronization establishes memory visibility — a happens-before relationship exists between send and receive. Without channel (or mutex) synchronization, one goroutine may not see writes made by another due to CPU cache effects and compiler optimizations.',
      'Leaking the time.After timer in a loop — calling time.After inside a for-select loop creates a new timer on every iteration, and these timers are not garbage collected until they fire. Use time.NewTimer and reset it, or use a ticker for recurring timeouts.',
      'Waiting on a nil channel — a receive from a nil channel blocks forever. Ensure your done channels are properly initialized with make() before passing them to goroutines.',
    ],
  },

  'channel-directions': {
    explanation: `Channel directions let you put guardrails on your channels — restricting them to send-only or receive-only so the compiler catches mistakes before your code ever runs.

## Three Flavors

Go channels come in three directional types:

- \`chan T\` — **bidirectional** (can send and receive)
- \`chan<- T\` — **send-only** (can only send into the channel)
- \`<-chan T\` — **receive-only** (can only receive from the channel)

> Mnemonic: the arrow shows what you can do. \`chan<-\` means values go IN. \`<-chan\` means values come OUT.

## How It Works

When you \`make(chan int)\`, you get a bidirectional channel. But when you pass it to a function, you can **narrow** the type in the function signature. Go implicitly converts bidirectional to either direction — but **never the reverse**. You can't upgrade a send-only channel back to bidirectional. This is intentional: once restricted, always restricted (within that scope).

## Why Bother?

Channel directions make your concurrent architecture **self-documenting** and **compiler-enforced**:

- A function returning \`<-chan T\` is saying: "I'm a producer. You can only read from this."
- A function accepting \`chan<- T\` is saying: "I'm a consumer. I'll only write here."

Without directions, nothing stops a consumer from accidentally sending on a channel it should only read from. With them, that's a compile error. Bugs caught at compile time are infinitely cheaper than bugs caught at 3 AM in production.

## What About \`close()\`?

Here's a subtle detail: you **can** close a \`chan<-\` (send-only) channel, but you **cannot** close a \`<-chan\` (receive-only) channel. Why? Because closing is a producer-side action — it tells receivers "no more values are coming." That's a sender's job, not a receiver's.

## Pipelines Love Directions

The pipeline pattern is where channel directions really shine. Each stage reads from \`<-chan T\` input and returns a new \`<-chan T\` output. The compiler ensures no stage accidentally reads from its output or writes to its input. You get wiring safety for free.

## Beyond Functions

Channel directions aren't just for function signatures — they work in **struct fields** and **interface definitions** too. A struct with a field \`requests <-chan Request\` makes it crystal clear that the struct reads requests, it doesn't create them.`,

    realWorld: [
      {
        title: 'Pipeline stage interfaces',
        description: 'A data processing pipeline defines each stage as a function that takes <-chan Input and returns <-chan Output. The ETL (Extract, Transform, Load) pipeline has an extractor returning <-chan RawRecord, a transformer taking <-chan RawRecord and returning <-chan CleanRecord, and a loader taking <-chan CleanRecord. Channel directions in the signatures make it impossible to accidentally wire stages backward or have a stage close its input channel.',
      },
      {
        title: 'Event bus subscriber pattern',
        description: 'An event bus exposes a Subscribe method returning <-chan Event (receive-only). Subscribers can only read events, never inject them. The Publish method accepts events internally through a chan<- Event (send-only). This separation prevents subscribers from publishing events and publishers from consuming them, enforcing the pub/sub contract at the type level.',
      },
      {
        title: 'Worker pool with job and result channels',
        description: 'A worker pool function takes a jobs <-chan Job parameter (it only reads jobs, never creates them) and a results chan<- Result parameter (it only writes results, never reads them). The orchestrating function creates both bidirectional channels, passes the restricted versions to workers, and reads results. Channel directions prevent a worker from accidentally consuming results intended for the orchestrator.',
      },
    ],

    patterns: [
      {
        name: 'Send-only and receive-only function parameters',
        code: `package main\n\nimport "fmt"\n\nfunc producer(ch chan<- string) {\n    ch <- "hello"\n    ch <- "world"\n    close(ch)\n}\n\nfunc consumer(ch <-chan string) {\n    for msg := range ch {\n        fmt.Println("Received:", msg)\n    }\n}\n\nfunc main() {\n    ch := make(chan string) // Bidirectional\n    go producer(ch)        // Implicitly converts to send-only\n    consumer(ch)           // Implicitly converts to receive-only\n}`,
        description: 'The producer only sends, the consumer only receives. The bidirectional channel from make() is implicitly narrowed when passed to each function. The compiler prevents producer from receiving and consumer from sending or closing.',
      },
      {
        name: 'Returning receive-only channels from generators',
        code: `package main\n\nimport "fmt"\n\nfunc counter(max int) <-chan int {\n    ch := make(chan int)\n    go func() {\n        for i := 0; i < max; i++ {\n            ch <- i\n        }\n        close(ch)\n    }()\n    return ch\n}\n\nfunc main() {\n    for v := range counter(5) {\n        fmt.Println(v)\n    }\n}`,
        description: 'The counter function creates a bidirectional channel internally but returns it as receive-only. The caller can only read from it. The goroutine inside counter owns the channel and is responsible for closing it. This is the standard generator pattern in Go.',
      },
      {
        name: 'Pipeline with typed directions',
        code: `package main\n\nimport "fmt"\n\nfunc generate(nums ...int) <-chan int {\n    out := make(chan int)\n    go func() {\n        for _, n := range nums {\n            out <- n\n        }\n        close(out)\n    }()\n    return out\n}\n\nfunc double(in <-chan int) <-chan int {\n    out := make(chan int)\n    go func() {\n        for n := range in {\n            out <- n * 2\n        }\n        close(out)\n    }()\n    return out\n}\n\nfunc filter(in <-chan int, predicate func(int) bool) <-chan int {\n    out := make(chan int)\n    go func() {\n        for n := range in {\n            if predicate(n) {\n                out <- n\n            }\n        }\n        close(out)\n    }()\n    return out\n}\n\nfunc main() {\n    ch := generate(1, 2, 3, 4, 5)\n    doubled := double(ch)\n    even := filter(doubled, func(n int) bool { return n%2 == 0 })\n\n    for v := range even {\n        fmt.Println(v) // 2, 4, 6, 8, 10\n    }\n}`,
        description: 'A three-stage pipeline where each function takes <-chan int input and returns <-chan int output. Channel directions make the data flow explicit: each stage reads from its input, transforms the data, and writes to its output. The compiler prevents accidental reverse flow.',
      },
      {
        name: 'Direction constraints prevent misuse',
        code: `package main\n\n// This function can ONLY send to the channel\nfunc sendOnly(ch chan<- int) {\n    ch <- 42\n    // <-ch   // Compile error: cannot receive from send-only channel\n    // close(ch) is allowed on send-only channels\n}\n\n// This function can ONLY receive from the channel\nfunc recvOnly(ch <-chan int) {\n    v := <-ch\n    _ = v\n    // ch <- 1    // Compile error: cannot send to receive-only channel\n    // close(ch)  // Compile error: cannot close receive-only channel\n}\n\nfunc main() {\n    ch := make(chan int, 1)\n    sendOnly(ch)\n    recvOnly(ch)\n}`,
        description: 'Demonstrates what operations are allowed on each channel direction. Send-only channels can send and close. Receive-only channels can only receive. The compiler enforces these constraints. Note that close is considered a send-side operation because it signals to receivers.',
      },
    ],

    bestPractices: [
      'Always use directional channel types in function signatures when a function only needs one direction. This documents intent, prevents bugs, and catches wiring mistakes at compile time rather than runtime.',
      'Return <-chan T from generator functions and pipeline stages. The caller should only read from the returned channel. The goroutine inside the function owns the write end and is responsible for closing.',
      'Accept chan<- T for functions that act as consumers or sinks. This prevents the consumer from accidentally closing the channel (which is the producer\'s responsibility) unless you explicitly grant close permission.',
      'Remember that close() is allowed on chan<- T (send-only) but not on <-chan T (receive-only). This is correct because closing is a producer action — it tells receivers that no more values will come.',
      'Use channel directions in struct fields to document how the struct interacts with the channel. A struct with a field results <-chan Result clearly reads results, while a struct with jobs chan<- Job clearly submits jobs.',
      'When building pipelines, establish the convention that each stage closes its own output channel when its input channel is drained. This makes pipeline teardown automatic and predictable.',
      'Do not over-restrict: if a function legitimately needs to both send and receive on a channel (e.g., a bidirectional protocol), use the bidirectional chan T type. Directional types are for clarity, not dogma.',
    ],

    mistakes: [
      'Trying to convert a receive-only channel back to bidirectional — this is a compile error. The direction restriction is permanent within the scope. You cannot circumvent it, even with type assertions or unsafe.',
      'Attempting to close a receive-only channel — close is only valid on send-only or bidirectional channels. If a consumer tries to close a receive-only channel, it gets a compile error. This enforces the rule that only producers should close channels.',
      'Passing a bidirectional channel everywhere instead of restricting direction — you lose the compile-time safety that prevents a consumer from accidentally sending or a producer from accidentally receiving. Always narrow the type in function signatures.',
      'Confusing the arrow direction — chan<- T means send-only (arrow into chan), <-chan T means receive-only (arrow out of chan). A mnemonic: the arrow shows what you can do TO the channel. chan<- means values go INTO the channel. <-chan means values come OUT of the channel.',
      'Forgetting that direction is a property of the reference, not the channel itself — the same underlying channel can be accessed as send-only by one goroutine and receive-only by another. The make() call creates a bidirectional channel; function signatures narrow the access.',
      'Using bidirectional channels in pipeline functions — this allows a pipeline stage to accidentally close its input channel, breaking the upstream stage. Always use <-chan T for input and return <-chan T for output.',
      'Not using channel directions in exported APIs — for library code, directional channels in function signatures are especially important because they tell users of your library what they can and cannot do with the channel, without them having to read your implementation.',
    ],
  },

  'select': {
    explanation: `\`select\` is like a phone operator watching multiple lines at once — whichever channel rings first, that's the one you pick up.

## What Is Select?

It's Go's way of **multiplexing channel operations**. You give it multiple channel cases, and it waits until one is ready to proceed. Think of \`switch\` but for channels instead of values.

\`\`\`
select {
case msg := <-ch1:
    // ch1 had something
case msg := <-ch2:
    // ch2 had something
}
\`\`\`

## Random Selection (Yes, Really)

If **multiple cases** are ready at the same time, Go picks one **at random**. This is deliberate — it prevents starvation and ensures fairness. You absolutely cannot rely on case ordering for priority.

> This trips people up. Your first case isn't "higher priority." If you need priority, you'll need nested selects (check the best practices).

## The \`default\` Case

Adding a \`default\` case makes \`select\` **non-blocking**. If no channel is ready, \`default\` fires immediately. This is great for "try to receive, but don't wait" patterns.

But be careful: a \`select\` with \`default\` inside a tight \`for\` loop is basically a busy-wait that will peg your CPU at 100%. Don't do that unless you enjoy melting laptops.

## Essential Patterns

\`select\` is the backbone of several critical Go patterns:

- **Timeouts**: race a data channel against \`time.After\` — first one wins
- **Cancellation**: combine a work channel with \`context.Done()\` for clean shutdown
- **Multiplexing**: read from whichever of N channels has data available

## The Nil Channel Trick

A \`nil\` channel in a \`select\` case is **permanently blocked** — that case will never fire. This is actually a feature! You can dynamically disable cases by setting a channel variable to \`nil\`. When a channel closes and you're done with it, set it to \`nil\` and \`select\` ignores it automatically. Super clean.

## Edge Cases

- \`select\` with a **single case** and no default is just a regular channel operation with extra syntax. Don't bother.
- An **empty** \`select{}\` with no cases blocks forever. Occasionally useful to keep \`main\` alive, but a \`sync.WaitGroup\` or channel receive is usually cleaner.`,

    realWorld: [
      {
        title: 'HTTP request with timeout',
        description: 'An HTTP handler calls a downstream service through a goroutine and uses select to race the result against a request deadline. If the downstream service responds before the timeout, the handler returns the result. If the timeout fires first, the handler returns HTTP 504 Gateway Timeout. The context.Done() channel from the request context provides the timeout, ensuring the handler respects client-side cancellation too.',
      },
      {
        title: 'Event loop with multiple input sources',
        description: 'A WebSocket connection manager uses select to handle three channels simultaneously: new messages from the client, messages to broadcast from the server, and a disconnect signal from the context. The select loop processes whichever event arrives first, maintaining responsive handling across all three sources without dedicating a goroutine to each.',
      },
      {
        title: 'Rate-limited worker with ticker and done',
        description: 'A metrics flusher goroutine uses select on a time.Ticker channel (flush every 10 seconds) and a context.Done() channel (shutdown). Each tick, it collects buffered metrics and sends them to the monitoring service. On shutdown, it performs a final flush and exits. The select ensures both timing and lifecycle are handled in a single clean loop.',
      },
      {
        title: 'Fan-in with dynamic channel set',
        description: 'A log aggregator receives log lines from multiple sources, each producing on its own channel. A select statement in a loop reads from whichever source has data available. When a source is exhausted and its channel closes, the aggregator sets that channel variable to nil, removing it from future select iterations. When all sources are nil, the loop exits.',
      },
    ],

    patterns: [
      {
        name: 'Basic select with two channels',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    ch1 := make(chan string)\n    ch2 := make(chan string)\n\n    go func() {\n        time.Sleep(100 * time.Millisecond)\n        ch1 <- "one"\n    }()\n\n    go func() {\n        time.Sleep(200 * time.Millisecond)\n        ch2 <- "two"\n    }()\n\n    // Wait for both values\n    for i := 0; i < 2; i++ {\n        select {\n        case msg := <-ch1:\n            fmt.Println("Received from ch1:", msg)\n        case msg := <-ch2:\n            fmt.Println("Received from ch2:", msg)\n        }\n    }\n}`,
        description: 'Select waits for whichever channel has a value first. In the first iteration, ch1 fires because it has a shorter sleep. In the second iteration, ch2 fires. The select handles both without knowing the order in advance.',
      },
      {
        name: 'Timeout using select and time.After',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    ch := make(chan string, 1)\n\n    go func() {\n        time.Sleep(2 * time.Second)\n        ch <- "result"\n    }()\n\n    select {\n    case res := <-ch:\n        fmt.Println("Got:", res)\n    case <-time.After(1 * time.Second):\n        fmt.Println("Timeout: operation took too long")\n    }\n}`,
        description: 'The select races the operation result against a timeout. time.After returns a channel that receives a value after the specified duration. Whichever fires first wins. This is the basic building block for deadline-based concurrency.',
      },
      {
        name: 'Non-blocking operations with default',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    messages := make(chan string)\n    signals := make(chan bool)\n\n    // Non-blocking receive\n    select {\n    case msg := <-messages:\n        fmt.Println("Received message:", msg)\n    default:\n        fmt.Println("No message available")\n    }\n\n    // Non-blocking send\n    msg := "hello"\n    select {\n    case messages <- msg:\n        fmt.Println("Sent message")\n    default:\n        fmt.Println("No receiver ready, message dropped")\n    }\n\n    // Multi-channel non-blocking\n    select {\n    case msg := <-messages:\n        fmt.Println("Message:", msg)\n    case sig := <-signals:\n        fmt.Println("Signal:", sig)\n    default:\n        fmt.Println("No activity")\n    }\n}`,
        description: 'The default case makes select non-blocking. If no channel operation can proceed immediately, default executes. This is useful for polling, tryLock patterns, and dropping messages when consumers are too slow. Avoid in tight loops without sleep — it becomes a CPU-burning busy wait.',
      },
      {
        name: 'Select with context cancellation',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "time"\n)\n\nfunc process(ctx context.Context, data <-chan int) {\n    for {\n        select {\n        case <-ctx.Done():\n            fmt.Println("Cancelled:", ctx.Err())\n            return\n        case v, ok := <-data:\n            if !ok {\n                fmt.Println("Channel closed, exiting")\n                return\n            }\n            fmt.Println("Processing:", v)\n        }\n    }\n}\n\nfunc main() {\n    ctx, cancel := context.WithTimeout(context.Background(), 300*time.Millisecond)\n    defer cancel()\n\n    data := make(chan int)\n    go func() {\n        for i := 0; ; i++ {\n            select {\n            case data <- i:\n            case <-ctx.Done():\n                close(data)\n                return\n            }\n            time.Sleep(100 * time.Millisecond)\n        }\n    }()\n\n    process(ctx, data)\n}`,
        description: 'The standard production pattern: a worker loop with select on both a data channel and context.Done(). The context provides cancellation and deadlines. Both the producer and consumer check context cancellation, ensuring clean shutdown. This pattern is used throughout the Go standard library and ecosystem.',
      },
      {
        name: 'Disabling a select case with nil channel',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    ch1 := make(chan int, 3)\n    ch2 := make(chan int, 3)\n\n    ch1 <- 1; ch1 <- 2; close(ch1)\n    ch2 <- 10; ch2 <- 20; close(ch2)\n\n    var c1, c2 = ch1, ch2\n    for c1 != nil || c2 != nil {\n        select {\n        case v, ok := <-c1:\n            if !ok {\n                c1 = nil // Disable this case\n                fmt.Println("ch1 closed")\n                continue\n            }\n            fmt.Println("ch1:", v)\n        case v, ok := <-c2:\n            if !ok {\n                c2 = nil // Disable this case\n                fmt.Println("ch2 closed")\n                continue\n            }\n            fmt.Println("ch2:", v)\n        }\n    }\n    fmt.Println("Both channels drained")\n}`,
        description: 'When a channel closes, set its variable to nil to remove it from the select. A nil channel in a select case is never ready, so it is effectively disabled. This is the idiomatic way to drain multiple channels without knowing which will close first.',
      },
    ],

    bestPractices: [
      'Always include a context.Done() or timeout case in production select loops. A select without a cancellation path means the goroutine has no way to stop, which leads to goroutine leaks during shutdown.',
      'Do not rely on select case ordering for priority. When multiple cases are ready, Go selects one at random. If you need priority, use nested selects: first try the high-priority case with a default, then fall through to a full select.',
      'Use the nil channel technique to disable select cases dynamically. When a channel is drained and closed, set it to nil so the select stops considering it. This is cleaner than restructuring the select or using boolean flags.',
      'Avoid select with default in tight loops — it becomes a busy wait that consumes 100% CPU. If you need periodic polling, use a time.Ticker as one of the select cases instead of default with a manual sleep.',
      'Use time.After carefully in loops — each call allocates a new timer that is not garbage collected until it fires. In a hot loop, use time.NewTimer with Reset() instead, or use time.AfterFunc for one-shot timers.',
      'Combine select with for-range on channels when processing multiple channels with different lifecycles. The select handles multiplexing, and nil-channel assignment handles termination.',
      'Use an empty select (select{}) only when you intentionally want to block forever. This is rare and usually indicates a design issue. Prefer explicit waits on channels or WaitGroups.',
      'When using select for non-blocking sends, accept that messages may be dropped. If dropping is unacceptable, use a blocking send instead and let backpressure propagate naturally.',
      'Keep select cases simple — one channel operation per case. If a case needs complex logic, call a function. This keeps the select readable and makes it clear what channel operations are being multiplexed.',
      'Test select-heavy code with the race detector (-race flag). Select timing is non-deterministic, so race conditions in the surrounding code may only manifest under specific scheduling orders.',
    ],

    mistakes: [
      'Assuming select cases execute in order — when multiple cases are ready, Go picks one randomly. Code that relies on the first case having priority over the second will have intermittent bugs. Use nested selects for priority.',
      'Using time.After in a for-select loop without understanding the leak — each iteration creates a new timer. In a loop that executes thousands of times per second, this creates thousands of pending timers consuming memory. Use time.NewTimer and call timer.Reset() after each use.',
      'Putting a default case in a for-select loop without a sleep or ticker — this creates a busy loop that pegs a CPU core at 100%. Either remove default (to block until a case is ready) or add a time.Ticker case for controlled polling intervals.',
      'Forgetting to handle the ok value when receiving from a channel in select — if the channel is closed, the receive succeeds immediately with the zero value and ok=false. Without checking ok, you process zero values as if they were real data, leading to ghost work.',
      'Using select with a single case and no default — this is equivalent to a plain channel operation and adds unnecessary complexity. Just use the channel operation directly.',
      'Blocking forever in a select because all channels are nil — if you nil out channels as they close but your loop condition does not check for all-nil, the select blocks forever. Always check your exit condition: when all channels are nil (or a count reaches zero), break the loop.',
      'Not handling context cancellation in both producer and consumer — if only the consumer checks ctx.Done() but the producer does not, the producer may block forever trying to send to a channel that no one is reading. Both sides of a channel should be context-aware.',
      'Panicking on a send to a closed channel inside select — select does not protect you from sending to a closed channel. If one case closes a channel and another case sends to it, you get a panic. Track channel state carefully, or use the recover pattern.',
      'Using select to implement priority queues — select does not support priority. Workarounds with nested selects are fragile and hard to maintain. For true priority processing, use a heap-based priority queue protected by a mutex.',
    ],
  },
};

export default { ...pt1, ...pt2, ...pt3 };
