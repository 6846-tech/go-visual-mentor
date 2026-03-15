export default {
  'timeouts': {
    explanation: `Ever waited at a restaurant for 45 minutes only to realize nobody's coming to take your order? That's what a Go program without timeouts feels like -- except instead of wasting your lunch break, you're leaking goroutines and slowly burning your server to the ground.

## Why Timeouts Matter

Without timeouts, any **blocking operation** -- a channel receive, a network call, a database query -- can hang forever. Timeouts are your program's way of saying *"I'll wait this long and not a second more."*

Go gives you two clean approaches:
- **\`select\` + \`time.After\`** -- the quick-and-simple approach
- **\`context.WithTimeout\`** -- the production-grade approach

## The Select + time.After Pattern

\`time.After(duration)\` returns a channel that fires once after the duration elapses. Pair it with \`select\` and you've got a race between your actual work and the clock:

- Work channel delivers first? You get the result.
- Timer channel fires first? You hit the timeout branch.

> Think of it like ordering food with a "if it's not here in 15 minutes, I'm leaving" rule. Simple, effective, no drama.

This is the foundational timeout pattern in Go and shows up in virtually every concurrent program.

## The Context-Based Approach

\`context.WithTimeout\` wraps a parent context with a deadline. The derived context has a \`Done()\` channel that closes when time's up (or when you explicitly cancel).

Why is this the **production favorite**? Because contexts propagate through call chains. Pass a timeout context to a function, and that function *and all its sub-calls* share the same deadline. When the outer timeout expires, everything downstream gets the memo simultaneously. No leaked goroutines hiding in the basement.

## Performance Gotcha

Here's a sneaky detail: \`time.After\` creates a timer that sticks around in memory until it fires -- even if you don't need it anymore. In hot loops, this means timer objects pile up like dirty dishes. For performance-critical paths, use \`time.NewTimer\` with explicit \`Stop\` and drain logic instead.

\`context.WithTimeout\` handles this cleanup internally, which is another reason it's the go-to choice for most scenarios.

## The Elegant Design

Go treats a timeout as *just another channel event*. No OS-level timer APIs, no thread interruption, no callbacks. Just channels racing in a \`select\`. This keeps timeout logic simple, testable, and beautifully composable with everything else in your concurrent toolkit.`,

    realWorld: [
      {
        title: 'HTTP API call with timeout',
        description: 'A microservice calling a downstream API needs a timeout to avoid hanging when the downstream service is slow or unresponsive. You create a context with a 3-second timeout, pass it to http.NewRequestWithContext, and the HTTP client automatically aborts the request if the deadline passes. Without this, a single slow dependency can exhaust your goroutine pool and cause cascading failures across your entire system.',
      },
      {
        title: 'Database query timeout',
        description: 'Production database queries should always have timeouts. A query that normally takes 50ms might take 30 seconds during a table lock or heavy load. Using context.WithTimeout and passing it to db.QueryContext ensures the query is canceled server-side when the timeout fires, freeing both the Go goroutine and the database connection back to the pool.',
      },
      {
        title: 'Graceful shutdown with timeout',
        description: 'When shutting down an HTTP server, you want to give in-flight requests time to complete but not wait forever. server.Shutdown(ctx) with a 15-second timeout context drains active connections gracefully. If connections are still open after 15 seconds, the context expires and shutdown proceeds forcefully, preventing a deploy from hanging indefinitely.',
      },
    ],

    patterns: [
      {
        name: 'Select with time.After timeout',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc longOperation() <-chan string {\n    ch := make(chan string)\n    go func() {\n        time.Sleep(2 * time.Second) // simulate slow work\n        ch <- "operation complete"\n    }()\n    return ch\n}\n\nfunc main() {\n    result := longOperation()\n\n    select {\n    case val := <-result:\n        fmt.Println("Success:", val)\n    case <-time.After(1 * time.Second):\n        fmt.Println("Timeout: operation took too long")\n    }\n}`,
        description: 'The fundamental timeout pattern in Go. time.After returns a channel that fires after the duration. The select races the work channel against the timer channel. Whichever delivers first determines the outcome. This is the idiomatic Go timeout mechanism.',
      },
      {
        name: 'Context-based timeout',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "time"\n)\n\nfunc fetchData(ctx context.Context) (string, error) {\n    ch := make(chan string, 1)\n    go func() {\n        time.Sleep(2 * time.Second) // simulate work\n        ch <- "data payload"\n    }()\n\n    select {\n    case result := <-ch:\n        return result, nil\n    case <-ctx.Done():\n        return "", ctx.Err() // context.DeadlineExceeded\n    }\n}\n\nfunc main() {\n    ctx, cancel := context.WithTimeout(context.Background(), 1*time.Second)\n    defer cancel() // always cancel to release resources\n\n    data, err := fetchData(ctx)\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("Got:", data)\n}`,
        description: 'The production-grade timeout pattern. context.WithTimeout creates a derived context whose Done channel closes after the timeout. Always defer cancel() to release the internal timer even if the operation completes before the deadline. The ctx.Err() returns context.DeadlineExceeded for timeouts.',
      },
      {
        name: 'Timeout with cleanup using time.NewTimer',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    work := make(chan string, 1)\n    go func() {\n        time.Sleep(500 * time.Millisecond)\n        work <- "done"\n    }()\n\n    timer := time.NewTimer(1 * time.Second)\n    defer timer.Stop() // prevent timer leak\n\n    select {\n    case result := <-work:\n        // Stop and drain the timer if it hasn't fired\n        if !timer.Stop() {\n            <-timer.C\n        }\n        fmt.Println("Result:", result)\n    case <-timer.C:\n        fmt.Println("Timed out")\n    }\n}`,
        description: 'For performance-sensitive code, use time.NewTimer instead of time.After so you can call Stop to release the timer immediately when work completes. This prevents unnecessary timer allocations from accumulating in the runtime. The drain pattern (if !timer.Stop then receive from timer.C) avoids a race where the timer fires between your check and the stop.',
      },
      {
        name: 'Nested timeouts with context',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "time"\n)\n\nfunc step(ctx context.Context, name string, dur time.Duration) error {\n    select {\n    case <-time.After(dur):\n        fmt.Printf("  %s completed\\n", name)\n        return nil\n    case <-ctx.Done():\n        fmt.Printf("  %s canceled: %v\\n", name, ctx.Err())\n        return ctx.Err()\n    }\n}\n\nfunc pipeline(ctx context.Context) error {\n    // Inner timeout: each step gets at most 500ms\n    for _, s := range []string{"fetch", "transform", "store"} {\n        stepCtx, cancel := context.WithTimeout(ctx, 500*time.Millisecond)\n        err := step(stepCtx, s, 200*time.Millisecond)\n        cancel()\n        if err != nil {\n            return err\n        }\n    }\n    return nil\n}\n\nfunc main() {\n    // Outer timeout: entire pipeline gets 2 seconds\n    ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)\n    defer cancel()\n\n    if err := pipeline(ctx); err != nil {\n        fmt.Println("Pipeline failed:", err)\n    } else {\n        fmt.Println("Pipeline succeeded")\n    }\n}`,
        description: 'Contexts compose hierarchically. The outer context sets a total budget for the pipeline, while each step gets its own tighter timeout. If the outer context expires, all inner contexts are canceled immediately. This pattern is essential for multi-step operations where you need both per-step and total deadlines.',
      },
    ],

    bestPractices: [
      'Always defer cancel() immediately after creating a context with context.WithTimeout or context.WithDeadline. Forgetting to cancel leaks the internal timer and the goroutine that monitors it until the timeout fires naturally.',
      'Use context.WithTimeout for production code rather than bare time.After, because contexts propagate through function call chains and cancel all downstream operations when the timeout expires.',
      'Check ctx.Err() to distinguish between context.DeadlineExceeded (timeout) and context.Canceled (explicit cancellation). This distinction matters for logging, metrics, and retry decisions.',
      'Prefer time.NewTimer over time.After in hot paths or loops. time.After allocates a timer that cannot be stopped, so in a loop that runs thousands of times per second, you accumulate thousands of live timers until they each fire.',
      'Set timeouts at the outermost call site and pass the context inward. Let the caller decide how long to wait rather than hardcoding timeouts deep inside library functions. Library functions should accept a context parameter.',
      'Use tiered timeouts for multi-step operations: a total budget for the entire operation plus tighter per-step timeouts. This prevents a single slow step from consuming the entire time budget.',
      'When using time.NewTimer with select, always drain the timer channel after Stop returns false to avoid a race condition where the timer fires between your stop attempt and the channel read.',
      'Include timeout values in your application configuration rather than hardcoding them. Different environments (development, staging, production) may need different timeout values based on network latency and load characteristics.',
      'Add timeout information to error messages and logs. Instead of just "request failed", log "request to payments-service timed out after 3s" so operators can tune timeout values based on real-world data.',
      'Test timeout behavior explicitly. Write tests with short timeouts (10ms) to verify your code handles the timeout case correctly, including proper cleanup of goroutines and resources.',
    ],

    mistakes: [
      'Using time.After in a for-select loop — each iteration allocates a new timer that cannot be garbage collected until it fires. In a tight loop receiving from channels, this leaks memory rapidly. Use time.NewTimer and Reset it on each iteration instead.',
      'Forgetting defer cancel() after context.WithTimeout — the internal timer and its monitoring goroutine remain live until the timeout fires naturally, even if the work completed instantly. This is a resource leak visible under load.',
      'Hardcoding timeouts inside library functions — this prevents callers from controlling how long they are willing to wait. Accept a context.Context parameter and let the caller set the deadline.',
      'Setting timeouts too aggressively — a 100ms timeout for a database query that normally takes 50ms will cause frequent false timeouts during minor load spikes. Base timeout values on observed p99 latency with headroom, not on average latency.',
      'Not checking whether the operation succeeded despite a timeout — a goroutine performing work may complete its side effects (writing to a database, sending an email) even after the caller gives up and takes the timeout branch. Use context cancellation to signal the worker to abort.',
      'Using time.Sleep as a timeout mechanism — time.Sleep blocks the goroutine unconditionally and cannot be canceled. It does not compose with other channel operations via select. Always use channel-based timeouts.',
      'Ignoring the timer drain after Stop — if timer.Stop() returns false, the timer has already fired and its value is sitting in the channel. If you do not drain it, a subsequent select may unexpectedly receive from the stale timer.',
      'Creating a new context.WithTimeout without deriving from the incoming context — using context.Background() inside a function that receives a parent context ignores the caller deadline. Always derive from the parent: context.WithTimeout(parentCtx, duration).',
      'Relying on time.After for cancellation propagation — time.After only fires once after a fixed delay. It does not respond to cancellation signals. If you need both timeout and cancellation, use context.WithTimeout which handles both.',
      'Setting the same timeout for retries without adjustment — if your initial timeout is 2 seconds and you retry 3 times, the total wait is 6 seconds. Use a shrinking timeout per retry or a shared deadline context so total time is bounded.',
    ],
  },

  'non-blocking-channel-operations': {
    explanation: `Normally, channel operations in Go are like a stubborn doorbell -- you press it and stand there until someone answers. But sometimes you just want to knock, and if nobody's home, move on with your day. That's what non-blocking channel operations are all about.

## The Magic Ingredient: \`default\`

By adding a \`default\` case to a \`select\` statement, you turn a blocking operation into a "try and see" operation. If no channel is ready, \`default\` fires immediately -- no waiting, no blocking, no drama.

## Try-Send: "Take This If You Can"

The **try-send** pattern attempts to send a value on a channel. If the buffer is full (or nobody's receiving on an unbuffered channel), the \`default\` case runs and you handle it -- drop the value, log it, try an alternative.

> This is perfect for **best-effort delivery**. Think of a metrics pipeline: you want to emit data points, but you'd rather drop a metric than slow down your hot path waiting for a sluggish consumer.

## Try-Receive: "Got Anything For Me?"

The **try-receive** pattern checks a channel for a value without committing to wait. No value available? The \`default\` case runs and your goroutine keeps doing other things.

Great for:
- Polling for cancellation signals between work items
- Checking for new messages without stalling
- Draining channels during shutdown

## The Trade-Off

Here's the thing -- non-blocking operations **sacrifice synchronization guarantees** for responsiveness. With a blocking send, you *know* the receiver got the value. With a try-send, you genuinely don't know if it landed. That's a real trade-off, so use these deliberately.

## Multi-Way Non-Blocking Select

You can check **multiple channels** at once with a \`default\` fallback. The runtime checks all cases simultaneously, picks a ready one at random (if several are ready), or falls through to \`default\`. This lets you do multi-channel polling in a single, elegant statement.

> Think of it like speed-dating: you check all your options at once, and if nobody clicks, you head home early.`,

    realWorld: [
      {
        title: 'Metrics emission without blocking',
        description: 'A high-throughput HTTP server emits request metrics (latency, status code, path) to a metrics pipeline via a buffered channel. Using a try-send pattern, the server attempts to send each metric but drops it via the default case if the channel buffer is full. This ensures the request handler never blocks waiting for the metrics consumer, maintaining low latency for actual requests at the cost of occasionally losing metric data points.',
      },
      {
        title: 'Rate limiter with try-receive',
        description: 'A token bucket rate limiter uses a buffered channel as the bucket. Each token is a value in the channel. When a request arrives, the handler does a try-receive on the token channel. If a token is available, the request proceeds. If the channel is empty (no tokens), the default case fires and the request is rejected with HTTP 429 Too Many Requests. The token refill goroutine periodically sends new tokens into the channel.',
      },
      {
        title: 'Graceful shutdown signal check',
        description: 'A worker goroutine processing items from a queue periodically checks a shutdown channel between items using a try-receive. If the shutdown signal has been sent, the worker finishes its current item and exits cleanly. If no signal is present, it continues to the next item without blocking. This allows responsive shutdown without interrupting in-progress work.',
      },
    ],

    patterns: [
      {
        name: 'Non-blocking receive (try-receive)',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    messages := make(chan string, 1)\n\n    // Channel is empty, so this would block without default\n    select {\n    case msg := <-messages:\n        fmt.Println("Received:", msg)\n    default:\n        fmt.Println("No message available")\n    }\n\n    // Now send a message\n    messages <- "hello"\n\n    // Channel has a value, so this succeeds\n    select {\n    case msg := <-messages:\n        fmt.Println("Received:", msg)\n    default:\n        fmt.Println("No message available")\n    }\n}`,
        description: 'The default case makes the receive non-blocking. When the channel is empty, execution falls to default immediately instead of waiting. This is useful for polling and checking channels between other operations.',
      },
      {
        name: 'Non-blocking send (try-send)',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    // Buffered channel with capacity 1\n    signals := make(chan string, 1)\n    signals <- "first" // fill the buffer\n\n    // Buffer is full, send would block without default\n    select {\n    case signals <- "second":\n        fmt.Println("Sent successfully")\n    default:\n        fmt.Println("Channel full, message dropped")\n    }\n\n    // Receive the first message to free space\n    fmt.Println("Got:", <-signals)\n\n    // Now the buffer has room\n    select {\n    case signals <- "second":\n        fmt.Println("Sent successfully")\n    default:\n        fmt.Println("Channel full, message dropped")\n    }\n}`,
        description: 'A non-blocking send attempts to place a value in the channel. If the buffer is full or no receiver is waiting, the default case fires and you can log the drop, increment a counter, or try an alternative path.',
      },
      {
        name: 'Multi-way non-blocking select',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    ch1 := make(chan string, 1)\n    ch2 := make(chan int, 1)\n\n    // Try to receive from either channel\n    select {\n    case s := <-ch1:\n        fmt.Println("Got string:", s)\n    case n := <-ch2:\n        fmt.Println("Got number:", n)\n    default:\n        fmt.Println("Neither channel ready")\n    }\n\n    // Put values in both\n    ch1 <- "hello"\n    ch2 <- 42\n\n    // One will be selected randomly\n    select {\n    case s := <-ch1:\n        fmt.Println("Got string:", s)\n    case n := <-ch2:\n        fmt.Println("Got number:", n)\n    default:\n        fmt.Println("Neither channel ready")\n    }\n}`,
        description: 'A select with multiple channel cases and default checks all channels simultaneously. If multiple are ready, one is chosen at random by the Go runtime. If none are ready, default fires. This enables multi-channel polling in a single statement.',
      },
      {
        name: 'Best-effort metrics emission',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\ntype Metric struct {\n    Name  string\n    Value float64\n}\n\nfunc emitMetric(ch chan<- Metric, m Metric) {\n    select {\n    case ch <- m:\n        // sent successfully\n    default:\n        // channel full, drop the metric\n        // In production: increment a dropped-metrics counter\n    }\n}\n\nfunc main() {\n    metrics := make(chan Metric, 10)\n\n    // Consumer\n    go func() {\n        for m := range metrics {\n            fmt.Printf("Metric: %s = %.2f\\n", m.Name, m.Value)\n            time.Sleep(100 * time.Millisecond) // simulate slow consumer\n        }\n    }()\n\n    // Producer: emit 20 metrics rapidly\n    for i := 0; i < 20; i++ {\n        emitMetric(metrics, Metric{\n            Name:  "request_latency_ms",\n            Value: float64(i * 10),\n        })\n    }\n\n    time.Sleep(3 * time.Second)\n    close(metrics)\n}`,
        description: 'A production pattern for metrics pipelines. The emitMetric function uses try-send to avoid blocking the caller when the metrics channel buffer is full. Some metrics may be dropped, which is acceptable for observability data where completeness is not critical.',
      },
      {
        name: 'Cancellation check between work items',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "time"\n)\n\nfunc processItems(ctx context.Context, items []int) {\n    for _, item := range items {\n        // Check for cancellation between items\n        select {\n        case <-ctx.Done():\n            fmt.Printf("Canceled after processing some items: %v\\n", ctx.Err())\n            return\n        default:\n            // No cancellation, continue\n        }\n\n        // Process the item\n        fmt.Printf("Processing item %d\\n", item)\n        time.Sleep(200 * time.Millisecond)\n    }\n    fmt.Println("All items processed")\n}\n\nfunc main() {\n    ctx, cancel := context.WithTimeout(context.Background(), 500*time.Millisecond)\n    defer cancel()\n\n    items := []int{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}\n    processItems(ctx, items)\n}`,
        description: 'A non-blocking receive on ctx.Done() checks whether cancellation has been requested without blocking the processing loop. This pattern enables responsive cancellation in CPU-bound work that does not naturally interact with channels.',
      },
    ],

    bestPractices: [
      'Use non-blocking operations only when dropping or deferring is acceptable. If every value must be processed, use a blocking send/receive instead of silently dropping values in the default case.',
      'Always use buffered channels with try-send patterns. An unbuffered channel with try-send will almost always hit the default case because it requires a receiver to be waiting at the exact moment of the send.',
      'Track dropped messages when using try-send for best-effort delivery. Increment a counter or log periodically so you can monitor how often values are being dropped and resize the buffer if needed.',
      'Prefer context.Done() over custom cancellation channels for shutdown checks. Context integrates with the standard library (HTTP, database, gRPC) and propagates cancellation through call chains automatically.',
      'Size your buffered channel appropriately for try-send patterns. The buffer acts as a shock absorber between producer and consumer. Too small and you drop messages frequently; too large and you waste memory and delay processing.',
      'Do not use non-blocking select in a tight loop without a sleep or other throttling. A for loop with a non-blocking select that always hits default becomes a CPU-spinning busy-wait loop. Add time.Sleep or use a ticker for polling intervals.',
      'Document the dropped-message behavior at the API boundary. If a function uses try-send internally, callers need to know that delivery is best-effort, not guaranteed.',
      'Use the comma-ok pattern for non-blocking receives when you need to distinguish between "no value ready" and "channel closed with zero value". The default case handles "not ready", while the comma-ok handles "closed".',
    ],

    mistakes: [
      'Using non-blocking receive when you should block — if your goroutine has nothing else to do while waiting, a non-blocking receive in a loop wastes CPU. Just use a blocking receive or select without default.',
      'Busy-waiting with non-blocking select in a tight loop — a for loop with select-default that spins continuously uses 100% CPU on one core. Add time.Sleep, use a ticker, or restructure to use blocking select when there is no work to do.',
      'Assuming try-send guarantees delivery — it does not. The value is silently dropped if the channel is full. If you need guaranteed delivery, use a blocking send or implement backpressure (block the producer until the consumer catches up).',
      'Using an unbuffered channel with try-send — an unbuffered channel requires a goroutine to be blocked on receive at the exact moment of the send. Try-send on an unbuffered channel almost never succeeds because the timing window is vanishingly small.',
      'Forgetting to handle the default case meaningfully — an empty default case silently swallows the "not ready" condition. At minimum, consider logging, incrementing a metric, or setting a flag so the caller knows the operation did not proceed.',
      'Using non-blocking operations where ordering matters — select with multiple cases does not guarantee order. If you need to prefer one channel over another, check the high-priority channel first with its own non-blocking select before checking others.',
      'Mixing blocking and non-blocking semantics inconsistently — if some senders block and others use try-send on the same channel, the system behavior becomes hard to reason about. Be consistent in how a channel is used.',
      'Not draining channels during shutdown — if you close a channel while there are pending values, those values are still readable. Use a for-range loop to drain remaining values before considering the channel fully consumed.',
    ],
  },

  'closing-channels': {
    explanation: `Closing a channel isn't like closing a file or freeing memory -- it's more like a store flipping its sign to "CLOSED." Everyone can still see what's on the shelves, but nothing new is coming in.

## What \`close()\` Actually Does

When you call \`close(ch)\`, you're **broadcasting** to every receiver: *"No more values will ever be sent here."* After closing:
- Any **buffered values** are still delivered in order (the shelves aren't empty yet!)
- Once drained, all receives return the **zero value** immediately
- Any attempt to **send** on a closed channel causes a **panic**

> Here's the superpower: if 100 goroutines are blocked receiving on the same channel, closing it unblocks *all of them* at once. Sending a value would only wake up one. That's the broadcast property, and it's incredibly useful.

## The Comma-Ok Idiom

How do you tell the difference between "someone sent me a zero" and "the channel is closed"? With **comma-ok**:

\`value, ok := <-ch\` -- when \`ok\` is \`true\`, you got a real value. When \`ok\` is \`false\`, the channel is closed and drained. This matters a lot when \`0\`, \`""\`, or \`nil\` are legitimate data values.

## Range Loops and Close: Best Friends

\`for v := range ch\` automatically stops when the channel is closed and drained. This is the most common way to consume channels. But here's the catch -- if you forget to close the channel, the range loop blocks forever. That's a **goroutine leak**, and it'll haunt you in production.

## The Golden Rule: Senders Close

Only the **sender** should close a channel. The sender knows when there's nothing left to send. If a receiver closes the channel while the sender is still going, the next send panics -- and nobody wants that.

For **multiple senders**, coordinate with a \`sync.WaitGroup\` or a dedicated closer goroutine that waits for all senders to finish before calling \`close()\`.

## Panic Alert

Two things that will ruin your day:
- Closing a channel **twice** -- panic
- Closing a **nil** channel -- also panic

In well-structured Go code, every channel has a clear **owner**: the goroutine that creates it, writes to it, and eventually closes it. When ownership is clear, panics don't happen.`,

    realWorld: [
      {
        title: 'Pipeline stage termination',
        description: 'In a data processing pipeline where each stage reads from an input channel and writes to an output channel, closing the output channel signals to the next stage that no more data is coming. The downstream stage uses for-range to consume all values and then closes its own output channel, propagating the shutdown signal through the entire pipeline.',
      },
      {
        title: 'Broadcast shutdown signal',
        description: 'A server managing 50 worker goroutines needs to tell all of them to stop. Instead of sending 50 individual stop messages, the coordinator closes a shared quit channel. All 50 workers detect the close via their select statements and begin cleanup. This is the broadcast property of close() in action — one close unblocks all receivers.',
      },
      {
        title: 'Fan-in with multiple producers',
        description: 'A search service queries 5 backends concurrently, each sending results into a shared results channel. A separate goroutine uses a WaitGroup to wait for all 5 searchers to finish, then closes the results channel. The consumer uses for-range on the results channel, collecting all results until the channel closes.',
      },
    ],

    patterns: [
      {
        name: 'Basic channel close and range',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    jobs := make(chan int, 5)\n\n    // Producer: send values then close\n    go func() {\n        for i := 1; i <= 5; i++ {\n            jobs <- i\n        }\n        close(jobs) // signal: no more jobs\n    }()\n\n    // Consumer: range stops when channel is closed\n    for job := range jobs {\n        fmt.Println("Processing job", job)\n    }\n    fmt.Println("All jobs done")\n}`,
        description: 'The sender closes the channel after sending all values. The receiver uses for-range, which automatically breaks when the channel is closed and drained. This is the most common producer-consumer pattern in Go.',
      },
      {
        name: 'Comma-ok to detect closed channel',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    ch := make(chan int, 2)\n    ch <- 0 // zero is a valid value\n    ch <- 1\n    close(ch)\n\n    for {\n        val, ok := <-ch\n        if !ok {\n            fmt.Println("Channel closed")\n            break\n        }\n        fmt.Printf("Received %d (ok=%t)\\n", val, ok)\n    }\n}`,
        description: 'The comma-ok pattern distinguishes a real zero value (ok=true) from a closed-channel zero value (ok=false). Essential when the zero value of the channel type is meaningful data.',
      },
      {
        name: 'Broadcast signal with close',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n    "time"\n)\n\nfunc worker(id int, quit <-chan struct{}, wg *sync.WaitGroup) {\n    defer wg.Done()\n    for {\n        select {\n        case <-quit:\n            fmt.Printf("Worker %d: shutting down\\n", id)\n            return\n        default:\n            // simulate work\n            time.Sleep(100 * time.Millisecond)\n        }\n    }\n}\n\nfunc main() {\n    quit := make(chan struct{})\n    var wg sync.WaitGroup\n\n    for i := 1; i <= 5; i++ {\n        wg.Add(1)\n        go worker(i, quit, &wg)\n    }\n\n    time.Sleep(500 * time.Millisecond)\n    fmt.Println("Sending shutdown signal...")\n    close(quit) // broadcasts to ALL workers\n\n    wg.Wait()\n    fmt.Println("All workers stopped")\n}`,
        description: 'Closing a channel unblocks all goroutines waiting on it. This is the broadcast property: one close wakes every receiver. Using chan struct{} emphasizes that the channel carries a signal, not data.',
      },
      {
        name: 'Multi-sender close coordination with WaitGroup',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\nfunc producer(id int, ch chan<- int, wg *sync.WaitGroup) {\n    defer wg.Done()\n    for i := 0; i < 3; i++ {\n        ch <- id*10 + i\n    }\n}\n\nfunc main() {\n    ch := make(chan int, 20)\n    var wg sync.WaitGroup\n\n    // Launch 4 producers\n    for i := 1; i <= 4; i++ {\n        wg.Add(1)\n        go producer(i, ch, &wg)\n    }\n\n    // Closer goroutine: waits for all producers, then closes\n    go func() {\n        wg.Wait()\n        close(ch)\n    }()\n\n    // Consumer: range until closed\n    for val := range ch {\n        fmt.Println("Received:", val)\n    }\n    fmt.Println("Channel closed, all producers done")\n}`,
        description: 'When multiple goroutines send on the same channel, use a WaitGroup and a separate closer goroutine. The closer waits for all senders to finish before closing the channel. This prevents the panic that would occur if a sender writes to a closed channel.',
      },
      {
        name: 'Done channel pattern',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc doWork(done chan struct{}) {\n    fmt.Println("Working...")\n    time.Sleep(1 * time.Second)\n    fmt.Println("Work complete")\n    close(done) // signal completion\n}\n\nfunc main() {\n    done := make(chan struct{})\n    go doWork(done)\n\n    // Block until done is closed\n    <-done\n    fmt.Println("Main: worker finished")\n}`,
        description: 'A channel closed to signal completion. The main goroutine blocks on receive until close(done) is called. This is simpler than WaitGroup for single-goroutine coordination and is the basis for context.Done().',
      },
    ],

    bestPractices: [
      'Only the sender should close a channel. The sender knows when there are no more values to send. If a receiver closes the channel, the sender may panic on the next send.',
      'Use chan struct{} for signal-only channels. The empty struct occupies zero bytes and communicates intent: this channel carries signals, not data.',
      'Always close channels that are consumed with for-range. Without a close, the range loop blocks forever, leaking the consuming goroutine.',
      'Use a separate closer goroutine with sync.WaitGroup when multiple senders share a channel. The closer waits for all senders to finish, then closes the channel safely.',
      'Prefer closing a channel over sending a sentinel value (like -1 or nil). Closing leverages Go built-in mechanics (range stops, comma-ok returns false) and broadcasts to all receivers simultaneously.',
      'Document which goroutine owns and closes each channel. In complex concurrent systems, channel ownership ambiguity is a common source of double-close panics.',
      'Use sync.Once if there is any possibility of a channel being closed from multiple places. once.Do(func() { close(ch) }) guarantees the close happens exactly once.',
      'Do not close channels you do not own. If you receive a channel as a parameter, assume you are a consumer unless the function signature and documentation explicitly grant you ownership.',
      'Recover from panics caused by sending on a closed channel only as a last resort. The proper fix is to restructure your code so the sender finishes before the close happens.',
      'Test your closing logic with the race detector (go test -race). Data races around channel close and send operations are common and the race detector catches them reliably.',
    ],

    mistakes: [
      'Closing a channel from the receiver side — the sender may still be sending and will panic. Always close from the sender or a coordinating goroutine that knows all senders are done.',
      'Closing a channel twice — this panics at runtime. Use sync.Once or a boolean guard with a mutex if there is any ambiguity about whether close has been called.',
      'Forgetting to close a channel consumed by for-range — the consuming goroutine blocks forever waiting for more values, causing a goroutine leak that grows over the lifetime of the program.',
      'Closing a nil channel — this panics. Always initialize channels with make() before closing them, and check for nil if the channel is conditionally created.',
      'Sending on a closed channel — this panics. Ensure all senders are done before closing. Use a WaitGroup or coordination channel to sequence the close after the last send.',
      'Not using comma-ok when the zero value is valid data — receiving from a closed chan int returns 0, which might be a valid data point. Without the comma-ok check, you process stale zero values as real data.',
      'Using close() as a cleanup or resource release mechanism — close is a signal that no more values will be sent. It does not free memory or release locks. Channels are garbage collected like any other Go value.',
      'Trying to reopen a closed channel — Go channels cannot be reopened once closed. If you need to resume sending, create a new channel and distribute it to receivers.',
      'Assuming close() delivers a value — close delivers the zero value to receivers, but it is a signal, not data. Do not rely on the zero value received from a closed channel as meaningful output.',
      'Not draining a buffered channel after close — buffered values remain readable after close. If you close a buffered channel with 5 pending values, receivers get those 5 values in order before getting zero values with ok=false.',
    ],
  },

  'range-over-channels': {
    explanation: `Range over a channel is Go's way of saying *"give me everything you've got, and let me know when you're done."* The \`for v := range ch\` syntax is elegant, concise, and probably the most common channel consumption pattern you'll write.

## How It Works

The loop repeatedly receives values from the channel, assigns each one to your variable, and **automatically stops** when the channel is closed and all buffered values are drained. Under the hood, it's doing the comma-ok receive-and-check dance for you -- but way cleaner.

> It's like a conveyor belt at a sushi restaurant. Plates keep coming, you keep grabbing them, and when the kitchen closes the belt, you finish what's in front of you and you're done.

## The Producer-Consumer Dream Team

This pattern is the backbone of Go concurrency:
- A **producer** goroutine generates values and sends them on a channel
- When it's done, it **closes the channel**
- A **consumer** uses \`for v := range ch\` to process everything

The beautiful part? **Backpressure is built in.** If the consumer is slow, the producer blocks on send (for unbuffered or full buffered channels), naturally throttling itself. No extra code needed.

## The Close Contract

Here's the one rule you absolutely cannot forget: **the channel must be closed**, or the range loop blocks forever. That's a goroutine leak, and it's the #1 mistake with this pattern.

Always use \`defer close(ch)\` in your producer to guarantee the channel gets closed, even on error paths or panics.

## Fan-Out: Multiple Consumers

Multiple goroutines can range over the **same channel**. Each value goes to exactly one consumer -- it's not broadcast. The Go runtime distributes work fairly across all consumers. This gives you a dead-simple worker pool pattern with almost no boilerplate.

## A Go Classic

Range-over-channels has been a cornerstone of Go concurrency since Go 1.0 (Go 1.22 introduced range-over-functions, which is a separate concept). It integrates beautifully with pipelines, fan-out/fan-in, and generator functions that return receive-only channels.`,

    realWorld: [
      {
        title: 'Log processing pipeline',
        description: 'A log ingestion service reads log lines from files or network streams and sends them through a channel. A consumer goroutine ranges over the channel, parsing each line, applying filters, and forwarding matching entries to storage. When the input source is exhausted (EOF or connection close), the producer closes the channel and the consumer exits cleanly after processing all remaining buffered entries.',
      },
      {
        title: 'Database result streaming',
        description: 'A query function returns a channel of result rows instead of loading all rows into memory. The function launches a goroutine that iterates over sql.Rows, sends each row object on the channel, and closes the channel when rows.Next() returns false. The caller uses for-range to process rows one at a time, enabling constant-memory processing of million-row result sets.',
      },
      {
        title: 'Fan-out work distribution',
        description: 'An image processing service receives upload URLs on a channel. Five worker goroutines each range over the same channel, competing for work items. Each URL is delivered to exactly one worker, which downloads, resizes, and stores the image. The producer closes the channel when no more URLs remain, and all workers exit their range loops and signal completion via a WaitGroup.',
      },
    ],

    patterns: [
      {
        name: 'Basic range over channel',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    ch := make(chan string, 3)\n    ch <- "alpha"\n    ch <- "beta"\n    ch <- "gamma"\n    close(ch)\n\n    // Range receives all values, stops on close\n    for msg := range ch {\n        fmt.Println(msg)\n    }\n    fmt.Println("Channel drained")\n}`,
        description: 'The most basic range-over-channel pattern. Values are received in order, and the loop terminates when the channel is closed and empty. Without the close call, this loop would block forever after receiving "gamma".',
      },
      {
        name: 'Producer-consumer with goroutine',
        code: `package main\n\nimport "fmt"\n\nfunc produce(n int) <-chan int {\n    ch := make(chan int)\n    go func() {\n        defer close(ch) // always close when done\n        for i := 0; i < n; i++ {\n            ch <- i * i\n        }\n    }()\n    return ch\n}\n\nfunc main() {\n    squares := produce(5)\n\n    for val := range squares {\n        fmt.Println(val)\n    }\n    fmt.Println("Producer finished, consumer done")\n}`,
        description: 'The generator pattern: a function creates a channel, launches a goroutine that sends values and closes the channel, then returns the receive-only channel. The caller uses for-range to consume all values. Using defer close(ch) ensures the channel is closed even if the goroutine panics.',
      },
      {
        name: 'Pipeline stages with range',
        code: `package main\n\nimport "fmt"\n\nfunc generate(nums ...int) <-chan int {\n    out := make(chan int)\n    go func() {\n        defer close(out)\n        for _, n := range nums {\n            out <- n\n        }\n    }()\n    return out\n}\n\nfunc double(in <-chan int) <-chan int {\n    out := make(chan int)\n    go func() {\n        defer close(out)\n        for n := range in {\n            out <- n * 2\n        }\n    }()\n    return out\n}\n\nfunc filter(in <-chan int, threshold int) <-chan int {\n    out := make(chan int)\n    go func() {\n        defer close(out)\n        for n := range in {\n            if n > threshold {\n                out <- n\n            }\n        }\n    }()\n    return out\n}\n\nfunc main() {\n    // Pipeline: generate -> double -> filter\n    nums := generate(1, 2, 3, 4, 5)\n    doubled := double(nums)\n    result := filter(doubled, 5)\n\n    for v := range result {\n        fmt.Println(v) // 6, 8, 10\n    }\n}`,
        description: 'A channel pipeline where each stage reads from an input channel via range, transforms the data, and writes to an output channel. Closing propagates through the pipeline: when generate closes its output, double finishes its range loop, closes its output, and so on.',
      },
      {
        name: 'Fan-out with multiple consumers',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\nfunc main() {\n    jobs := make(chan int, 10)\n    var wg sync.WaitGroup\n\n    // Start 3 consumers\n    for w := 1; w <= 3; w++ {\n        wg.Add(1)\n        go func(id int) {\n            defer wg.Done()\n            for job := range jobs {\n                fmt.Printf("Worker %d: processed job %d\\n", id, job)\n            }\n        }(w)\n    }\n\n    // Producer: send 9 jobs then close\n    for j := 1; j <= 9; j++ {\n        jobs <- j\n    }\n    close(jobs)\n\n    wg.Wait()\n    fmt.Println("All jobs complete")\n}`,
        description: 'Multiple goroutines range over the same channel. Each value goes to exactly one consumer — this is automatic work distribution. The close triggers all three range loops to exit, and the WaitGroup ensures main waits for all consumers to finish.',
      },
      {
        name: 'Range with cancellation via context',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "time"\n)\n\nfunc generate(ctx context.Context) <-chan int {\n    ch := make(chan int)\n    go func() {\n        defer close(ch)\n        for i := 0; ; i++ {\n            select {\n            case ch <- i:\n            case <-ctx.Done():\n                fmt.Println("Generator canceled")\n                return\n            }\n            time.Sleep(100 * time.Millisecond)\n        }\n    }()\n    return ch\n}\n\nfunc main() {\n    ctx, cancel := context.WithTimeout(context.Background(), 500*time.Millisecond)\n    defer cancel()\n\n    for val := range generate(ctx) {\n        fmt.Println("Got:", val)\n    }\n    fmt.Println("Done")\n}`,
        description: 'An infinite generator that respects context cancellation. When the context expires, the generator exits its loop and closes the channel, causing the consumer range loop to terminate. This combines range-over-channels with context-based lifecycle management.',
      },
    ],

    bestPractices: [
      'Always close channels that consumers will range over. An unclosed channel causes the range loop to block indefinitely, leaking the consuming goroutine.',
      'Use defer close(ch) in the producer goroutine to ensure the channel is closed even if the producer encounters an error or panic.',
      'Return receive-only channels (<-chan T) from generator functions. This prevents callers from accidentally sending on or closing the channel, enforcing clear ownership.',
      'Pair range-over-channels with context cancellation for infinite or long-lived generators. The producer checks ctx.Done() in its send select and closes the channel on cancellation.',
      'Use buffered channels in pipelines to smooth out rate differences between stages. A buffer of 1 or a small multiple of the consumer count is usually sufficient.',
      'For fan-out (multiple consumers on one channel), start consumers before the producer begins sending. This ensures values are consumed immediately and the producer does not block on an unbuffered channel.',
      'Keep each pipeline stage focused on a single transformation. Small, composable stages are easier to test, reuse, and reason about than monolithic processing functions.',
      'Use WaitGroup to wait for all consumers to finish after the channel is closed. The range loop exits when the channel is drained, but the consumer goroutine may still be doing final cleanup.',
    ],

    mistakes: [
      'Forgetting to close the channel — the range loop blocks forever, and the consuming goroutine leaks. This is the most common mistake with range-over-channels and one of the most common sources of goroutine leaks in Go programs.',
      'Closing the channel from the consumer side — if the producer is still sending, the next send panics. Only the producer (or a coordinating goroutine) should close the channel.',
      'Using range on a nil channel — receiving from a nil channel blocks forever. Ensure the channel is initialized with make before ranging over it.',
      'Launching a producer goroutine that can exit without closing the channel — error paths that return early without closing the channel cause the consumer to hang. Always use defer close(ch).',
      'Assuming range distributes values to all consumers — range delivers each value to exactly one consumer, not all of them. If you need broadcast, use separate channels or close-based signaling.',
      'Not handling the case where the producer sends fewer values than expected — range handles this correctly (it stops at close), but your application logic may need to detect incomplete results and report an error.',
      'Mixing range consumption with manual receives on the same channel — this works but is confusing. Stick to one consumption pattern per channel to make the code predictable.',
      'Forgetting that range blocks between values — if the producer is slow, the consumer goroutine is blocked inside the range, not spinning. This is correct and efficient, but be aware of it when debugging with pprof goroutine dumps.',
    ],
  },

  'timers': {
    explanation: `A timer is like setting an alarm for one specific moment -- it goes off once, you deal with it, and that's it. No repeats, no snoozing (well, unless you \`Reset\` it, but we'll get there).

## Creating a Timer

\`time.NewTimer(d)\` gives you a \`*time.Timer\` with a channel field \`C\`. The timer starts counting **immediately**. When the duration elapses, the current time lands on \`timer.C\`.

The key difference from \`time.Sleep\`? A timer's channel works in a \`select\` statement. That means you can race it against other channels -- perfect for timeouts and cancellation. \`time.Sleep\` just blocks and there's nothing you can do about it.

## The \`time.After\` Shortcut

\`time.After(d)\` is basically \`time.NewTimer(d).C\` -- it gives you just the channel, no timer struct. Super convenient for one-shot use in a \`select\`.

> But here's the catch: since you don't have the timer struct, you **can't call \`Stop\`**. The timer hangs around in memory until it fires, even if you don't need it anymore. In hot loops, this means timers pile up like unread emails. Not great.

## Stopping and Draining

\`timer.Stop()\` cancels a timer before it fires. It returns \`true\` if the timer was successfully stopped, \`false\` if it already fired.

When \`Stop\` returns \`false\`, there might be a stale value lurking in the channel. The **drain pattern** cleans this up:

\`if !timer.Stop() { <-timer.C }\`

This prevents weird surprises in future \`select\` statements.

## Resetting a Timer

\`timer.Reset(d)\` restarts the timer with a new duration. The proper sequence is: **stop, drain, then reset**. This is essential for patterns like debouncing -- where you restart the clock every time a new event arrives (think: "rebuild only after the user stops typing for 500ms").

## Memory and the Garbage Collector

Timers that haven't fired sit in the Go runtime's **timer heap**, preventing garbage collection. Create a thousand timers in a loop without stopping them and you've got a thousand timers eating memory until they each fire.

> Go 1.23 improved things -- unreferenced timers can now be GC'd before firing. But don't rely on it. Explicit \`Stop\` is still the way to go.`,

    realWorld: [
      {
        title: 'Connection idle timeout',
        description: 'A WebSocket server resets a timer each time a message is received from a client. If no message arrives within 60 seconds, the timer fires and the server closes the connection as idle. The timer is stopped and reset on every incoming message. This prevents stale connections from consuming server resources indefinitely.',
      },
      {
        title: 'Delayed job scheduling',
        description: 'A task scheduler delays job execution by a configured duration. After receiving a job, it creates a timer for the delay period. If the job is canceled before the timer fires, the timer is stopped to release resources immediately. If the timer fires, the job is dispatched to a worker pool.',
      },
      {
        title: 'Debouncing rapid events',
        description: 'A file watcher receives rapid filesystem events when a file is saved (often multiple events within milliseconds for a single save). A timer is reset on each event. Only when the timer fires (no new events for 200ms) does the system trigger a rebuild. This debounce pattern prevents redundant work from rapid-fire events.',
      },
    ],

    patterns: [
      {
        name: 'Basic timer usage',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    // Create a timer that fires after 2 seconds\n    timer := time.NewTimer(2 * time.Second)\n\n    fmt.Println("Waiting for timer...")\n    fired := <-timer.C // blocks until timer fires\n    fmt.Println("Timer fired at:", fired.Format(time.TimeOnly))\n}`,
        description: 'A basic timer that fires once after the specified duration. The receive on timer.C blocks the goroutine until the timer elapses. The value received is the time at which the timer fired.',
      },
      {
        name: 'Timer with Stop (prevent firing)',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    timer := time.NewTimer(5 * time.Second)\n\n    // Simulate some work completing early\n    go func() {\n        time.Sleep(1 * time.Second)\n        stopped := timer.Stop()\n        if stopped {\n            fmt.Println("Timer stopped before firing")\n        } else {\n            fmt.Println("Timer already fired")\n        }\n    }()\n\n    select {\n    case <-timer.C:\n        fmt.Println("Timer fired")\n    case <-time.After(2 * time.Second):\n        fmt.Println("Work completed before timer")\n    }\n}`,
        description: 'Stop cancels a timer before it fires, releasing its resources. Stop returns true if the timer was successfully stopped. Always stop timers you no longer need to prevent resource leaks in the runtime timer heap.',
      },
      {
        name: 'Timer Reset for debouncing',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    events := make(chan string, 10)\n\n    // Simulate rapid events\n    go func() {\n        for _, e := range []string{"save1", "save2", "save3"} {\n            events <- e\n            time.Sleep(100 * time.Millisecond)\n        }\n        time.Sleep(600 * time.Millisecond) // quiet period\n        events <- "save4"\n        time.Sleep(600 * time.Millisecond)\n        close(events)\n    }()\n\n    debounce := time.NewTimer(500 * time.Millisecond)\n    debounce.Stop() // start in stopped state\n\n    for {\n        select {\n        case event, ok := <-events:\n            if !ok {\n                fmt.Println("Event stream ended")\n                debounce.Stop()\n                return\n            }\n            fmt.Printf("Event: %s (resetting debounce)\\n", event)\n            if !debounce.Stop() {\n                select {\n                case <-debounce.C:\n                default:\n                }\n            }\n            debounce.Reset(500 * time.Millisecond)\n        case <-debounce.C:\n            fmt.Println(">> Debounce fired: triggering action")\n        }\n    }\n}`,
        description: 'A debounce timer resets on each incoming event. Only when events stop arriving for 500ms does the timer fire and trigger the action. The stop-drain-reset sequence ensures clean timer state on each reset.',
      },
      {
        name: 'time.After for simple one-shot delay',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    fmt.Println("Starting")\n\n    select {\n    case <-time.After(1 * time.Second):\n        fmt.Println("One second elapsed")\n    }\n\n    // time.After in a select timeout\n    ch := make(chan string)\n    go func() {\n        time.Sleep(2 * time.Second)\n        ch <- "result"\n    }()\n\n    select {\n    case result := <-ch:\n        fmt.Println("Got:", result)\n    case <-time.After(1 * time.Second):\n        fmt.Println("Timed out waiting for result")\n    }\n}`,
        description: 'time.After is a convenience wrapper around time.NewTimer that returns only the channel. Ideal for simple one-shot timeouts in select statements. Do not use in loops or hot paths because the underlying timer cannot be stopped.',
      },
      {
        name: 'Timer with proper cleanup in select',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc waitForWork(work <-chan string, timeout time.Duration) (string, error) {\n    timer := time.NewTimer(timeout)\n    defer timer.Stop() // always clean up\n\n    select {\n    case result := <-work:\n        return result, nil\n    case <-timer.C:\n        return "", fmt.Errorf("timed out after %v", timeout)\n    }\n}\n\nfunc main() {\n    work := make(chan string, 1)\n    go func() {\n        time.Sleep(500 * time.Millisecond)\n        work <- "completed"\n    }()\n\n    result, err := waitForWork(work, 1*time.Second)\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("Result:", result)\n}`,
        description: 'The production-grade timer timeout pattern. Using time.NewTimer with defer Stop ensures the timer is cleaned up whether the work completes or the timeout fires. This is preferred over time.After because the timer resources are released immediately.',
      },
    ],

    bestPractices: [
      'Always call timer.Stop() when you no longer need a timer. Unstopped timers remain in the runtime timer heap, consuming memory and preventing garbage collection of associated resources until they fire.',
      'Use defer timer.Stop() immediately after creating a timer to ensure cleanup in all code paths, including early returns and panics.',
      'Prefer time.NewTimer over time.After when you need to cancel the timer early. time.After returns only the channel, so you cannot stop the underlying timer.',
      'Drain the timer channel after Stop returns false: if !timer.Stop() { <-timer.C }. This prevents a stale value from appearing in subsequent select statements.',
      'Use the stop-drain-reset pattern when resetting timers: stop the timer, drain if it already fired, then reset. Calling Reset without stopping first leads to undefined behavior in Go versions before 1.23.',
      'Never use time.After in a for-select loop. Each iteration creates a new timer that persists until it fires. Use time.NewTimer and Reset it on each iteration instead.',
      'Use time.NewTimer(0) to create a timer that fires immediately. This is useful in state machines where you want the first iteration of a select to process immediately.',
      'Track timer creation in performance-critical code. Use runtime.NumGoroutine and pprof to identify timer accumulation issues.',
      'In Go 1.23+, unreferenced unstopped timers are eligible for garbage collection, but do not rely on this. Explicit Stop is more predictable and works across all Go versions.',
      'For delays that do not need cancellation, time.Sleep is simpler and appropriate. Reserve timers for cases where you need to race the delay against other channel operations in a select.',
    ],

    mistakes: [
      'Using time.After in a for-select loop — each iteration allocates a new timer that leaks until it fires. Over thousands of iterations, this consumes significant memory. Use time.NewTimer with Reset instead.',
      'Calling Reset without first stopping and draining the timer — this can cause Reset to race with the timer firing, leading to unexpected behavior where the timer fires twice or not at all.',
      'Ignoring the return value of Stop — Stop returns false if the timer already fired. Without checking this and draining the channel, a stale value may appear in the next select on timer.C.',
      'Using a timer for periodic events — timers fire once. For recurring events, use a ticker (time.NewTicker). Creating a new timer each time wastes allocations compared to a single ticker.',
      'Forgetting that time.After creates a real timer in the runtime — it is not "free." Each call allocates on the heap and registers with the runtime timer system. In a function called 10,000 times per second, that is 10,000 timers per second accumulating until they fire.',
      'Not deferring timer.Stop() — if the function returns early (error path, panic), the timer is not stopped. Always use defer to ensure cleanup.',
      'Trying to read from timer.C multiple times — a timer fires only once. After the first receive, timer.C blocks forever. To get another event, create a new timer or use Reset.',
      'Sharing a timer between goroutines without synchronization — Timer methods are not safe for concurrent use. Access a timer from a single goroutine, or protect it with a mutex.',
      'Using time.Sleep for timeout logic — time.Sleep blocks unconditionally and cannot be interrupted. If you need to cancel a delay, use a timer with select so you can race against a cancellation channel.',
    ],
  },

  'tickers': {
    explanation: `If a timer is a single alarm, a ticker is a metronome -- it keeps ticking at a steady beat until you tell it to stop. Need to poll an API every 10 seconds? Send a heartbeat every 30 seconds? Clean up expired cache entries every 5 minutes? Tickers are your friend.

## Creating a Ticker

\`time.NewTicker(d)\` gives you a \`*time.Ticker\` with a channel \`C\` that receives the current time every \`d\` duration. One important quirk: **the first tick arrives after one full interval**, not immediately. If you need something to happen right away, run your task once before entering the ticker loop.

## Smart About Slow Receivers

Here's something clever: if your code is busy processing when a tick fires, the ticker **drops missed ticks** instead of queuing them up. No burst of backed-up ticks flooding your consumer when it finally catches up.

> Imagine a cuckoo clock where the bird only pops out if you're actually looking at it. Missed ones are just... gone. This prevents thundering-herd problems with slow consumers.

## Stopping a Ticker

\`ticker.Stop()\` halts the ticker -- but it does **not** close the channel. This is intentional; closing it could panic goroutines still selecting on it. After \`Stop\`, no more values arrive on \`ticker.C\`, but the channel stays open.

This means you **cannot use \`for-range\` on a ticker channel** to detect when it stops. Instead, pair the ticker with a \`done\` channel or \`context.Done()\` in a \`select\`.

> Think of it like turning off a sprinkler. The water stops, but the sprinkler head is still there.

## Always Stop Your Tickers

An unstopped ticker leaks its internal goroutine and memory **forever**. It's like leaving a faucet running. Always \`defer ticker.Stop()\` right after creation.

## \`time.Tick\` -- The Convenience Trap

\`time.Tick\` returns just the channel (no ticker struct), so you can't stop it. It's fine for program-lifetime tickers in \`main\`, but anywhere else it's a guaranteed resource leak.

## Interval vs. Processing Time

The ticker interval is the time **between deliveries**, not between the end of one processing cycle and the start of the next. If processing takes longer than the interval, your effective rate drops and ticks get silently skipped. Make sure your interval accounts for worst-case processing time.`,

    realWorld: [
      {
        title: 'Health check heartbeat',
        description: 'A microservice sends a heartbeat to a service registry every 10 seconds using a ticker. Each tick triggers an HTTP POST to the registry with the service status. If the service is shutting down, it stops the ticker and sends a deregister request. The ticker ensures consistent heartbeat intervals regardless of how long the health check endpoint takes to respond.',
      },
      {
        title: 'Metrics collection and reporting',
        description: 'A monitoring agent uses a 15-second ticker to collect system metrics (CPU, memory, disk, network) and publish them to a metrics backend like Prometheus or Datadog. The ticker runs for the lifetime of the process. On graceful shutdown, the ticker is stopped and a final metrics flush is performed before exit.',
      },
      {
        title: 'Cache cleanup and expiration',
        description: 'An in-memory cache uses a 5-minute ticker to scan for expired entries. Each tick triggers a sweep that removes entries whose TTL has passed. The ticker runs as a background goroutine started when the cache is created and stopped when the cache is closed. This is more efficient than checking expiration on every cache access.',
      },
      {
        title: 'Rate limiting with token bucket',
        description: 'A rate limiter uses a ticker to refill tokens at a steady rate. A 100ms ticker adds one token to a buffered channel (the bucket) every 100ms, yielding a rate of 10 requests per second. Request handlers receive a token from the channel before proceeding. If no token is available, the request is rejected or queued.',
      },
    ],

    patterns: [
      {
        name: 'Basic ticker',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    ticker := time.NewTicker(500 * time.Millisecond)\n    defer ticker.Stop()\n\n    done := make(chan bool)\n    go func() {\n        time.Sleep(2500 * time.Millisecond)\n        done <- true\n    }()\n\n    for {\n        select {\n        case t := <-ticker.C:\n            fmt.Println("Tick at", t.Format(time.TimeOnly))\n        case <-done:\n            fmt.Println("Done")\n            return\n        }\n    }\n}`,
        description: 'A ticker that fires every 500ms until a done signal arrives. The select combines the ticker with a termination channel. defer ticker.Stop() ensures cleanup even if the function exits via the done branch.',
      },
      {
        name: 'Ticker with context cancellation',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "time"\n)\n\nfunc periodicTask(ctx context.Context, interval time.Duration) {\n    ticker := time.NewTicker(interval)\n    defer ticker.Stop()\n\n    for {\n        select {\n        case <-ticker.C:\n            fmt.Println("Running periodic task at", time.Now().Format(time.TimeOnly))\n        case <-ctx.Done():\n            fmt.Println("Periodic task stopped:", ctx.Err())\n            return\n        }\n    }\n}\n\nfunc main() {\n    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)\n    defer cancel()\n\n    periodicTask(ctx, 700*time.Millisecond)\n}`,
        description: 'The production pattern for periodic tasks. The ticker runs until the context is canceled or times out. Using context makes the task composable with broader application lifecycle management and allows the caller to control when the task stops.',
      },
      {
        name: 'Ticker-based rate limiter',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    // 5 requests per second: one token every 200ms\n    limiter := time.NewTicker(200 * time.Millisecond)\n    defer limiter.Stop()\n\n    // Simulate 10 requests arriving at once\n    requests := make([]int, 10)\n    for i := range requests {\n        requests[i] = i + 1\n    }\n\n    for _, req := range requests {\n        <-limiter.C // wait for a token\n        fmt.Printf("Request %d processed at %s\\n", req, time.Now().Format("15:04:05.000"))\n    }\n}`,
        description: 'Using a ticker as a rate limiter. Each tick represents a token that permits one operation. Requests block on the ticker channel, spacing them out at the tick interval. This creates a simple but effective fixed-rate limiter.',
      },
      {
        name: 'Periodic polling with immediate first execution',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "time"\n)\n\nfunc pollWithImmediateFirst(ctx context.Context, interval time.Duration) {\n    // Execute immediately on first call\n    fmt.Println("Poll at", time.Now().Format(time.TimeOnly), "(immediate)")\n\n    ticker := time.NewTicker(interval)\n    defer ticker.Stop()\n\n    for {\n        select {\n        case <-ticker.C:\n            fmt.Println("Poll at", time.Now().Format(time.TimeOnly))\n        case <-ctx.Done():\n            fmt.Println("Polling stopped")\n            return\n        }\n    }\n}\n\nfunc main() {\n    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)\n    defer cancel()\n\n    pollWithImmediateFirst(ctx, 1*time.Second)\n}`,
        description: 'Tickers deliver the first tick after one interval, not immediately. To poll immediately and then periodically, execute the task once before entering the ticker loop. This is a common pattern for health checks and status polling.',
      },
      {
        name: 'Ticker cleanup on shutdown',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "os"\n    "os/signal"\n    "time"\n)\n\nfunc main() {\n    ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)\n    defer stop()\n\n    ticker := time.NewTicker(1 * time.Second)\n    defer ticker.Stop()\n\n    fmt.Println("Running... (Ctrl+C to stop)")\n    for {\n        select {\n        case t := <-ticker.C:\n            fmt.Println("Heartbeat at", t.Format(time.TimeOnly))\n        case <-ctx.Done():\n            fmt.Println("\\nShutting down gracefully")\n            // Perform final cleanup\n            fmt.Println("Final flush complete")\n            return\n        }\n    }\n}`,
        description: 'A production-ready ticker that responds to OS interrupt signals via context. On Ctrl+C, the context is canceled, the ticker is stopped by the defer, and the program performs final cleanup before exiting. This pattern is standard in long-running Go services.',
      },
    ],

    bestPractices: [
      'Always call ticker.Stop() when you are done with a ticker. An unstopped ticker leaks the runtime timer goroutine and associated memory for the lifetime of the process.',
      'Use defer ticker.Stop() immediately after creating the ticker to guarantee cleanup in all code paths, including panics and early returns.',
      'Prefer time.NewTicker over time.Tick for anything except program-lifetime tickers. time.Tick cannot be stopped and is a permanent resource commitment.',
      'Combine tickers with context cancellation for production periodic tasks. This integrates the ticker lifecycle with application-wide shutdown coordination.',
      'Execute the periodic task once before entering the ticker loop if you need immediate-first behavior. Tickers deliver the first tick after one full interval, not at creation time.',
      'Be aware that tickers drop ticks if the receiver is slow. If processing a tick takes longer than the interval, you do not get a burst of backed-up ticks. Design your interval to accommodate worst-case processing time if every tick must be processed.',
      'Do not try to use for-range on a ticker channel. Ticker.Stop does not close the channel, so the range loop would block forever after the ticker stops. Use a for-select with a done/context channel instead.',
      'Use a ticker interval that is meaningful for your use case. A 100ms ticker for a health check is unnecessarily frequent. A 30-second ticker for a rate limiter is too slow. Match the interval to the operational requirements.',
      'Log or emit metrics when ticker processing takes longer than the interval. This is a sign that your interval is too short or your processing is too slow, and ticks are being dropped.',
      'In tests, use short ticker intervals (1ms or 10ms) to avoid slow test suites. Consider using a mock clock for deterministic testing of ticker-based logic.',
    ],

    mistakes: [
      'Forgetting to stop a ticker — the ticker goroutine and its timer run forever, leaking memory. In a function called repeatedly (like an HTTP handler), each call creates a new leaked ticker, eventually exhausting resources.',
      'Using time.Tick in a function that returns — time.Tick returns only the channel, so you cannot stop the underlying ticker. It leaks permanently. Only use time.Tick for program-lifetime tickers in main or init.',
      'Trying to range over a ticker channel — ticker.Stop does not close the channel, so for v := range ticker.C blocks forever after the ticker stops. Use for-select with a cancellation signal instead.',
      'Expecting the first tick immediately — the first tick arrives after one full interval. If you need immediate execution, call your task function once before entering the ticker select loop.',
      'Setting an interval shorter than the processing time — ticks are dropped when the receiver is busy. If processing takes 2 seconds and the interval is 1 second, you effectively get one tick every 2 seconds, not every 1 second, and half your ticks are silently dropped.',
      'Creating a ticker inside a goroutine without stopping it on goroutine exit — if the goroutine exits (due to error, cancellation, or completion), the ticker continues running. Always defer ticker.Stop() at the top of the goroutine.',
      'Using a ticker for a one-shot delay — tickers are for periodic events. For a single delayed event, use time.NewTimer or time.After.',
      'Not handling the done/context case in the select — without a termination case, the only way to stop the ticker loop is to kill the goroutine from outside, which is not possible in Go. Always include an exit path.',
      'Accumulating goroutines by creating tickers in request handlers — each incoming request creates a goroutine with a ticker that runs independently. If the tickers are never stopped, goroutine count grows unboundedly. Use a shared ticker or pool instead.',
    ],
  },
};
