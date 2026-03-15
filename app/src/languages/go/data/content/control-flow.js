export default {
  'for': {
    explanation: `Go looked at \`while\`, \`do-while\`, and \`for\` and said: "Nah, one keyword is plenty." The \`for\` loop is Go's *only* looping construct, and it handles everything.

## The Classic Three-Component Loop

The standard form is \`for init; condition; post { body }\`. The **init** runs once before the loop starts, the **condition** is checked before each iteration, and the **post** runs after each. Think of it like setting an alarm: you set the time (init), it checks if it should ring (condition), and then snoozes forward (post).

Here's the fun part -- all three components are optional. Strip them away and you unlock different loop superpowers.

## While-Style Loop

Drop the init and post, and you get Go's version of a \`while\` loop: \`for condition { body }\`. Use this when something other than a simple counter drives your loop -- like reading input until there's nothing left.

## Infinite Loop

Drop *everything* and you get \`for { body }\` -- an infinite loop. Before you panic, this is totally normal in Go. Servers, event loops, retry logic -- they all use it. You escape with \`break\` or \`return\`.

> Think of it like a restaurant that's open 24/7. It keeps serving until someone explicitly flips the "CLOSED" sign.

## Range: The Smart Iterator

The \`range\` keyword is where \`for\` really shines. Write \`for index, value := range collection\` and Go handles all the indexing and bounds checking for you. Off-by-one errors? Basically extinct.

**What \`range\` gives you depends on the collection type:**

- **Slices/Arrays** -- index + a *copy* of the element
- **Maps** -- key + value
- **Strings** -- byte index + the rune (Unicode code point)
- **Channels** -- successive values until the channel closes

Don't need one of the values? Toss it with the **blank identifier** \`_\`.

## Range Over Integers (Go 1.22+)

Starting with Go 1.22, you can write \`for i := range 5\` to loop from 0 to 4. It's cleaner than the classic three-component form for simple counters.

Go 1.22 also introduced **range-over-func**, letting libraries define custom iterator functions that plug right into \`for-range\` syntax. Pretty slick.

## Break, Continue, and Labels

\`break\` exits the innermost loop and \`continue\` skips to the next iteration -- no surprises there. But Go also supports **labeled loops**, so you can \`break\` or \`continue\` an *outer* loop from inside a nested one. It's like having an emergency exit that bypasses multiple floors.

One loop to rule them all -- that's the Go way.`,

    realWorld: [
      {
        title: 'HTTP server request processing loop',
        description: 'A production HTTP server uses an infinite for loop to continuously accept and handle incoming connections. The loop runs forever, calling listener.Accept() on each iteration. When a connection arrives, it spawns a goroutine to handle it and immediately loops back to accept the next connection. The loop only exits if Accept returns a fatal error, at which point the server logs the error and returns.',
      },
      {
        title: 'Batch processing with rate limiting',
        description: 'A data pipeline processes records from a database in batches. A for loop with a range clause iterates over a slice of record IDs. Inside the loop, each record is fetched, transformed, and written to an output store. A time.Ticker is used to throttle throughput to 100 records per second. The loop uses continue to skip records that fail validation and break to stop processing if a critical error is encountered.',
      },
    ],

    patterns: [
      {
        name: 'Classic three-component loop',
        code: `func printNumbers(n int) {\n    for i := 0; i < n; i++ {\n        fmt.Println(i)\n    }\n}`,
        description: 'The standard counting loop. The loop variable i is scoped to the for block. Use this when you need a counter that increments or decrements by a fixed step.',
      },
      {
        name: 'While-style condition loop',
        code: `func readUntilEOF(r *bufio.Scanner) []string {\n    var lines []string\n    for r.Scan() {\n        lines = append(lines, r.Text())\n    }\n    return lines\n}`,
        description: 'Omit the init and post statements to get a while-style loop. Use this when iteration is driven by a condition rather than a counter, such as reading input until it is exhausted.',
      },
      {
        name: 'Infinite loop with break',
        code: `func serve(listener net.Listener) error {\n    for {\n        conn, err := listener.Accept()\n        if err != nil {\n            return err\n        }\n        go handleConn(conn)\n    }\n}`,
        description: 'An infinite loop that runs until explicitly broken or returned from. Common in servers, event loops, and retry logic. Always ensure there is a reachable exit path to avoid truly infinite execution.',
      },
      {
        name: 'Range over slice',
        code: `func sum(nums []int) int {\n    total := 0\n    for _, v := range nums {\n        total += v\n    }\n    return total\n}`,
        description: 'Iterate over a slice using range. The first value is the index, the second is a copy of the element. Use _ to discard the index when you only need the values.',
      },
      {
        name: 'Range over map',
        code: `func printConfig(cfg map[string]string) {\n    for key, value := range cfg {\n        fmt.Printf("%s = %s\\n", key, value)\n    }\n}`,
        description: 'Iterate over a map to process all key-value pairs. Note that map iteration order is intentionally randomized by Go. Do not depend on any particular ordering.',
      },
      {
        name: 'Range over integer (Go 1.22+)',
        code: `func firstN(n int) []int {\n    result := make([]int, 0, n)\n    for i := range n {\n        result = append(result, i)\n    }\n    return result\n}`,
        description: 'Go 1.22 introduced range over integers. "for i := range n" iterates i from 0 to n-1. This is cleaner than the classic "for i := 0; i < n; i++" in simple cases.',
      },
      {
        name: 'Labeled break from nested loops',
        code: `func findInMatrix(matrix [][]int, target int) (int, int) {\nouter:\n    for i, row := range matrix {\n        for j, val := range row {\n            if val == target {\n                return i, j\n            }\n            if val > target {\n                break outer\n            }\n        }\n    }\n    return -1, -1\n}`,
        description: 'Use a label to break out of an outer loop from within a nested loop. Without the label, break would only exit the inner loop. Labels are also useful with continue to skip to the next iteration of an outer loop.',
      },
    ],

    bestPractices: [
      'Prefer range over manual indexing when iterating over slices, arrays, and maps. Range eliminates off-by-one errors, handles bounds checking, and communicates intent more clearly than a three-component loop.',
      'Use the blank identifier _ to discard values you do not need from range. Writing "for _, v := range items" is idiomatic when you only need the values, and "for i := range items" when you only need the indices.',
      'Keep loop bodies short and focused. If the body grows beyond 15-20 lines, extract the logic into a separate function. This improves readability, testability, and makes the loop structure visible at a glance.',
      'Always ensure infinite loops have a reachable exit. Every "for {}" should contain a break, return, or a call that can terminate the goroutine. Unreachable exits are a common source of goroutine leaks.',
      'Avoid modifying the collection you are ranging over. Appending to a slice during range iteration works but can be confusing. Deleting map keys during range iteration is safe in Go but adding keys may or may not be visited. Prefer building a new collection instead.',
      'Use labeled break and continue sparingly. In most cases, if you need a labeled break, the code can be refactored into a function where a simple return replaces the labeled break, resulting in clearer code.',
      'Prefer "for i := range n" over "for i := 0; i < n; i++" in Go 1.22+ when you simply need a counter from 0 to n-1. The range form is shorter and less error-prone.',
      'Scope loop variables as tightly as possible. Variables declared in the init statement of a for loop are scoped to that loop, which prevents accidental reuse after the loop ends.',
      'When ranging over strings, remember that range iterates by rune (Unicode code point), not by byte. If you need byte-level iteration, convert to a byte slice first: for i, b := range []byte(s).',
      'In Go 1.22+, each iteration of a for loop gets its own copy of the loop variable. In older versions, there was a single variable shared across iterations, which caused bugs with closures and goroutines. Be aware of this if maintaining pre-1.22 code.',
    ],

    mistakes: [
      'Capturing loop variables in goroutines (pre-Go 1.22): In Go versions before 1.22, for i := 0; i < n; i++ used a single variable i shared across all iterations. Launching goroutines that captured i would result in all of them seeing the final value of i. The fix in older Go was to shadow the variable: i := i inside the loop body, or pass it as a function argument. Go 1.22+ fixes this by giving each iteration its own variable.',
      'Using "for range" and ignoring that range copies values: When you write "for _, v := range structs", v is a copy of each element. Modifying v does not modify the original slice element. To modify in place, use the index: "for i := range structs { structs[i].Field = newValue }".',
      'Off-by-one errors in three-component loops: Writing "for i := 0; i <= len(s); i++" will panic with an index-out-of-range error because valid indices go from 0 to len(s)-1. Use "i < len(s)" as the condition. Prefer range to avoid this entirely.',
      'Forgetting that map iteration order is random: Writing code that depends on maps being iterated in insertion order or sorted order will produce inconsistent results. If you need ordered iteration, collect the keys into a slice, sort it, and iterate over the sorted keys.',
      'Infinite loop without an exit path: Writing "for { doWork() }" without any break, return, or context cancellation check creates a goroutine that can never be stopped. Always include a select on a context.Done() channel or similar mechanism in long-running loops.',
      'Modifying a slice while ranging over it: Appending to a slice during range iteration does not cause a crash, but the loop length was determined when range began, so new elements may not be visited. This leads to subtle bugs. Build a separate result slice instead.',
      'Using break inside a switch inside a for loop and expecting it to break the loop: A break inside a switch statement breaks out of the switch, not the enclosing for loop. To break the loop, use a labeled break: label the for loop and write "break label" inside the switch case.',
      'Ranging over a nil slice without checking: Ranging over a nil slice is perfectly safe in Go and executes zero iterations. This is not a mistake per se, but developers coming from other languages sometimes add unnecessary nil checks before range loops, cluttering the code.',
      'Not draining channels in range loops: When using "for v := range ch", the loop blocks until the channel is closed. If the sender never closes the channel, the loop blocks forever, leaking the goroutine. Always ensure the sending side closes the channel when done.',
    ],
  },

  'if-else': {
    explanation: `Go's \`if-else\` looks familiar at first glance, but it has a few tricks up its sleeve that make it cleaner and safer than what you're used to from other languages.

## No Parentheses, Always Braces

First things first: drop the parentheses. Write \`if x > 0\`, not \`if (x > 0)\`. Go compiles both, but linters will side-eye you for the parens. On the flip side, **braces are always required** -- even for one-liners. This kills that classic C bug where you add a second line under an \`if\` and forget to add braces.

## The Init Statement: Go's Secret Weapon

This is where Go's \`if\` gets really interesting. You can attach an **init statement** before the condition, separated by a semicolon:

\`if err := doSomething(); err != nil { handle(err) }\`

The variable \`err\` here is scoped to the *entire* if-else chain -- the \`if\`, any \`else if\`, and the \`else\` -- but vanishes afterward. No namespace pollution, no leftover variables cluttering your function. This pattern is everywhere in Go.

## The Comma-Ok Idiom

The init statement pairs beautifully with Go's **comma-ok** pattern. For map lookups: \`if val, ok := myMap[key]; ok { use(val) }\`. For type assertions: \`if s, ok := i.(string); ok { use(s) }\`. Both \`val\`/\`s\` and \`ok\` stay neatly scoped to the block.

> Think of comma-ok like asking a question and getting a straight answer: "Is this key in the map?" -- "Yes, and here's the value" or "No."

## Else-If Chains

You can chain \`else if\` clauses just like other languages -- there's no special \`elif\` keyword. But if you find yourself stacking more than three conditions, a \`switch\` statement is usually cleaner and easier to scan.

## No Ternary, No Expression-If

Coming from Python, Kotlin, or Rust? You might miss the ternary operator or expression-style if. Go deliberately skips both. You can't write \`x := if cond { a } else { b }\`. It's a **statement**, not an expression.

Is it a bit more verbose? Sure. But Go trades brevity for "anyone can read this at 2 AM during an incident" -- and honestly, that's a pretty good trade.`,

    realWorld: [
      {
        title: 'Error handling after every function call',
        description: 'In a production REST API handler, every call to a service layer function is followed by an if-else that checks the returned error. If the error is non-nil, the handler writes an appropriate HTTP error response and returns immediately. If nil, execution continues to the next operation. A single handler function might have five or six of these if-error-return blocks, each handling the error from a different operation like parsing the request body, validating input, querying the database, and marshaling the response.',
      },
      {
        title: 'Feature flag evaluation with init statement',
        description: 'A feature flag system evaluates whether a feature is enabled for a specific user. The check uses the init statement form: "if enabled, err := flags.IsEnabled(ctx, featureName, userID); err != nil { log and use default } else if enabled { run new code path } else { run old code path }". The init statement keeps the enabled variable scoped to the decision block, preventing it from leaking into the rest of the function where it has no meaning.',
      },
    ],

    patterns: [
      {
        name: 'Basic if-else',
        code: `func classify(n int) string {\n    if n > 0 {\n        return "positive"\n    } else if n < 0 {\n        return "negative"\n    } else {\n        return "zero"\n    }\n}`,
        description: 'The fundamental conditional pattern. No parentheses around the condition. Braces are always required. Each branch returns, so the else is technically optional here, but including it makes the three-way classification explicit.',
      },
      {
        name: 'Init statement for error handling',
        code: `func loadConfig(path string) (*Config, error) {\n    if data, err := os.ReadFile(path); err != nil {\n        return nil, fmt.Errorf("reading config: %w", err)\n    } else {\n        var cfg Config\n        if err := json.Unmarshal(data, &cfg); err != nil {\n            return nil, fmt.Errorf("parsing config: %w", err)\n        }\n        return &cfg, nil\n    }\n}`,
        description: 'The init statement declares data and err, both scoped to the if-else chain. This keeps the variable namespace clean. Note that the inner if shadows err with a new err scoped to its own block.',
      },
      {
        name: 'Comma-ok idiom with map lookup',
        code: `func getUser(users map[string]User, id string) (User, bool) {\n    if u, ok := users[id]; ok {\n        return u, true\n    }\n    return User{}, false\n}`,
        description: 'The comma-ok pattern tests whether a map key exists. The variables u and ok are scoped to the if block. This avoids the ambiguity of receiving a zero value and not knowing whether the key was missing or the value was genuinely zero.',
      },
      {
        name: 'Type assertion check',
        code: `func describe(i interface{}) string {\n    if s, ok := i.(string); ok {\n        return fmt.Sprintf("string of length %d", len(s))\n    }\n    return fmt.Sprintf("not a string: %T", i)\n}`,
        description: 'A safe type assertion using the comma-ok form inside an if statement. If the assertion succeeds, ok is true and s holds the typed value. Without the comma-ok, a failed assertion panics.',
      },
      {
        name: 'Guard clause (early return)',
        code: `func processOrder(order *Order) error {\n    if order == nil {\n        return errors.New("order is nil")\n    }\n    if order.Total <= 0 {\n        return errors.New("order total must be positive")\n    }\n    if order.CustomerID == "" {\n        return errors.New("customer ID is required")\n    }\n    // Main logic follows after all guards pass\n    return submitOrder(order)\n}`,
        description: 'Guard clauses check preconditions at the top of a function and return early on failure. This flattens the code, avoiding deeply nested if-else trees. Each guard handles one concern. The happy path flows straight down.',
      },
    ],

    bestPractices: [
      'Prefer guard clauses (early returns) over deeply nested if-else trees. Check for error conditions first and return early, letting the happy path flow through the rest of the function without indentation. This is one of the most important Go idioms.',
      'Use the init statement form for variables that are only needed inside the conditional block. "if err := doSomething(); err != nil" is better than declaring err before the if, because it limits the variable scope and signals that err is not used afterward.',
      'Do not use parentheses around if conditions. While Go compiles them, they are not idiomatic and linters will flag them. Write "if x > 0" not "if (x > 0)".',
      'Keep else blocks short or eliminate them entirely. If the if block returns, breaks, or continues, you do not need an else. The code after the if block implicitly becomes the else path. This reduces indentation and improves readability.',
      'Avoid the stutter pattern of "if condition { return true } else { return false }". Simply write "return condition" directly. Similarly, "if condition { x = true } else { x = false }" should be "x = condition".',
      'When you need a conditional assignment and miss having a ternary operator, use a short helper function or simply write a clear if-else block. Do not try to simulate ternaries with map lookups or immediately-invoked functions — they hurt readability.',
      'Use the comma-ok idiom consistently for map lookups, type assertions, and channel receives. It makes the intent clear and prevents panics from failed type assertions.',
      'When chaining more than three else-if clauses, consider refactoring to a switch statement. Switch is more readable for multi-way branching and handles the default case more cleanly.',
    ],

    mistakes: [
      'Forgetting that init statement variables are scoped to the entire if-else chain, not just the if block: A variable declared in "if x := compute(); x > 0" is accessible in the else block too. However, it is NOT accessible after the if-else chain ends. Trying to use it afterward is a compile error. Plan your variable scoping accordingly.',
      'Unnecessary else after a return: Writing "if err != nil { return err } else { doNext() }" should be simplified to "if err != nil { return err } followed by doNext()". The else is unnecessary because the if block returns, and removing it reduces indentation.',
      'Comparing a boolean to true: Writing "if isValid == true" is redundant. Write "if isValid" instead. Similarly, "if isValid == false" should be "if !isValid".',
      'Shadowing variables unintentionally in init statements: If you have an outer variable named err and write "if err := f(); err != nil", the inner err shadows the outer one. The outer err remains unchanged. If you intended to update the outer err, use = instead of := or declare the other new variables separately.',
      'Missing the difference between = and := in init statements: Using = in "if err = f(); err != nil" assigns to an existing variable, while := declares a new one. Mixing these up either causes a compile error (if the variable does not exist for =) or an unintended shadow (if it does exist and you use :=).',
      'Deeply nesting if-else instead of using guard clauses: Writing "if a { if b { if c { doWork() } } }" is hard to read and maintain. Refactor to "if !a { return } if !b { return } if !c { return } doWork()". The flat structure is much clearer.',
      'Using if-else chains when a switch would be cleaner: Writing "if x == 1 { ... } else if x == 2 { ... } else if x == 3 { ... }" is better expressed as a switch on x. The switch form is easier to scan and extend.',
      'Attempting to use if as an expression: Go does not support "x := if cond { a } else { b }". You must declare x before the if and assign in each branch, or use a helper function. This is a common surprise for developers coming from Kotlin, Rust, or functional languages.',
    ],
  },

  'switch': {
    explanation: `If Go's \`if-else\` is a coin flip, \`switch\` is a whole vending machine -- you put in a value, and the right thing pops out. It's cleaner, safer, and way more flexible than the \`switch\` you know from C or Java.

## No Fall-Through by Default

This is the big one. In Go, each \`case\` **breaks automatically**. No more forgetting a \`break\` and watching your code cascade through five cases at 3 AM. When a case matches, its body runs, and you're done.

Want fall-through? You have to *ask* for it with the \`fallthrough\` keyword. But it's rare and a bit quirky -- it jumps to the next case body **unconditionally**, without checking that case's condition.

## Expression Switch

The classic form: match a value against a list of options. Cases can have **multiple comma-separated values** -- \`case "Monday", "Tuesday", "Wednesday":\` matches any of them. No need for three identical case blocks. Add a \`default\` clause for anything that doesn't match.

> Unlike C, case values don't have to be constants. They can be function calls, variables, or any comparable expression. Go's \`switch\` is just more chill about it.

## Tagless Switch: The Decision Table

Omit the switch expression entirely and each case becomes a **boolean condition**. First \`true\` wins.

This is secretly one of Go's best features. It replaces messy if-else-if chains with something that reads like a clean decision table. If you're chaining more than two \`else if\` blocks, a tagless \`switch\` almost always reads better.

## Type Switch

When you're working with an \`interface{}\` value and need to know what's actually inside, the **type switch** is your friend: \`switch v := x.(type)\`. Each case lists a concrete type, and inside the case body, \`v\` is *automatically* the right type -- no manual casting needed.

This is the idiomatic way to handle polymorphic values in Go, whether you're processing parsed JSON, building a visitor pattern, or handling different error types.

## Init Statements (Just Like If!)

Just like \`if\`, \`switch\` supports an init statement: \`switch os := runtime.GOOS; os { ... }\`. The variable \`os\` stays scoped to the switch block. Keep things tidy.

Go's \`switch\` is one of those features that looks simple but keeps surprising you with how useful it is. When in doubt, reach for a \`switch\`.`,

    realWorld: [
      {
        title: 'HTTP request routing by method',
        description: 'A low-level HTTP handler uses a switch on the request method (GET, POST, PUT, DELETE) to dispatch to the appropriate handler function. Each case calls a different function and returns. The default case returns a 405 Method Not Allowed response. This pattern appears in codebases that do not use a router library, or in internal middleware that needs to handle methods differently before passing to the router.',
      },
      {
        title: 'JSON deserialization with type switch',
        description: 'When parsing a JSON configuration file that has polymorphic entries (say, notification rules where each rule can be an email rule, a Slack rule, or a webhook rule), the parser first unmarshals into a base struct that includes a type field. A type switch on the interface value, or a switch on the type string, then determines which concrete struct to unmarshal the full entry into. Each case handles the specific fields and validation for that notification type.',
      },
    ],

    patterns: [
      {
        name: 'Expression switch with multiple values per case',
        code: `func dayType(day string) string {\n    switch day {\n    case "Monday", "Tuesday", "Wednesday", "Thursday", "Friday":\n        return "weekday"\n    case "Saturday", "Sunday":\n        return "weekend"\n    default:\n        return "unknown"\n    }\n}`,
        description: 'Multiple values in a single case are separated by commas. This is cleaner than writing five separate cases. The default clause handles unrecognized input.',
      },
      {
        name: 'Tagless switch (expressionless)',
        code: `func httpStatus(code int) string {\n    switch {\n    case code >= 200 && code < 300:\n        return "success"\n    case code >= 300 && code < 400:\n        return "redirect"\n    case code >= 400 && code < 500:\n        return "client error"\n    case code >= 500:\n        return "server error"\n    default:\n        return "informational"\n    }\n}`,
        description: 'Omitting the switch expression makes each case a boolean condition. The first true case wins. This replaces long if-else-if chains and reads like a decision table, making the logic scannable at a glance.',
      },
      {
        name: 'Type switch on interface value',
        code: `func describe(i interface{}) string {\n    switch v := i.(type) {\n    case int:\n        return fmt.Sprintf("integer: %d", v)\n    case string:\n        return fmt.Sprintf("string: %q (len %d)", v, len(v))\n    case bool:\n        if v {\n            return "boolean: true"\n        }\n        return "boolean: false"\n    case nil:\n        return "nil value"\n    default:\n        return fmt.Sprintf("other: %T", v)\n    }\n}`,
        description: 'The type switch extracts the dynamic type of an interface value. Inside each case, v is automatically typed to the matched type, so you can call type-specific methods or operations without explicit casting.',
      },
      {
        name: 'Switch with init statement',
        code: `func checkOS() string {\n    switch os := runtime.GOOS; os {\n    case "darwin":\n        return "macOS"\n    case "linux":\n        return "Linux"\n    case "windows":\n        return "Windows"\n    default:\n        return fmt.Sprintf("other: %s", os)\n    }\n}`,
        description: 'The init statement declares os and scopes it to the switch block. This keeps the variable from leaking into the surrounding function scope. The pattern mirrors the init statement in if statements.',
      },
      {
        name: 'Fallthrough (explicit)',
        code: `func classify(n int) string {\n    var result string\n    switch {\n    case n > 100:\n        result = "large"\n        fallthrough\n    case n > 0:\n        result += " positive"\n    default:\n        result = "non-positive"\n    }\n    return result\n}`,
        description: 'The fallthrough keyword forces execution to continue into the next case body unconditionally, without checking that case condition. This is rarely used in practice. Note that fallthrough transfers control unconditionally — it does not check the next case condition.',
      },
      {
        name: 'Switch on error type for error handling',
        code: `func handleErr(err error) {\n    switch e := err.(type) {\n    case *os.PathError:\n        fmt.Printf("path error on %s: %v\\n", e.Path, e.Err)\n    case *net.OpError:\n        fmt.Printf("network error: %v\\n", e.Err)\n    case nil:\n        return\n    default:\n        fmt.Printf("unexpected error: %v\\n", err)\n    }\n}`,
        description: 'Type-switching on error types is a common pattern for handling different error categories differently. Each case can access the specific fields of that error type. This is often used alongside errors.As for wrapped errors.',
      },
    ],

    bestPractices: [
      'Prefer switch over long if-else-if chains. A tagless switch with boolean cases is more readable than chaining three or more else-if clauses. The switch structure makes it visually obvious that you are evaluating a set of mutually exclusive conditions.',
      'Always include a default case unless you are certain all possible values are covered. The default case serves as documentation that you have considered unmatched values and prevents silent logic errors when new values are added to the input domain.',
      'Use comma-separated values in case clauses to group related values: "case http.StatusOK, http.StatusCreated:" is much cleaner than two separate cases with identical bodies.',
      'Use type switches instead of chains of type assertions. Writing "switch v := x.(type) { case A: ... case B: ... }" is safer and more readable than "if a, ok := x.(A); ok { ... } else if b, ok := x.(B); ok { ... }".',
      'Avoid fallthrough unless you have a compelling reason. It breaks the mental model that each case is independent and self-contained. When you must use it, add a comment explaining why.',
      'Keep case bodies short. If a case body exceeds five or six lines, extract it into a named function. The switch then becomes a dispatch table that is easy to scan.',
      'In type switches, always handle the nil case explicitly if the interface value could be nil. An unhandled nil falls through to the default case, which may not be the behavior you want.',
      'Use the init statement form to scope temporary variables: "switch v := compute(); { case v > 0: ... }" keeps v from polluting the outer scope.',
    ],

    mistakes: [
      'Expecting C-style fall-through behavior: In Go, each case breaks automatically. Code like "case 1: doA() case 2: doB()" does NOT execute doB after doA when the value is 1. If you need fall-through, you must explicitly write the fallthrough keyword. However, needing fallthrough is a code smell — consider whether comma-separated case values would work instead.',
      'Using fallthrough in a type switch: The fallthrough keyword is not allowed in type switches. Attempting to use it causes a compile error. If you need shared logic across type cases, extract it into a function and call it from each relevant case.',
      'Forgetting that fallthrough is unconditional: When you write fallthrough, the next case body executes regardless of whether the next case condition matches. This catches developers who expect fallthrough to check the next condition. It does not.',
      'Putting unreachable code after fallthrough: Any statements between fallthrough and the end of the case block are unreachable and will not execute. The fallthrough keyword must be the last statement in a case body.',
      'Using break to exit a for loop from within a switch: A bare break inside a switch case breaks out of the switch, not the enclosing for loop. To break the loop, use a labeled break: label the for loop and write "break loopLabel" in the switch case.',
      'Not handling all enum-like values: When switching on a typed constant that has a defined set of values (like a custom type with iota constants), forgetting to add a case for a new value leads to silent bugs. Tools like exhaustive linter can catch this by requiring all cases to be handled or an explicit default.',
      'Writing overlapping conditions in a tagless switch: In "switch { case x > 0: ... case x > 5: ... }", the second case is unreachable for values between 1 and 5 because the first case already matches. Order your conditions from most specific to least specific, or restructure the ranges to be non-overlapping.',
      'Shadowing the switch variable in a case: Declaring a variable with the same name as the switch variable inside a case creates a shadow. This is usually unintentional and can cause subtle bugs where you modify the local shadow instead of the intended variable.',
    ],
  },
};
