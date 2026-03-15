export default {
  'functions': {
    explanation: `Functions are the bread and butter of Go -- every Go program is basically a collection of functions calling each other. Think of them as little machines: stuff goes in, stuff comes out.

## Declaring Functions

You declare a function with the \`func\` keyword, give it a name, some parameters in parentheses, an optional return type, and a body in curly braces. Simple as that. Go functions are also **first-class values** -- you can toss them into variables, pass them as arguments, and return them from other functions, just like any other value.

## Pass by Value (a.k.a. "You Get a Copy")

Here's something that trips people up: **parameters in Go are always passed by value**. The function gets a *copy* of each argument.

- For basic types like \`int\` and \`string\`, changes inside the function don't touch the caller's variable
- For \`slices\`, \`maps\`, and \`channels\`, the header is copied but the underlying data is shared -- so modifying elements *is* visible to the caller, even though the header itself is a copy
- For \`structs\`, the entire thing is copied
- Need to modify the caller's data? Pass a **pointer**

> Think of it like photocopying a document. You can scribble all over your copy, but the original stays pristine -- unless you were handed the *address* of the original filing cabinet.

## Named Return Values

Go supports **named return values** -- you declare variable names in the return list of the function signature. These start at their zero values and can be set anywhere in the body. A bare \`return\` (no arguments) sends back whatever those named variables currently hold. They're especially handy when a function returns multiple values of the same type and you'd otherwise be guessing which is which.

## Multiple Returns & Error Handling

Functions can return zero, one, or multiple values. The **(result, error)** pattern is central to Go's philosophy -- instead of throwing exceptions, functions return both a result and an error. This forces you to deal with failures explicitly. No sweeping errors under the rug!

## No Overloading, No Defaults

Go keeps it simple: **no function overloading** (you can't have two functions with the same name but different parameters) and **no default parameter values**. If you need flexible APIs, Go nudges you toward variadic parameters, option structs, or the functional options pattern.

## Anonymous Functions

**Anonymous functions** (function literals) can be declared inline without a name. They're commonly used as goroutine bodies, callback arguments, and in \`defer\` statements. And when they capture variables from their enclosing scope? That's a **closure** -- but that's a topic with its own section.`,

    realWorld: [
      {
        title: 'HTTP handler functions',
        description: 'In web services, every HTTP endpoint is backed by a handler function with the signature func(w http.ResponseWriter, r *http.Request). These functions receive the response writer and request as parameters, process the request, and write back a response. Frameworks like chi and echo wrap this pattern but ultimately call standard handler functions. Keeping handlers as plain functions makes them easy to test — you create an httptest.NewRecorder and an httptest.NewRequest, call the handler, and inspect the recorded response.',
      },
      {
        title: 'Functional options for configurable constructors',
        description: 'Production Go libraries like google.golang.org/grpc use the functional options pattern to provide flexible constructors. Instead of requiring callers to fill a config struct, you define functions like WithTimeout(d time.Duration) that return an Option type. The constructor iterates over the provided options and applies each one. This pattern allows adding new configuration without breaking existing callers, and it reads naturally: NewServer(addr, WithTimeout(30*time.Second), WithLogger(log)).',
      },
    ],

    patterns: [
      {
        name: 'Basic function declaration',
        code: `package main\n\nimport "fmt"\n\nfunc add(a int, b int) int {\n    return a + b\n}\n\n// Shorthand: same-type parameters\nfunc multiply(a, b int) int {\n    return a * b\n}\n\nfunc main() {\n    fmt.Println(add(3, 5))       // 8\n    fmt.Println(multiply(4, 7))  // 28\n}`,
        description: 'Functions are declared with func, a name, parameters with types, and a return type. When consecutive parameters share a type, you can list the names and declare the type once.',
      },
      {
        name: 'Named return values',
        code: `package main\n\nimport "fmt"\n\nfunc divide(dividend, divisor float64) (result float64, err error) {\n    if divisor == 0 {\n        err = fmt.Errorf("cannot divide by zero")\n        return // bare return: returns result=0.0, err=<error>\n    }\n    result = dividend / divisor\n    return // bare return: returns result=<computed>, err=nil\n}\n\nfunc main() {\n    r, err := divide(10, 3)\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Printf("Result: %.2f\\n", r)\n}`,
        description: 'Named return values act as documented, pre-declared variables. A bare return statement returns their current values. This is most useful when a function returns multiple values of the same type, providing clarity about which value is which.',
      },
      {
        name: 'Functions as first-class values',
        code: `package main\n\nimport (\n    "fmt"\n    "strings"\n)\n\nfunc apply(s string, fn func(string) string) string {\n    return fn(s)\n}\n\nfunc main() {\n    result := apply("hello world", strings.ToUpper)\n    fmt.Println(result) // HELLO WORLD\n\n    // Anonymous function\n    result = apply("hello world", func(s string) string {\n        return strings.ReplaceAll(s, " ", "-")\n    })\n    fmt.Println(result) // hello-world\n}`,
        description: 'Functions can be passed as arguments and stored in variables. This enables callback patterns, strategy patterns, and middleware chains. The apply function accepts any string transformer without knowing its implementation.',
      },
      {
        name: 'Functional options pattern',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\ntype Server struct {\n    addr    string\n    timeout time.Duration\n    maxConn int\n}\n\ntype Option func(*Server)\n\nfunc WithTimeout(d time.Duration) Option {\n    return func(s *Server) {\n        s.timeout = d\n    }\n}\n\nfunc WithMaxConn(n int) Option {\n    return func(s *Server) {\n        s.maxConn = n\n    }\n}\n\nfunc NewServer(addr string, opts ...Option) *Server {\n    s := &Server{\n        addr:    addr,\n        timeout: 30 * time.Second,\n        maxConn: 100,\n    }\n    for _, opt := range opts {\n        opt(s)\n    }\n    return s\n}\n\nfunc main() {\n    s := NewServer(":8080",\n        WithTimeout(10*time.Second),\n        WithMaxConn(50),\n    )\n    fmt.Printf("%+v\\n", s)\n}`,
        description: 'The functional options pattern uses variadic function arguments to configure a struct. Each option is a function that modifies the struct. This provides sensible defaults, is extensible without breaking callers, and produces readable construction code.',
      },
    ],

    bestPractices: [
      'Keep functions short and focused on a single responsibility. If a function does multiple things, split it into smaller functions with descriptive names. A function named processAndValidateAndSave is a sign that it should be three separate functions.',
      'Use named return values primarily for documentation when a function returns multiple values of the same type. Avoid using bare returns in long functions — they make it harder to see what is actually being returned at each exit point.',
      'Accept interfaces, return structs. Functions should accept the narrowest interface that satisfies their needs (e.g., io.Reader instead of *os.File) and return concrete types. This makes functions more reusable and testable.',
      'Use the functional options pattern (or a config struct) instead of long parameter lists. More than 3-4 parameters is a code smell. Group related parameters into a struct or use options for optional configuration.',
      'Place the most important parameter first and the least important last. For methods, the receiver serves as an implicit "self" parameter. For constructor functions, required parameters come before optional ones.',
      'Document exported functions with a comment starting with the function name: "// Add returns the sum of a and b." This convention enables godoc to generate proper documentation and is enforced by linters.',
      'Prefer returning an error over panicking. Reserve panic for truly unrecoverable situations like programmer errors (nil pointer where one should never be nil). All expected failure modes should be communicated through error returns.',
      'Use consistent parameter ordering across related functions. If multiple functions in a package accept a context, it should always be the first parameter (ctx context.Context) by convention.',
      'When a function needs to clean up resources, return a cleanup function or accept an io.Closer. This is cleaner than relying on the caller to remember to call Close() on a returned value.',
      'Avoid init() functions when possible. They run automatically at program start, cannot return errors, make testing harder, and create implicit dependencies. Prefer explicit initialization in main() or constructor functions.',
    ],

    mistakes: [
      'Forgetting that parameters are passed by value — modifying a struct parameter inside a function does not change the original. If you need to mutate the caller\'s data, pass a pointer: func update(s *Server) instead of func update(s Server).',
      'Using named returns with bare returns in long functions — in a function with 50 lines and multiple return paths, a bare "return" makes it very hard to see what values are actually returned. Explicitly list return values in long functions.',
      'Creating functions with too many parameters — func createUser(name, email, phone, address, city, state, zip string, age int, active bool) is unreadable. Group these into a CreateUserParams struct.',
      'Shadowing return values in named returns — if you use := inside an if block for a variable with the same name as a named return, you create a new local variable. The named return keeps its zero value, leading to subtle bugs.',
      'Ignoring the blank identifier semantics — using _ to discard an error return (result, _ := doSomething()) silently swallows potential failures. Only discard errors when you have explicitly decided that the error is not relevant.',
      'Returning nil for a non-pointer return type — "func getAge() int { return nil }" does not compile. nil is only valid for pointers, slices, maps, channels, functions, and interfaces.',
      'Writing init() functions that can fail — since init() cannot return an error, failures must be handled with panic() or log.Fatal(), which makes the program crash with poor diagnostics. Move fallible initialization to explicit functions.',
      'Declaring unused function parameters — Go does not warn about unused parameters (unlike unused variables). However, unused parameters clutter the API. If a parameter is required by an interface but not needed, name it _ or leave it unnamed.',
      'Assuming slice parameters are fully isolated — while the slice header is copied, the underlying array is shared. Appending to a slice parameter may or may not affect the caller depending on whether the append triggers a reallocation. This is a common source of subtle bugs.',
    ],
  },

  'multiple-return-values': {
    explanation: `Most languages make you choose: return a value *or* throw an error. Go says, "why not both?" Multiple return values are baked into the language, and they change the way you think about error handling.

## The (result, error) Convention

The most common pattern you'll see everywhere in Go is **(result, error)**. On success, the function returns the computed value and \`nil\` for the error. On failure, it returns a zero value and a non-nil error. This convention runs through the entire standard library:

- \`os.Open\` returns \`(*File, error)\`
- \`strconv.Atoi\` returns \`(int, error)\`
- \`http.Get\` returns \`(*Response, error)\`

The caller checks \`if err != nil\` immediately after the call. No exceptions, no surprises, no hidden control flow. You see exactly where errors are handled.

## Discarding Values with \`_\`

The **blank identifier** \`_\` lets you explicitly discard a return value you don't need. Writing \`_, err := strconv.Atoi(s)\` tosses the integer and only keeps the error.

> Fair warning: discarding *errors* with \`_\` is almost always a bad idea in production code. Discarding non-error values? Totally fine.

## Beyond Two Values

Functions can return any number of values, though more than 2-3 is rare -- if you're returning 5 things, you probably want a struct. Some standard library functions return three values, like \`strings.Cut\` which gives you \`(before, after string, found bool)\`.

The **comma-ok idiom** is another beloved two-value return pattern:

- Map lookups: \`val, ok := myMap[key]\`
- Type assertions: \`val, ok := iface.(Type)\`
- Channel receives: \`val, ok := <-ch\`

## Named Returns as Documentation

When a function returns \`(int, int)\`, which int is which? Named return values like \`(quotient, remainder int)\` make the meaning crystal clear. This is especially valuable in interface definitions where you can't peek at the function body.`,

    realWorld: [
      {
        title: 'Database query with error handling',
        description: 'Every database operation in Go returns a result and an error. When querying a user by ID, db.QueryRow returns a *Row, and row.Scan returns an error. The calling code checks for sql.ErrNoRows to distinguish "user not found" (which might return a 404) from other database errors (which should return a 500). This explicit error chain makes it clear exactly where each failure is handled, unlike exception-based systems where the error might be caught many stack frames away.',
      },
      {
        title: 'Parsing and validation pipeline',
        description: 'A REST API handler that parses a JSON request body uses json.NewDecoder(r.Body).Decode(&req) which returns an error for malformed JSON. Then validation functions return (ValidatedInput, error). Each step in the pipeline produces a result-or-error, and the handler can return appropriate HTTP status codes: 400 for parse/validation errors, 500 for internal errors. The multiple return pattern makes each failure point explicit and testable.',
      },
    ],

    patterns: [
      {
        name: 'The (result, error) convention',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n    "math"\n)\n\nfunc sqrt(x float64) (float64, error) {\n    if x < 0 {\n        return 0, errors.New("cannot take square root of negative number")\n    }\n    return math.Sqrt(x), nil\n}\n\nfunc main() {\n    result, err := sqrt(16)\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("Result:", result) // Result: 4\n\n    result, err = sqrt(-1)\n    if err != nil {\n        fmt.Println("Error:", err) // Error: cannot take square root of negative number\n        return\n    }\n}`,
        description: 'The canonical Go error pattern. Return the zero value for the result alongside a non-nil error on failure. The caller checks err != nil immediately after the call. Note the use of = (not :=) on the second call since result and err are already declared.',
      },
      {
        name: 'The comma-ok idiom',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    // Map lookup\n    m := map[string]int{"alice": 30, "bob": 25}\n    age, ok := m["alice"]\n    if ok {\n        fmt.Println("Alice's age:", age)\n    }\n\n    // Distinguish zero value from missing key\n    age, ok = m["charlie"]\n    if !ok {\n        fmt.Println("Charlie not found") // this prints\n    }\n\n    // Type assertion\n    var i interface{} = "hello"\n    s, ok := i.(string)\n    if ok {\n        fmt.Println("String value:", s)\n    }\n\n    n, ok := i.(int)\n    if !ok {\n        fmt.Println("Not an int, got zero value:", n) // n is 0\n    }\n}`,
        description: 'The comma-ok pattern appears in map lookups, type assertions, and channel receives. The second boolean return value indicates whether the operation succeeded, letting you distinguish a real zero value from a missing entry.',
      },
      {
        name: 'Returning a struct for complex results',
        code: `package main\n\nimport "fmt"\n\ntype ParseResult struct {\n    Host   string\n    Port   int\n    Secure bool\n}\n\nfunc parseAddr(addr string) (ParseResult, error) {\n    // Simplified parsing logic\n    if addr == "" {\n        return ParseResult{}, fmt.Errorf("empty address")\n    }\n    return ParseResult{\n        Host:   "localhost",\n        Port:   8080,\n        Secure: false,\n    }, nil\n}\n\nfunc main() {\n    result, err := parseAddr("localhost:8080")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Printf("Host: %s, Port: %d, Secure: %t\\n",\n        result.Host, result.Port, result.Secure)\n}`,
        description: 'When a function needs to return more than 2-3 values, group them into a struct. This is cleaner than returning (string, int, bool, error) and allows adding fields without changing the signature.',
      },
      {
        name: 'strings.Cut — a three-value return',
        code: `package main\n\nimport (\n    "fmt"\n    "strings"\n)\n\nfunc main() {\n    // strings.Cut returns (before, after, found)\n    before, after, found := strings.Cut("user@example.com", "@")\n    if found {\n        fmt.Println("User:", before)   // User: user\n        fmt.Println("Domain:", after)  // Domain: example.com\n    }\n\n    // No separator found\n    before, after, found = strings.Cut("localhost", "@")\n    if !found {\n        fmt.Println("No @ in:", before) // No @ in: localhost\n        _ = after\n    }\n}`,
        description: 'strings.Cut (added in Go 1.18) demonstrates a clean three-value return. It replaces many uses of strings.Index, strings.SplitN, and manual substring logic with a single, readable call.',
      },
    ],

    bestPractices: [
      'Always check errors immediately after a function call. The pattern "result, err := f(); if err != nil { return err }" should become muscle memory. Never defer error checking to later in the function.',
      'Return the zero value for result types alongside errors. Return (0, err) not (computedValue, err) when there is an error — the caller should not use the result when an error is present.',
      'Use named returns to document multi-value returns of the same type. (quotient, remainder int) is much clearer than (int, int). This is especially important in interface definitions.',
      'Prefer returning a struct over more than 3 return values. If you find yourself returning (string, int, bool, time.Time, error), create a Result struct and return (Result, error).',
      'Use the blank identifier _ only when you have consciously decided to discard a value. Never use _ to discard errors unless the function literally cannot fail in your usage context (e.g., writing to a bytes.Buffer).',
      'When wrapping errors, use fmt.Errorf with %w: return fmt.Errorf("parsing config: %w", err). This preserves the original error for inspection with errors.Is and errors.As while adding context.',
      'Use the comma-ok idiom for map lookups when the zero value is a valid entry. m["key"] returns 0 for missing integer entries, which is indistinguishable from a stored 0 unless you use val, ok := m["key"].',
      'Keep error handling at the same level of abstraction as the calling code. If a function calls three sub-functions, handle each error with context relevant to the caller, not the internal implementation details.',
    ],

    mistakes: [
      'Ignoring errors with _ — writing "result, _ := os.Open(file)" silently ignores a potentially critical file-not-found error. The program continues with a nil *File, which will panic on the next operation.',
      'Checking err == nil instead of err != nil — this inverts the error check and causes the program to treat errors as success and success as errors. Always use "if err != nil" to handle the error case.',
      'Using the result value when an error is present — after "result, err := f()", if err is not nil, result may be a zero value or partially initialized. Never use the result without first confirming err is nil.',
      'Returning a non-nil error alongside a valid result — callers expect that if err != nil, the result is unusable. Returning both a valid result and an error violates the convention and confuses callers. The rare exception is io.Reader.Read which can return n > 0 alongside io.EOF.',
      'Forgetting to reassign with = when variables are already declared — "result, err := f1(); result, err := f2()" causes a compile error because result and err are already declared. Use = for the second call: "result, err = f2()".',
      'Accidentally shadowing err in inner scopes — using := inside an if or for block creates a new err variable. The outer err remains nil, and the function may return nil error even when an error occurred.',
      'Returning bare (nil, nil) from a function that should always return either a result or an error — this leaves the caller with no result and no error to handle, which is almost always a bug.',
      'Using multiple return values as a replacement for proper data structures — if you find yourself returning 5+ values, it is time to define a struct that groups related values together.',
    ],
  },

  'variadic-functions': {
    explanation: `Ever called \`fmt.Println\` with a bunch of random arguments and wondered how it accepts *any* number of them? That's variadic functions at work -- Go's way of saying "bring as many as you want."

## How They Work

A **variadic function** accepts a variable number of arguments of the same type. You declare it with \`...\` before the type, and it *must* be the last parameter. Inside the function, it's just a slice -- you can use \`len()\`, \`range\`, index into it, the whole deal.

The most famous variadic function is \`fmt.Println\`:
\`func Println(a ...interface{}) (n int, err error)\`

When you call \`fmt.Println("hello", 42, true)\`, those three arguments get bundled into a \`[]interface{}\` slice behind the scenes.

## The Spread Operator (\`...\`)

Got a slice and want to pass it to a variadic function? Use the **spread operator**: \`sum(nums...)\`. Without the \`...\`, you'd be trying to pass a \`[]int\` as a single \`int\` argument, and the compiler would not be happy.

> Heads up: when you spread a slice, the function gets the *original* slice -- no copy. It could modify your data! When you pass individual arguments, Go creates a fresh slice, so no aliasing worries.

## Mixing Regular and Variadic Parameters

You can absolutely have regular parameters before the variadic one. For example, \`func printf(format string, args ...interface{})\` has a required format string followed by any number of format arguments. But you **cannot** put parameters *after* the variadic one -- it must always be last.

## Where You'll See Them

Variadic functions pop up all over Go:

- \`append(slice, elem1, elem2, elem3)\` -- the built-in is variadic
- Logging functions that accept variable key-value pairs
- The **functional options pattern** -- combining variadic params with function types for maximum API flexibility
- Configuration builders and query constructors`,

    realWorld: [
      {
        title: 'Structured logging with variable fields',
        description: 'Logging libraries like zap and slog use variadic parameters for key-value pairs. A call like logger.Info("request handled", "method", r.Method, "path", r.URL.Path, "duration", elapsed) passes variable numbers of fields. The logger internally iterates over the variadic slice in pairs (key, value) to construct structured log entries. This avoids requiring the caller to construct a map or struct for every log call.',
      },
      {
        title: 'SQL query builder with variable conditions',
        description: 'Query builder libraries accept variadic Where clauses: db.Select("users", Where("age > ?", 18), Where("active = ?", true)). Each Where returns a Condition, and the Select function collects all conditions via ...Condition. This lets callers compose queries with any number of conditions without needing a builder object or method chaining.',
      },
    ],

    patterns: [
      {
        name: 'Basic variadic function',
        code: `package main\n\nimport "fmt"\n\nfunc sum(nums ...int) int {\n    total := 0\n    for _, n := range nums {\n        total += n\n    }\n    return total\n}\n\nfunc main() {\n    fmt.Println(sum(1, 2, 3))       // 6\n    fmt.Println(sum(10, 20))         // 30\n    fmt.Println(sum())               // 0 (empty slice)\n\n    // Spreading a slice\n    numbers := []int{5, 10, 15, 20}\n    fmt.Println(sum(numbers...))     // 50\n}`,
        description: 'A variadic parameter ...int is received as []int inside the function. You can call it with any number of arguments or spread an existing slice with the ... operator. Calling with zero arguments is valid and produces an empty (nil) slice.',
      },
      {
        name: 'Mixed parameters with variadic',
        code: `package main\n\nimport (\n    "fmt"\n    "strings"\n)\n\nfunc logMessage(level string, parts ...string) {\n    msg := strings.Join(parts, " ")\n    fmt.Printf("[%s] %s\\n", strings.ToUpper(level), msg)\n}\n\nfunc main() {\n    logMessage("info", "server", "started", "on", "port", "8080")\n    logMessage("error", "connection", "refused")\n    logMessage("debug") // valid: parts is empty slice\n}`,
        description: 'Regular parameters come before the variadic parameter. Here level is required, while parts collects zero or more additional strings. The variadic must always be the last parameter.',
      },
      {
        name: 'Variadic with append',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    // append is a variadic built-in\n    s := []int{1, 2, 3}\n    s = append(s, 4, 5, 6)         // individual elements\n    fmt.Println(s)                  // [1 2 3 4 5 6]\n\n    more := []int{7, 8, 9}\n    s = append(s, more...)          // spread another slice\n    fmt.Println(s)                  // [1 2 3 4 5 6 7 8 9]\n\n    // Concatenate two slices\n    a := []string{"hello"}\n    b := []string{"world", "!"}\n    combined := append(a, b...)\n    fmt.Println(combined)           // [hello world !]\n}`,
        description: 'The built-in append function is variadic. You can append individual elements or spread an entire slice. The slice... syntax is essential for merging slices.',
      },
      {
        name: 'Variadic functional options',
        code: `package main\n\nimport "fmt"\n\ntype Config struct {\n    verbose bool\n    retries int\n    tag     string\n}\n\ntype Option func(*Config)\n\nfunc Verbose(v bool) Option  { return func(c *Config) { c.verbose = v } }\nfunc Retries(n int) Option   { return func(c *Config) { c.retries = n } }\nfunc Tag(t string) Option    { return func(c *Config) { c.tag = t } }\n\nfunc NewConfig(opts ...Option) Config {\n    cfg := Config{retries: 3, tag: "default"}\n    for _, opt := range opts {\n        opt(&cfg)\n    }\n    return cfg\n}\n\nfunc main() {\n    c1 := NewConfig()\n    c2 := NewConfig(Verbose(true), Retries(5), Tag("prod"))\n    fmt.Printf("%+v\\n", c1) // {verbose:false retries:3 tag:default}\n    fmt.Printf("%+v\\n", c2) // {verbose:true retries:5 tag:prod}\n}`,
        description: 'The functional options pattern combines variadic parameters with closures. Each option is a function that modifies a config. The variadic parameter lets callers pass any number of options in any order.',
      },
    ],

    bestPractices: [
      'Make the variadic parameter the last parameter. Go enforces this syntactically, but conceptually it also reads better: required parameters first, flexible trailing arguments last.',
      'Handle the nil/empty slice case gracefully. When a variadic function is called with no arguments, the parameter is a nil slice (not an empty allocated slice). Operations like len() and range work fine on nil slices, but be aware of this when comparing.',
      'Prefer variadic over []slice parameters when callers typically pass individual values. sum(1, 2, 3) is cleaner than sum([]int{1, 2, 3}). Use a slice parameter when callers typically already have a slice.',
      'Document whether a variadic function requires at least one argument. Go does not enforce minimum variadic arguments at compile time. If your function panics or misbehaves with zero arguments, validate and return an error.',
      'Be aware that spreading a slice (nums...) passes the original slice, not a copy. If the variadic function modifies elements, it will affect the caller. Copy the slice first if this is a concern.',
      'Use ...interface{} (or ...any in Go 1.18+) sparingly. It sacrifices type safety for flexibility. Prefer typed variadic parameters when all arguments should be the same type.',
      'When wrapping a variadic function, pass through the variadic with ...: func wrapper(args ...int) { inner(args...) }. Do not manually reconstruct the slice.',
    ],

    mistakes: [
      'Forgetting the ... when passing a slice to a variadic function — sum(numbers) does not compile when numbers is []int and sum expects ...int. You must write sum(numbers...) to spread the slice.',
      'Placing the variadic parameter before other parameters — func bad(nums ...int, name string) does not compile. The variadic parameter must always be last.',
      'Assuming the variadic creates a copy when spreading — when you call f(mySlice...), the function receives the same underlying array. Modifying elements inside f modifies mySlice. This can cause subtle bugs in concurrent code.',
      'Using variadic for type-unsafe printf-style APIs without vet checks — if you write func logf(format string, args ...any), enable the printf vet check with //go:vet printf so the compiler validates format strings.',
      'Mixing spread and individual arguments — you cannot write sum(1, 2, nums...). It is either all individual arguments or a single spread. To combine, first build a complete slice: allNums := append([]int{1, 2}, nums...).',
      'Ignoring the return value of append — append may return a new slice if the capacity is exceeded. Always assign the result: s = append(s, vals...). Writing append(s, vals...) without assignment loses the new slice.',
      'Passing a nil slice as variadic arguments and not handling it — if you call process(nilSlice...) and process does not check for nil/empty, it may panic on index access or produce incorrect results.',
    ],
  },

  'closures': {
    explanation: `Imagine a function that carries a backpack wherever it goes -- and that backpack is full of variables from where it was born. That's a **closure**: a function that remembers and can access variables from its surrounding scope, even after that scope has finished executing.

## Capturing by Reference

This is the key thing to understand: closures capture variables **by reference, not by value**. The closure and its enclosing function share the *same* variable. The closure can read it, modify it, and those changes stick around between calls. The captured variables live as long as the closure does.

In Go, every anonymous function that references an outer variable is automatically a closure. No special syntax needed -- Go just handles it.

## Closure Factories

A **closure factory** is a function that returns a closure. The classic example is a counter: \`func newCounter() func() int\` returns a closure that increments and returns a private counter. Each call to \`newCounter\` creates an independent counter with its own captured variable.

> This is encapsulation without structs! The captured variable is effectively private state -- no one can touch it except through the returned closure.

## The Infamous Loop Variable Gotcha

Before Go 1.22, launching goroutines inside a \`for\` loop was a trap. The closure captured the loop variable by reference, and by the time the goroutines ran, the loop was done -- so they all saw the *final* value. The classic fix was passing the variable as a function argument to force a copy.

**Good news**: Go 1.22 fixed this. Each loop iteration now gets its own variable, so this particular footgun is largely defused. But understanding *why* it happened will still help you read older code.

## Where Closures Shine

Closures are everywhere in idiomatic Go:

- **Middleware** -- HTTP handler wrappers that capture the inner handler
- **Deferred cleanup** -- \`defer func() { f.Close() }()\` with error handling
- **Sort comparators** -- inline comparison logic
- **\`sync.Once\`** -- thread-safe lazy initialization
- **Callbacks** -- passing behavior as a value`,

    realWorld: [
      {
        title: 'HTTP middleware chain',
        description: 'In web servers, middleware functions like authentication, logging, and rate limiting are implemented as closures. A middleware function takes an http.Handler and returns a new http.Handler that wraps the original. The returned handler closure captures the original handler, any middleware configuration, and dependencies like loggers or auth services. When a request arrives, the closure executes pre-processing, calls the wrapped handler, and then does post-processing — all using captured variables.',
      },
      {
        title: 'Retry logic with captured configuration',
        description: 'A retry function can return a closure that captures retry configuration: max attempts, backoff duration, and which errors are retryable. The returned function wraps any operation with retry logic. This lets you configure retry behavior once and apply it to multiple operations: retrier := NewRetrier(3, time.Second); err := retrier(func() error { return callExternalAPI() }).',
      },
    ],

    patterns: [
      {
        name: 'Basic closure capturing a variable',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    message := "hello"\n\n    // This anonymous function captures 'message'\n    greet := func() {\n        fmt.Println(message) // reads captured variable\n    }\n\n    greet()            // hello\n    message = "world"  // modify the shared variable\n    greet()            // world (closure sees the change)\n}`,
        description: 'The closure captures the variable message by reference, not by value. When message changes in the outer scope, the closure sees the updated value. The closure and the enclosing function share the same variable.',
      },
      {
        name: 'Closure factory (counter)',
        code: `package main\n\nimport "fmt"\n\nfunc newCounter(start int) func() int {\n    count := start\n    return func() int {\n        count++\n        return count\n    }\n}\n\nfunc main() {\n    counter1 := newCounter(0)\n    counter2 := newCounter(100)\n\n    fmt.Println(counter1()) // 1\n    fmt.Println(counter1()) // 2\n    fmt.Println(counter1()) // 3\n\n    fmt.Println(counter2()) // 101\n    fmt.Println(counter2()) // 102\n\n    // counter1 and counter2 have independent state\n    fmt.Println(counter1()) // 4\n}`,
        description: 'Each call to newCounter creates a new count variable. The returned closure captures its own count, so multiple counters are independent. This is encapsulation without structs — count is private state.',
      },
      {
        name: 'Closure over loop variable (pre-1.22 pitfall and fix)',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\nfunc main() {\n    var wg sync.WaitGroup\n    values := []string{"a", "b", "c", "d"}\n\n    // Go 1.22+: each iteration has its own v, so this works correctly\n    for _, v := range values {\n        wg.Add(1)\n        go func() {\n            defer wg.Done()\n            fmt.Println(v) // each goroutine captures its own v in Go 1.22+\n        }()\n    }\n    wg.Wait()\n\n    // Pre-1.22 fix: pass as argument to create a copy\n    fmt.Println("---")\n    for _, v := range values {\n        wg.Add(1)\n        go func(val string) {\n            defer wg.Done()\n            fmt.Println(val)\n        }(v) // v is copied into val parameter\n    }\n    wg.Wait()\n}`,
        description: 'Before Go 1.22, loop variables were shared across iterations. Goroutines launched in a loop would all see the final value. Go 1.22 changed this so each iteration gets its own copy. The argument-passing fix works in all Go versions.',
      },
      {
        name: 'Middleware closure',
        code: `package main\n\nimport (\n    "fmt"\n    "net/http"\n    "time"\n)\n\nfunc loggingMiddleware(next http.Handler) http.Handler {\n    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n        start := time.Now()\n        // next is captured from the enclosing scope\n        next.ServeHTTP(w, r)\n        fmt.Printf("%s %s took %v\\n", r.Method, r.URL.Path, time.Since(start))\n    })\n}\n\nfunc main() {\n    mux := http.NewServeMux()\n    mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {\n        fmt.Fprintln(w, "Hello!")\n    })\n\n    wrapped := loggingMiddleware(mux)\n    // http.ListenAndServe(":8080", wrapped)\n    _ = wrapped\n}`,
        description: 'The middleware pattern uses closures extensively. The returned handler captures next (the inner handler) and any middleware state. Each request invokes the closure, which executes pre-processing, calls the captured handler, and does post-processing.',
      },
      {
        name: 'Closure for deferred cleanup',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc processFile(path string) error {\n    f, err := os.Open(path)\n    if err != nil {\n        return err\n    }\n    defer func() {\n        if cerr := f.Close(); cerr != nil {\n            fmt.Fprintf(os.Stderr, "warning: close failed: %v\\n", cerr)\n        }\n    }()\n\n    // Process file...\n    fmt.Println("Processing", f.Name())\n    return nil\n}`,
        description: 'Deferred closures capture the file handle and can perform cleanup with error checking. The closure captures f, and when the deferred function runs at function exit, it closes the file and reports any close error.',
      },
    ],

    bestPractices: [
      'Understand that closures capture variables by reference, not by value. If you modify a variable after creating a closure, the closure will see the modification. This is intentional but can be surprising.',
      'Use closure factories to create stateful functions without defining structs. A counter, rate limiter, or memoizer can be elegantly expressed as a closure returned from a factory function.',
      'When using closures with goroutines in loops, use Go 1.22+ where loop variables are per-iteration. For older Go versions, pass the variable as a function argument to create an explicit copy.',
      'Keep closures small and focused. A 100-line closure that captures 10 variables is hard to reason about. If a closure grows large, consider extracting it into a named function or a method on a struct.',
      'Use closures for defer when you need error checking on cleanup. A bare "defer f.Close()" discards the close error. A deferred closure can capture and handle the error properly.',
      'Be cautious with closures that capture loop counters or iterators and are stored for later use (e.g., appended to a slice of functions). Each closure should capture its own copy of the value if needed.',
      'Document the lifetime of captured variables. If a closure escapes the enclosing function (returned or stored), the captured variables live on the heap. This is handled by Go automatically but affects garbage collection.',
      'Use closures with sync.Once for thread-safe lazy initialization: var once sync.Once; once.Do(func() { /* init */ }). The closure captures the variables to initialize.',
    ],

    mistakes: [
      'Assuming closures capture values — they capture variables (references). A closure created before a variable changes will see the new value when executed later. This is the most common closure misconception.',
      'Pre-Go 1.22 loop variable capture — launching goroutines in a loop without copying the loop variable caused all goroutines to see the final value. While Go 1.22 fixes this for range and three-clause for loops, understanding the issue is still important for reading older code.',
      'Accidentally capturing large objects — if a closure captures a variable holding a large slice or struct, that data cannot be garbage collected as long as the closure is reachable, even if the enclosing function has returned.',
      'Creating circular references through closures — a closure that captures a variable that itself references the closure can create a reference cycle. While Go has a garbage collector that handles cycles, it can still lead to unexpected memory retention.',
      'Modifying captured variables from multiple goroutines without synchronization — if two goroutines share a closure that modifies a captured variable, you need a mutex or other synchronization. The closure does not provide any thread safety.',
      'Using a closure where a simple function argument would suffice — not every anonymous function needs to capture state. If you can pass the value as a parameter, it is often clearer and avoids the mental overhead of closure semantics.',
      'Forgetting that methods are closures too — when you store a method value like handler := obj.Method, the receiver is captured. If obj changes later, the stored method still uses the captured receiver value (for value receivers) or pointer (for pointer receivers).',
    ],
  },

  'recursion': {
    explanation: `Recursion is when a function solves a problem by calling *itself* with a smaller version of the same problem. It's like those Russian nesting dolls -- you keep opening them until you find the tiny one at the center. That tiny doll? That's your **base case**.

## The Two Ingredients

Every recursive function needs exactly two things:

- A **base case** -- the condition that stops the recursion and returns a value directly
- A **recursive case** -- where the function calls itself with a "smaller" input, moving toward the base case

Without a base case, your function calls itself forever until Go panics with a \`goroutine stack overflow\`. Not fun.

## Go's Recursion Reality Check

Go supports recursion just fine, but here's the thing: **Go does not optimize tail calls**. In languages like Erlang or Scheme, a recursive call in "tail position" gets compiled into a loop. In Go? Every recursive call allocates a new stack frame. Period.

Goroutine stacks start small (a few KB) and grow dynamically up to about 1 GB, so moderate depths are no problem. But if you're recursing thousands or millions of levels deep, you'll want to convert to an **iterative solution** using a slice as an explicit stack.

## When Recursion Feels Right

Recursion is the natural fit for problems that are *inherently* recursive:

- **Tree and graph traversal** -- the structure itself is recursive
- **Divide-and-conquer algorithms** -- merge sort, quicksort
- **Parsing nested structures** -- JSON, HTML, expressions
- **Exploring combinatorial spaces** -- permutations, backtracking

The standard library uses recursion in \`encoding/json\`, \`html/template\`, and \`filepath.WalkDir\`.

## Mutual Recursion

Go also supports **mutual recursion** -- where function A calls B and function B calls A. Since Go doesn't require forward declarations, this just works. Both functions just need to be in the same package.

> Rule of thumb: if the *data* is recursive (trees, nested objects), use recursion. If it's linear (counting, summing), use a loop.`,

    realWorld: [
      {
        title: 'Walking directory trees',
        description: 'The filepath.WalkDir function in the standard library recursively traverses a directory tree, calling a user-provided function for each file and directory. Under the hood, it reads a directory, iterates over entries, and recurses into subdirectories. Production tools like file synchronizers, backup systems, and code analysis tools all use recursive directory traversal.',
      },
      {
        title: 'Parsing nested JSON/configuration',
        description: 'When processing deeply nested JSON, YAML, or TOML configurations, the parser recursively descends through the structure. A function that processes a JSON value checks its type: if it is an object, it recurses into each key-value pair; if it is an array, it recurses into each element; if it is a primitive, it processes it directly. The encoding/json package uses recursion internally for marshaling and unmarshaling.',
      },
    ],

    patterns: [
      {
        name: 'Classic recursion with base case',
        code: `package main\n\nimport "fmt"\n\nfunc factorial(n int) int {\n    if n <= 1 {\n        return 1 // base case\n    }\n    return n * factorial(n-1) // recursive case\n}\n\nfunc main() {\n    fmt.Println(factorial(5))  // 120 (5 * 4 * 3 * 2 * 1)\n    fmt.Println(factorial(10)) // 3628800\n    fmt.Println(factorial(0))  // 1\n}`,
        description: 'The factorial function demonstrates the two essential parts: a base case (n <= 1 returns 1) and a recursive case that reduces the problem. Each call creates a stack frame that waits for the recursive result before multiplying.',
      },
      {
        name: 'Fibonacci with memoization',
        code: `package main\n\nimport "fmt"\n\nfunc fibonacci(n int, memo map[int]int) int {\n    if n <= 1 {\n        return n\n    }\n    if v, ok := memo[n]; ok {\n        return v\n    }\n    result := fibonacci(n-1, memo) + fibonacci(n-2, memo)\n    memo[n] = result\n    return result\n}\n\nfunc main() {\n    memo := make(map[int]int)\n    for i := 0; i <= 10; i++ {\n        fmt.Printf("fib(%d) = %d\\n", i, fibonacci(i, memo))\n    }\n    // fib(10) = 55\n}`,
        description: 'Naive Fibonacci has exponential time complexity due to redundant calculations. Memoization caches results in a map, reducing complexity to O(n). This pattern applies to any recursive function with overlapping subproblems.',
      },
      {
        name: 'Recursive tree traversal',
        code: `package main\n\nimport "fmt"\n\ntype TreeNode struct {\n    Value int\n    Left  *TreeNode\n    Right *TreeNode\n}\n\nfunc inOrder(node *TreeNode) {\n    if node == nil {\n        return // base case: empty subtree\n    }\n    inOrder(node.Left)\n    fmt.Printf("%d ", node.Value)\n    inOrder(node.Right)\n}\n\nfunc main() {\n    //       4\n    //      / \\\\\n    //     2   6\n    //    / \\\\ / \\\\\n    //   1  3 5  7\n    tree := &TreeNode{4,\n        &TreeNode{2, &TreeNode{1, nil, nil}, &TreeNode{3, nil, nil}},\n        &TreeNode{6, &TreeNode{5, nil, nil}, &TreeNode{7, nil, nil}},\n    }\n    inOrder(tree) // 1 2 3 4 5 6 7\n}`,
        description: 'Tree traversal is the canonical use case for recursion. The nil check is the base case. In-order traversal visits left subtree, then the node, then right subtree, producing sorted output for a BST.',
      },
      {
        name: 'Converting recursion to iteration',
        code: `package main\n\nimport "fmt"\n\n// Recursive version\nfunc factorialRec(n int) int {\n    if n <= 1 {\n        return 1\n    }\n    return n * factorialRec(n-1)\n}\n\n// Iterative version — no stack overflow risk\nfunc factorialIter(n int) int {\n    result := 1\n    for i := 2; i <= n; i++ {\n        result *= i\n    }\n    return result\n}\n\nfunc main() {\n    fmt.Println(factorialRec(20))  // 2432902008176640000\n    fmt.Println(factorialIter(20)) // 2432902008176640000\n}`,
        description: 'For linear recursion (each call makes at most one recursive call), conversion to iteration is straightforward. Use a loop variable to accumulate the result. This avoids stack growth and is generally faster in Go.',
      },
    ],

    bestPractices: [
      'Always define a clear base case. Every recursive function must have a condition that stops the recursion. Think about what the simplest input is and what the function should return for it.',
      'Use recursion for inherently recursive data structures — trees, graphs, nested documents, file systems. For these, recursion naturally mirrors the data structure and is clearer than manual stack management.',
      'Convert tail-recursive functions to iterative loops. Since Go does not optimize tail calls, an iterative version will use constant stack space and run faster. Most accumulator-style recursion can be easily converted.',
      'Use memoization (caching) for recursive functions with overlapping subproblems. Pass a map to cache results, or use a package-level sync.Map for concurrent access. This can transform exponential algorithms into polynomial ones.',
      'Be mindful of stack depth. Go goroutine stacks grow dynamically but have a limit (default 1 GB). For algorithms that might recurse very deeply (e.g., processing very deep JSON), consider iterative alternatives.',
      'Prefer filepath.WalkDir over writing your own recursive directory walker. The standard library handles edge cases like symlinks, permissions, and cross-platform path separators.',
      'For tree algorithms, consider whether a breadth-first (iterative with a queue) or depth-first (recursive or iterative with a stack) approach is more appropriate for your use case.',
      'Test recursive functions with edge cases: empty input, single element, and very large input. The empty/base case is often where bugs hide.',
    ],

    mistakes: [
      'Forgetting the base case — without it, the function recurses forever until the goroutine stack overflows and the program crashes with a runtime panic: "goroutine 1 [running]: runtime.goexit() stack overflow".',
      'Base case that is never reached — if the recursive case does not make progress toward the base case (e.g., not decrementing n), the function will still overflow. Verify that each recursive call brings you closer to the base case.',
      'Naive Fibonacci without memoization — fib(n) without caching makes 2^n calls. fib(50) would take years to compute. Always add memoization or convert to iteration for overlapping-subproblem algorithms.',
      'Assuming Go has tail call optimization — Go does not convert tail-recursive calls into loops. Writing a tail-recursive function does not save stack space in Go. Convert to a loop manually if depth is a concern.',
      'Mutating shared data in recursive calls — if a recursive function modifies a slice or map that is shared across call frames, the results can be unpredictable. Pass copies or use append with careful slice management.',
      'Deep recursion on user-controlled input — if the recursion depth depends on user input (e.g., nested JSON depth), a malicious user could trigger a stack overflow. Validate input depth or use an iterative approach with a bounded stack.',
      'Returning large structs from deep recursion — each stack frame holds the return value. If you return a large struct from thousands of recursive calls, the stack usage multiplies. Return pointers to heap-allocated structs instead.',
    ],
  },

  'range-over-built-in-types': {
    explanation: `The \`range\` keyword is Go's Swiss army knife for iteration. It works on arrays, slices, maps, strings, channels, and (as of Go 1.22) even plain integers. It handles all the bookkeeping -- index management, bounds checking, element access -- so you can focus on what matters.

## Arrays and Slices

\`range\` produces two values per iteration: the **index** and a **copy of the element**. That word "copy" is crucial -- modifying the loop variable does *not* modify the original. To change elements in place, use the index: \`slice[i] = newValue\`.

You can pick what you need:
- \`for i, v := range slice\` -- both index and value
- \`for _, v := range slice\` -- value only (discard index)
- \`for i := range slice\` -- index only

## Maps

\`range\` over a map gives you key-value pairs in a **deliberately randomized order**. Go does this on purpose to stop you from accidentally depending on iteration order (which could change between Go versions). Need sorted output? Collect the keys into a slice, sort it, then iterate.

> Modifying a map during iteration is allowed but tricky: deleted keys won't appear, but newly added keys *might or might not* show up. When in doubt, collect changes and apply after the loop.

## Strings (It's Runes, Not Bytes!)

Here's a fun one: \`range\` over a string iterates over **Unicode code points (runes)**, not raw bytes. Each iteration gives you the byte index and the decoded \`rune\` value. Multi-byte UTF-8 characters like emojis are handled automatically. This is different from \`s[i]\`, which gives you the raw byte at position \`i\`.

## Channels

\`for v := range ch\` receives values from a channel until it's **closed**. The loop blocks waiting for each value and exits cleanly when the channel is closed and drained. Forget to close the channel? The loop blocks forever -- goroutine leak!

## Integer Range (Go 1.22+)

\`for i := range 10\` iterates \`i\` from 0 to 9. A sweet little shortcut that replaces the classic \`for i := 0; i < 10; i++\` pattern.`,

    realWorld: [
      {
        title: 'Processing API response collections',
        description: 'When an API returns a list of users, orders, or events, you iterate over the response slice with range to transform, filter, or aggregate the data. For example, ranging over a slice of Order structs to calculate total revenue, filter orders by status, or build a map from order ID to order. Range handles the bounds checking, so you never accidentally index out of bounds.',
      },
      {
        title: 'Configuration map iteration',
        description: 'Many applications store configuration as a map[string]string or map[string]interface{}. Using range to iterate over the config map lets you validate all entries, log the configuration at startup (redacting sensitive values), or merge configurations from multiple sources. The randomized order is irrelevant since each key is processed independently.',
      },
    ],

    patterns: [
      {
        name: 'Range over slices',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    fruits := []string{"apple", "banana", "cherry"}\n\n    // Index and value\n    for i, fruit := range fruits {\n        fmt.Printf("%d: %s\\n", i, fruit)\n    }\n\n    // Value only (ignore index)\n    for _, fruit := range fruits {\n        fmt.Println(fruit)\n    }\n\n    // Index only (ignore value)\n    for i := range fruits {\n        fmt.Printf("Index: %d\\n", i)\n    }\n\n    // Go 1.22+: range over integer\n    for i := range 5 {\n        fmt.Println(i) // 0, 1, 2, 3, 4\n    }\n}`,
        description: 'Range over a slice gives index and element copy. Use _ to discard the index or omit the value variable to iterate indices only. Go 1.22 added range over integers for simple counting loops.',
      },
      {
        name: 'Range over maps',
        code: `package main\n\nimport (\n    "fmt"\n    "sort"\n)\n\nfunc main() {\n    ages := map[string]int{\n        "Alice": 30,\n        "Bob":   25,\n        "Carol": 35,\n    }\n\n    // Random order each time\n    for name, age := range ages {\n        fmt.Printf("%s is %d\\n", name, age)\n    }\n\n    // Sorted iteration\n    names := make([]string, 0, len(ages))\n    for name := range ages {\n        names = append(names, name)\n    }\n    sort.Strings(names)\n    for _, name := range names {\n        fmt.Printf("%s is %d\\n", name, ages[name])\n    }\n}`,
        description: 'Map iteration order is randomized by design. For deterministic output, collect keys, sort them, and iterate the sorted keys. Use "for key := range m" to iterate keys only.',
      },
      {
        name: 'Range over strings (runes)',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    s := "Hello, world!"\n\n    // Range decodes UTF-8 into runes\n    for i, r := range s {\n        fmt.Printf("byte %d: %c (U+%04X)\\n", i, r, r)\n    }\n\n    // Contrast: byte-level access\n    emoji := "Go is fun!"\n    fmt.Printf("Byte length: %d\\n", len(emoji))\n    for i, r := range emoji {\n        fmt.Printf("Byte index %d: %c\\n", i, r)\n    }\n    // Note: byte index may skip values for multi-byte runes\n}`,
        description: 'Range over a string yields (byte_index, rune). Multi-byte UTF-8 characters are decoded automatically. The byte index may jump by 2, 3, or 4 for multi-byte runes. This is different from s[i] which gives a byte.',
      },
      {
        name: 'Range over channels',
        code: `package main\n\nimport "fmt"\n\nfunc generate(n int) <-chan int {\n    ch := make(chan int)\n    go func() {\n        for i := 0; i < n; i++ {\n            ch <- i * i\n        }\n        close(ch) // must close so range terminates\n    }()\n    return ch\n}\n\nfunc main() {\n    for val := range generate(5) {\n        fmt.Println(val) // 0, 1, 4, 9, 16\n    }\n    // Loop exits when channel is closed and drained\n}`,
        description: 'Range over a channel receives values until the channel is closed. The loop blocks waiting for each value. Forgetting to close the channel causes the range to block forever (goroutine leak).',
      },
      {
        name: 'Modifying slice elements during range',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    prices := []float64{9.99, 19.99, 29.99, 49.99}\n\n    // WRONG: modifying v does not change the slice\n    for _, v := range prices {\n        v *= 1.1 // modifies the copy, not the original\n        _ = v\n    }\n    fmt.Println(prices) // unchanged\n\n    // CORRECT: use index to modify in place\n    for i := range prices {\n        prices[i] *= 1.1\n    }\n    fmt.Println(prices) // all prices increased by 10%\n}`,
        description: 'Range produces a copy of each element. To modify the original, use the index to access the slice directly. This is one of the most common range mistakes.',
      },
    ],

    bestPractices: [
      'Use "for _, v := range slice" when you do not need the index. The blank identifier clearly signals that the index is intentionally ignored.',
      'Use "for i := range slice" when you only need the index or need to modify elements in place. This is cleaner than "for i, _ := range slice".',
      'Never rely on map iteration order. If your tests depend on specific output order from a map range, they will flake. Sort keys explicitly when deterministic order matters.',
      'Use range over strings to handle Unicode correctly. Byte-level indexing (s[i]) can split multi-byte characters. Range automatically decodes UTF-8 into full runes.',
      'Always close channels when the sender is done, so range loops on the receiver side terminate cleanly. A range over an unclosed channel blocks forever.',
      'Use Go 1.22 integer range "for i := range n" instead of "for i := 0; i < n; i++" for simple counting loops. It is more concise and less error-prone.',
      'When ranging over a large slice of structs, consider whether the copy per iteration matters for performance. For large structs, use the index to avoid copying: "for i := range largeSlice { process(&largeSlice[i]) }".',
      'Be careful with map modification during range. Deleting the current key is safe, but adding keys during iteration may or may not include them. For complex modifications, collect changes and apply after the loop.',
    ],

    mistakes: [
      'Modifying the range variable expecting the original to change — "for _, v := range slice { v = newValue }" only modifies a copy. Use the index: "slice[i] = newValue".',
      'Assuming map iteration is ordered — map range order is randomized. Tests that compare fmt.Sprint(map) output will fail intermittently. Sort keys first for deterministic output.',
      'Taking the address of range variables in Go < 1.22 — "&v" in "for _, v := range slice" gives the address of the same loop variable reused each iteration. In Go 1.22+, each iteration gets its own variable.',
      'Using range on a nil slice and panicking — range on a nil slice is safe (zero iterations). But indexing into the slice after range might panic if you assumed the slice was non-empty.',
      'Forgetting that string range yields runes, not bytes — the index in "for i, r := range str" is a byte offset, not a rune index. The index can skip values for multi-byte characters.',
      'Range over a channel without closing it — the loop blocks indefinitely waiting for more values. This is a goroutine leak. The sender must close the channel when done.',
      'Appending to a slice while ranging over it — "for range s { s = append(s, x) }" creates an infinite loop. The range evaluates the slice length once at the start, but append grows the slice. Actually, range evaluates the slice once, so appending during iteration is safe but the new elements are not visited.',
      'Confusing the two-value and one-value range forms — "for v := range slice" gives you the INDEX, not the value. To get values, use "for _, v := range slice". This is a very common mistake for newcomers.',
    ],
  },

  'range-over-iterators': {
    explanation: `Go 1.23 introduced something the community had been wanting for a while: the ability to use \`for-range\` loops with your own custom iteration logic. No more choosing between "allocate everything into a slice" or "spin up a goroutine with a channel." Now you just write a function that *yields* values, and callers loop over it naturally.

## The Old Pain

Before Go 1.23, custom iteration was clunky. Your options were:

- Return a slice (allocates everything upfront -- wasteful for large data)
- Return a channel (goroutine overhead, easy to leak)
- Use a \`Next()\`/\`Value()\` iterator pattern (verbose and un-Go-like)

Range over iterators fixes all three.

## How It Works

The \`iter\` package defines two types:

- **\`iter.Seq[V]\`** = \`func(yield func(V) bool)\` -- for single-value sequences
- **\`iter.Seq2[K, V]\`** = \`func(yield func(K, V) bool)\` -- for key-value pairs

You write a function that returns one of these types. Inside it, you loop over your data and call \`yield(value)\` for each element. If \`yield\` returns \`false\`, the caller broke out of the loop -- stop immediately.

The caller just writes \`for v := range myIterator(args)\` and everything feels like native Go.

## Lazy by Design

This is the magic part: elements are produced **on demand**, not all at once. This matters when you're dealing with:

- Large datasets where you might \`break\` early
- Infinite sequences (Fibonacci, anyone?)
- Expensive computations where each element costs time or I/O
- Database cursors that fetch rows page by page

A filter iterator skips elements without ever building an intermediate slice. Compose iterators like Unix pipes -- \`Filter(Map(seq))\` -- and nothing materializes until the final \`for-range\` loop pulls values through.

## Standard Library Support

Go 1.23 added iterator support across the standard library:

- **\`slices\`** package: \`All\`, \`Values\`, \`Backward\`, \`Collect\`, and more
- **\`maps\`** package: \`All\`, \`Keys\`, \`Values\`
- **\`slices.Collect\`**: materializes an iterator back into a slice when you need one

> Think of iterators as the lazy cousin of slices. Same data, but it only does the work when you actually ask for the next element.`,

    realWorld: [
      {
        title: 'Paginated API cursor',
        description: 'When fetching paginated results from a REST API or database, you can write an iterator that transparently handles pagination. The iterator makes the first API call, yields each result, then fetches the next page when the current page is exhausted. The caller sees a simple for-range loop over all results, unaware of the pagination happening behind the scenes. If the caller breaks early, no unnecessary API calls are made.',
      },
      {
        title: 'File scanner with lazy line iteration',
        description: 'An iterator that reads lines from a file lazily, yielding each line as it is read. Unlike bufio.Scanner which requires a for scanner.Scan() { scanner.Text() } pattern, an iterator-based approach lets you write "for line := range Lines(filename)". The file is opened when iteration starts and closed when iteration ends, with proper cleanup via defer inside the iterator function.',
      },
    ],

    patterns: [
      {
        name: 'Basic iter.Seq iterator',
        code: `package main\n\nimport (\n    "fmt"\n    "iter"\n)\n\n// Squares yields the squares of 0..n-1\nfunc Squares(n int) iter.Seq[int] {\n    return func(yield func(int) bool) {\n        for i := range n {\n            if !yield(i * i) {\n                return // caller broke out of the loop\n            }\n        }\n    }\n}\n\nfunc main() {\n    for v := range Squares(6) {\n        fmt.Println(v) // 0, 1, 4, 9, 16, 25\n    }\n\n    // Early break works correctly\n    for v := range Squares(100) {\n        if v > 10 {\n            break // yield returns false, iterator stops\n        }\n        fmt.Println(v) // 0, 1, 4, 9\n    }\n}`,
        description: 'An iter.Seq[int] is a function that takes a yield callback. Call yield for each value. If yield returns false, the caller broke out of the loop and you must return immediately. The caller uses a standard for-range loop.',
      },
      {
        name: 'iter.Seq2 for key-value pairs',
        code: `package main\n\nimport (\n    "fmt"\n    "iter"\n)\n\ntype User struct {\n    ID   int\n    Name string\n}\n\n// IndexedUsers yields (index, user) pairs\nfunc IndexedUsers(users []User) iter.Seq2[int, User] {\n    return func(yield func(int, User) bool) {\n        for i, u := range users {\n            if !yield(i, u) {\n                return\n            }\n        }\n    }\n}\n\nfunc main() {\n    users := []User{\n        {1, "Alice"},\n        {2, "Bob"},\n        {3, "Carol"},\n    }\n\n    for i, u := range IndexedUsers(users) {\n        fmt.Printf("%d: %s (ID=%d)\\n", i, u.Name, u.ID)\n    }\n}`,
        description: 'iter.Seq2[K, V] yields two values per iteration, matching the (index, value) or (key, value) pattern of built-in range. This is useful for index-element, key-value, or any two-value iteration.',
      },
      {
        name: 'Filter and Map iterators',
        code: `package main\n\nimport (\n    "fmt"\n    "iter"\n)\n\nfunc Filter[V any](seq iter.Seq[V], predicate func(V) bool) iter.Seq[V] {\n    return func(yield func(V) bool) {\n        for v := range seq {\n            if predicate(v) {\n                if !yield(v) {\n                    return\n                }\n            }\n        }\n    }\n}\n\nfunc Map[V, R any](seq iter.Seq[V], transform func(V) R) iter.Seq[R] {\n    return func(yield func(R) bool) {\n        for v := range seq {\n            if !yield(transform(v)) {\n                return\n            }\n        }\n    }\n}\n\nfunc Ints(start, end int) iter.Seq[int] {\n    return func(yield func(int) bool) {\n        for i := start; i < end; i++ {\n            if !yield(i) {\n                return\n            }\n        }\n    }\n}\n\nfunc main() {\n    // Compose: generate 0-19, keep evens, square them\n    evens := Filter(Ints(0, 20), func(n int) bool { return n%2 == 0 })\n    squared := Map(evens, func(n int) int { return n * n })\n\n    for v := range squared {\n        fmt.Println(v) // 0, 4, 16, 36, 64, 100, 144, 196, 256, 324\n    }\n}`,
        description: 'Iterators compose beautifully. Filter skips elements that do not match a predicate. Map transforms each element. Both are lazy — no intermediate slices are allocated. Chain them together like Unix pipes.',
      },
      {
        name: 'Collecting iterators into slices',
        code: `package main\n\nimport (\n    "fmt"\n    "iter"\n    "slices"\n)\n\nfunc Fibonacci() iter.Seq[int] {\n    return func(yield func(int) bool) {\n        a, b := 0, 1\n        for {\n            if !yield(a) {\n                return\n            }\n            a, b = b, a+b\n        }\n    }\n}\n\nfunc Take[V any](seq iter.Seq[V], n int) iter.Seq[V] {\n    return func(yield func(V) bool) {\n        count := 0\n        for v := range seq {\n            if count >= n {\n                return\n            }\n            if !yield(v) {\n                return\n            }\n            count++\n        }\n    }\n}\n\nfunc main() {\n    // Fibonacci is infinite, Take limits it\n    first10 := Take(Fibonacci(), 10)\n\n    // slices.Collect gathers an iterator into a slice\n    result := slices.Collect(first10)\n    fmt.Println(result) // [0 1 1 2 3 5 8 13 21 34]\n}`,
        description: 'slices.Collect converts an iterator into a slice. This is useful when you need to materialize lazy results. Infinite iterators like Fibonacci must be limited with Take before collecting.',
      },
      {
        name: 'Paginated API iterator',
        code: `package main\n\nimport (\n    "fmt"\n    "iter"\n)\n\ntype Record struct {\n    ID   int\n    Name string\n}\n\n// Simulated paginated data source\nfunc fetchPage(page int) ([]Record, bool) {\n    data := [][]Record{\n        {{1, "A"}, {2, "B"}, {3, "C"}},\n        {{4, "D"}, {5, "E"}},\n        {}, // empty = no more pages\n    }\n    if page >= len(data) {\n        return nil, false\n    }\n    return data[page], page < len(data)-1\n}\n\nfunc AllRecords() iter.Seq[Record] {\n    return func(yield func(Record) bool) {\n        page := 0\n        for {\n            records, hasMore := fetchPage(page)\n            for _, r := range records {\n                if !yield(r) {\n                    return // caller broke, stop fetching\n                }\n            }\n            if !hasMore {\n                return\n            }\n            page++\n        }\n    }\n}\n\nfunc main() {\n    for r := range AllRecords() {\n        fmt.Printf("Record %d: %s\\n", r.ID, r.Name)\n    }\n}`,
        description: 'A real-world iterator pattern: pagination is hidden behind a clean for-range interface. The caller does not need to know about pages, cursors, or API calls. Breaking early avoids fetching unnecessary pages.',
      },
    ],

    bestPractices: [
      'Always check the return value of yield and return immediately if it is false. This signals the caller has broken out of the loop. Ignoring this can cause goroutine leaks or unexpected behavior.',
      'Use iter.Seq[V] for single-value sequences and iter.Seq2[K, V] for key-value or index-value pairs. Follow the convention of existing range semantics.',
      'Keep iterator functions pure and stateless when possible. An iterator should produce the same sequence given the same inputs. Side-effect-free iterators are easier to compose and test.',
      'Use slices.Collect to materialize an iterator into a slice when you need random access, sorting, or to pass the data to a function that expects a slice.',
      'Compose iterators lazily rather than materializing intermediate results. Filter(Map(seq)) is more efficient than slices.Collect + transform + slices.Collect, especially for large datasets.',
      'Use Take to limit infinite or very large iterators. Always guard against unbounded iteration when the data source could be infinite.',
      'Name your iterator functions as nouns (the sequence they produce) or with a descriptive verb phrase: Lines, AllRecords, FilteredUsers. The function returns the iterator, it does not iterate.',
      'For iterators that manage resources (file handles, database connections), ensure cleanup happens even if the caller breaks early. Defer cleanup inside the iterator function body, not in the yield callback.',
      'Test iterators with edge cases: empty sequence, single element, and early break. Ensure the iterator handles all three correctly without panicking or leaking resources.',
      'Prefer returning iter.Seq over writing a method-based iterator (Next/Value pattern). Range-over-function is the idiomatic Go 1.23+ approach and integrates with the standard library.',
    ],

    mistakes: [
      'Ignoring the return value of yield — if the caller breaks and you keep calling yield, the behavior is undefined (in practice, yield panics). Always check: if !yield(v) { return }.',
      'Forgetting to return after yield returns false — checking !yield(v) but continuing the loop instead of returning immediately can cause issues. The return must be immediate.',
      'Creating iterators that allocate all results upfront — "func Numbers() iter.Seq[int] { all := computeAll(); return func(yield...) { for _, v := range all { ... } } }" defeats the purpose of lazy iteration. Compute values inside the iterator.',
      'Leaking resources in iterators — if an iterator opens a file or database connection and the caller breaks early, the resource must still be cleaned up. Use defer inside the iterator function body for cleanup.',
      'Confusing iter.Seq with a slice — iter.Seq is a function, not a data structure. You cannot index into it, get its length, or range over it twice without calling the factory function again.',
      'Using goroutines inside iterators unnecessarily — unlike the old channel-based iterator pattern, range-over-function iterators run synchronously in the caller goroutine. Adding goroutines introduces unnecessary complexity and synchronization.',
      'Not handling the case where yield is never called — if your iterator might produce zero elements (empty database, no matching files), ensure it handles the empty case gracefully and simply returns without calling yield.',
      'Writing iterators that modify their input — an iterator over a slice should not modify the original slice during iteration. If transformation is needed, yield the transformed value without mutating the source.',
    ],
  },

  'methods': {
    explanation: `Go doesn't have classes, but it has something arguably better: **methods**. A method is just a function with a special *receiver* argument that ties it to a type. You call it with dot notation, and it feels like object-oriented programming -- minus the inheritance drama.

## Value Receivers vs. Pointer Receivers

This is the big decision every Go developer faces with methods:

- **Value receiver** \`func (s Server) Address() string\` -- operates on a *copy*. Changes inside the method vanish when it returns.
- **Pointer receiver** \`func (s *Server) SetAddr(addr string)\` -- operates on the *original*. Changes stick.

> Think of it this way: value receiver = "look but don't touch." Pointer receiver = "go ahead and modify."

## Method Sets (the Tricky Part)

The **method set** of a type determines which interfaces it can satisfy:

- A value \`T\` only has methods with **value receivers**
- A pointer \`*T\` has **all methods** -- both value and pointer receivers

This means if an interface requires a pointer receiver method, only \`*T\` satisfies it, not \`T\`. This trips up *a lot* of newcomers.

## Auto-Dereferencing (Go's Little Helper)

Go does something nice: if you have a value \`v\` and call a method with a pointer receiver, Go automatically takes the address for you (\`(&v).SetAddr(...)\`). Same in reverse -- a pointer calling a value receiver method gets auto-dereferenced.

**But** -- and this is important -- this convenience does **not** apply when storing values in interfaces. Interface method set rules are strict. No shortcuts there.

## Methods on Any Named Type

Methods aren't just for structs! You can define methods on *any* named type in your package -- \`type Celsius float64\`, \`type StringSlice []string\`, whatever you want. The only rule: the type must be declared in the same package as the method.

## Method Values and Expressions

You can grab a method as a first-class function value:

- **Method value**: \`logFn := logger.Log\` -- bound to a specific receiver
- **Method expression**: \`logExpr := Logger.Log\` -- takes the receiver as the first argument

Both are great for passing methods as callbacks.`,

    realWorld: [
      {
        title: 'Domain model with behavior',
        description: 'In a banking application, an Account struct has methods like Deposit, Withdraw, and Balance. Deposit and Withdraw use pointer receivers because they modify the account state. Balance uses a value receiver because it only reads. The method set naturally documents which operations are read-only and which mutate state. This pattern scales to complex domain models where behavior is attached to the types it operates on.',
      },
      {
        title: 'Implementing the http.Handler interface',
        description: 'Custom HTTP handlers implement the http.Handler interface by defining a ServeHTTP method. A RateLimiter struct might have fields for rate and burst, with a ServeHTTP pointer-receiver method that checks the rate limit and either serves the request or returns 429 Too Many Requests. By using a pointer receiver, the method can update internal state (request counts). This pattern is used throughout production Go web services.',
      },
    ],

    patterns: [
      {
        name: 'Value vs pointer receivers',
        code: `package main\n\nimport "fmt"\n\ntype Circle struct {\n    Radius float64\n}\n\n// Value receiver: does not modify original\nfunc (c Circle) Area() float64 {\n    return 3.14159 * c.Radius * c.Radius\n}\n\n// Pointer receiver: can modify original\nfunc (c *Circle) Scale(factor float64) {\n    c.Radius *= factor\n}\n\nfunc main() {\n    c := Circle{Radius: 5}\n    fmt.Printf("Area: %.2f\\n", c.Area())  // Area: 78.54\n\n    c.Scale(2)\n    fmt.Printf("Radius: %.1f\\n", c.Radius) // Radius: 10.0\n    fmt.Printf("Area: %.2f\\n", c.Area())    // Area: 314.16\n}`,
        description: 'Value receivers operate on a copy — reading is fine but writes are lost. Pointer receivers operate on the original. Use pointer receivers when the method needs to modify the receiver or when the struct is large (to avoid copying).',
      },
      {
        name: 'Method sets and interface satisfaction',
        code: `package main\n\nimport "fmt"\n\ntype Sizer interface {\n    Size() int\n}\n\ntype Resizer interface {\n    Size() int\n    Resize(int)\n}\n\ntype Buffer struct {\n    data []byte\n}\n\nfunc (b Buffer) Size() int {\n    return len(b.data)\n}\n\nfunc (b *Buffer) Resize(n int) {\n    b.data = make([]byte, n)\n}\n\nfunc main() {\n    b := Buffer{data: make([]byte, 10)}\n\n    var s Sizer = b    // OK: Buffer has Size() with value receiver\n    var r Resizer = &b // OK: *Buffer has both Size() and Resize()\n    // var r2 Resizer = b // ERROR: Buffer does not have Resize()\n\n    fmt.Println(s.Size()) // 10\n    r.Resize(20)\n    fmt.Println(b.Size()) // 20\n}`,
        description: 'A value T only has methods with value receivers. A pointer *T has all methods (value + pointer receivers). To satisfy an interface with pointer receiver methods, you must use a pointer. This rule is strict for interface satisfaction.',
      },
      {
        name: 'Methods on non-struct types',
        code: `package main\n\nimport (\n    "fmt"\n    "strings"\n)\n\ntype StringSlice []string\n\nfunc (ss StringSlice) Join(sep string) string {\n    return strings.Join(ss, sep)\n}\n\nfunc (ss StringSlice) Filter(pred func(string) bool) StringSlice {\n    var result StringSlice\n    for _, s := range ss {\n        if pred(s) {\n            result = append(result, s)\n        }\n    }\n    return result\n}\n\ntype Celsius float64\n\nfunc (c Celsius) ToFahrenheit() float64 {\n    return float64(c)*9/5 + 32\n}\n\nfunc main() {\n    words := StringSlice{"hello", "world", "go", "is", "great"}\n    long := words.Filter(func(s string) bool { return len(s) > 3 })\n    fmt.Println(long.Join(", ")) // hello, world, great\n\n    temp := Celsius(100)\n    fmt.Printf("%.1f C = %.1f F\\n\", temp, temp.ToFahrenheit())\n}`,
        description: 'Methods can be defined on any named type, not just structs. A named slice type can have methods like Join and Filter. A named numeric type like Celsius can have conversion methods. The type must be declared in your package.',
      },
      {
        name: 'Method values and expressions',
        code: `package main\n\nimport (\n    "fmt"\n    "strings"\n)\n\ntype Logger struct {\n    prefix string\n}\n\nfunc (l Logger) Log(msg string) {\n    fmt.Printf("[%s] %s\\n", l.prefix, msg)\n}\n\nfunc main() {\n    logger := Logger{prefix: "APP"}\n\n    // Method value: bound to specific receiver\n    logFn := logger.Log\n    logFn("started")       // [APP] started\n    logFn("running")       // [APP] running\n\n    // Method expression: takes receiver as first arg\n    logExpr := Logger.Log\n    logExpr(Logger{prefix: "DB"}, "connected") // [DB] connected\n\n    // Useful for passing methods as callbacks\n    messages := []string{"one", "two", "three"}\n    apply(messages, strings.ToUpper, func(s string) {\n        logFn(s)\n    })\n}\n\nfunc apply(items []string, transform func(string) string, action func(string)) {\n    for _, item := range items {\n        action(transform(item))\n    }\n}`,
        description: 'Method values bind a method to a specific receiver, creating a function you can pass around. Method expressions create a function with the receiver as the first parameter. Both enable functional patterns with methods.',
      },
    ],

    bestPractices: [
      'Be consistent with receiver types: if any method on a type has a pointer receiver, all methods should use pointer receivers. Mixing value and pointer receivers makes the method set confusing and can cause interface satisfaction surprises.',
      'Use pointer receivers when the method modifies the receiver, when the struct is large (avoid copying), or when you need consistency with other methods that use pointer receivers.',
      'Use value receivers when the method does not modify the receiver and the type is small (like a time.Time or a small struct). This makes the method safe to call concurrently without locks.',
      'Name receivers with short, consistent abbreviations (1-2 letters). Use the first letter(s) of the type: "func (s Server)" not "func (server Server)" or "func (this Server)". Never use "self" or "this".',
      'Do not define methods on pointer types: "func (p *T) Method()" is correct, but "type P = *T; func (p P) Method()" does not work. Methods are defined on the base type, not on the pointer type directly.',
      'Use methods to implement the Stringer interface (String() string) for custom types so they print nicely with fmt.Println and %v. This is Go\'s equivalent of toString().',
      'Prefer methods over functions when the function is intrinsically tied to the type. Use standalone functions when the operation is not tied to a specific type or when it takes multiple types as equally important arguments.',
      'When a method returns a modified copy (like time.Time.Add), document this clearly. The method should use a value receiver and return the new value, not modify in place.',
    ],

    mistakes: [
      'Defining a method with a value receiver that attempts to modify the receiver — "func (s Server) SetPort(p int) { s.Port = p }" modifies a copy and the change is lost. Use a pointer receiver: "func (s *Server) SetPort(p int)".',
      'Storing a value type in an interface when the type has pointer receiver methods — "var h http.Handler = MyHandler{}" does not compile if ServeHTTP has a pointer receiver. Use "var h http.Handler = &MyHandler{}".',
      'Using long receiver names like "server" or "this" — Go convention uses short abbreviations (s, srv). Long receiver names read poorly and violate community style guides.',
      'Defining methods on built-in types — "func (i int) Double() int" does not compile. You must create a named type: "type MyInt int; func (i MyInt) Double() MyInt".',
      'Defining methods on types from other packages — "func (t time.Time) CustomFormat() string" does not compile. You must wrap the type: "type MyTime struct { time.Time }; func (t MyTime) CustomFormat() string".',
      'Confusing method values with method calls — "callback := obj.Method" stores a bound method value. "callback := obj.Method()" calls the method and stores its return value. The missing parentheses have very different meanings.',
      'Forgetting that nil pointer receivers are valid — a method with a pointer receiver can be called on a nil pointer. The method should check for nil: "func (s *Server) Port() int { if s == nil { return 0 }; return s.port }".',
      'Not understanding auto-dereferencing limits — Go auto-dereferences for direct method calls (v.Method() works even if Method has a pointer receiver), but NOT for interface assignments. This inconsistency trips up many developers.',
    ],
  },

  'interfaces': {
    explanation: `Interfaces are Go's secret superpower. Think of an interface like an electrical outlet -- it doesn't care *what* you plug in, as long as the prongs fit. Any type that has the right methods automatically satisfies the interface. No \`implements\` keyword, no ceremony, no paperwork.

## Implicit Satisfaction

This is what makes Go interfaces magical: a type in package A can satisfy an interface in package B **without either package knowing about the other**. Just implement the methods, and you're in. This enables incredible decoupling between packages.

## Small Interfaces Win

The best Go interfaces are *tiny*. Look at the standard library's greatest hits:

- \`io.Reader\` -- just one method: \`Read(p []byte) (n int, err error)\`
- \`fmt.Stringer\` -- just \`String() string\`
- \`error\` -- just \`Error() string\`

These small interfaces compose into bigger ones: \`io.ReadWriter\` embeds both \`io.Reader\` and \`io.Writer\`. This is **composition over inheritance**, and it's a core Go philosophy.

> As the Go proverb says: *"The bigger the interface, the weaker the abstraction."*

## The Empty Interface (\`any\`)

\`interface{}\` (aliased as \`any\` since Go 1.18) has zero methods, so *every* type satisfies it. It's how \`fmt.Println\` accepts anything. But use it sparingly -- every \`any\` is a spot where the compiler can't help you catch type errors.

## Type Assertions and Type Switches

Need to get the concrete type back out of an interface? Use a **type assertion**:

- \`v.(string)\` -- panics if wrong (use with caution!)
- \`v, ok := v.(string)\` -- safe version with boolean check
- \`switch v := i.(type)\` -- **type switch** for branching on multiple possible types

## The Nil Interface Trap

This is Go's most infamous gotcha. An interface is \`nil\` only when *both* its type info and data pointer are nil. An interface holding a nil pointer of a concrete type is **NOT nil** -- the type information is still set. This bites people constantly with error interfaces.

## Interface Composition

Compose interfaces by embedding smaller ones:
\`type ReadWriteCloser interface { io.Reader; io.Writer; io.Closer }\`

This is how Go builds complex contracts from simple, reusable pieces.

## Type Constraints (Go 1.18+)

Since Go 1.18, interfaces can also express **type constraints** for generics using union syntax (\`int | float64\`) and the \`~\` operator for underlying types. These constraint interfaces are used with generics and can't be used as regular interface values.`,

    realWorld: [
      {
        title: 'Dependency injection for testing',
        description: 'Production Go services define interfaces for external dependencies like databases, caches, and API clients. A UserStore interface with FindByID, Create, and Delete methods is implemented by a PostgresUserStore for production and a MockUserStore for tests. The service accepts the interface, not the concrete type. This lets you test business logic with in-memory mocks that return predictable data, without needing a running database.',
      },
      {
        title: 'io.Reader/io.Writer for composable I/O',
        description: 'The io.Reader and io.Writer interfaces are used throughout Go for composable I/O. An HTTP response body is an io.Reader. A file is both an io.Reader and io.Writer. A gzip compressor wraps an io.Writer. You can chain them: write JSON to a gzip writer that wraps a buffered writer that wraps an HTTP response. Each layer only knows about the interface it wraps, not the concrete types. This composability is possible because all I/O in Go speaks the same interface language.',
      },
      {
        title: 'Plugin architectures',
        description: 'Applications like Terraform, Consul, and Prometheus use interfaces to define plugin contracts. A MetricsExporter interface might require Export(metrics []Metric) error. Different implementations send metrics to Prometheus, Datadog, CloudWatch, or a file. New exporters can be added without modifying the core application. The interface acts as the contract between the application core and its extensions.',
      },
    ],

    patterns: [
      {
        name: 'Implicit interface satisfaction',
        code: `package main\n\nimport (\n    "fmt"\n    "math"\n)\n\ntype Shape interface {\n    Area() float64\n    Perimeter() float64\n}\n\ntype Circle struct {\n    Radius float64\n}\n\nfunc (c Circle) Area() float64 {\n    return math.Pi * c.Radius * c.Radius\n}\n\nfunc (c Circle) Perimeter() float64 {\n    return 2 * math.Pi * c.Radius\n}\n\ntype Rectangle struct {\n    Width, Height float64\n}\n\nfunc (r Rectangle) Area() float64 {\n    return r.Width * r.Height\n}\n\nfunc (r Rectangle) Perimeter() float64 {\n    return 2 * (r.Width + r.Height)\n}\n\nfunc printShape(s Shape) {\n    fmt.Printf("Area: %.2f, Perimeter: %.2f\\n", s.Area(), s.Perimeter())\n}\n\nfunc main() {\n    printShape(Circle{Radius: 5})\n    printShape(Rectangle{Width: 4, Height: 6})\n}`,
        description: 'Circle and Rectangle both satisfy the Shape interface simply by having the right methods. No "implements" declaration needed. The printShape function works with any type that has Area() and Perimeter() methods.',
      },
      {
        name: 'Type assertions and type switches',
        code: `package main\n\nimport "fmt"\n\ntype Animal interface {\n    Speak() string\n}\n\ntype Dog struct{ Name string }\nfunc (d Dog) Speak() string { return "Woof!" }\nfunc (d Dog) Fetch() string { return d.Name + " fetches the ball" }\n\ntype Cat struct{ Name string }\nfunc (c Cat) Speak() string { return "Meow!" }\nfunc (c Cat) Purr() string  { return c.Name + " purrs" }\n\nfunc describe(a Animal) {\n    fmt.Println(a.Speak())\n\n    // Type switch\n    switch v := a.(type) {\n    case Dog:\n        fmt.Println(v.Fetch())\n    case Cat:\n        fmt.Println(v.Purr())\n    default:\n        fmt.Printf("Unknown animal: %T\\n", v)\n    }\n}\n\nfunc main() {\n    describe(Dog{Name: "Rex"})\n    describe(Cat{Name: "Whiskers"})\n\n    // Type assertion with ok check\n    var a Animal = Dog{Name: "Buddy"}\n    if dog, ok := a.(Dog); ok {\n        fmt.Println("It is a dog named", dog.Name)\n    }\n}`,
        description: 'Type assertions extract the concrete type from an interface. Use the comma-ok form to safely check. Type switches branch on the concrete type and are cleaner than chained type assertions.',
      },
      {
        name: 'Interface composition (embedding)',
        code: `package main\n\nimport "fmt"\n\ntype Reader interface {\n    Read(p []byte) (n int, err error)\n}\n\ntype Writer interface {\n    Write(p []byte) (n int, err error)\n}\n\ntype Closer interface {\n    Close() error\n}\n\n// Composed interface\ntype ReadWriteCloser interface {\n    Reader\n    Writer\n    Closer\n}\n\ntype Connection struct {\n    addr string\n}\n\nfunc (c *Connection) Read(p []byte) (int, error) {\n    fmt.Println("Reading from", c.addr)\n    return len(p), nil\n}\n\nfunc (c *Connection) Write(p []byte) (int, error) {\n    fmt.Println("Writing to", c.addr)\n    return len(p), nil\n}\n\nfunc (c *Connection) Close() error {\n    fmt.Println("Closing", c.addr)\n    return nil\n}\n\nfunc process(rwc ReadWriteCloser) {\n    rwc.Write([]byte("hello"))\n    buf := make([]byte, 5)\n    rwc.Read(buf)\n    rwc.Close()\n}\n\nfunc main() {\n    conn := &Connection{addr: "localhost:8080"}\n    process(conn)\n}`,
        description: 'Interfaces compose by embedding other interfaces. ReadWriteCloser requires all methods from Reader, Writer, and Closer. This matches the Go standard library design where small interfaces combine into larger ones.',
      },
      {
        name: 'The nil interface trap',
        code: `package main\n\nimport "fmt"\n\ntype MyError struct {\n    Code int\n    Msg  string\n}\n\nfunc (e *MyError) Error() string {\n    return fmt.Sprintf("error %d: %s", e.Code, e.Msg)\n}\n\nfunc doWork(fail bool) error {\n    var err *MyError // nil pointer of type *MyError\n    if fail {\n        err = &MyError{Code: 500, Msg: "internal error"}\n    }\n    return err // BUG: returns non-nil interface holding nil pointer\n}\n\nfunc doWorkFixed(fail bool) error {\n    if fail {\n        return &MyError{Code: 500, Msg: "internal error"}\n    }\n    return nil // correct: return bare nil for no error\n}\n\nfunc main() {\n    err := doWork(false)\n    fmt.Println(err == nil)   // false! interface has type info\n    fmt.Println(err)          // <nil> (prints nil but is not nil)\n\n    err = doWorkFixed(false)\n    fmt.Println(err == nil)   // true\n}`,
        description: 'A non-nil interface holding a nil pointer is NOT nil. The interface has type information even though the data is nil. Always return bare nil for the zero error case, not a typed nil pointer. This is one of the most common Go pitfalls.',
      },
      {
        name: 'Compile-time interface checks',
        code: `package main\n\nimport "fmt"\n\ntype Validator interface {\n    Validate() error\n}\n\ntype Email struct {\n    Address string\n}\n\nfunc (e Email) Validate() error {\n    if e.Address == "" {\n        return fmt.Errorf("email address is required")\n    }\n    return nil\n}\n\n// Compile-time check: ensure Email implements Validator\nvar _ Validator = Email{}\n// For pointer receivers, use:\n// var _ Validator = (*Email)(nil)\n\nfunc main() {\n    e := Email{Address: "user@example.com"}\n    if err := e.Validate(); err != nil {\n        fmt.Println("Invalid:", err)\n        return\n    }\n    fmt.Println("Valid email:", e.Address)\n}`,
        description: 'The "var _ Interface = Type{}" pattern is a compile-time assertion that a type satisfies an interface. If you remove a method, the code will not compile. This is useful in large codebases where interface satisfaction might accidentally break during refactoring.',
      },
      {
        name: 'Accept interfaces, return structs',
        code: `package main\n\nimport (\n    "fmt"\n    "io"\n    "strings"\n)\n\n// Accept the narrow io.Reader interface, not *os.File\nfunc countWords(r io.Reader) (int, error) {\n    data, err := io.ReadAll(r)\n    if err != nil {\n        return 0, fmt.Errorf("reading input: %w", err)\n    }\n    words := strings.Fields(string(data))\n    return len(words), nil\n}\n\nfunc main() {\n    // Works with any io.Reader: files, HTTP bodies, strings...\n    r := strings.NewReader("Hello World from Go")\n    count, err := countWords(r)\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("Word count:", count) // 4\n}`,
        description: 'By accepting io.Reader instead of *os.File, the function works with files, HTTP response bodies, strings, byte buffers, gzip decoders, or any other type that implements Read. This is the Go principle of accepting interfaces and returning concrete types.',
      },
    ],

    bestPractices: [
      'Keep interfaces small — one or two methods is ideal. The Go standard library proves this: io.Reader (1 method), error (1 method), fmt.Stringer (1 method). Small interfaces are easier to implement and compose.',
      'Define interfaces where they are used, not where they are implemented. If package "service" needs a UserStore, define the UserStore interface in "service", not in "storage". This avoids coupling the consumer to the producer.',
      'Use the "Accept interfaces, return structs" principle. Functions should accept the narrowest interface that satisfies their needs and return concrete types. This maximizes flexibility for callers and clarity for implementors.',
      'Add compile-time interface satisfaction checks: var _ Interface = (*Type)(nil). This catches accidental breakage during refactoring and serves as documentation that the type intentionally implements the interface.',
      'Use the empty interface (any) sparingly. Every use of any is a place where the compiler cannot help you. Prefer generics (Go 1.18+) when you need type-flexible code with type safety.',
      'Always return bare nil (not a typed nil pointer) for interface return types when there is no error. "return nil" is correct; "var err *MyError; return err" is a bug.',
      'Use type switches over chains of type assertions. A type switch is more readable and handles the default case explicitly. It also enables the compiler to check exhaustiveness with linters.',
      'Compose interfaces from smaller ones using embedding rather than defining large monolithic interfaces. This follows the Go proverb: "The bigger the interface, the weaker the abstraction."',
      'Name single-method interfaces with an -er suffix: Reader, Writer, Closer, Stringer, Formatter. This convention is established throughout the standard library.',
      'Do not add methods to an interface "just in case." Every method in an interface is a burden on every implementation. Wait until you have a concrete need before adding methods.',
      'Use the Stringer interface (String() string) for custom types that need readable representation. This is called automatically by fmt functions and improves debugging output.',
      'Prefer interface types in struct fields when the field represents a dependency. type Server struct { store UserStore } makes it clear that Server depends on the UserStore behavior, not a specific implementation.',
    ],

    mistakes: [
      'Comparing an interface to nil when it holds a typed nil pointer — an interface with type information is not nil even if the underlying value is nil. This is Go\'s most notorious gotcha. Always return untyped nil for no-error cases.',
      'Defining interfaces on the implementation side — if package "postgres" defines a UserStore interface and "service" imports it, the packages are coupled. Define the interface in "service" so it does not depend on "postgres".',
      'Creating large "god interfaces" with many methods — an interface with 10+ methods is nearly impossible to mock, test, or provide alternative implementations for. Split into smaller, focused interfaces.',
      'Forcing explicit interface declarations — writing "type Dog struct implements Animal" is not Go. Interfaces are satisfied implicitly. If Dog has all the methods of Animal, it satisfies Animal automatically.',
      'Using type assertions without the ok check — "v := i.(string)" panics if i does not hold a string. Always use "v, ok := i.(string)" in production code unless you are absolutely certain of the type.',
      'Storing value types in interfaces when pointer receiver methods are needed — if ServeHTTP has a pointer receiver, you must store *MyHandler in the interface, not MyHandler. The compiler error message for this is famously confusing.',
      'Overusing the empty interface (any/interface{}) — passing everything as any defeats Go\'s type system. Use generics for type-flexible code, and reserve any for truly dynamic cases like JSON unmarshaling.',
      'Using interfaces for performance-sensitive code without considering the overhead — interface method calls involve an indirect function call (virtual dispatch). In tight loops, this can be measurably slower than direct calls. Profile before optimizing.',
      'Not implementing the error interface correctly — the Error() method must be defined on the pointer receiver if the error type has pointer receiver methods. A value receiver Error() on a type with pointer receiver methods creates an incomplete method set.',
      'Embedding interfaces in structs without understanding the implications — a struct that embeds an interface gets all the interface methods promoted, but calling them on a zero-value struct panics because the embedded interface is nil.',
    ],
  },
};
