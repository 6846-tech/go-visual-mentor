export default {
  'hello-world': {
    explanation: `Every Go journey starts with three magic words: \`package main\`. Let's break down what makes a Go program tick.

## The \`package main\` Declaration

Every Go file starts with a **package declaration**, and for programs you want to actually *run*, it must be \`package main\`. Think of it as putting a "front door" on your code — without it, you've built a library (useful, but nobody can walk in and start things up).

## The \`func main()\` Entry Point

\`func main()\` is where your program comes to life. When you run a Go binary, the runtime sets up garbage collection, fires up the goroutine scheduler, and then calls \`main.main()\`. It's the ignition key.

- It takes **no arguments** (unlike C or Java — use \`os.Args\` for command-line args instead)
- It returns **no values** (use \`os.Exit()\` if you need a non-zero exit code)

## Imports: Bringing in the Toolbox

The \`import\` statement pulls in external packages. The \`fmt\` package (short for "format") is your go-to for printing things. \`fmt.Println\` writes to standard output with a trailing newline.

Here's a fun one: Go is *strict* about imports. If you import a package and don't use it, your code **won't compile**. No warnings, no mercy. It keeps codebases clean, and tools like \`goimports\` handle the bookkeeping for you automatically.

## A Few Go Quirks Worth Knowing

- Go source files are **UTF-8** by default, and identifiers can even contain Unicode letters
- Opening braces **must** go on the same line as \`func\`, \`if\`, \`for\`, etc. — this isn't a style preference, it's baked into the grammar (Go uses automatic semicolon insertion, so a brace on a new line is a syntax error)

## Running Your Code

- **\`go run main.go\`** — compiles to a temp binary and runs it immediately (great for development)
- **\`go build\`** — produces a standalone binary with zero external dependencies (great for production — no runtime installation needed on the target machine)

> Think of \`go run\` as a test drive and \`go build\` as rolling it off the assembly line.`,

    realWorld: [
      {
        title: 'CLI tool entry point',
        description: 'Every production Go service and CLI tool starts with package main and func main(). In real codebases, main() is typically kept thin — it parses configuration, initializes dependencies (database connections, loggers, HTTP clients), and then delegates to a run() function or starts a server. This separation makes the application testable since you cannot call main() from tests, but you can call run(cfg) with mock configuration.',
      },
      {
        title: 'Multi-binary repository',
        description: 'Large Go projects often contain multiple executables. The convention is to place each one in cmd/<name>/main.go, each with its own package main. For example, a project might have cmd/server/main.go, cmd/migrate/main.go, and cmd/worker/main.go. The shared business logic lives in internal/ packages imported by each binary. The "go build ./cmd/server" command builds just that one entry point.',
      },
    ],

    patterns: [
      {
        name: 'Minimal Hello World',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("hello world")\n}`,
        description: 'The simplest valid Go program. Package main, a single import, and func main() printing to stdout. This compiles to a self-contained binary.',
      },
      {
        name: 'Production main() with run pattern',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    if err := run(); err != nil {\n        fmt.Fprintf(os.Stderr, "error: %v\\n", err)\n        os.Exit(1)\n    }\n}\n\nfunc run() error {\n    fmt.Println("application starting")\n    // Initialize config, DB, server, etc.\n    return nil\n}`,
        description: 'The run() pattern keeps main() thin and makes your application logic testable. The run function returns an error that main handles by printing to stderr and exiting with a non-zero code. This is the idiomatic way to structure production Go applications.',
      },
      {
        name: 'Multiple imports with grouped syntax',
        code: `package main\n\nimport (\n    "fmt"\n    "math"\n    "strings"\n)\n\nfunc main() {\n    fmt.Println(strings.ToUpper("hello"))\n    fmt.Println(math.Pi)\n}`,
        description: 'When importing multiple packages, use the parenthesized (grouped) import syntax. By convention, standard library imports come first, followed by a blank line, then third-party imports, then another blank line, then internal project imports. The goimports tool enforces this automatically.',
      },
      {
        name: 'Print formatting variants',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    name := "Go"\n    version := 1.22\n    fmt.Println("Hello", name)              // space-separated, trailing newline\n    fmt.Printf("Version: %.2f\\n", version)  // formatted, no auto-newline\n    fmt.Print("No newline added")            // raw, no newline\n    s := fmt.Sprintf("Formatted: %s", name) // returns string, no I/O\n    fmt.Println(s)\n}`,
        description: 'The fmt package offers Println (auto-newline, space-separated), Printf (format verbs, no auto-newline), Print (no formatting, no newline), and Sprintf (format to string without printing). Printf and Sprintf use format verbs like %s (string), %d (integer), %f (float), %v (default format), and %T (type name).',
      },
    ],

    bestPractices: [
      'Keep func main() short and focused on wiring — parse config, build dependencies, call a run() or start() function. This makes your application logic independently testable since main() itself cannot be called from test code.',
      'Use grouped imports with standard library packages first, then third-party, then internal packages separated by blank lines. Let goimports manage this automatically by integrating it into your editor save hook.',
      'Always handle the error case in main(). Use os.Exit(1) for non-zero exit codes rather than log.Fatal() in library code, as log.Fatal calls os.Exit(1) internally and prevents deferred functions from running.',
      'Use fmt.Fprintf(os.Stderr, ...) for error messages rather than fmt.Println, so error output goes to stderr and normal output goes to stdout. This allows proper Unix pipeline composition.',
      'Name your source file main.go for single-file programs, but in larger projects, organize your main package across multiple files if needed — all files in the same directory with package main will be compiled together.',
      'Use "go build" for production binaries rather than "go run". The build command produces an optimized, statically-linked binary that can be deployed without the Go toolchain installed.',
      'Include a //go:generate directive or build version information using ldflags: go build -ldflags="-X main.version=1.0.0" to embed build metadata in your binary.',
    ],

    mistakes: [
      'Forgetting "package main" — a Go file with any other package name will compile as a library, not an executable. You will get "cannot run non-main package" if you try go run on it.',
      'Importing a package and not using it — Go treats unused imports as compile errors, not warnings. Use the blank identifier (_ "package") only during debugging, and rely on goimports to clean up unused imports automatically.',
      'Putting opening braces on the next line — Go uses automatic semicolon insertion, so a brace on a new line causes a syntax error. The opening brace must be on the same line as func, if, for, etc. This is enforced by the language grammar, not just convention.',
      'Using fmt.Println for formatted output — Println does not support format verbs like %d or %s. Use fmt.Printf for formatted output. Calling fmt.Println("count: %d", 5) will literally print "count: %d 5" instead of "count: 5".',
      'Calling os.Exit() without letting deferred functions run — os.Exit terminates immediately. If you have deferred cleanup (closing files, flushing buffers), use the run() pattern so deferred functions in run() execute before main() calls os.Exit.',
      'Assuming main() receives command-line arguments as parameters — unlike C or Java, Go\'s main takes no parameters. Access command-line arguments via os.Args (a string slice) or use the flag package for structured argument parsing.',
      'Circular imports — Go does not allow circular dependencies between packages. If package A imports package B, package B cannot import package A. This is caught at compile time and requires restructuring your code, often by extracting a shared interface package.',
      'Writing Go code in a file outside any package — every .go file must start with a package declaration. There is no concept of a "script" file without a package.',
    ],
  },

  'values': {
    explanation: `Go gives you four fundamental building blocks for data, and the compiler makes sure you never accidentally mix them up. Let's meet the family.

## Strings: Your Text Type

**Strings** are immutable sequences of bytes, usually holding UTF-8 text. You get two flavors:

- **Double quotes** (\`"hello\\n"\`) — interpreted strings that process escape sequences
- **Backticks** (\\\`raw string\\\`) — raw strings that preserve everything literally, newlines and all

Concatenation uses \`+\`, and \`len()\` returns the **byte count**, not the character count. This matters with emoji and Unicode — if you need the actual character count, use \`utf8.RuneCountInString()\`.

## Integers: Whole Numbers with Options

Go has a buffet of integer types: \`int8\`, \`int16\`, \`int32\`, \`int64\` (signed) and \`uint8\`, \`uint16\`, \`uint32\`, \`uint64\` (unsigned). But for everyday code, just use plain \`int\` — it's 64-bit on modern systems and the idiomatic choice.

- \`byte\` is an alias for \`uint8\` (handy for raw data)
- \`rune\` is an alias for \`int32\` (represents a Unicode code point)

> Integer overflow in Go is well-defined, not undefined behavior like in C. But it *is* silent — no panics, no warnings. So keep an eye on your bounds!

## Floats: Decimal Numbers

Go offers \`float32\` and \`float64\`. The default for float literals is \`float64\`, and that's what the entire \`math\` package expects. Stick with \`float64\` unless you have a good reason not to.

Here's the kicker: Go has **no implicit numeric conversions**. You can't assign an \`int\` to a \`float64\` without an explicit cast. It feels strict at first, but it prevents a whole category of sneaky precision-loss bugs.

## Booleans: True or False, No In-Between

The \`bool\` type has exactly two values: \`true\` and \`false\`. Logical operators are \`&&\` (AND), \`||\` (OR), and \`!\` (NOT).

Coming from Python or JavaScript? Heads up — there's **no truthiness** in Go. You can't write \`if myString\` or \`if count\`. It must be \`if myString != ""\` or \`if count != 0\`. Go makes you say exactly what you mean.

## The Big Picture

Every value in Go has a concrete type known at **compile time**. The compiler enforces type safety so aggressively that you can't even add an \`int32\` to an \`int64\` without converting one first. It's like a strict but fair referee — annoying in the moment, lifesaving in production.`,

    realWorld: [
      {
        title: 'API response construction',
        description: 'When building REST or gRPC APIs, you constantly work with basic value types to construct response payloads. A user profile response might combine strings (name, email), integers (age, follower count), floats (account balance, rating), and booleans (is_verified, is_active). Go\'s strict typing catches mismatches at compile time — if your database returns an int64 for a user ID but your JSON struct field is int, the compiler forces you to handle the conversion explicitly.',
      },
      {
        title: 'Configuration parsing and validation',
        description: 'Production services parse configuration from environment variables (always strings) into typed values. A config loader must convert string "8080" to int for a port, "true" to bool for a feature flag, and "0.95" to float64 for a percentile threshold. Functions like strconv.Atoi, strconv.ParseBool, and strconv.ParseFloat handle these conversions with explicit error returns, preventing silent misconfigurations that could cause production incidents.',
      },
    ],

    patterns: [
      {
        name: 'Basic value types and operations',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    // Strings\n    greeting := "hello"\n    language := "go"\n    fmt.Println(greeting + " " + language) // concatenation\n\n    // Integers\n    sum := 1 + 1\n    diff := 10 - 3\n    product := 4 * 5\n    quotient := 15 / 4   // integer division: 3 (truncated)\n    remainder := 15 % 4  // modulo: 3\n    fmt.Println(sum, diff, product, quotient, remainder)\n\n    // Floats\n    precise := 7.0 / 3.0 // float64 division: 2.3333...\n    fmt.Printf("%.4f\\n", precise)\n\n    // Booleans\n    fmt.Println(true && false) // false\n    fmt.Println(true || false) // true\n    fmt.Println(!true)         // false\n}`,
        description: 'Demonstrates Go\'s four fundamental value types with their common operations. Note that integer division truncates (15/4 = 3, not 3.75) and float division preserves decimals.',
      },
      {
        name: 'Type conversions between value types',
        code: `package main\n\nimport (\n    "fmt"\n    "strconv"\n)\n\nfunc main() {\n    // Numeric conversions (explicit only)\n    i := 42\n    f := float64(i)       // int to float64\n    u := uint(i)          // int to uint\n    fmt.Println(i, f, u)\n\n    // String to number\n    n, err := strconv.Atoi("123")\n    if err != nil {\n        fmt.Println("parse error:", err)\n        return\n    }\n    fmt.Println(n + 1) // 124\n\n    // Number to string\n    s := strconv.Itoa(456)\n    fmt.Println("value: " + s)\n\n    // Float parsing\n    pi, err := strconv.ParseFloat("3.14159", 64)\n    if err != nil {\n        fmt.Println("parse error:", err)\n        return\n    }\n    fmt.Printf("pi = %.2f\\n", pi)\n}`,
        description: 'Go requires explicit type conversions between all numeric types. The strconv package handles string-to-number and number-to-string conversions, always returning an error for invalid input rather than silently producing a zero value.',
      },
      {
        name: 'String operations and raw strings',
        code: `package main\n\nimport (\n    "fmt"\n    "strings"\n)\n\nfunc main() {\n    // Interpreted vs raw string literals\n    interpreted := "line1\\nline2\\ttabbed"\n    raw := ` + "`" + `line1\nline2\ttabbed` + "`" + `  // backslashes are literal\n    fmt.Println(interpreted)\n    fmt.Println(raw)\n\n    // String length: bytes vs runes\n    s := "Hello, world!"\n    emoji := "Go is fun!"\n    fmt.Println(len(s))     // 14 bytes\n    fmt.Println(len(emoji)) // byte count\n\n    // Common string operations\n    fmt.Println(strings.Contains(s, "world"))   // true\n    fmt.Println(strings.ToUpper(s))              // HELLO, WORLD!\n    fmt.Println(strings.Split("a,b,c", ","))     // [a b c]\n    fmt.Println(strings.TrimSpace("  hi  "))     // "hi"\n}`,
        description: 'Go distinguishes interpreted strings (double quotes, processes escape sequences) from raw strings (backticks, preserves everything literally). The strings package provides common operations. Remember that len() returns byte count, not character count.',
      },
      {
        name: 'Comparison and equality',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    // Value comparison\n    fmt.Println(1 == 1)     // true\n    fmt.Println(1 != 2)     // true\n    fmt.Println(1 < 2)      // true\n    fmt.Println("a" < "b")  // true (lexicographic)\n\n    // Boolean expressions\n    age := 25\n    hasLicense := true\n    canDrive := age >= 16 && hasLicense\n    fmt.Println("can drive:", canDrive) // true\n\n    // String equality (case-sensitive)\n    fmt.Println("Go" == "go")                        // false\n    fmt.Println(strings.EqualFold("Go", "go"))        // requires strings import\n}`,
        description: 'Go supports standard comparison operators for all basic types. Strings are compared lexicographically. Boolean expressions use short-circuit evaluation — in a && b, b is not evaluated if a is false.',
      },
    ],

    bestPractices: [
      'Use float64 over float32 unless you have a specific memory constraint — float64 is the default type for floating-point literals and all math package functions expect float64.',
      'Use plain "int" for most integer work rather than specifying int32 or int64 explicitly. Reserve sized integers for binary protocols, file formats, or when interfacing with external systems that require specific widths.',
      'Always check errors from strconv parsing functions — strconv.Atoi("abc") returns (0, error), and ignoring the error leads to silent bugs where invalid input produces zero values.',
      'Use strings.Builder for constructing strings in loops instead of repeated + concatenation. String concatenation with + creates a new string each time, leading to O(n^2) performance for n concatenations.',
      'Prefer raw string literals (backticks) for regular expressions, file paths on Windows, multi-line strings, and any content with many backslashes to avoid escape-sequence clutter.',
      'Remember that len() on a string returns byte count, not character count. For Unicode-aware length, use utf8.RuneCountInString(). For iterating over characters, use range which automatically decodes UTF-8 into runes.',
      'Use fmt.Sprintf to construct strings with embedded values rather than manual + concatenation. It is cleaner and less error-prone: fmt.Sprintf("user %s has %d points", name, score).',
      'Do not compare floating-point numbers with == for equality. Due to floating-point representation, 0.1 + 0.2 != 0.3. Instead, check if the absolute difference is smaller than a small epsilon value.',
    ],

    mistakes: [
      'Mixing numeric types without conversion — "var x int = 5; var y float64 = x" will not compile. Go requires explicit conversion: "var y float64 = float64(x)". This strictness prevents subtle precision-loss bugs.',
      'Using integer division and expecting a float result — "7 / 2" evaluates to 3 (integer truncation), not 3.5. At least one operand must be a float: "7.0 / 2.0" or "float64(7) / float64(2)".',
      'Treating strings as mutable — strings in Go are immutable. You cannot do s[0] = \'H\'. To modify a string, convert it to a []byte or []rune slice, modify the slice, and convert back.',
      'Using len() on Unicode strings and expecting character count — len("cafe\\u0301") returns the byte count, not the visible character count. A string with emoji or accented characters will have a higher byte count than character count.',
      'Trying to use truthiness like Python or JavaScript — "if myString" or "if count" will not compile in Go. You must be explicit: "if myString != """ or "if count != 0". Go has no concept of truthy/falsy values.',
      'Concatenating strings with numbers directly — "age: " + 25 will not compile. You must convert: "age: " + strconv.Itoa(25) or use fmt.Sprintf("age: %d", 25).',
      'Ignoring integer overflow — adding 1 to the maximum value of an int8 (127) wraps to -128 silently. Go does not panic on integer overflow for performance reasons. Use math.MaxInt8 and similar constants to guard against overflow in critical calculations.',
      'Comparing different numeric types — "var a int32 = 5; var b int64 = 5; fmt.Println(a == b)" will not compile. You must convert one type to match the other before comparison.',
    ],
  },

  'variables': {
    explanation: `Go gives you two ways to create variables: the formal \`var\` keyword and the snappy \`:=\` shorthand. Knowing when to reach for each one is a core part of writing Go that *feels* right.

## The \`var\` Keyword: The Full Declaration

\`var\` is the verbose, explicit way to declare variables. It works everywhere — inside functions *and* at the package level.

- \`var name string\` — declares with the **zero value** (empty string)
- \`var name string = "Alice"\` — explicit type + initial value
- \`var name = "Alice"\` — type inferred from the value

You can also group them in a block: \`var ( name string; age int; active bool )\`

## The \`:=\` Operator: Short, Sweet, and Everywhere

The \`:=\` operator is the workhorse of Go functions. It declares *and* assigns in one shot: \`name := "Alice"\` creates a string variable, no type annotation needed.

The catch? It **only works inside functions** — never at package level. Think of it as the casual version of \`var\`: great for local work, not allowed in the lobby.

## Zero Values: Go's Safety Net

This is one of Go's best design decisions. Every type has a **well-defined zero value**:

- \`0\` for numbers, \`false\` for bools, \`""\` for strings
- \`nil\` for pointers, slices, maps, channels, interfaces, and functions

There's no "undefined" or "uninitialized memory" in safe Go code. Every variable starts with a known value. It's like every seat at the table has a placemat already set.

## Type Inference

Both \`var\` and \`:=\` can infer types. When you write \`x := 42\`, Go infers \`int\`. When you write \`y := 3.14\`, Go infers \`float64\`. Integer literals always become \`int\`, float literals always become \`float64\` — no surprises.

## Variable Shadowing: The Sneaky Gotcha

If you use \`:=\` inside an inner scope (like an \`if\` block) with the same variable name as an outer scope, you create a **brand-new variable** that *shadows* the outer one. The outer variable stays untouched, which is almost never what you wanted.

> This is especially treacherous with \`err\` variables in error-handling chains. Use \`go vet -shadow\` or a linter to catch these before they bite you.

## The \`result, err :=\` Pattern

The line \`result, err := someFunction()\` might be the most-written line in all of Go. When you reuse \`:=\` with a variable that already exists (like \`err\`), Go is smart about it — it reassigns the existing variable as long as **at least one** variable on the left side is new. Handy!`,

    realWorld: [
      {
        title: 'Service initialization and configuration',
        description: 'In production services, var declarations at the package level define loggers, configuration defaults, and singleton instances. Inside main() or initialization functions, := is used extensively to capture return values from config parsers, database connection constructors, and HTTP client builders. The zero-value property is leveraged deliberately — declaring "var srv http.Server" gives you a usable server struct with all fields at their zero values, which are sensible defaults.',
      },
      {
        title: 'Error handling chains',
        description: 'Real Go code frequently chains operations that return (value, error) pairs. Each call typically uses := to capture both values: "user, err := db.GetUser(id)" followed by "orders, err := db.GetOrders(user.ID)". The second := is valid because "orders" is new even though "err" already exists. This pattern appears hundreds of times in any production codebase and understanding := reassignment rules is essential.',
      },
    ],

    patterns: [
      {
        name: 'var vs := declaration styles',
        code: `package main\n\nimport "fmt"\n\n// Package-level: must use var (cannot use :=)\nvar appName = "myservice"\nvar version string // zero value: ""\n\nfunc main() {\n    // Short declaration (most common in functions)\n    name := "Alice"\n    age := 30\n    active := true\n\n    // Explicit var (useful when you want the zero value)\n    var count int       // 0\n    var message string  // ""\n    var ready bool      // false\n\n    // Explicit var with type (when type differs from literal)\n    var port int64 = 8080\n    var ratio float32 = 0.75\n\n    fmt.Println(name, age, active)\n    fmt.Println(count, message, ready)\n    fmt.Println(port, ratio)\n}`,
        description: 'Use := inside functions for concise declarations with inferred types. Use var when you want the zero value without assignment, when you need to specify a type that differs from the literal default, or at package level where := is not allowed.',
      },
      {
        name: 'Zero values in practice',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    var i int        // 0\n    var f float64    // 0.0\n    var b bool       // false\n    var s string     // "" (empty string)\n    var p *int       // nil\n    var sl []int     // nil (but usable with append)\n    var m map[string]int // nil (NOT safe to write to)\n\n    fmt.Printf("int: %d, float: %f, bool: %t\\n", i, f, b)\n    fmt.Printf("string: %q, pointer: %v\\n", s, p)\n    fmt.Printf("slice: %v (nil: %t)\\n", sl, sl == nil)\n    fmt.Printf("map: %v (nil: %t)\\n", m, m == nil)\n\n    // Nil slice is safe to append to\n    sl = append(sl, 1, 2, 3)\n    fmt.Println("after append:", sl)\n\n    // Nil map panics on write — must initialize first\n    m = make(map[string]int)\n    m["key"] = 42\n    fmt.Println("map:", m)\n}`,
        description: 'Go guarantees every variable is initialized to its zero value. This is a core safety feature. Note that nil slices are safe to append to but nil maps will panic on write — you must initialize maps with make() before writing.',
      },
      {
        name: 'Multiple assignment and := reassignment',
        code: `package main\n\nimport (\n    "fmt"\n    "strconv"\n)\n\nfunc main() {\n    // Multiple declaration\n    var x, y, z int = 1, 2, 3\n    fmt.Println(x, y, z)\n\n    // Multiple short declaration\n    a, b, c := "hello", 42, true\n    fmt.Println(a, b, c)\n\n    // := with partial reassignment (err is new, then reused)\n    val1, err := strconv.Atoi("123")\n    fmt.Println(val1, err)\n\n    // err already exists, but val2 is new — this is valid\n    val2, err := strconv.Atoi("456")\n    fmt.Println(val2, err)\n\n    // Swap values\n    x, y = y, x\n    fmt.Println("swapped:", x, y)\n}`,
        description: 'The := operator allows reassignment of existing variables as long as at least one variable on the left is new. This is essential for the err-handling pattern where err is reused across multiple function calls. Multiple assignment also enables clean value swaps without a temporary variable.',
      },
      {
        name: 'Variable shadowing pitfall',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    x := 10\n    fmt.Println("outer x:", x) // 10\n\n    if true {\n        // This creates a NEW x that shadows the outer x\n        x := 20\n        fmt.Println("inner x:", x) // 20\n    }\n\n    // Outer x is unchanged!\n    fmt.Println("outer x after if:", x) // still 10\n\n    // To modify the outer x, use = not :=\n    if true {\n        x = 30 // assignment, not declaration\n    }\n    fmt.Println("outer x after fix:", x) // 30\n}`,
        description: 'Variable shadowing occurs when := creates a new variable in an inner scope with the same name as an outer variable. The outer variable is untouched. This is a common bug source, especially with "err" variables. Use = (assignment) instead of := (declaration) when you intend to modify an existing variable.',
      },
      {
        name: 'Var block declarations',
        code: `package main\n\nimport "fmt"\n\nvar (\n    defaultHost    = "localhost"\n    defaultPort    = 8080\n    defaultTimeout = 30 // seconds\n    debug          = false\n)\n\nfunc main() {\n    fmt.Printf("Server: %s:%d (timeout=%ds, debug=%t)\\n",\n        defaultHost, defaultPort, defaultTimeout, debug)\n}`,
        description: 'Grouped var declarations using parentheses are idiomatic for related package-level variables. This pattern is common for configuration defaults, compile-time constants, and package-internal state. Alignment of the equals signs improves readability.',
      },
    ],

    bestPractices: [
      'Use := for most variable declarations inside functions — it is concise and idiomatic. Reserve "var" for cases where you want the zero value, need to specify a non-default type, or are declaring at package level.',
      'Declare variables as close to their first use as possible. Go style prefers small scopes. Do not declare all variables at the top of a function like in old C code.',
      'Rely on zero values deliberately rather than explicitly initializing to 0, "", or false. Idiomatic Go code uses "var buf bytes.Buffer" rather than "buf := bytes.Buffer{}" because the zero value of bytes.Buffer is a ready-to-use empty buffer.',
      'Use grouped var() blocks for related package-level declarations to visually communicate that these variables belong together.',
      'Be vigilant about variable shadowing, especially with "err" in nested if blocks. Use "go vet -shadow" or the golangci-lint shadow checker to catch these at development time.',
      'When a function returns (value, error), always use := to capture both on the same line. Never discard the error with a blank identifier in production code: prefer "v, err := fn()" over "v, _ := fn()".',
      'Prefer named types for complex literals. Instead of "x := map[string][]int{}", consider defining a type: "type UserScores map[string][]int" and then "x := make(UserScores)". This improves readability and enables methods.',
      'Never use short variable declarations at package level — they are syntactically invalid. Package-level variables must use var.',
    ],

    mistakes: [
      'Using := at package level — "name := "app"" outside a function is a syntax error. Use "var name = "app"" instead. The := operator is only valid inside function bodies.',
      'Accidentally shadowing variables with := in inner scopes — declaring "err := someFunc()" inside an if block when you intend to set an outer err variable. The outer err remains nil, and the error is silently lost. Use "err = someFunc()" (plain assignment) to modify the outer variable.',
      'Declaring a variable and never using it — unused local variables are compile errors in Go, not warnings. This is intentional to keep code clean. Use the blank identifier "_" only if you genuinely need to discard a value.',
      'Assuming := always creates a new variable — in multi-value := assignments like "val, err := fn()", if err already exists in the same scope, it is reassigned, not redeclared. This is a special rule that applies when at least one variable on the left is new.',
      'Writing to a nil map — declaring "var m map[string]int" creates a nil map. Reading from it returns zero values safely, but writing to it (m["key"] = 1) causes a runtime panic. Always initialize maps with make() or a literal before writing.',
      'Expecting type inference to produce a specific integer size — "x := 42" always infers as int, not int32 or int64. If you need a specific size, use explicit declaration: "var x int64 = 42" or "x := int64(42)".',
      'Confusing = and := — using = (assignment) for a new variable gives "undefined: x" error. Using := (declaration) when you want to modify an existing variable creates a shadow. These two operators have fundamentally different semantics.',
      'Declaring multiple variables with := when none are new — "a, b := 1, 2" is valid initially, but "a, b := 3, 4" on the next line fails because neither a nor b is new. Use "a, b = 3, 4" (assignment) instead.',
    ],
  },

  'constants': {
    explanation: `Constants are values that are set in stone at compile time — once declared, they never change. Think of them as the "carved in marble" version of variables.

## Declaring Constants

Use the \`const\` keyword. Constants can hold **booleans**, **numbers** (int, float, complex), or **strings**. No \`:=\` allowed here, and the value must be determinable at compile time — so no function calls like \`const now = time.Now()\`.

\`\`\`
const pi = 3.14159
const appName string = "myservice"
\`\`\`

## Untyped Constants: Go's Secret Superpower

This is one of Go's cleverest features. When you write \`const x = 5\` (no type annotation), \`x\` becomes an **untyped constant** — a chameleon that adapts to whatever type is needed.

- Untyped numeric constants have **at least 256 bits of precision** (way more than any Go type)
- They slide into any compatible type without explicit conversion
- This is why \`math.Sin(1)\` works even though \`math.Sin\` expects \`float64\` — the untyped \`1\` just adapts

> Once you give a constant an explicit type (\`const x int = 5\`), it loses this flexibility and acts like a regular typed value. So leave the type off unless you have a reason!

## \`iota\`: The Auto-Incrementing Enum Generator

\`iota\` is Go's built-in counter for \`const\` blocks. It starts at \`0\` and increments by 1 for each constant. It's perfect for enumerations and bitmasks — and when you add a new value in the middle, everything renumbers automatically. No more off-by-one bookkeeping.

- Plain \`iota\` gives you 0, 1, 2, 3...
- \`1 << iota\` gives you 1, 2, 4, 8... (bitmask flags)
- \`iota + 1\` gives you 1, 2, 3, 4... (skip zero)

## How Constants Differ from Variables

Constants aren't just "variables you can't change." They exist at **compile time** and get substituted inline by the compiler. This means:

- They have **no memory address** (you can't take a pointer to a constant)
- The compiler can optimize them more aggressively
- They're truly immutable — no sneaky changes via pointers or reflection

## Grouped Declarations

Just like \`var\`, you can group constants in parentheses. Inside a \`const\` block, if a line omits its expression, it **reuses the previous line's expression**. This is the mechanism that makes \`iota\` patterns so clean — you define the pattern once, and every subsequent line inherits it with an incremented \`iota\`.`,

    realWorld: [
      {
        title: 'HTTP status codes and API error codes',
        description: 'Production APIs define application-specific error codes as typed constants using iota. For example, a payment service might define "type ErrorCode int" with constants like ErrInsufficientFunds, ErrCardDeclined, and ErrDuplicateTransaction. Using iota-generated constants instead of raw integers provides compile-time type safety — you cannot accidentally pass an HTTP status code where an application error code is expected. The standard library itself uses this pattern extensively in the net/http package.',
      },
      {
        title: 'Configuration defaults and feature flags',
        description: 'Constants define sensible defaults for production services: connection timeouts, retry counts, buffer sizes, maximum payload lengths, and API version strings. These values are embedded in the binary at compile time, making them fast to access (no memory lookup) and impossible to accidentally modify at runtime. When combined with build tags or ldflags, constants can vary per build environment while remaining immutable within any single binary.',
      },
    ],

    patterns: [
      {
        name: 'Basic constant declarations',
        code: `package main\n\nimport (\n    "fmt"\n    "math"\n)\n\n// Typed constant\nconst appVersion string = "1.4.2"\n\n// Untyped constants\nconst pi = 3.14159265358979323846\nconst maxRetries = 3\n\n// Grouped constants\nconst (\n    defaultHost    = "localhost"\n    defaultPort    = 8080\n    defaultTimeout = 30\n)\n\nfunc main() {\n    fmt.Println("Version:", appVersion)\n    fmt.Println("Pi:", pi)\n    fmt.Println("Sin(pi):", math.Sin(pi)) // untyped pi adapts to float64\n    fmt.Printf("Server: %s:%d\\n", defaultHost, defaultPort)\n}`,
        description: 'Constants can be typed (with explicit type annotation) or untyped (type inferred from context at each use). Untyped numeric constants have arbitrary precision and adapt to the required type automatically, which is why math.Sin(pi) works without a float64 cast.',
      },
      {
        name: 'Enumerations with iota',
        code: `package main\n\nimport "fmt"\n\ntype Weekday int\n\nconst (\n    Sunday    Weekday = iota // 0\n    Monday                   // 1\n    Tuesday                  // 2\n    Wednesday                // 3\n    Thursday                 // 4\n    Friday                   // 5\n    Saturday                 // 6\n)\n\nfunc (d Weekday) String() string {\n    names := [...]string{\n        "Sunday", "Monday", "Tuesday",\n        "Wednesday", "Thursday", "Friday", "Saturday",\n    }\n    if d < Sunday || d > Saturday {\n        return "Unknown"\n    }\n    return names[d]\n}\n\nfunc main() {\n    day := Wednesday\n    fmt.Println(day)           // "Wednesday" (String() method)\n    fmt.Println(int(day))      // 3\n    fmt.Println(day == Friday)  // false\n}`,
        description: 'The canonical Go enum pattern: define a named type based on int, use iota in a const block, and implement the Stringer interface for human-readable output. Adding a new day automatically adjusts all subsequent values.',
      },
      {
        name: 'Bitmask flags with iota',
        code: `package main\n\nimport "fmt"\n\ntype Permission uint8\n\nconst (\n    Read    Permission = 1 << iota // 1 (001)\n    Write                          // 2 (010)\n    Execute                        // 4 (100)\n)\n\nfunc (p Permission) String() string {\n    result := ""\n    if p&Read != 0 {\n        result += "r"\n    } else {\n        result += "-"\n    }\n    if p&Write != 0 {\n        result += "w"\n    } else {\n        result += "-"\n    }\n    if p&Execute != 0 {\n        result += "x"\n    } else {\n        result += "-"\n    }\n    return result\n}\n\nfunc main() {\n    userPerm := Read | Write  // combine with OR\n    fmt.Println(userPerm)     // "rw-"\n\n    // Check with AND\n    fmt.Println("can read:", userPerm&Read != 0)   // true\n    fmt.Println("can exec:", userPerm&Execute != 0) // false\n\n    allPerms := Read | Write | Execute\n    fmt.Println(allPerms) // "rwx"\n}`,
        description: 'Using "1 << iota" creates power-of-two values (1, 2, 4, 8...) perfect for bitmask flags. This is the idiomatic Go pattern for combinable options, used in the standard library for file permissions, sync package flags, and many more.',
      },
      {
        name: 'Skipping values and custom iota expressions',
        code: `package main\n\nimport "fmt"\n\n// Skip zero value with blank identifier\ntype Color int\n\nconst (\n    _ Color = iota // skip 0 to catch uninitialized variables\n    Red            // 1\n    Green          // 2\n    Blue           // 3\n)\n\n// Custom iota expressions\ntype ByteSize float64\n\nconst (\n    _           = iota             // skip 0\n    KB ByteSize = 1 << (10 * iota) // 1 << 10 = 1024\n    MB                             // 1 << 20\n    GB                             // 1 << 30\n    TB                             // 1 << 40\n)\n\nfunc main() {\n    fmt.Println("Red:", Red)     // 1\n    fmt.Printf("KB=%.0f MB=%.0f GB=%.0f TB=%.0f\\n", \n        float64(KB), float64(MB), float64(GB), float64(TB))\n    \n    fileSize := 2.5 * GB\n    fmt.Printf("File: %.2f GB\\n", float64(fileSize)/float64(GB))\n}`,
        description: 'Skipping iota value 0 with _ is a defensive pattern — if a variable of this type is accidentally left at its zero value, it will not silently match a valid constant. The byte-size example shows how iota can be used in complex expressions.',
      },
      {
        name: 'Untyped constant precision',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    // Untyped constant with high precision\n    const big = 1e20\n\n    // Adapts to different types as needed\n    const n = 500000000\n    const d = 3e20 / n  // computed at compile time with full precision\n    fmt.Println(d)       // 6e+11\n    fmt.Println(int64(d)) // 600000000000\n\n    // Untyped constant works with any numeric type\n    var i int = n\n    var f float64 = n\n    var u uint64 = n\n    fmt.Println(i, f, u)\n\n    // Typed constant loses flexibility\n    const typed int = 42\n    // var fv float64 = typed  // ERROR: cannot use typed (int) as float64\n    var fv float64 = float64(typed) // must convert explicitly\n    fmt.Println(fv)\n}`,
        description: 'Untyped constants maintain high precision and adapt to the required type at each use site. This is why Go code rarely needs explicit numeric casts when working with constants. A typed constant, however, behaves like a regular value of that type and requires explicit conversion.',
      },
    ],

    bestPractices: [
      'Use untyped constants by default (omit the type) to maintain flexibility. Only add a type annotation when you are defining an enumeration with a custom type or need to restrict which expressions the constant can participate in.',
      'Skip iota value 0 with _ for enumerations where the zero value would be ambiguous — this ensures uninitialized variables of that type do not silently match a valid value. This is especially important for status codes, permission levels, and state machines.',
      'Define a String() method for iota-based types so they produce human-readable output in logs, errors, and debug prints. The fmt package automatically calls String() when formatting with %v or %s.',
      'Group related constants in a single const block. Separate unrelated groups into distinct const blocks. This communicates intent and keeps iota scoping clear, since iota resets to 0 at the start of each const block.',
      'Use constants for values that are truly fixed at compile time: mathematical constants, configuration defaults, enum-like values, error messages, and capacity limits. Do not force a value to be a constant if it might need to be configurable at runtime.',
      'Prefer named constants over magic numbers. Instead of "if retries > 3", define "const maxRetries = 3" and use "if retries > maxRetries". This documents intent and provides a single point of change.',
      'For byte-size constants (KB, MB, GB), use the "1 << (10 * iota)" pattern. This is clearer and less error-prone than writing 1024, 1048576, etc.',
      'Use the stringer tool (go generate with stringer) to automatically generate String() methods for iota enumerations. This prevents the String method from getting out of sync when new constants are added.',
    ],

    mistakes: [
      'Trying to assign a runtime value to a constant — "const now = time.Now()" will not compile because function calls (except certain built-in functions on constant arguments) are evaluated at runtime. Use a var for values that need runtime computation.',
      'Taking the address of a constant — "&myConst" is a compile error. Constants have no memory address because they are substituted inline by the compiler. If you need a pointer to a fixed value, assign the constant to a variable first and take the address of the variable.',
      'Forgetting that iota resets in each const block — if you split an enumeration across two separate const blocks, iota starts over at 0 in the second block, causing duplicate values. Keep all related iota constants in a single const block.',
      'Using a typed constant where an untyped one would be more flexible — "const port int = 8080" cannot be used directly as int64 or uint16 without conversion. If the constant does not need a custom type, omit the type: "const port = 8080".',
      'Not skipping iota 0 for meaningful enumerations — if your type Color starts at 0 (meaning Red), then any uninitialized Color variable will silently be Red. Using _ to skip 0 means the zero value is explicitly invalid, making bugs visible.',
      'Assuming iota starts at 1 — iota always starts at 0 in each const block. If you need values starting at 1, use "iota + 1" or skip the first value with _.',
      'Modifying a constant by redeclaring it — you cannot reassign a constant. "const x = 5; x = 10" is a compile error. If a value needs to change, it should be a variable.',
      'Creating an iota enumeration without a custom type — while "const ( A = iota; B; C )" works, these constants are untyped integers with no type safety. Define a named type (type Status int) so the compiler prevents mixing Status values with plain ints in function signatures.',
      'Using large iota bit-shift values that overflow — "1 << iota" works up to 63 for uint64. At iota = 64, the shift overflows. For large enumerations that do not need bitmask semantics, use plain iota without bit shifting.',
    ],
  },
};
