export default {
  'time': {
    explanation: `Go's \`time\` package is your Swiss Army knife for everything time-related -- and it's surprisingly thoughtful about getting the details right.

## The Two Clocks Inside Every \`time.Time\`

The central type is \`time.Time\`, representing an instant with nanosecond precision. When you call \`time.Now()\`, Go secretly captures **two** clock readings:

- **Wall clock** -- what time is it? (for display, scheduling)
- **Monotonic clock** -- how much time has passed? (for measuring durations)

Why two clocks? The wall clock can jump around -- NTP sync, daylight saving, or someone manually changing the clock. If you measured elapsed time with two wall clock readings, an NTP adjustment could make your measurement *negative*. The monotonic clock is a steadily increasing counter that never gets adjusted. When you call \`time.Since(start)\`, Go automatically uses the monotonic reading. Smart!

## Durations: Time As a Number

\`time.Duration\` is an \`int64\` nanosecond count with handy constants: \`time.Second\`, \`time.Minute\`, \`time.Hour\`, etc. Create them by multiplication (\`5 * time.Second\`) or parsing (\`time.ParseDuration("1h30m")\`). They can be negative and max out at roughly 290 years.

## Sleeping, Timers, and Tickers

- \`time.Sleep\` -- pauses the current goroutine (yields the thread to others)
- \`time.After\` -- returns a channel that fires once after a duration (great for \`select\` timeouts)
- \`time.NewTimer\` -- fires once, with more control (can be stopped/reset)
- \`time.NewTicker\` -- fires repeatedly at an interval

> Always call \`Stop()\` on timers and tickers when you're done -- otherwise they hang around leaking resources like a forgotten subscription.

## Building Specific Times

\`time.Date\` constructs a time from components: year, month, day, hour, minute, second, nanosecond, and location. The **location** sets the time zone -- use \`time.UTC\`, \`time.Local\`, or load one with \`time.LoadLocation("America/New_York")\`.

Fun fact: Go normalizes out-of-range values, so \`time.Date(2024, 13, 1, ...)\` quietly becomes January 1, 2025. This is actually useful for date arithmetic!

## Comparing Times

Use \`t1.Equal(t2)\` for comparison, **not** \`t1 == t2\`. The \`==\` operator compares internal struct fields (including monotonic readings and location pointers), so two times representing the same instant can appear unequal. \`Equal\` does the right thing and compares only the actual time instant.`,

    realWorld: [
      {
        title: 'Request latency measurement',
        description: 'Every production HTTP server measures request latency by calling time.Now() at the start of a handler and time.Since(start) at the end. The monotonic clock guarantee is essential here: if NTP adjusts the system clock mid-request, your latency measurement remains accurate. This value is typically exported to Prometheus or similar metrics systems as a histogram observation.',
      },
      {
        title: 'Scheduled job execution',
        description: 'Background workers use time.Ticker to run periodic tasks like cache expiration sweeps, health checks, or report generation. A ticker set to 30 * time.Second fires reliably every 30 seconds. The worker loops over the ticker channel in a select statement alongside a context.Done() channel for graceful shutdown. Stopping the ticker in a defer prevents goroutine leaks.',
      },
      {
        title: 'Rate limiting with token buckets',
        description: 'Rate limiters use time.Duration to define refill intervals and time.Now() to track when tokens were last added. The x/time/rate package builds on these primitives. In API gateways, you calculate whether enough time has passed since the last request to allow a new one, using time.Since to get the elapsed duration since the last token was issued.',
      },
    ],

    patterns: [
      {
        name: 'Getting and inspecting current time',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    now := time.Now()\n    fmt.Println("Full:", now)\n    fmt.Println("Year:", now.Year())\n    fmt.Println("Month:", now.Month())\n    fmt.Println("Day:", now.Day())\n    fmt.Println("Hour:", now.Hour())\n    fmt.Println("Minute:", now.Minute())\n    fmt.Println("Second:", now.Second())\n    fmt.Println("Weekday:", now.Weekday())\n    fmt.Println("YearDay:", now.YearDay())\n    fmt.Println("Location:", now.Location())\n}`,
        description: 'time.Now() returns the current local time. The Time type has accessor methods for every component. The Month type is an int-backed enum with String() support, so fmt.Println prints "January" not "1".',
      },
      {
        name: 'Constructing specific times and comparing',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    // Construct a specific time\n    launch := time.Date(2024, time.March, 15, 9, 0, 0, 0, time.UTC)\n    now := time.Now().UTC()\n\n    fmt.Println("Launch:", launch)\n    fmt.Println("Now:", now)\n\n    // Comparison methods (preferred over == operator)\n    fmt.Println("Launch before now?", launch.Before(now))\n    fmt.Println("Launch after now?", launch.After(now))\n    fmt.Println("Equal?", launch.Equal(now))\n\n    // Duration between times\n    diff := now.Sub(launch)\n    fmt.Printf("Time since launch: %v\\n", diff)\n    fmt.Printf("In hours: %.1f\\n", diff.Hours())\n    fmt.Printf("In days: %.1f\\n", diff.Hours()/24)\n}`,
        description: 'time.Date builds a Time from components. Always use Equal for comparison, not ==, because == also compares monotonic clock readings and location pointer identity. Sub returns the Duration between two instants.',
      },
      {
        name: 'Measuring elapsed time with monotonic clock',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    start := time.Now() // captures wall + monotonic\n\n    // Simulate work\n    time.Sleep(100 * time.Millisecond)\n\n    elapsed := time.Since(start) // uses monotonic reading\n    fmt.Printf("Elapsed: %v\\n", elapsed)\n    fmt.Printf("Milliseconds: %d\\n", elapsed.Milliseconds())\n\n    // time.Until for future deadlines\n    deadline := time.Now().Add(2 * time.Second)\n    remaining := time.Until(deadline) // uses monotonic reading\n    fmt.Printf("Time until deadline: %v\\n", remaining)\n}`,
        description: 'time.Since(start) and time.Until(deadline) automatically use the monotonic clock reading captured in the Time value, making them immune to wall clock adjustments. This is the correct way to measure durations in Go.',
      },
      {
        name: 'Durations and arithmetic',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    // Creating durations\n    fiveSeconds := 5 * time.Second\n    halfMinute := 30 * time.Second\n    customDur, _ := time.ParseDuration("1h30m45s")\n\n    fmt.Println(fiveSeconds)  // 5s\n    fmt.Println(halfMinute)   // 30s\n    fmt.Println(customDur)    // 1h30m45s\n\n    // Duration methods\n    fmt.Printf("Seconds: %.0f\\n", customDur.Seconds())\n    fmt.Printf("Minutes: %.1f\\n", customDur.Minutes())\n    fmt.Printf("Nanoseconds: %d\\n", customDur.Nanoseconds())\n\n    // Time arithmetic\n    now := time.Now()\n    future := now.Add(24 * time.Hour)       // add duration\n    past := now.Add(-48 * time.Hour)        // subtract duration\n    diff := future.Sub(past)                // duration between\n    fmt.Printf("Difference: %v\\n", diff)    // 72h0m0s\n\n    // Truncate and Round\n    d, _ := time.ParseDuration("1h15m30.918273645s")\n    fmt.Println(d.Truncate(time.Second))    // 1h15m30s\n    fmt.Println(d.Round(time.Minute))       // 1h16m0s\n}`,
        description: 'Durations support arithmetic, parsing from strings, and rounding. Add moves a Time forward or backward. Sub computes the Duration between two Times. Truncate and Round snap durations to multiples of a unit.',
      },
      {
        name: 'Timers and tickers',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    // One-shot timer\n    timer := time.NewTimer(2 * time.Second)\n    fmt.Println("Timer started")\n    <-timer.C // blocks until timer fires\n    fmt.Println("Timer fired")\n\n    // Repeating ticker\n    ticker := time.NewTicker(500 * time.Millisecond)\n    defer ticker.Stop() // always stop tickers\n\n    count := 0\n    for t := range ticker.C {\n        count++\n        fmt.Println("Tick at", t.Format("15:04:05.000"))\n        if count >= 5 {\n            break\n        }\n    }\n    fmt.Println("Done")\n}`,
        description: 'Timer fires once after a duration. Ticker fires repeatedly at an interval. Both expose a C channel that receives Time values. Always call Stop() on tickers to release resources. Timers should also be stopped if you no longer need them before they fire.',
      },
    ],

    bestPractices: [
      'Use time.Since(start) and time.Until(deadline) instead of time.Now().Sub(start) for measuring elapsed time. They are semantically identical, but Since and Until are more readable and signal intent clearly.',
      'Always use the Equal method for time comparison rather than the == operator. The == operator compares internal struct fields including the monotonic reading and location pointer, which can cause two times representing the same instant to appear unequal.',
      'Store and transmit times in UTC. Convert to local time only at the presentation layer. Use t.UTC() to normalize and time.LoadLocation for display conversion. This avoids ambiguity around daylight saving transitions.',
      'Always stop Tickers with defer ticker.Stop() to prevent goroutine and memory leaks. An unstopped ticker continues to fire and its channel buffer grows indefinitely if nobody reads from it.',
      'Use time.Duration for all time-related configuration rather than bare integers. A field typed time.Duration is self-documenting (is it seconds? milliseconds?), while an int field named "timeout" is ambiguous.',
      'Prefer time.NewTimer over time.After in loops. time.After creates a new channel and timer each call that cannot be garbage collected until they fire, causing memory leaks in tight loops or long-running select statements.',
      'Do not use time.Sleep in production server code for delays or retries. Use time.Timer, time.Ticker, or context-based timeouts instead, which can be cancelled on shutdown. time.Sleep blocks the goroutine unconditionally.',
      'When performing date arithmetic like adding months, use the AddDate method rather than adding 30*24*time.Hour. AddDate correctly handles varying month lengths and leap years. Adding a fixed duration of hours does not account for months with 28, 29, 30, or 31 days.',
      'Strip the monotonic reading with t.Round(0) before serializing a Time value (e.g., storing in a database or sending over the network). The monotonic reading is meaningless outside the current process and makes string representations noisier.',
      'Use time.LoadLocation to load IANA time zone names rather than constructing fixed-offset zones. Fixed offsets do not account for daylight saving rules, which change year to year.',
    ],

    mistakes: [
      'Comparing times with == instead of Equal. Two Time values from different sources (one from time.Now(), one parsed from a string) will have different monotonic readings and possibly different Location pointers, making == return false even when they represent the same instant.',
      'Using time.After in a for-select loop without cleanup. Each iteration creates a new timer that is not garbage collected until it fires. In a tight loop or long-running server, this leaks memory rapidly. Use time.NewTimer with Reset instead.',
      'Forgetting to stop a Ticker. If you create a ticker with time.NewTicker and do not call Stop, the ticker goroutine and its channel remain alive for the lifetime of the program, leaking resources.',
      'Multiplying duration by a float: 1.5 * time.Second does not compile because Go does not allow multiplying a Duration (int64) by an untyped float. Use time.Duration(1.5 * float64(time.Second)) or 1500 * time.Millisecond instead.',
      'Using time.Now() on both sides of a comparison in performance-sensitive code without realizing each call captures a new monotonic reading. Store time.Now() in a variable once and reuse it when you need the same reference instant.',
      'Adding months by adding 30 * 24 * time.Hour. February has 28 or 29 days, and some months have 31. Use t.AddDate(0, 1, 0) to correctly add one calendar month, which handles all edge cases including end-of-month normalization.',
      'Assuming time.Sleep is exact. time.Sleep(100 * time.Millisecond) sleeps for at least 100ms, but could sleep longer due to scheduling latency. Never use Sleep for precise timing; use it only when approximate delays are acceptable.',
      'Parsing user-supplied time zones as fixed offsets. A time zone like "America/New_York" switches between EST (-5) and EDT (-4). Using a fixed offset loses daylight saving awareness and produces incorrect times for part of the year.',
      'Ignoring the error return from time.LoadLocation. If the IANA time zone database is not available on the system (common in minimal Docker images), LoadLocation fails. Embed the tzdata package with import _ "time/tzdata" as a fallback.',
      'Creating a zero Time value (var t time.Time) and treating it as "no time set". The zero value is January 1, year 1, 00:00:00 UTC, which is a valid time. Use a *time.Time pointer (nil means unset) or check t.IsZero() explicitly.',
    ],
  },

  'epoch': {
    explanation: `Every timestamp is just a number counting from a starting line -- and in computing, that starting line is almost always **January 1, 1970, 00:00:00 UTC**, a.k.a. the Unix epoch. Think of it as the "year zero" of computer time.

## Why Epoch Timestamps Are Everywhere

Unix timestamps are popular because they're compact, unambiguous (no time zone drama), trivially comparable (just compare two integers), and portable across every language and system. One number, one meaning, everywhere.

## Go's Conversion Methods

Go gives you symmetric methods on \`time.Time\` to convert back and forth at various precisions:

- \`t.Unix()\` -- seconds since epoch
- \`t.UnixMilli()\` -- milliseconds
- \`t.UnixMicro()\` -- microseconds
- \`t.UnixNano()\` -- nanoseconds

Going the other way: \`time.Unix(sec, nsec)\`, \`time.UnixMilli(msec)\`, and \`time.UnixMicro(usec)\` construct a \`time.Time\` from integers.

## Precision Matters (A Lot)

This is where things get spicy. **JavaScript** uses milliseconds. **PostgreSQL** uses microseconds. **Go** internally uses nanoseconds. If you feed a seconds timestamp to something expecting milliseconds, you'll get a date somewhere around January 1970. If you do the reverse, you'll get a date millions of years in the future.

> Always check the docs for which precision an external system expects. Mixing them up is one of the most common integration bugs out there.

## The Year 2038 Problem

Systems storing Unix timestamps as **32-bit signed integers** will overflow on January 19, 2038, at 03:14:07 UTC. One second later, the value wraps to negative, jumping back to December 1901. Go uses \`int64\` for all timestamp methods (good for ~292 billion years), so it's immune. But if you're talking to older databases, embedded systems, or legacy formats that use 32-bit timestamps, watch out.

## Negative Timestamps? Totally Valid

Timestamps before 1970 are just negative numbers. The moon landing (July 20, 1969) has a Unix timestamp of about -14,182,980. Go handles negative timestamps correctly in both directions -- no special handling needed.`,

    realWorld: [
      {
        title: 'API timestamp serialization',
        description: 'REST APIs commonly represent timestamps as Unix epoch values in JSON because they are language-agnostic integers. A created_at field might be 1710489600 (seconds) or 1710489600000 (milliseconds). The API documentation must specify the precision. In Go, you parse incoming millisecond timestamps with time.UnixMilli(ts) and serialize outgoing timestamps with t.UnixMilli(). Mixing up seconds and milliseconds is a frequent source of bugs when integrating with JavaScript frontends that use Date.now() in milliseconds.',
      },
      {
        title: 'Database timestamp storage',
        description: 'Some teams store timestamps as integer epoch values rather than TIMESTAMP columns, especially when working with databases that have limited time zone support. This avoids time zone conversion issues at the database layer. In Go, you convert with time.Unix(row.CreatedAt, 0) when reading and t.Unix() when writing. PostgreSQL TIMESTAMPTZ is generally preferred when available, but epoch integers are useful for SQLite, Redis sorted set scores, and key-value stores.',
      },
      {
        title: 'Cache TTL and expiration',
        description: 'Cache systems like Redis and Memcached use Unix timestamps for key expiration. When setting a cache entry that should expire in 5 minutes, you calculate the expiration timestamp as time.Now().Add(5 * time.Minute).Unix() and pass it as the EXPIREAT value. Comparing current time against stored expiration timestamps is a simple integer comparison, making it extremely fast for eviction checks.',
      },
    ],

    patterns: [
      {
        name: 'Converting between time.Time and Unix timestamps',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    now := time.Now()\n\n    // Time to epoch (various precisions)\n    fmt.Println("Seconds:     ", now.Unix())\n    fmt.Println("Milliseconds:", now.UnixMilli())\n    fmt.Println("Microseconds:", now.UnixMicro())\n    fmt.Println("Nanoseconds: ", now.UnixNano())\n\n    // Epoch to Time\n    fromSec := time.Unix(1710489600, 0)\n    fmt.Println("From seconds:", fromSec.UTC())\n\n    fromMilli := time.UnixMilli(1710489600000)\n    fmt.Println("From millis: ", fromMilli.UTC())\n\n    fromMicro := time.UnixMicro(1710489600000000)\n    fmt.Println("From micros: ", fromMicro.UTC())\n\n    // With nanosecond offset\n    precise := time.Unix(1710489600, 500000000) // +500ms\n    fmt.Println("Precise:     ", precise.UTC())\n}`,
        description: 'Go provides symmetric conversion methods. Unix/UnixMilli/UnixMicro/UnixNano convert Time to integers. time.Unix/UnixMilli/UnixMicro construct Time from integers. time.Unix takes separate seconds and nanoseconds arguments for sub-second precision.',
      },
      {
        name: 'Working with negative timestamps (pre-1970)',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    // Moon landing: July 20, 1969\n    moonLanding := time.Date(1969, time.July, 20, 20, 17, 0, 0, time.UTC)\n    fmt.Println("Moon landing epoch:", moonLanding.Unix())\n    // Output: -14182980\n\n    // Reconstruct from negative timestamp\n    reconstructed := time.Unix(-14182980, 0).UTC()\n    fmt.Println("Reconstructed:", reconstructed)\n\n    // Duration since epoch\n    sinceEpoch := time.Since(time.Unix(0, 0))\n    fmt.Printf("Time since Unix epoch: %.0f days\\n", sinceEpoch.Hours()/24)\n}`,
        description: 'Negative Unix timestamps represent moments before January 1, 1970. Go handles them correctly in both directions. This is important for historical data processing and systems that work with dates before 1970.',
      },
      {
        name: 'Year 2038 problem demonstration',
        code: `package main\n\nimport (\n    "fmt"\n    "math"\n    "time"\n)\n\nfunc main() {\n    // Maximum 32-bit signed integer timestamp\n    maxInt32 := int64(math.MaxInt32) // 2,147,483,647\n    y2038 := time.Unix(maxInt32, 0).UTC()\n    fmt.Println("Max int32 time:", y2038)\n    // Output: 2038-01-19 03:14:07 +0000 UTC\n\n    // One second later overflows 32-bit\n    overflow := time.Unix(maxInt32+1, 0).UTC()\n    fmt.Println("One second later:", overflow)\n    // In Go (int64): 2038-01-19 03:14:08 +0000 UTC\n    // In 32-bit C:   1901-12-13 20:45:52 (overflow!)\n\n    // Go uses int64 — safe for billions of years\n    maxInt64 := time.Unix(math.MaxInt64/1e9, 0).UTC()\n    fmt.Println("Max Go timestamp year:", maxInt64.Year())\n\n    // Checking if a timestamp fits in int32\n    ts := time.Now().Unix()\n    if ts > math.MaxInt32 {\n        fmt.Println("WARNING: timestamp exceeds 32-bit range")\n    } else {\n        fmt.Println("Timestamp fits in int32")\n    }\n}`,
        description: 'Go uses int64 internally so it is immune to the Year 2038 problem. However, when sending timestamps to systems that use 32-bit integers (older databases, embedded devices, some file formats), you must validate the range.',
      },
      {
        name: 'Precision matching with external systems',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    now := time.Now()\n\n    // JavaScript uses milliseconds (Date.now())\n    jsTimestamp := now.UnixMilli()\n    fmt.Println("For JavaScript:", jsTimestamp)\n    fromJS := time.UnixMilli(jsTimestamp)\n    fmt.Println("From JavaScript:", fromJS)\n\n    // PostgreSQL uses microseconds for TIMESTAMPTZ\n    pgTimestamp := now.UnixMicro()\n    fmt.Println("For PostgreSQL:", pgTimestamp)\n    fromPG := time.UnixMicro(pgTimestamp)\n    fmt.Println("From PostgreSQL:", fromPG)\n\n    // Unix command line uses seconds\n    unixTimestamp := now.Unix()\n    fmt.Println("For Unix/shell:", unixTimestamp)\n\n    // Converting seconds timestamp mistakenly treated as millis\n    wrong := time.UnixMilli(unixTimestamp) // BUG: seconds fed as millis\n    fmt.Println("Wrong (sec as ms):", wrong.UTC())\n    // Shows a date in January 1970!\n}`,
        description: 'Different systems expect different precision levels. Feeding a seconds-precision timestamp to a function expecting milliseconds produces a date near the epoch (January 1970). Always verify which precision an external system uses.',
      },
    ],

    bestPractices: [
      'Document timestamp precision in API contracts explicitly. State whether a field contains seconds, milliseconds, or microseconds since Unix epoch. Ambiguity causes integration bugs that are difficult to diagnose because the resulting dates look plausible but are wrong by factors of 1000.',
      'Use time.UnixMilli for JavaScript interop since JavaScript Date.now() and Date.getTime() return millisecond timestamps. Feeding a seconds timestamp to JavaScript or vice versa is a common cross-language bug.',
      'Store timestamps as int64 in databases and wire formats, never int32, to avoid the Year 2038 problem. Even if your system will not be running in 2038, data created today with 32-bit timestamps may still be read by future systems.',
      'Prefer time.Time in your Go domain model and convert to/from epoch integers only at system boundaries (JSON serialization, database queries, cache operations). time.Time carries time zone information and nanosecond precision that epoch integers lose.',
      'When comparing epoch timestamps from different sources, ensure they use the same precision first. Comparing a seconds timestamp against a milliseconds timestamp will always produce incorrect ordering.',
      'Use time.Unix(sec, 0).UTC() when reconstructing times from epoch seconds to ensure the result is in UTC. Without the UTC() call, the time will be in the local time zone of the server, which varies between environments.',
      'Validate epoch timestamps from external input against reasonable bounds. A timestamp of -1 or 99999999999999 might indicate a bug or malicious input. Check that the resulting time falls within an expected range.',
      'Remember that time.UnixNano() can overflow for dates far in the past or future. The int64 nanosecond representation covers roughly 1678 to 2262. For dates outside this range, use Unix() with second precision instead.',
    ],

    mistakes: [
      'Confusing seconds and milliseconds when integrating with JavaScript frontends. JavaScript Date.now() returns milliseconds, but Go time.Unix() expects seconds. Passing a JavaScript millisecond timestamp to time.Unix produces a date millions of years in the future.',
      'Storing Unix timestamps as int32 in database schemas, protocol buffers, or binary formats. This causes the Year 2038 overflow. Always use int64 or the database native timestamp type.',
      'Using time.UnixNano() for timestamps that need to survive serialization across systems. Nanosecond precision is overkill for most applications and the int64 range only covers 1678-2262. Use UnixMilli or UnixMicro for cross-system timestamps.',
      'Forgetting that time.Unix(0, 0) is January 1, 1970 UTC, not local time. When you see a date near the Unix epoch in your output, it usually means a zero-value timestamp was converted without validation, not that the event actually occurred in 1970.',
      'Truncating nanosecond timestamps by storing them in a seconds-precision field without explicit rounding. The sub-second precision is silently lost, and timestamps that differ by less than a second become identical, breaking ordering guarantees.',
      'Assuming all systems use the Unix epoch. Windows FILETIME uses January 1, 1601. Apple Cocoa uses January 1, 2001. When interfacing with these systems, you must convert between epoch bases, not just precision.',
      'Performing arithmetic on epoch integers directly instead of converting to time.Time first. Adding 86400 to a seconds timestamp to get "tomorrow" fails across daylight saving transitions where a day might be 23 or 25 hours. Convert to Time, use AddDate(0, 0, 1), then convert back.',
      'Using floating-point numbers for epoch timestamps. Float64 loses precision beyond 2^53 nanoseconds (about 104 days in nanoseconds or millions of years in seconds). Always use int64 for epoch values.',
    ],
  },

  'time-formatting-parsing': {
    explanation: `If you've come from Python, Java, or JavaScript, Go's approach to time formatting will feel like landing on another planet. There are no \`%Y\` codes, no \`yyyy-MM-dd\` patterns. Instead, Go uses a **reference time** that you write out the way you want your output to look. Wild, right?

## The Magic Reference Time

The reference time is: **Mon Jan 2 15:04:05 MST 2006**

Here's the trick -- each component has a unique number when written in American date order:

\`01/02 03:04:05PM 2006 -0700\`

Reading left to right: **1** (month), **2** (day), **3** (hour-12h), **4** (minute), **5** (second), **6** (year), **7** (timezone). The mnemonic is 1-2-3-4-5-6-7. And \`15\` is just the 24-hour version of 3 PM.

## Formatting: Show By Example

Call \`t.Format(layout)\` where the layout shows how the *reference time* should look:

- \`t.Format("2006-01-02")\` -- produces \`"2024-03-15"\`
- \`t.Format("3:04 PM")\` -- produces \`"2:30 PM"\`
- \`t.Format(time.RFC3339)\` -- the go-to for APIs and logs

The standard library provides handy constants: \`time.RFC3339\`, \`time.Kitchen\`, \`time.DateTime\`, \`time.DateOnly\`, \`time.TimeOnly\`, and more.

## Parsing: The Same Trick in Reverse

\`time.Parse(layout, value)\` interprets a string using the same reference-time convention. The layout tells Go which numbers mean what:

\`time.Parse("01/02/2006", "03/15/2024")\` correctly reads "03" as month and "15" as day.

> If your input has no timezone info, \`time.Parse\` assumes UTC. Use \`time.ParseInLocation\` when the string represents a specific timezone -- otherwise you'll silently get the wrong time.

## Padding and Variants

The reference values control formatting style:

- **Month**: \`"1"\` = unpadded (3), \`"01"\` = zero-padded (03), \`"January"\` = full name, \`"Jan"\` = short
- **Day**: \`"2"\` = unpadded, \`"02"\` = zero-padded, \`"_2"\` = space-padded
- **Hour**: \`"15"\` = 24-hour, \`"3"\` = 12-hour
- **AM/PM**: \`"PM"\` = uppercase, \`"pm"\` = lowercase
- **Year**: \`"2006"\` = full, \`"06"\` = two-digit

Once the 1-2-3-4-5-6-7 mnemonic clicks, you'll never forget it. It's one of those things that feels weird at first but becomes second nature fast.`,

    realWorld: [
      {
        title: 'Log timestamp formatting',
        description: 'Production logging systems format timestamps consistently for log aggregation tools like Elasticsearch, Datadog, or Splunk. RFC3339 (time.RFC3339 or time.RFC3339Nano) is the standard choice because it is unambiguous, sortable, and universally parseable. A structured logger formats each entry with time.Now().Format(time.RFC3339Nano) to produce timestamps like "2024-03-15T14:30:05.123456789Z".',
      },
      {
        title: 'User-facing date display',
        description: 'Web applications format dates for human consumption based on locale preferences. An American user sees "March 15, 2024" while a European user might expect "15 March 2024". In Go, you construct different layout strings for each locale: "January 2, 2006" for US format, "2 January 2006" for European format. This is done at the presentation layer, while internal storage always uses UTC.',
      },
      {
        title: 'Parsing CSV data with various date formats',
        description: 'ETL pipelines ingest data from multiple sources, each with its own date format. One vendor sends "2024-03-15", another sends "03/15/2024 2:30 PM", a third sends "15-Mar-2024". Each requires a different layout string for time.Parse. Robust parsers try multiple layouts in sequence, returning the first successful parse, with clear error messages identifying which formats were attempted.',
      },
    ],

    patterns: [
      {
        name: 'Basic formatting with the reference time',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    now := time.Now()\n\n    // The reference time mnemonic: 1-2-3-4-5-6-7\n    // Month=01, Day=02, Hour=03(15), Min=04, Sec=05, Year=2006, TZ=-0700\n\n    // ISO 8601 / RFC 3339\n    fmt.Println(now.Format("2006-01-02T15:04:05Z07:00"))\n\n    // Common date formats\n    fmt.Println(now.Format("2006-01-02"))       // 2024-03-15\n    fmt.Println(now.Format("01/02/2006"))       // 03/15/2024\n    fmt.Println(now.Format("02-Jan-2006"))      // 15-Mar-2024\n    fmt.Println(now.Format("January 2, 2006"))  // March 15, 2024\n    fmt.Println(now.Format("Mon Jan 2 2006"))   // Fri Mar 15 2024\n\n    // Time formats\n    fmt.Println(now.Format("15:04:05"))         // 14:30:05 (24h)\n    fmt.Println(now.Format("3:04 PM"))          // 2:30 PM (12h)\n    fmt.Println(now.Format("15:04:05.000"))     // 14:30:05.123 (millis)\n    fmt.Println(now.Format("15:04:05.000000"))  // microseconds\n}`,
        description: 'Format takes a layout based on the reference time Mon Jan 2 15:04:05 MST 2006. Each component value is unique (1 through 7), making the mnemonic memorable. Use 15 for 24-hour clock, 3 for 12-hour.',
      },
      {
        name: 'Predefined format constants',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    now := time.Now()\n\n    // Standard library constants\n    fmt.Println("RFC3339:    ", now.Format(time.RFC3339))\n    fmt.Println("RFC3339Nano:", now.Format(time.RFC3339Nano))\n    fmt.Println("RFC822:     ", now.Format(time.RFC822))\n    fmt.Println("RFC1123:    ", now.Format(time.RFC1123))\n    fmt.Println("Kitchen:    ", now.Format(time.Kitchen))\n    fmt.Println("DateTime:   ", now.Format(time.DateTime))\n    fmt.Println("DateOnly:   ", now.Format(time.DateOnly))\n    fmt.Println("TimeOnly:   ", now.Format(time.TimeOnly))\n    fmt.Println("Stamp:      ", now.Format(time.Stamp))\n    fmt.Println("StampMilli: ", now.Format(time.StampMilli))\n}`,
        description: 'The time package provides constants for frequently used formats. time.DateTime, time.DateOnly, and time.TimeOnly were added in Go 1.20. time.RFC3339 is the most common choice for APIs and structured logging.',
      },
      {
        name: 'Parsing time strings',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    // Parse RFC3339 (includes timezone)\n    t1, err := time.Parse(time.RFC3339, "2024-03-15T14:30:00Z")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("Parsed RFC3339:", t1)\n\n    // Parse custom format (no timezone = UTC assumed)\n    t2, err := time.Parse("2006-01-02", "2024-03-15")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("Parsed date:", t2)\n\n    // Parse with timezone using ParseInLocation\n    loc, _ := time.LoadLocation("America/New_York")\n    t3, err := time.ParseInLocation("2006-01-02 15:04", "2024-03-15 14:30", loc)\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("Parsed in NY:", t3)\n    fmt.Println("Converted to UTC:", t3.UTC())\n\n    // Parsing 12-hour time with AM/PM\n    t4, err := time.Parse("01/02/2006 3:04 PM", "03/15/2024 2:30 PM")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("Parsed 12h:", t4)\n}`,
        description: 'time.Parse interprets a string using the same reference-time layout convention. When the layout lacks timezone info, Parse assumes UTC. Use ParseInLocation when the input represents a specific timezone. Always check the error return.',
      },
      {
        name: 'Padding and format variants',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    // Use a date where padding differences are visible\n    t := time.Date(2024, 3, 5, 9, 4, 5, 0, time.UTC)\n\n    // Month padding\n    fmt.Println(t.Format("1"))         // 3 (no padding)\n    fmt.Println(t.Format("01"))        // 03 (zero-padded)\n    fmt.Println(t.Format("January"))   // March (full name)\n    fmt.Println(t.Format("Jan"))       // Mar (abbreviated)\n\n    // Day padding\n    fmt.Println(t.Format("2"))         // 5 (no padding)\n    fmt.Println(t.Format("02"))        // 05 (zero-padded)\n    fmt.Println(t.Format("_2"))        //  5 (space-padded)\n\n    // Hour variants\n    fmt.Println(t.Format("15"))        // 09 (24-hour, zero-padded)\n    fmt.Println(t.Format("3"))         // 9 (12-hour, no padding)\n\n    // Year variants\n    fmt.Println(t.Format("2006"))      // 2024 (full year)\n    fmt.Println(t.Format("06"))        // 24 (two-digit year)\n\n    // Timezone variants\n    fmt.Println(t.Format("Z07:00"))    // Z (UTC shows as Z)\n    fmt.Println(t.Format("-07:00"))    // +00:00 (UTC as offset)\n    fmt.Println(t.Format("-0700"))     // +0000 (no colon)\n    fmt.Println(t.Format("MST"))       // UTC (abbreviation)\n}`,
        description: 'Each reference time component has variants for different padding and display styles. The numeric values in the reference time (1, 2, 3, 4, 5, 6, 7) are unique identifiers the parser uses to distinguish components. Choosing "01" vs "1" controls zero-padding.',
      },
      {
        name: 'Multi-format parser for flexible input',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc parseFlexible(input string) (time.Time, error) {\n    layouts := []string{\n        time.RFC3339,\n        "2006-01-02T15:04:05",\n        "2006-01-02 15:04:05",\n        "2006-01-02",\n        "01/02/2006",\n        "01/02/2006 3:04 PM",\n        "02-Jan-2006",\n        "January 2, 2006",\n    }\n    for _, layout := range layouts {\n        t, err := time.Parse(layout, input)\n        if err == nil {\n            return t, nil\n        }\n    }\n    return time.Time{}, fmt.Errorf("unable to parse %q with any known layout", input)\n}\n\nfunc main() {\n    inputs := []string{\n        "2024-03-15T14:30:00Z",\n        "2024-03-15",\n        "03/15/2024",\n        "15-Mar-2024",\n        "March 15, 2024",\n    }\n    for _, input := range inputs {\n        t, err := parseFlexible(input)\n        if err != nil {\n            fmt.Printf("%-30s ERROR: %v\\n", input, err)\n        } else {\n            fmt.Printf("%-30s => %s\\n", input, t.Format(time.RFC3339))\n        }\n    }\n}`,
        description: 'When accepting dates from multiple sources, try parsing with each expected layout in order. Return the first successful parse. Log which layout matched for debugging. This pattern is common in ETL pipelines and data importers.',
      },
    ],

    bestPractices: [
      'Memorize the reference time mnemonic: 1 (month), 2 (day), 3 (hour-12h), 4 (minute), 5 (second), 6 (year), 7 (timezone offset). Writing it as 01/02 03:04:05PM 2006 -0700 makes the sequence clear.',
      'Use time.RFC3339 for machine-to-machine communication (APIs, logs, config files). It is unambiguous, includes timezone, and is recognized by virtually every programming language and tool.',
      'Use time.DateOnly ("2006-01-02") and time.TimeOnly ("15:04:05") constants added in Go 1.20 rather than writing the layout strings manually. They are more readable and less error-prone.',
      'Always check the error return from time.Parse. A wrong layout produces either an error or a silently incorrect time. Verify that parsed times fall within expected ranges as an additional safety check.',
      'Use time.ParseInLocation instead of time.Parse when the input string lacks timezone information but represents a known timezone. Plain Parse assumes UTC, which silently produces wrong results for local times.',
      'Test your format strings with specific edge-case dates: single-digit months and days (March 5), midnight (00:00), noon (12:00 PM), the last day of the month (31st), and February 29 in a leap year. Padding bugs only appear with single-digit values.',
      'Prefer 24-hour format ("15:04") over 12-hour format ("3:04 PM") in logs and data storage. 12-hour format requires correct AM/PM handling and is locale-specific. Only use 12-hour format for user-facing display.',
      'When formatting fractional seconds, use ".000" for fixed-width milliseconds, ".000000" for microseconds, or ".999999999" to trim trailing zeros. The choice between fixed and variable width depends on whether downstream parsers expect consistent string lengths.',
      'Keep a constants file in your project with all date format layouts used across the codebase. Scattered layout strings are hard to audit and a common source of inconsistency.',
    ],

    mistakes: [
      'Using the wrong reference time values. The most common error is writing "01-02-2006" when you mean "02-01-2006". Since 01 is month and 02 is day in the reference time, swapping them swaps month and day in the output. There is no way to catch this at compile time.',
      'Using strftime-style format codes from other languages. Writing t.Format("%Y-%m-%d") produces the literal string "%Y-%m-%d" because Go does not recognize percent codes. It treats them as literal text.',
      'Forgetting AM/PM in 12-hour format strings. The layout "3:04" (without PM) will format correctly but parsing "2:30 PM" with layout "3:04" ignores the PM indicator, producing a time at 2:30 AM.',
      'Using time.Parse for strings that represent local time without timezone info. Parse assumes UTC, so "2024-03-15 14:30" is interpreted as 14:30 UTC. Use ParseInLocation with the correct location to interpret it as local time.',
      'Writing "2006" as a literal year in output. If your format string accidentally matches a reference time component, it will be replaced with the actual time value. The text "2006" always becomes the current year in format output. Use a different phrase or escape sequence if you need the literal text.',
      'Mixing up "1" and "01" for months when the difference matters. "1" produces unpadded months (3, 12) while "01" produces zero-padded (03, 12). If your downstream system expects fixed-width dates, unpadded values break parsing.',
      'Using time.DateTime ("2006-01-02 15:04:05") for API responses that need timezone info. This format lacks a timezone indicator, making it ambiguous for recipients. Use time.RFC3339 which includes the timezone offset.',
      'Parsing a date with an incorrect layout that happens to succeed by coincidence. For example, parsing "03/15/2024" with layout "01/02/2006" works correctly, but "15/03/2024" with the same layout fails because 15 is not a valid month. Always validate results with sanity checks.',
      'Assuming fractional seconds are always present. Parsing "14:30:05.123" with layout "15:04:05.000" works, but parsing "14:30:05" with the same layout fails because the fractional seconds are missing. Use ".999" variants for optional fractional seconds or handle both formats.',
    ],
  },

  'random-numbers': {
    explanation: `Need a random number in Go? Good news -- the \`math/rand/v2\` package (introduced in Go 1.22) makes it dead simple, and fixes all the annoying footguns from the old \`math/rand\`.

## The Big Fix: Auto-Seeding

The old \`math/rand\` had a notorious problem: every program produced the **same** "random" sequence unless you manually called \`rand.Seed(time.Now().UnixNano())\`. Forgetting this one line meant your "random" numbers were completely predictable. The v2 package fixes this by automatically seeding with cryptographic randomness at startup. \`rand.Seed\` is gone entirely. Just call the functions and get actual random numbers.

## Key Functions

- \`rand.IntN(n)\` -- random int in [0, n)
- \`rand.Int64N(n)\` -- random int64 in [0, n)
- \`rand.Float64()\` -- random float64 in [0.0, 1.0)
- \`rand.Int()\` -- non-negative random int
- \`rand.Uint64()\` -- random uint64
- \`rand.Shuffle\` -- Fisher-Yates shuffle of a slice

> Notice the naming change: \`IntN\` (uppercase N) instead of the old \`Intn\`. Go naming conventions win again.

## Reproducible Sequences

For tests, simulations, or procedural generation, create a seeded source:

- **PCG**: \`rand.NewPCG(seed1, seed2)\` -- fast, small state, great statistical quality
- **ChaCha8**: \`rand.NewChaCha8(seed)\` -- higher quality, based on a stream cipher

Wrap either source with \`rand.New(source)\` and you get a deterministic generator that produces the same sequence every time. Same seeds in, same numbers out.

## math/rand vs. crypto/rand

This distinction is **critical**:

- **\`math/rand/v2\`** -- fast, good for games, simulations, shuffling, sampling, tests. NOT secure.
- **\`crypto/rand\`** -- slower, uses OS entropy, cryptographically unpredictable. Use for tokens, passwords, encryption keys, session IDs -- anything an attacker must not predict.

Using \`math/rand\` for security-sensitive purposes is a real vulnerability. An attacker who observes enough outputs can predict future values. \`crypto/rand\` is unpredictable by design.`,

    realWorld: [
      {
        title: 'Load balancer request distribution',
        description: 'Load balancers use random selection with weighting to distribute requests across backend servers. math/rand/v2.IntN(totalWeight) picks a random weight slot, and the balancer walks the server list to find which server owns that slot. The automatic seeding in v2 means each instance of the load balancer naturally distributes differently without manual seed configuration.',
      },
      {
        title: 'Security token generation',
        description: 'Authentication systems generate session tokens, API keys, CSRF tokens, and password reset links using crypto/rand. A typical implementation reads 32 random bytes from crypto/rand.Read and encodes them as base64 or hex. Using math/rand for tokens would be a security vulnerability because the output could be predicted by an attacker who observes enough values.',
      },
      {
        title: 'Jitter in retry backoff',
        description: 'Distributed systems add random jitter to retry delays to prevent thundering herd problems. When 1000 clients all fail at the same time, exponential backoff alone causes them to all retry at the same time (2s, 4s, 8s...). Adding rand.Int64N(maxJitter) to each delay spreads the retries across the interval, reducing peak load on the recovering service.',
      },
    ],

    patterns: [
      {
        name: 'Basic random number generation with math/rand/v2',
        code: `package main\n\nimport (\n    "fmt"\n    "math/rand/v2"\n)\n\nfunc main() {\n    // Random integer in [0, 100)\n    n := rand.IntN(100)\n    fmt.Println("Random 0-99:", n)\n\n    // Random int64 in [0, 1000000)\n    big := rand.Int64N(1000000)\n    fmt.Println("Random int64:", big)\n\n    // Random float64 in [0.0, 1.0)\n    f := rand.Float64()\n    fmt.Printf("Random float: %.4f\\n", f)\n\n    // Random float in custom range [min, max)\n    min, max := 5.0, 10.0\n    scaled := min + rand.Float64()*(max-min)\n    fmt.Printf("Random %.1f to %.1f: %.2f\\n", min, max, scaled)\n\n    // Random boolean (coin flip)\n    heads := rand.IntN(2) == 0\n    fmt.Println("Coin flip heads:", heads)\n\n    // Random element from a slice\n    colors := []string{"red", "blue", "green", "yellow"}\n    pick := colors[rand.IntN(len(colors))]\n    fmt.Println("Random color:", pick)\n}`,
        description: 'math/rand/v2 global functions are automatically seeded. IntN(n) returns [0,n), Float64() returns [0.0, 1.0). No need to call rand.Seed — the v2 package removed it entirely.',
      },
      {
        name: 'Reproducible sequences with PCG source',
        code: `package main\n\nimport (\n    "fmt"\n    "math/rand/v2"\n)\n\nfunc main() {\n    // Create a seeded PCG source for reproducible results\n    src := rand.NewPCG(42, 99)\n    rng := rand.New(src)\n\n    fmt.Println("Reproducible sequence:")\n    for i := 0; i < 5; i++ {\n        fmt.Printf("  %d: %d\\n", i, rng.IntN(100))\n    }\n\n    // Same seed produces same sequence\n    src2 := rand.NewPCG(42, 99)\n    rng2 := rand.New(src2)\n\n    fmt.Println("\\nSame seed, same sequence:")\n    for i := 0; i < 5; i++ {\n        fmt.Printf("  %d: %d\\n", i, rng2.IntN(100))\n    }\n\n    // ChaCha8 source (higher quality)\n    var seed [32]byte\n    seed[0] = 42\n    src3 := rand.NewChaCha8(seed)\n    rng3 := rand.New(src3)\n    fmt.Println("\\nChaCha8 random:", rng3.IntN(1000))\n}`,
        description: 'For deterministic sequences in tests or simulations, create a PCG or ChaCha8 source with fixed seeds. PCG takes two uint64 seeds. ChaCha8 takes a [32]byte seed. Both produce the same sequence given the same seed.',
      },
      {
        name: 'Shuffling and sampling',
        code: `package main\n\nimport (\n    "fmt"\n    "math/rand/v2"\n)\n\nfunc main() {\n    // Shuffle a slice in place\n    deck := []string{"A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"}\n    rand.Shuffle(len(deck), func(i, j int) {\n        deck[i], deck[j] = deck[j], deck[i]\n    })\n    fmt.Println("Shuffled:", deck)\n\n    // Sample k items from n without replacement\n    population := []string{"Alice", "Bob", "Carol", "Dave", "Eve", "Frank"}\n    k := 3\n    // Fisher-Yates partial shuffle\n    sample := make([]string, len(population))\n    copy(sample, population)\n    for i := 0; i < k; i++ {\n        j := i + rand.IntN(len(sample)-i)\n        sample[i], sample[j] = sample[j], sample[i]\n    }\n    fmt.Println("Sample of 3:", sample[:k])\n\n    // Weighted random selection\n    weights := []int{50, 30, 15, 5} // probabilities\n    labels := []string{"common", "uncommon", "rare", "legendary"}\n    total := 0\n    for _, w := range weights {\n        total += w\n    }\n    r := rand.IntN(total)\n    cumulative := 0\n    for i, w := range weights {\n        cumulative += w\n        if r < cumulative {\n            fmt.Println("Weighted pick:", labels[i])\n            break\n        }\n    }\n}`,
        description: 'rand.Shuffle uses Fisher-Yates algorithm for unbiased permutation. For sampling without replacement, use a partial Fisher-Yates shuffle. Weighted selection uses cumulative distribution with a random threshold.',
      },
      {
        name: 'Cryptographically secure random numbers',
        code: `package main\n\nimport (\n    "crypto/rand"\n    "encoding/hex"\n    "fmt"\n    "math/big"\n)\n\nfunc main() {\n    // Generate random bytes for a token\n    token := make([]byte, 32)\n    _, err := rand.Read(token)\n    if err != nil {\n        panic(err)\n    }\n    fmt.Println("Token:", hex.EncodeToString(token))\n\n    // Generate a random integer in range [0, max)\n    max := big.NewInt(1000000)\n    n, err := rand.Int(rand.Reader, max)\n    if err != nil {\n        panic(err)\n    }\n    fmt.Println("Secure random int:", n)\n\n    // Generate a random password string\n    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%"\n    password := make([]byte, 20)\n    for i := range password {\n        idx, err := rand.Int(rand.Reader, big.NewInt(int64(len(charset))))\n        if err != nil {\n            panic(err)\n        }\n        password[i] = charset[idx.Int64()]\n    }\n    fmt.Println("Password:", string(password))\n}`,
        description: 'crypto/rand provides OS-level entropy for security-sensitive random generation. Use rand.Read for byte sequences (tokens, keys) and rand.Int for bounded integers. Always check errors since the OS entropy pool can theoretically fail.',
      },
    ],

    bestPractices: [
      'Use math/rand/v2 for all new Go code (Go 1.22+). The v2 package has better defaults (auto-seeding), better naming (IntN vs Intn), and better algorithms (PCG instead of Lehmer). There is no reason to use the old math/rand in new projects.',
      'Never use math/rand (either version) for security-sensitive purposes: tokens, passwords, encryption keys, session IDs, CSRF tokens, or any value an attacker must not predict. Use crypto/rand exclusively for these.',
      'Use rand.Shuffle for shuffling slices instead of implementing your own Fisher-Yates. The standard library implementation is tested and correct, avoiding subtle bias bugs that hand-rolled shuffles often have.',
      'For test determinism, create a local rand.New(rand.NewPCG(seed1, seed2)) rather than using global functions. This makes tests reproducible without affecting other tests that might run concurrently and depend on randomness.',
      'Add jitter to retry backoff using rand.Int64N(maxJitter). Without jitter, synchronized retries create thundering herd problems that amplify outages rather than allowing recovery.',
      'When generating random floats in a range [min, max), use min + rand.Float64()*(max-min). Do not generate an integer and divide by a constant, as this reduces the precision of the float distribution.',
      'Check errors from crypto/rand.Read and crypto/rand.Int. While failures are extremely rare on modern operating systems, a failed read returns fewer bytes than requested, which would produce a weak token if unchecked.',
      'Prefer crypto/rand.Read with hex or base64 encoding for generating random string identifiers (like UUIDs or API keys) rather than building strings character-by-character. It is simpler and produces uniform randomness.',
    ],

    mistakes: [
      'Using the old math/rand package without calling rand.Seed first. In Go versions before 1.20, this produces the same sequence every time the program runs because the default seed is 0. In Go 1.20+, the global math/rand is auto-seeded, but math/rand/v2 should be preferred.',
      'Using math/rand for generating session tokens, API keys, or passwords. math/rand output is deterministic and predictable. An attacker who observes enough values can reverse-engineer the internal state and predict future values.',
      'Seeding with time.Now().UnixNano() in the old math/rand. This has only millisecond effective entropy on many systems, and two goroutines started at nearly the same time get the same seed. math/rand/v2 eliminates this entire class of bugs.',
      'Using rand.IntN(max-min) + min for negative ranges without considering that IntN requires a positive argument. If max-min could be zero or negative, you get a panic. Validate inputs before calling IntN.',
      'Implementing biased shuffle by swapping each element with a random position in the full array (rand.IntN(len)) instead of using the shrinking range (rand.IntN(len-i) + i). This produces a non-uniform distribution. Use rand.Shuffle to avoid this.',
      'Sharing a rand.New(source) instance across goroutines without synchronization. The PCG and ChaCha8 sources are not safe for concurrent use. Either use the global functions (which are safe) or protect the instance with a mutex.',
      'Expecting rand.Float64 to return exactly 1.0. The range is [0.0, 1.0) with the upper bound excluded. If your algorithm requires [0.0, 1.0] inclusive, you need special handling for the upper bound.',
      'Using modulo for bounded random numbers (rand.Uint64() % n). This introduces modulo bias when n does not evenly divide the range of uint64. Use IntN(n) or Int64N(n) which implement rejection sampling to eliminate bias.',
    ],
  },

  'number-parsing': {
    explanation: `Go doesn't do implicit type conversions -- if you've got a string \`"42"\` and you need the number \`42\`, you have to ask for it explicitly. The \`strconv\` package is where all that string-to-number (and number-to-string) magic happens.

## The Essentials: \`Atoi\` and \`Itoa\`

These two cover 80% of your needs:

- \`strconv.Atoi("42")\` -- string to int (returns \`int\` + \`error\`)
- \`strconv.Itoa(42)\` -- int to string

The names are old-school C heritage: **A**SCII **to** **I**nteger and **I**nteger **to** **A**SCII. A little retro, but once you know them, they're unforgettable.

## The Power Tools: \`ParseInt\` and \`ParseFloat\`

When you need more control, reach for these:

- **\`strconv.ParseInt(s, base, bitSize)\`** -- parse any base (2-36), with overflow checking for a target size. Base \`0\` auto-detects from prefix (\`0x\` = hex, \`0b\` = binary, \`0o\` = octal). Even though it always returns \`int64\`, specifying \`bitSize=32\` ensures the value fits in an \`int32\`.
- **\`strconv.ParseFloat(s, bitSize)\`** -- handles scientific notation (\`"1.5e10"\`), special values (\`"NaN"\`, \`"+Inf"\`), and rounds to the target precision.
- **\`strconv.ParseUint\`** -- like \`ParseInt\` but rejects negative values.
- **\`strconv.ParseBool\`** -- accepts \`"true"\`, \`"false"\`, \`"1"\`, \`"0"\`, \`"t"\`, \`"f"\`, and more.

## Going the Other Way: Formatting

- \`strconv.FormatInt(n, base)\` -- int64 to string in any base (2-36)
- \`strconv.FormatFloat\` -- fine-grained control over decimal vs. scientific notation, precision, and bit size
- \`strconv.FormatBool\` -- bool to \`"true"\` or \`"false"\`

## Error Handling

All parsing functions return \`*strconv.NumError\` on failure, which includes the function name, the input string, and whether it was a syntax error (\`ErrSyntax\`) or an overflow (\`ErrRange\`). The error messages are genuinely helpful -- they tell you exactly what went wrong and with what input.

> Never ignore the error from \`strconv.Atoi\`. The zero value you get back on failure (\`0\`) looks like a perfectly valid number, and that's exactly how silent bugs are born.`,

    realWorld: [
      {
        title: 'Environment variable configuration',
        description: 'Production services read configuration from environment variables, which are always strings. A startup routine parses PORT with strconv.Atoi, MAX_CONNECTIONS with strconv.ParseInt, CACHE_TTL_SECONDS with strconv.ParseFloat, and ENABLE_DEBUG with strconv.ParseBool. Each conversion is checked for errors, and invalid configuration causes an early, clear failure rather than a runtime crash.',
      },
      {
        title: 'HTTP query parameter processing',
        description: 'REST API handlers parse query parameters like ?page=2&limit=50&price_min=9.99 from string to numeric types. Using strconv.Atoi for page and limit, and strconv.ParseFloat for price_min, with error handling that returns HTTP 400 Bad Request with a descriptive message when parsing fails. The error includes which parameter was invalid and what value was provided.',
      },
      {
        title: 'Data format conversion tools',
        description: 'Command-line tools that convert between numeric representations use strconv.FormatInt with different bases. A hex dumper uses FormatInt(n, 16). A binary calculator uses FormatInt(n, 2) and ParseInt(s, 2, 64). Network tools convert between IP address octets (decimal) and their hex or binary representations for subnet mask calculations.',
      },
    ],

    patterns: [
      {
        name: 'Basic string-to-number conversions',
        code: `package main\n\nimport (\n    "fmt"\n    "strconv"\n)\n\nfunc main() {\n    // Atoi: string to int (decimal only)\n    n, err := strconv.Atoi("42")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("Atoi:", n) // 42\n\n    // ParseFloat: string to float64\n    f, err := strconv.ParseFloat("3.14159", 64)\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Printf("ParseFloat: %.5f\\n", f)\n\n    // ParseBool: string to bool\n    b, err := strconv.ParseBool("true")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("ParseBool:", b)\n\n    // Error handling for invalid input\n    _, err = strconv.Atoi("not-a-number")\n    if err != nil {\n        fmt.Println("Expected error:", err)\n        // Output: strconv.Atoi: parsing "not-a-number": invalid syntax\n    }\n}`,
        description: 'Atoi handles the common case of decimal string to int. ParseFloat takes a bitSize (32 or 64) for precision. ParseBool accepts "true", "false", "1", "0", "t", "f", "T", "F", "TRUE", "FALSE". All return descriptive errors on failure.',
      },
      {
        name: 'ParseInt with base and bit size',
        code: `package main\n\nimport (\n    "fmt"\n    "strconv"\n)\n\nfunc main() {\n    // Decimal (base 10)\n    d, _ := strconv.ParseInt("255", 10, 64)\n    fmt.Println("Decimal:", d)\n\n    // Hexadecimal (base 16)\n    h, _ := strconv.ParseInt("ff", 16, 64)\n    fmt.Println("Hex ff:", h) // 255\n\n    // Binary (base 2)\n    b, _ := strconv.ParseInt("11111111", 2, 64)\n    fmt.Println("Binary:", b) // 255\n\n    // Octal (base 8)\n    o, _ := strconv.ParseInt("377", 8, 64)\n    fmt.Println("Octal:", o) // 255\n\n    // Auto-detect base from prefix (base 0)\n    auto1, _ := strconv.ParseInt("0xff", 0, 64)\n    auto2, _ := strconv.ParseInt("0b11111111", 0, 64)\n    auto3, _ := strconv.ParseInt("0o377", 0, 64)\n    auto4, _ := strconv.ParseInt("255", 0, 64)\n    fmt.Println("Auto hex:", auto1)    // 255\n    fmt.Println("Auto binary:", auto2) // 255\n    fmt.Println("Auto octal:", auto3)  // 255\n    fmt.Println("Auto decimal:", auto4) // 255\n\n    // Bit size overflow checking\n    _, err := strconv.ParseInt("256", 10, 8) // 256 > max uint8\n    fmt.Println("Overflow error:", err)\n}`,
        description: 'ParseInt supports any base from 2 to 36. Base 0 auto-detects from prefix (0x, 0b, 0o, or plain decimal). BitSize (8, 16, 32, 64) validates range without changing the return type (always int64). Overflow returns ErrRange.',
      },
      {
        name: 'Number-to-string conversions',
        code: `package main\n\nimport (\n    "fmt"\n    "strconv"\n)\n\nfunc main() {\n    // Itoa: int to decimal string\n    s := strconv.Itoa(42)\n    fmt.Println("Itoa:", s) // "42"\n\n    // FormatInt: int64 to string in any base\n    fmt.Println("Decimal:", strconv.FormatInt(255, 10))  // "255"\n    fmt.Println("Hex:    ", strconv.FormatInt(255, 16))  // "ff"\n    fmt.Println("Binary: ", strconv.FormatInt(255, 2))   // "11111111"\n    fmt.Println("Octal:  ", strconv.FormatInt(255, 8))   // "377"\n    fmt.Println("Base36: ", strconv.FormatInt(255, 36))  // "73"\n\n    // FormatFloat: float64 to string\n    // Format: 'f' (decimal), 'e' (scientific), 'g' (compact)\n    // Precision: number of digits after decimal\n    pi := 3.14159265358979\n    fmt.Println("Default:   ", strconv.FormatFloat(pi, 'f', -1, 64))  // "3.14159265358979"\n    fmt.Println("2 decimal: ", strconv.FormatFloat(pi, 'f', 2, 64))   // "3.14"\n    fmt.Println("Scientific:", strconv.FormatFloat(pi, 'e', 4, 64))   // "3.1416e+00"\n    fmt.Println("Compact:   ", strconv.FormatFloat(pi, 'g', 5, 64))   // "3.1416"\n\n    // FormatBool\n    fmt.Println("Bool:", strconv.FormatBool(true)) // "true"\n}`,
        description: 'Itoa is shorthand for FormatInt(int64(n), 10). FormatInt supports bases 2-36. FormatFloat offers format specifiers: f for fixed decimal, e for scientific notation, g for compact (removes trailing zeros). Precision -1 uses minimum digits needed.',
      },
      {
        name: 'Robust parsing with error inspection',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n    "strconv"\n)\n\nfunc main() {\n    inputs := []string{"42", "3.14", "abc", "", "99999999999999999999"}\n\n    for _, input := range inputs {\n        n, err := strconv.Atoi(input)\n        if err != nil {\n            // Inspect the specific error type\n            var numErr *strconv.NumError\n            if errors.As(err, &numErr) {\n                switch {\n                case errors.Is(numErr.Err, strconv.ErrSyntax):\n                    fmt.Printf("  %q: invalid syntax\\n", input)\n                case errors.Is(numErr.Err, strconv.ErrRange):\n                    fmt.Printf("  %q: out of range\\n", input)\n                default:\n                    fmt.Printf("  %q: %v\\n", input, err)\n                }\n            }\n            continue\n        }\n        fmt.Printf("  %q: parsed as %d\\n", input, n)\n    }\n\n    // Providing defaults for optional parameters\n    parseWithDefault := func(s string, defaultVal int) int {\n        n, err := strconv.Atoi(s)\n        if err != nil {\n            return defaultVal\n        }\n        return n\n    }\n    port := parseWithDefault("", 8080)\n    fmt.Println("Port with default:", port) // 8080\n}`,
        description: 'strconv errors are *NumError with an Err field that is either ErrSyntax (malformed) or ErrRange (overflow). Use errors.As and errors.Is for inspection. A common pattern wraps parsing with a default-value fallback for optional configuration.',
      },
    ],

    bestPractices: [
      'Always check errors from strconv parsing functions. Ignoring the error and using the zero-value result (0 for numbers, false for bools) silently converts invalid input into valid-looking data, creating bugs that are hard to trace.',
      'Use strconv.Atoi for simple decimal parsing and strconv.ParseInt only when you need a specific base or bit size. Atoi is more readable for the common case and signals intent clearly.',
      'Specify the correct bitSize in ParseInt and ParseFloat even though the return type is always int64 or float64. The bitSize parameter enables range checking, catching overflow before you cast to a smaller type.',
      'Use strconv.FormatFloat with precision -1 to get the minimum number of digits needed to represent the value uniquely. This produces cleaner output than fixed precision for debugging and logging.',
      'Prefer strconv functions over fmt.Sprintf for number-to-string conversion in performance-sensitive code. strconv.Itoa is significantly faster than fmt.Sprintf("%d", n) because it avoids the reflection and formatting overhead of the fmt package.',
      'When parsing user input, trim whitespace first with strings.TrimSpace. strconv functions treat leading or trailing spaces as syntax errors, which surprises users who type " 42 " into a form field.',
      'Use base 0 in ParseInt for user-facing input that might use different numeric formats. Base 0 auto-detects 0x for hex, 0b for binary, and 0o for octal, allowing users to enter values in their preferred format.',
      'When converting between bases for display, use uppercase hex with %X or strings.ToUpper(FormatInt(n, 16)) for consistency with common conventions like MAC addresses and color codes.',
    ],

    mistakes: [
      'Ignoring the error from strconv.Atoi and using the zero value. If strconv.Atoi("abc") returns (0, error) and you ignore the error, you silently treat invalid input as zero. This is especially dangerous for configuration values where 0 might be a valid but incorrect setting.',
      'Confusing Atoi with ParseInt. Atoi is decimal-only (base 10). If you need to parse hex strings like "ff", you must use ParseInt("ff", 16, 64). Atoi("ff") returns an error.',
      'Using fmt.Sscanf for number parsing instead of strconv. While fmt.Sscanf works, it is slower, has less precise error reporting, and does not distinguish between syntax errors and range errors.',
      'Passing the wrong bitSize to ParseFloat. Using bitSize=32 rounds the result to float32 precision, which can silently lose precision if you then use the result as float64. Use bitSize=64 when you need full float64 precision.',
      'Forgetting that ParseBool accepts many string representations beyond "true" and "false". It accepts "1", "0", "t", "f", "T", "F", "TRUE", "FALSE", "True", "False". Be aware of this if your system should only accept specific formats.',
      'Using string concatenation to build numbers: "prefix" + strconv.Itoa(n). This works but for performance-critical code with many conversions, use strconv.AppendInt which writes directly to a byte slice without allocating a string.',
      'Trying to parse numbers with thousands separators (like "1,000,000") or currency symbols ("$42.50"). strconv does not handle locale-specific formatting. Strip non-numeric characters first, or use a specialized parser.',
      'Not handling the case where ParseInt with base 0 treats a leading zero as octal. The string "0777" parsed with base 0 gives 511 (octal), not 777 (decimal). This matches Go integer literal syntax but surprises users entering zero-padded numbers.',
    ],
  },

  'url-parsing': {
    explanation: `URLs look simple until you try to parse one with \`strings.Split\`. Then you discover edge cases everywhere -- percent-encoding, IPv6 addresses, query strings with encoded question marks, ports that may or may not be there. The \`net/url\` package handles all of this so you don't have to.

## Anatomy of a URL

A URL has the structure: \`scheme://[userinfo@]host[:port]/path[?query][#fragment]\`

The \`url.URL\` struct gives you each piece as a separate field: \`Scheme\`, \`User\`, \`Host\`, \`Path\`, \`RawQuery\`, and \`Fragment\`. The \`Host\` field includes the port (like \`"example.com:8080"\`), but you can extract them separately with \`u.Hostname()\` and \`u.Port()\`.

## Query Parameters

This is where URL handling gets interesting. \`u.Query()\` parses the raw query string into a \`url.Values\` (which is just \`map[string][]string\`). Each key can have **multiple values** -- that's why it's a slice of strings.

- \`q.Set("key", "value")\` -- replaces all values for a key
- \`q.Add("key", "value")\` -- appends another value
- \`q.Get("key")\` -- returns the first value
- \`q.Encode()\` -- encodes everything back to a query string (sorted alphabetically!)

## Building URLs

Construct a \`url.URL\` struct and call \`String()\`. For query strings, use \`url.Values\` with \`Encode()\`. This is **much** safer than string concatenation -- it handles escaping automatically.

## Escaping: Path vs. Query

These are subtly different and mixing them up produces broken URLs:

- \`url.PathEscape\` -- spaces become \`%20\`
- \`url.QueryEscape\` -- spaces become \`+\`

## Relative URL Resolution

\`base.ResolveReference(ref)\` resolves a relative URL against a base, just like a browser does with relative links. And \`url.ParseRequestURI\` is the strict cousin of \`url.Parse\` -- it rejects relative URLs and fragments, making it ideal for validating incoming HTTP requests.

> Remember: \`url.Parse\` is *very* permissive. It'll happily parse almost any string without an error. A successful parse doesn't mean the URL is valid or reachable -- always check the scheme and host afterward.`,

    realWorld: [
      {
        title: 'HTTP client request construction',
        description: 'API client libraries build request URLs by parsing a base URL, then adding path segments and query parameters programmatically. This avoids string concatenation bugs like double slashes, missing separators, or unescaped special characters. A GitHub API client might parse "https://api.github.com", append "/repos/owner/name/issues", and add query parameters like state=open and per_page=100 using url.Values.',
      },
      {
        title: 'Webhook URL validation',
        description: 'When users configure webhook endpoints in a SaaS application, the server validates the URL using url.Parse and checks that the scheme is https (not http or empty), that the host is present and not localhost, and that the port is standard or within an allowed range. This prevents open redirect attacks, SSRF vulnerabilities, and configuration errors that would cause silent delivery failures.',
      },
      {
        title: 'URL signing and verification',
        description: 'CDN and cloud storage services use signed URLs that include query parameters for access key, expiration timestamp, and signature. The server constructs these by building url.Values with the access parameters, sorting them deterministically with Encode (which sorts keys), computing an HMAC over the canonical query string, and appending the signature parameter. Verification reverses the process, extracting and removing the signature parameter before recomputing.',
      },
    ],

    patterns: [
      {
        name: 'Parsing URL components',
        code: `package main\n\nimport (\n    "fmt"\n    "net/url"\n)\n\nfunc main() {\n    rawURL := "https://user:pass@api.example.com:8443/v2/users?status=active&role=admin#section1"\n\n    u, err := url.Parse(rawURL)\n    if err != nil {\n        fmt.Println("Parse error:", err)\n        return\n    }\n\n    fmt.Println("Scheme:  ", u.Scheme)         // https\n    fmt.Println("User:    ", u.User.Username())  // user\n    pw, _ := u.User.Password()\n    fmt.Println("Password:", pw)                // pass\n    fmt.Println("Host:    ", u.Host)            // api.example.com:8443\n    fmt.Println("Hostname:", u.Hostname())      // api.example.com\n    fmt.Println("Port:    ", u.Port())          // 8443\n    fmt.Println("Path:    ", u.Path)            // /v2/users\n    fmt.Println("RawQuery:", u.RawQuery)        // status=active&role=admin\n    fmt.Println("Fragment:", u.Fragment)        // section1\n}`,
        description: 'url.Parse breaks a URL into its RFC 3986 components. Hostname() and Port() separate the Host field. User.Username() and User.Password() extract credentials. RawQuery is the unparsed query string.',
      },
      {
        name: 'Working with query parameters',
        code: `package main\n\nimport (\n    "fmt"\n    "net/url"\n)\n\nfunc main() {\n    u, _ := url.Parse("https://api.example.com/search")\n\n    // Build query parameters\n    q := u.Query() // returns url.Values (empty for this URL)\n    q.Set("query", "go programming")\n    q.Set("page", "1")\n    q.Set("limit", "20")\n    q.Add("tag", "tutorial")\n    q.Add("tag", "beginner") // multiple values for same key\n\n    u.RawQuery = q.Encode() // encode back to URL\n    fmt.Println("Full URL:", u.String())\n    // https://api.example.com/search?limit=20&page=1&query=go+programming&tag=tutorial&tag=beginner\n\n    // Parse and read query parameters\n    u2, _ := url.Parse(u.String())\n    params := u2.Query()\n\n    fmt.Println("query:", params.Get("query"))   // go programming\n    fmt.Println("page: ", params.Get("page"))    // 1\n    fmt.Println("tags: ", params["tag"])          // [tutorial beginner]\n    fmt.Println("has limit:", params.Has("limit")) // true\n    fmt.Println("missing:  ", params.Get("foo"))   // "" (empty string)\n}`,
        description: 'url.Values is a map[string][]string. Set replaces all values for a key. Add appends a value. Get returns the first value. Access the slice directly for multi-valued parameters. Encode sorts keys alphabetically and percent-encodes values.',
      },
      {
        name: 'Constructing URLs programmatically',
        code: `package main\n\nimport (\n    "fmt"\n    "net/url"\n)\n\nfunc main() {\n    // Build a URL from components\n    u := &url.URL{\n        Scheme: "https",\n        Host:   "api.example.com:443",\n        Path:   "/v2/users/search",\n    }\n\n    q := url.Values{}\n    q.Set("name", "John Doe")\n    q.Set("active", "true")\n    u.RawQuery = q.Encode()\n\n    fmt.Println(u.String())\n    // https://api.example.com:443/v2/users/search?active=true&name=John+Doe\n\n    // Resolve relative URLs against a base\n    base, _ := url.Parse("https://example.com/api/v2/")\n    ref, _ := url.Parse("../v3/users?page=1")\n    resolved := base.ResolveReference(ref)\n    fmt.Println("Resolved:", resolved.String())\n    // https://example.com/api/v3/users?page=1\n\n    // Path escaping vs query escaping\n    fmt.Println("Path escape: ", url.PathEscape("hello world/file"))   // hello%20world%2Ffile\n    fmt.Println("Query escape:", url.QueryEscape("hello world/file"))  // hello+world%2Ffile\n}`,
        description: 'Build URLs by constructing a url.URL struct directly. ResolveReference handles relative URL resolution like a browser. PathEscape and QueryEscape differ in space handling: paths use %20, queries use +.',
      },
      {
        name: 'URL validation and safety checks',
        code: `package main\n\nimport (\n    "fmt"\n    "net/url"\n    "strings"\n)\n\nfunc validateWebhookURL(rawURL string) error {\n    u, err := url.Parse(rawURL)\n    if err != nil {\n        return fmt.Errorf("invalid URL: %w", err)\n    }\n\n    // Must be absolute URL with scheme\n    if !u.IsAbs() {\n        return fmt.Errorf("URL must be absolute (include scheme)")\n    }\n\n    // Must be HTTPS\n    if u.Scheme != "https" {\n        return fmt.Errorf("URL must use HTTPS scheme, got %q", u.Scheme)\n    }\n\n    // Must have a host\n    if u.Hostname() == "" {\n        return fmt.Errorf("URL must include a hostname")\n    }\n\n    // Block localhost and private IPs\n    host := strings.ToLower(u.Hostname())\n    blocked := []string{"localhost", "127.0.0.1", "0.0.0.0", "::1"}\n    for _, b := range blocked {\n        if host == b {\n            return fmt.Errorf("URL must not point to %s", b)\n        }\n    }\n\n    // No credentials in URL\n    if u.User != nil {\n        return fmt.Errorf("URL must not contain credentials")\n    }\n\n    return nil\n}\n\nfunc main() {\n    urls := []string{\n        "https://hooks.example.com/webhook",\n        "http://example.com/hook",\n        "https://localhost/hook",\n        "not-a-url",\n    }\n    for _, rawURL := range urls {\n        err := validateWebhookURL(rawURL)\n        if err != nil {\n            fmt.Printf("REJECT %s: %v\\n", rawURL, err)\n        } else {\n            fmt.Printf("ACCEPT %s\\n", rawURL)\n        }\n    }\n}`,
        description: 'Production URL validation goes beyond parsing. Check the scheme, require a hostname, block dangerous targets (localhost, private IPs), and reject embedded credentials. This prevents SSRF and open redirect vulnerabilities.',
      },
    ],

    bestPractices: [
      'Always use url.Parse and url.Values to build URLs instead of string concatenation or fmt.Sprintf. Manual construction misses edge cases: special characters in query values, paths with spaces, ports vs no ports, and trailing slashes.',
      'Use url.Values.Encode to serialize query parameters. It automatically sorts keys alphabetically, which produces deterministic output useful for caching, signing, and testing.',
      'Use u.Hostname() and u.Port() instead of splitting u.Host on ":". The Host field can contain IPv6 addresses in brackets like "[::1]:8080", which naive splitting handles incorrectly.',
      'Validate URLs from user input with url.ParseRequestURI for HTTP request URIs, which rejects relative URLs and fragments. Use url.Parse for general URL handling where relative URLs are acceptable.',
      'Be aware that url.Parse is permissive and will parse many malformed strings without error. A "successful" parse does not mean the URL is valid or reachable. Always check the scheme, host, and other components after parsing.',
      'Use url.PathEscape for path segments and url.QueryEscape for query parameter values. They handle spaces differently: PathEscape produces %20, QueryEscape produces +. Using the wrong one produces subtly incorrect URLs.',
      'When building API clients, parse the base URL once at initialization and use ResolveReference for each request. This correctly handles trailing slashes on the base URL and leading slashes on relative paths.',
      'Strip or reject URL fragments (the # part) in server-side code. Fragments are never sent to the server in HTTP requests, so a URL with a fragment stored in a database may not work as expected when used for server-side fetches.',
    ],

    mistakes: [
      'Using string splitting to extract URL components: strings.Split(url, "?") misses edge cases like query strings containing encoded question marks, URLs without query strings, and fragments that contain question marks.',
      'Forgetting that url.Parse succeeds on relative URLs and strings without schemes. url.Parse("example.com/path") parses "example.com/path" as a path, not as a host. Validate u.Scheme and u.Host after parsing.',
      'Double-encoding query parameters. If you call url.QueryEscape on a value and then put it into url.Values, the Encode method escapes it again. Either use QueryEscape with manual string building or use url.Values — not both.',
      'Assuming Port() returns an integer. u.Port() returns a string. If no port is present, it returns an empty string, not the default port for the scheme. You must map "https" to "443" yourself if needed.',
      'Building URLs by concatenating user input without escaping: "/search?q=" + userInput allows query injection. If userInput is "foo&admin=true", the resulting URL has an injected admin parameter. Always use url.Values.',
      'Ignoring that url.Values.Get returns an empty string for missing keys, not an error. Check with Has() first if you need to distinguish between a missing parameter and one explicitly set to an empty string.',
      'Using url.Parse to validate email addresses, file paths, or other non-URL strings. url.Parse is very permissive and will parse almost any string without error. It is not a validation function.',
      'Forgetting that RawQuery stores the encoded query string. Setting u.RawQuery = "key=hello world" with unencoded spaces produces an invalid URL. Always use url.Values.Encode() to produce the raw query string.',
    ],
  },

  'sha256-hashes': {
    explanation: `SHA-256 is like a fingerprint machine for data -- feed in any amount of bytes and it always spits out a fixed 32-byte (256-bit) digest. Same input, same fingerprint, every time. Change even one bit and the output looks completely different.

## What Makes It "Cryptographic"

A good cryptographic hash has some neat superpowers:

- **Deterministic** -- same input always gives same output
- **One-way** -- you can't reverse-engineer the input from the hash
- **Avalanche effect** -- flip one bit in the input, ~half the output bits change
- **Collision-resistant** -- finding two inputs with the same hash is computationally infeasible

## Two Ways to Hash in Go

**One-shot** (for small, in-memory data):
\`sha256.Sum256(data)\` takes a byte slice and returns a \`[32]byte\` array. Simple and clean.

**Streaming** (for files and large data):
Create a hasher with \`sha256.New()\`, write data to it in chunks, then call \`Sum(nil)\` to get the digest. Since \`hash.Hash\` implements \`io.Writer\`, you can pipe data straight from any \`io.Reader\` with \`io.Copy\`. This uses constant memory regardless of file size -- you could hash a 10 GB file without breaking a sweat.

## Displaying Hash Output

The raw output is a byte slice, so you'll want to encode it for display:

- **Hex** (\`hex.EncodeToString\`) -- 64-character string, standard for checksums
- **Base64** -- 44-character string, more compact for JSON/URLs

## Where SHA-256 Shows Up

File integrity checks, content-addressable storage (Git, Docker), digital signatures, HMAC authentication, and as a building block in many security protocols.

> **Important**: Don't use raw SHA-256 for password hashing! It's *way* too fast -- GPUs can compute billions of hashes per second, making brute-force trivial. Use \`bcrypt\` or \`argon2id\` for passwords instead.`,

    realWorld: [
      {
        title: 'File integrity verification',
        description: 'Software distribution sites publish SHA-256 checksums alongside downloadable files. After downloading, users compute the hash of the downloaded file and compare it to the published hash. In Go, this is implemented by opening the file, creating a sha256 hasher, using io.Copy to stream the file through the hasher, and comparing the hex-encoded result. This detects corruption, tampering, and incomplete downloads.',
      },
      {
        title: 'Content-addressable storage',
        description: 'Systems like Docker registries and Git use SHA-256 hashes as content identifiers. Each layer in a Docker image is identified by its SHA-256 hash, enabling deduplication: if two images share the same layer, it is stored only once. In Go, the image builder computes the hash of each layer during build and uses it as the storage key and the pull/push identifier.',
      },
      {
        title: 'API request signing (HMAC-SHA256)',
        description: 'Cloud APIs like AWS Signature V4 use HMAC-SHA256 to authenticate requests. The client constructs a canonical request string, computes an HMAC-SHA256 using a secret key, and includes the signature in the Authorization header. The server recomputes the signature with the same key and compares. Go provides HMAC-SHA256 through crypto/hmac with sha256.New as the hash constructor.',
      },
    ],

    patterns: [
      {
        name: 'Simple one-shot hashing',
        code: `package main\n\nimport (\n    "crypto/sha256"\n    "fmt"\n)\n\nfunc main() {\n    data := []byte("hello world")\n\n    // One-shot hash (returns [32]byte array)\n    hash := sha256.Sum256(data)\n\n    // Print as hex string\n    fmt.Printf("SHA-256: %x\\n", hash)\n    // b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9\n\n    // Hash is always 32 bytes (256 bits)\n    fmt.Printf("Hash length: %d bytes\\n", len(hash))\n\n    // Demonstrate avalanche effect\n    hash2 := sha256.Sum256([]byte("hello World")) // capital W\n    fmt.Printf("Changed:  %x\\n", hash2)\n    // Completely different hash from one character change\n}`,
        description: 'sha256.Sum256 takes a byte slice and returns a [32]byte fixed-size array. Format with %x for hex output. Even a single character change produces a completely different hash, demonstrating the avalanche effect.',
      },
      {
        name: 'Streaming hash with hash.Hash interface',
        code: `package main\n\nimport (\n    "crypto/sha256"\n    "encoding/hex"\n    "fmt"\n)\n\nfunc main() {\n    // Create a hash.Hash (implements io.Writer)\n    h := sha256.New()\n\n    // Write data incrementally\n    h.Write([]byte("hello "))\n    h.Write([]byte("world"))\n\n    // Finalize and get the hash\n    sum := h.Sum(nil)\n    fmt.Println("Hex:", hex.EncodeToString(sum))\n    // Same result as hashing "hello world" at once\n\n    // Reset and reuse the hasher\n    h.Reset()\n    h.Write([]byte("different data"))\n    sum2 := h.Sum(nil)\n    fmt.Println("Hex:", hex.EncodeToString(sum2))\n\n    // Hash size information\n    fmt.Println("Block size:", h.BlockSize()) // 64 bytes\n    fmt.Println("Hash size: ", h.Size())      // 32 bytes\n}`,
        description: 'sha256.New() returns a hash.Hash that accepts incremental writes. Multiple Write calls produce the same result as writing all data at once. Sum(nil) finalizes without modifying the internal state. Reset allows reuse.',
      },
      {
        name: 'Hashing a file with io.Copy',
        code: `package main\n\nimport (\n    "crypto/sha256"\n    "encoding/hex"\n    "fmt"\n    "io"\n    "os"\n)\n\nfunc hashFile(path string) (string, error) {\n    f, err := os.Open(path)\n    if err != nil {\n        return "", err\n    }\n    defer f.Close()\n\n    h := sha256.New()\n    // Stream file through hasher — uses constant memory\n    if _, err := io.Copy(h, f); err != nil {\n        return "", err\n    }\n\n    return hex.EncodeToString(h.Sum(nil)), nil\n}\n\nfunc main() {\n    // Hash a file\n    hash, err := hashFile("example.txt")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("SHA-256:", hash)\n\n    // Verify against expected hash\n    expected := "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"\n    if hash == expected {\n        fmt.Println("Integrity check PASSED")\n    } else {\n        fmt.Println("Integrity check FAILED")\n    }\n}`,
        description: 'io.Copy streams data from the file reader to the hash writer in chunks, using constant memory regardless of file size. This is the idiomatic Go pattern for hashing files. The empty file hash (e3b0c4...) is a well-known constant useful for validation.',
      },
      {
        name: 'HMAC-SHA256 for message authentication',
        code: `package main\n\nimport (\n    "crypto/hmac"\n    "crypto/sha256"\n    "encoding/hex"\n    "fmt"\n)\n\nfunc computeHMAC(message, key []byte) string {\n    mac := hmac.New(sha256.New, key)\n    mac.Write(message)\n    return hex.EncodeToString(mac.Sum(nil))\n}\n\nfunc verifyHMAC(message, key []byte, expectedHex string) bool {\n    mac := hmac.New(sha256.New, key)\n    mac.Write(message)\n    expected, err := hex.DecodeString(expectedHex)\n    if err != nil {\n        return false\n    }\n    // Use hmac.Equal for constant-time comparison\n    return hmac.Equal(mac.Sum(nil), expected)\n}\n\nfunc main() {\n    key := []byte("my-secret-key")\n    message := []byte("important data")\n\n    signature := computeHMAC(message, key)\n    fmt.Println("HMAC:", signature)\n\n    // Verify\n    valid := verifyHMAC(message, key, signature)\n    fmt.Println("Valid:", valid)\n\n    // Tampered message fails verification\n    tampered := verifyHMAC([]byte("tampered data"), key, signature)\n    fmt.Println("Tampered:", tampered)\n}`,
        description: 'HMAC combines a hash function with a secret key for message authentication. Always use hmac.Equal for comparison, never == or bytes.Equal, because hmac.Equal uses constant-time comparison that prevents timing attacks.',
      },
    ],

    bestPractices: [
      'Use sha256.New() with io.Copy for large data (files, streams) to avoid loading everything into memory. sha256.Sum256 requires the entire input as a byte slice, which is only suitable for small, in-memory data.',
      'Always use hmac.Equal for comparing HMAC signatures, not == or bytes.Equal. Constant-time comparison prevents timing side-channel attacks where an attacker can determine how many bytes matched by measuring response time.',
      'Use hex.EncodeToString for human-readable hash output and comparison. Hex encoding is the standard representation for checksums, and lowercase hex is the most common convention.',
      'Never use plain SHA-256 for password hashing. SHA-256 is too fast, allowing billions of guesses per second on modern GPUs. Use bcrypt, scrypt, or argon2id for passwords, which are deliberately slow and include salting.',
      'Store the hash algorithm identifier alongside the hash value for future-proofing. If you later need to migrate from SHA-256 to SHA-3 or BLAKE3, records should indicate which algorithm was used. A common pattern is "sha256:abcdef...".',
      'Verify file integrity by comparing hashes after download or transfer. Compute the hash at the source, transmit it separately (or over a secure channel), and recompute at the destination. A mismatch indicates corruption or tampering.',
      'Reuse hash.Hash objects by calling Reset() between operations when hashing many items in sequence. This avoids repeated memory allocation for the internal state buffer.',
      'Use crypto/sha512.Sum256 (SHA-512/256) instead of crypto/sha256 on 64-bit systems for better performance. SHA-512/256 operates on 64-bit words, which is faster on modern 64-bit CPUs, while producing the same 32-byte output size.',
    ],

    mistakes: [
      'Comparing hash byte slices with == instead of bytes.Equal or hmac.Equal. In Go, byte slices cannot be compared with ==; this is a compile error. Fixed-size byte arrays ([32]byte from Sum256) can use ==, but for HMAC verification, always use hmac.Equal.',
      'Using SHA-256 directly for password storage. An attacker with a GPU can compute billions of SHA-256 hashes per second, making brute-force attacks trivial. Passwords require slow, salted algorithms like bcrypt or argon2id.',
      'Forgetting to call Sum(nil) on the hash.Hash after writing data. Write adds data to the internal state but does not return the hash. You must call Sum to finalize and extract the digest.',
      'Passing a non-nil argument to Sum when you want the final hash. Sum(b) appends the hash to byte slice b and returns the combined slice. For just the hash, use Sum(nil). Passing a non-nil slice accidentally prepends existing data to your hash.',
      'Reading a file into memory with os.ReadFile and then hashing the bytes. For small files this works, but for large files it wastes memory. Use the io.Copy streaming pattern with sha256.New() to hash in constant memory.',
      'Assuming SHA-256 output is always a string. sha256.Sum256 returns [32]byte and sha256.New().Sum(nil) returns []byte. You must explicitly encode to hex or base64 for string representation.',
      'Not handling the error from hex.DecodeString when converting hex hash strings back to bytes for comparison. An invalid hex string causes a panic or incorrect comparison if the error is ignored.',
      'Using SHA-256 for data deduplication without considering hash collisions. While SHA-256 collisions are computationally infeasible to produce intentionally, you should still keep the original data and use the hash as an index, not a replacement.',
    ],
  },

  'base64-encoding': {
    explanation: `Ever tried to stuff a binary file into a JSON string? You can't -- JSON is text, and binary data has bytes that aren't valid text characters. Base64 is the translator that converts any binary data into a safe, printable ASCII string using just 64 characters. It's everywhere: JWT tokens, email attachments, embedded images, HTTP Basic Auth.

## How It Works

The Base64 alphabet is \`A-Z\`, \`a-z\`, \`0-9\`, \`+\`, and \`/\`, with \`=\` for padding. Every 3 bytes of input become 4 Base64 characters (6 bits per character). If the input isn't a multiple of 3 bytes, padding \`=\` characters fill the gap.

The trade-off? Your data gets about **33% bigger**. That's the price of making binary safe for text-land.

## Go's Four Encoding Variants

Go gives you four flavors via package-level variables:

- **\`base64.StdEncoding\`** -- standard alphabet (\`+/\`) with \`=\` padding. The default for most cases: MIME email, PEM certificates, general embedding.
- **\`base64.URLEncoding\`** -- URL-safe alphabet (\`-_\` instead of \`+/\`) with padding. Use this when Base64 data appears in URLs, cookies, or filenames -- because \`+\` means space and \`/\` is a path separator in URLs.
- **\`base64.RawStdEncoding\`** -- standard alphabet, no padding. Shorter and cleaner output.
- **\`base64.RawURLEncoding\`** -- URL-safe, no padding. The most compact variant. This is what JWT tokens use.

## Encoding and Decoding

The API is straightforward:

- \`encoding.EncodeToString(data)\` -- bytes to Base64 string
- \`encoding.DecodeString(s)\` -- Base64 string back to bytes (returns an error for malformed input)

For large data, use the **streaming** variants: \`base64.NewEncoder\` (an \`io.WriteCloser\`) and \`base64.NewDecoder\` (an \`io.Reader\`). These process data in chunks instead of buffering everything in memory.

> **Critical gotcha**: You **must** call \`Close()\` on a streaming encoder! It buffers data in 3-byte groups, and without \`Close()\`, the final bytes are never flushed. Your output will be silently truncated.

Base64 is an **encoding**, not encryption. Anyone can decode it. It provides zero security -- it just makes binary data text-safe. If you need actual protection, you need actual encryption.`,

    realWorld: [
      {
        title: 'JWT token encoding',
        description: 'JSON Web Tokens encode their header and payload as Base64URL without padding (RawURLEncoding). The JWT format is header.payload.signature, where each segment is RawURLEncoded JSON. Go JWT libraries use base64.RawURLEncoding.EncodeToString for encoding and DecodeString for decoding. Using standard encoding would break JWT parsing because + and / need percent-encoding in URLs, and = in URLs can cause issues with query string parsing.',
      },
      {
        title: 'Embedding images in JSON API responses',
        description: 'APIs that return small images (thumbnails, avatars, QR codes) sometimes embed them as Base64 strings in JSON: {"image": "data:image/png;base64,iVBOR..."}. In Go, the server reads the image file, encodes it with base64.StdEncoding.EncodeToString, and includes it in the JSON struct. The client decodes and renders the image. This avoids a separate HTTP request for the image at the cost of 33% size increase and no browser caching.',
      },
      {
        title: 'HTTP Basic Authentication',
        description: 'The HTTP Basic auth scheme sends credentials as "Basic " followed by the Base64 encoding of "username:password". In Go, the server decodes the Base64 portion from the Authorization header using base64.StdEncoding.DecodeString, splits on ":", and validates the credentials. This is not encryption — Base64 is trivially reversible — so Basic auth must always be used over HTTPS.',
      },
    ],

    patterns: [
      {
        name: 'Encoding and decoding with standard Base64',
        code: `package main\n\nimport (\n    "encoding/base64"\n    "fmt"\n)\n\nfunc main() {\n    data := []byte("Hello, Go Base64 encoding!")\n\n    // Encode to string\n    encoded := base64.StdEncoding.EncodeToString(data)\n    fmt.Println("Encoded:", encoded)\n    // SGVsbG8sIEdvIEJhc2U2NCBlbmNvZGluZyE=\n\n    // Decode back to bytes\n    decoded, err := base64.StdEncoding.DecodeString(encoded)\n    if err != nil {\n        fmt.Println("Decode error:", err)\n        return\n    }\n    fmt.Println("Decoded:", string(decoded))\n    // Hello, Go Base64 encoding!\n\n    // Binary data (not valid UTF-8)\n    binary := []byte{0x00, 0xFF, 0x0A, 0xDE, 0xAD, 0xBE, 0xEF}\n    bEncoded := base64.StdEncoding.EncodeToString(binary)\n    fmt.Println("Binary encoded:", bEncoded) // AP8K3q2+7w==\n\n    bDecoded, _ := base64.StdEncoding.DecodeString(bEncoded)\n    fmt.Printf("Binary decoded: %x\\n", bDecoded) // 00ff0adeadbeef\n}`,
        description: 'EncodeToString converts bytes to a Base64 string. DecodeString reverses it, returning bytes and an error. Base64 handles arbitrary binary data, not just text. Always check the decode error for malformed input.',
      },
      {
        name: 'Comparing all four encoding variants',
        code: `package main\n\nimport (\n    "encoding/base64"\n    "fmt"\n)\n\nfunc main() {\n    // Data with bytes that produce + and / in standard encoding\n    data := []byte{0x3b, 0xf7, 0xbf, 0x3e, 0xfc, 0xff}\n\n    std := base64.StdEncoding.EncodeToString(data)\n    url := base64.URLEncoding.EncodeToString(data)\n    rawStd := base64.RawStdEncoding.EncodeToString(data)\n    rawURL := base64.RawURLEncoding.EncodeToString(data)\n\n    fmt.Println("StdEncoding:    ", std)    // O/e/Pvz/\n    fmt.Println("URLEncoding:    ", url)    // O_e_Pvz_\n    fmt.Println("RawStdEncoding: ", rawStd) // O/e/Pvz/\n    fmt.Println("RawURLEncoding: ", rawURL) // O_e_Pvz_\n\n    // With data that produces padding\n    short := []byte("Hi")\n    fmt.Println("\\nWith padding-producing data:")\n    fmt.Println("StdEncoding:    ", base64.StdEncoding.EncodeToString(short))    // SGk=\n    fmt.Println("URLEncoding:    ", base64.URLEncoding.EncodeToString(short))    // SGk=\n    fmt.Println("RawStdEncoding: ", base64.RawStdEncoding.EncodeToString(short)) // SGk\n    fmt.Println("RawURLEncoding: ", base64.RawURLEncoding.EncodeToString(short)) // SGk\n\n    // Each encoding decodes only its own format\n    decoded, err := base64.URLEncoding.DecodeString(url)\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Printf("\\nDecoded: %x\\n", decoded)\n}`,
        description: 'StdEncoding uses +/ with padding. URLEncoding uses -_ with padding. RawStdEncoding uses +/ without padding. RawURLEncoding uses -_ without padding. Always decode with the same variant used for encoding.',
      },
      {
        name: 'Streaming Base64 for large data',
        code: `package main\n\nimport (\n    "bytes"\n    "encoding/base64"\n    "fmt"\n    "io"\n    "strings"\n)\n\nfunc main() {\n    // Streaming encoder: writes Base64 to a buffer\n    var buf bytes.Buffer\n    encoder := base64.NewEncoder(base64.StdEncoding, &buf)\n\n    // Write data in chunks (simulates streaming)\n    encoder.Write([]byte("Hello, "))\n    encoder.Write([]byte("streaming "))\n    encoder.Write([]byte("Base64!"))\n    encoder.Close() // MUST close to flush padding\n\n    encoded := buf.String()\n    fmt.Println("Encoded:", encoded)\n\n    // Streaming decoder: reads Base64 from a reader\n    decoder := base64.NewDecoder(base64.StdEncoding, strings.NewReader(encoded))\n    decoded, err := io.ReadAll(decoder)\n    if err != nil {\n        fmt.Println("Decode error:", err)\n        return\n    }\n    fmt.Println("Decoded:", string(decoded))\n}`,
        description: 'NewEncoder wraps an io.Writer and outputs Base64 as data is written. You MUST call Close() to flush remaining bytes and write padding. NewDecoder wraps an io.Reader and provides decoded data on demand. Use these for large data to avoid buffering everything in memory.',
      },
      {
        name: 'Practical use cases: Basic Auth and data URIs',
        code: `package main\n\nimport (\n    "encoding/base64"\n    "fmt"\n    "strings"\n)\n\nfunc main() {\n    // HTTP Basic Authentication header\n    username := "admin"\n    password := "secret123"\n    credentials := username + ":" + password\n    authHeader := "Basic " + base64.StdEncoding.EncodeToString([]byte(credentials))\n    fmt.Println("Auth header:", authHeader)\n    // Basic YWRtaW46c2VjcmV0MTIz\n\n    // Decode Basic Auth\n    encoded := strings.TrimPrefix(authHeader, "Basic ")\n    decoded, _ := base64.StdEncoding.DecodeString(encoded)\n    parts := strings.SplitN(string(decoded), ":", 2)\n    fmt.Printf("Username: %s, Password: %s\\n", parts[0], parts[1])\n\n    // Data URI for embedding in HTML/CSS\n    svgData := []byte("<svg><circle r='10'/></svg>")\n    dataURI := "data:image/svg+xml;base64," + base64.StdEncoding.EncodeToString(svgData)\n    fmt.Println("Data URI:", dataURI)\n\n    // JWT-style encoding (RawURLEncoding, no padding)\n    header := []byte(` + '`' + `{"alg":"HS256","typ":"JWT"}` + '`' + `)\n    payload := []byte(` + '`' + `{"sub":"1234567890","name":"John"}` + '`' + `)\n    jwtHeader := base64.RawURLEncoding.EncodeToString(header)\n    jwtPayload := base64.RawURLEncoding.EncodeToString(payload)\n    fmt.Printf("JWT parts: %s.%s.<signature>\\n", jwtHeader, jwtPayload)\n}`,
        description: 'Basic Auth uses StdEncoding for the username:password pair. Data URIs use StdEncoding for embedding binary in text formats. JWT tokens use RawURLEncoding (URL-safe, no padding) for header and payload segments.',
      },
    ],

    bestPractices: [
      'Use the correct encoding variant for your context. StdEncoding for general purposes and email/MIME. URLEncoding for data that appears in URLs, cookies, or filenames. RawURLEncoding for JWT and modern APIs that specify no padding. Mismatching the variant causes decoding failures or security issues.',
      'Always close a base64.NewEncoder when done writing. Forgetting to call Close() causes the final bytes to be lost because the encoder buffers incomplete 3-byte groups until Close flushes them with padding.',
      'Always check the error from DecodeString. Malformed Base64 input (wrong characters, incorrect padding) returns an error. Ignoring it produces truncated or empty output that may cause downstream bugs.',
      'Be aware of the 33% size overhead. A 1 MB binary file becomes approximately 1.33 MB when Base64 encoded. For large files, consider binary transfer mechanisms (multipart/form-data, gRPC binary fields) instead of Base64 embedding in JSON.',
      'Use streaming encoder/decoder (NewEncoder, NewDecoder) for data larger than a few megabytes. EncodeToString and DecodeString buffer the entire result in memory, which is wasteful for large inputs.',
      'Never use Base64 as encryption or security. Base64 is an encoding, not a cipher. Anyone can decode it. HTTP Basic Auth is only safe over HTTPS because TLS provides the actual encryption layer.',
      'When decoding Base64 from user input, be tolerant of both padded and unpadded variants. You can try decoding with the padded variant first, and if that fails due to padding, try the Raw variant. Some systems strip padding inconsistently.',
      'Use base64.StdEncoding.EncodedLen(n) and DecodedLen(n) to pre-allocate destination buffers when using the lower-level Encode and Decode functions. This avoids unnecessary memory allocations.',
      'Strip whitespace from Base64 strings before decoding when receiving from sources that may insert line breaks (like email MIME). base64.DecodeString does not handle embedded newlines. Use strings.Map or a custom NewDecoder wrapper.',
    ],

    mistakes: [
      'Forgetting to call Close() on a base64 encoder. The streaming encoder buffers data in 3-byte groups. Without Close(), the final 1 or 2 bytes are never flushed, producing truncated output that decodes to shorter data than the original.',
      'Using StdEncoding for data embedded in URLs. The + and / characters in standard Base64 have special meaning in URLs: + is interpreted as a space in query strings, and / separates path segments. Use URLEncoding or RawURLEncoding for URL contexts.',
      'Decoding with a different encoding variant than was used for encoding. StdEncoded data decoded with URLEncoding fails when the data contains + or / characters. RawEncoded data decoded with padded encoding fails when the length is not a multiple of 4.',
      'Treating Base64 as encryption and storing sensitive data "protected" by Base64 encoding. Base64 is trivially reversible and provides zero security. Passwords, tokens, and secrets encoded in Base64 are visible to anyone who inspects the data.',
      'Not handling the DecodeString error. Invalid Base64 input returns a partial result and an error. Using the partial result without checking the error produces corrupted data that may cause subtle bugs downstream.',
      'Double-encoding data by Base64-encoding a string that is already Base64 encoded. This produces valid but wrong output that requires double-decoding to recover the original data. Always track whether data has already been encoded.',
      'Embedding large binary files as Base64 in JSON API responses. A 10 MB image becomes 13.3 MB of Base64 text, which then must be parsed by the JSON decoder. Use a separate binary endpoint or multipart response for large files.',
      'Assuming Base64 output has a fixed length for variable-length input. The output length depends on the input length (ceil(n/3)*4 for padded, ceil(n*4/3) for raw). Use EncodedLen to calculate the exact size.',
    ],
  },
};
