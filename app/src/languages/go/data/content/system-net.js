export default {
  'testing-and-benchmarking': {
    explanation: `Go ships with testing batteries included -- no framework shopping, no config files, no drama. Just write a \`_test.go\` file, name your function \`TestSomething\`, and run \`go test\`. That's it. You're testing.

## The Basics: \`testing.T\`

Every test function takes a single \`*testing.T\` parameter, which is your toolbox for reporting failures:

- **\`t.Error\` / \`t.Errorf\`** -- marks the test as failed but keeps going (like a teacher marking wrong answers but finishing the exam)
- **\`t.Fatal\` / \`t.Fatalf\`** -- marks as failed and stops immediately (like pulling the fire alarm mid-exam)

Use \`t.Fatal\` when a setup step fails and nothing else makes sense. Use \`t.Error\` when you want to check multiple things independently.

## Table-Driven Tests: The Go Way

This is *the* testing pattern in Go. Instead of writing a separate test function for every case, you define a slice of structs -- each one describing a scenario with its inputs and expected output. Then you loop over them with \`t.Run\`.

It's like a spreadsheet of test cases: adding a new scenario is a one-liner. You get named subtests, clear failure output, and the ability to run a single case with \`go test -run TestAdd/zero_values\`. The standard library itself uses this pattern everywhere, so consider it idiomatic law.

## Subtests with \`t.Run\`

\`t.Run("case name", func(t *testing.T) { ... })\` gives each case its own isolated \`*testing.T\`. One failing subtest doesn't stop the others. You can run them in parallel with \`t.Parallel()\`, and filter them with \`-run\` flags using slash-separated paths. Subtests also unlock a nice setup/teardown flow -- the parent sets up shared resources, launches subtests, and deferred cleanup runs after they all finish.

## Benchmarks: Measuring Performance

Benchmark functions start with \`Benchmark\` and take \`*testing.B\`. The framework automatically adjusts \`b.N\` until timing is statistically reliable -- you just write the loop. Run them with \`go test -bench=.\` and add \`-benchmem\` for memory stats.

> Pro tip: \`b.ResetTimer()\` excludes setup time from measurements, and \`b.RunParallel()\` measures throughput under concurrent load.

## Test Helpers and \`t.Helper()\`

When you write reusable assertion functions, call \`t.Helper()\` at the top. This tells the framework "I'm a helper, not the real test" -- so failure messages point to the *calling* test line, not somewhere inside the helper. Small thing, huge debugging improvement.

## Beyond the Standard Library

The **testify** library is the most popular third-party toolkit, offering \`assert\` (non-fatal), \`require\` (fatal), and \`mock\` packages. Go purists stick with plain \`if\` statements, but testify cuts boilerplate and gives you crystal-clear "expected X, got Y" failure messages. Pick your style -- both work great.`,

    realWorld: [
      {
        title: 'API endpoint testing with table-driven subtests',
        description: 'A REST API test suite defines a table of HTTP method, path, request body, expected status code, and expected response body for each endpoint. Each row becomes a subtest using t.Run. The test creates an httptest.Server with the real router, sends requests using http.Client, and asserts the response. This approach lets a team cover 50 endpoints in a single test function, with clear output showing exactly which endpoint and scenario failed.',
      },
      {
        title: 'Benchmarking JSON serialization to choose libraries',
        description: 'Before choosing between encoding/json, easyjson, and sonic for a high-throughput data pipeline, the team writes benchmarks for each library serializing the same struct. Running go test -bench=. -benchmem reveals that encoding/json allocates 3x more memory than easyjson. The team picks easyjson for hot paths and keeps encoding/json for less critical code. The benchmarks become regression tests that run in CI to catch serialization performance regressions.',
      },
      {
        title: 'Integration test with TestMain setup and teardown',
        description: 'Database integration tests use TestMain to spin up a PostgreSQL container using testcontainers-go, run migrations, execute all tests, and tear down the container. TestMain calls os.Exit(m.Run()) to propagate the test exit code. Each test function gets a fresh transaction that is rolled back in a t.Cleanup callback, ensuring test isolation without recreating the database for every test.',
      },
    ],

    patterns: [
      {
        name: 'Basic test function',
        code: `package math\n\nimport "testing"\n\nfunc Add(a, b int) int {\n    return a + b\n}\n\nfunc TestAdd(t *testing.T) {\n    got := Add(2, 3)\n    want := 5\n    if got != want {\n        t.Errorf("Add(2, 3) = %d, want %d", got, want)\n    }\n}`,
        description: 'The simplest Go test. The function name starts with Test, takes *testing.T, and uses t.Errorf to report failures with expected vs actual values. Run with go test or go test -v for verbose output showing each test name and result.',
      },
      {
        name: 'Table-driven tests with subtests',
        code: `package math\n\nimport "testing"\n\nfunc TestAdd(t *testing.T) {\n    tests := []struct {\n        name     string\n        a, b     int\n        expected int\n    }{\n        {"positive numbers", 2, 3, 5},\n        {"negative numbers", -1, -2, -3},\n        {"zero values", 0, 0, 0},\n        {"mixed signs", -5, 10, 5},\n    }\n\n    for _, tt := range tests {\n        t.Run(tt.name, func(t *testing.T) {\n            got := Add(tt.a, tt.b)\n            if got != tt.expected {\n                t.Errorf("Add(%d, %d) = %d, want %d",\n                    tt.a, tt.b, got, tt.expected)\n            }\n        })\n    }\n}`,
        description: 'The idiomatic Go testing pattern. Each test case is a struct in a slice. t.Run creates a named subtest for each case, enabling selective execution with go test -run TestAdd/zero_values. Adding new cases is a one-line change.',
      },
      {
        name: 'Test helper with t.Helper()',
        code: `package api\n\nimport "testing"\n\nfunc assertEqual(t *testing.T, got, want int) {\n    t.Helper()\n    if got != want {\n        t.Errorf("got %d, want %d", got, want)\n    }\n}\n\nfunc TestCalculation(t *testing.T) {\n    assertEqual(t, Add(1, 2), 3)  // failure points here, not inside assertEqual\n    assertEqual(t, Add(5, 5), 10)\n}`,
        description: 'Calling t.Helper() marks the function as a test helper. When a failure occurs inside the helper, the test output shows the line number of the calling test function, not the helper. This is essential for custom assertion functions.',
      },
      {
        name: 'Benchmark function',
        code: `package hash\n\nimport (\n    "crypto/sha256"\n    "testing"\n)\n\nfunc BenchmarkSHA256(b *testing.B) {\n    data := []byte("hello world")\n    b.ResetTimer()\n    for i := 0; i < b.N; i++ {\n        sha256.Sum256(data)\n    }\n}\n\nfunc BenchmarkSHA256Parallel(b *testing.B) {\n    data := []byte("hello world")\n    b.RunParallel(func(pb *testing.PB) {\n        for pb.Next() {\n            sha256.Sum256(data)\n        }\n    })\n}`,
        description: 'Benchmarks loop b.N times, and the framework adjusts b.N for reliable timing. Run with go test -bench=. -benchmem. b.ResetTimer() excludes setup from measurement. b.RunParallel exercises the code under concurrent load to measure throughput.',
      },
      {
        name: 'TestMain for setup and teardown',
        code: `package db\n\nimport (\n    "os"\n    "testing"\n)\n\nvar testDB *Database\n\nfunc TestMain(m *testing.M) {\n    // Setup: runs once before all tests\n    testDB = setupTestDatabase()\n\n    // Run all tests\n    code := m.Run()\n\n    // Teardown: runs after all tests\n    testDB.Close()\n\n    os.Exit(code)\n}`,
        description: 'TestMain runs once per package and controls the test lifecycle. Use it for expensive setup like starting containers or connecting to databases. Always call os.Exit(m.Run()) to ensure the test binary exits with the correct status code.',
      },
      {
        name: 'Parallel subtests',
        code: `package api\n\nimport "testing"\n\nfunc TestEndpoints(t *testing.T) {\n    tests := []struct {\n        name   string\n        path   string\n        status int\n    }{\n        {"health check", "/health", 200},\n        {"users list", "/users", 200},\n        {"not found", "/nonexistent", 404},\n    }\n\n    for _, tt := range tests {\n        t.Run(tt.name, func(t *testing.T) {\n            t.Parallel()\n            resp := makeRequest(tt.path)\n            if resp.StatusCode != tt.status {\n                t.Errorf("%s: got status %d, want %d",\n                    tt.path, resp.StatusCode, tt.status)\n            }\n        })\n    }\n}`,
        description: 'Calling t.Parallel() in a subtest allows it to run concurrently with other parallel subtests. This speeds up test suites with many independent slow tests like HTTP requests or database queries. The parent test waits for all parallel subtests to complete before returning.',
      },
    ],

    bestPractices: [
      'Use table-driven tests for any function with more than two test cases. The pattern is more maintainable, produces better output, and makes it easy to add edge cases. The standard library itself uses this pattern extensively.',
      'Call t.Helper() at the top of every test helper function. Without it, failure messages point to the line inside the helper rather than the calling test, making debugging significantly harder.',
      'Use t.Run for subtests to get named, filterable, independently runnable test cases. The -run flag accepts regular expressions with slashes separating parent and subtest names, enabling precise test selection.',
      'Use t.Cleanup instead of defer for cleanup that must run after subtests complete. Deferred functions in the parent test run before parallel subtests finish, but t.Cleanup callbacks wait for all subtests.',
      'Put test files in the same package to test unexported functions, or use the _test package suffix (e.g., package math_test) to test only the public API. The _test suffix approach catches API design problems early.',
      'Use b.ResetTimer() in benchmarks to exclude setup time. If setup allocates memory, call b.ReportAllocs() explicitly or use -benchmem on the command line to include allocation counts.',
      'Run benchmarks multiple times and use benchstat to compare results. A single benchmark run can be noisy due to OS scheduling. benchstat computes confidence intervals and identifies statistically significant differences.',
      'Use t.Parallel() for independent tests to reduce total test suite runtime. But be careful with shared mutable state — parallel tests must not access shared resources without synchronization.',
      'Prefer the standard library testing package over testify for simple projects. For larger codebases where assertion readability matters, testify assert and require packages reduce boilerplate significantly.',
      'Keep test data in a testdata/ directory at the package level. The go tool ignores directories named testdata, and os.ReadFile("testdata/input.json") works with relative paths when running go test from the package directory.',
    ],

    mistakes: [
      'Not running tests with -race flag in CI. Data races in Go produce non-deterministic behavior that standard tests might miss. Always include go test -race ./... in your CI pipeline to catch races before they reach production.',
      'Using t.Fatal or t.Fatalf inside a goroutine launched by the test. The testing documentation explicitly states that Fatal must be called from the test goroutine, not from goroutines started during the test. Calling Fatal from another goroutine causes a panic. Use t.Error and coordinate with channels instead.',
      'Forgetting to call os.Exit(m.Run()) in TestMain. Without os.Exit, the test binary always exits with code 0 even when tests fail, making CI think the tests passed. Every TestMain must propagate the exit code.',
      'Writing benchmarks that the compiler can optimize away. If the benchmark computes a result but never uses it, the compiler might eliminate the entire computation. Assign the result to a package-level variable: result = sha256.Sum256(data).',
      'Not using b.ResetTimer() when benchmarks have expensive setup. Setup time (creating test data, opening connections) gets included in the benchmark measurement, producing artificially slow results that do not reflect actual function performance.',
      'Hardcoding file paths in tests instead of using relative paths from the test file or testdata/. Tests run with the working directory set to the package directory, so testdata/ paths work. Absolute paths break on other machines and in CI.',
      'Mutating shared test table data in subtests. When the test table is a slice of structs and subtests modify fields on the struct, parallel subtests cause data races. Either copy the struct to a local variable or ensure subtests are read-only.',
      'Writing tests that depend on execution order. Go does not guarantee test execution order, and go test -shuffle randomizes it. Each test must be independently runnable with its own setup and assertions.',
      'Creating overly specific golden file tests that break on every whitespace change. Golden file comparison is useful for complex output but requires a clear update strategy. Use an -update flag pattern (like go test -update) to regenerate golden files intentionally.',
      'Benchmarking with input data that does not represent production workloads. Benchmarking a JSON parser with a 10-byte document when production handles 50KB documents produces misleading results. Use realistic data sizes and shapes.',
    ],
  },

  'command-line-arguments': {
    explanation: `Command-line arguments in Go are refreshingly simple -- they're just a string slice sitting in \`os.Args\`, ready to go before \`main()\` even starts.

## How \`os.Args\` Works

\`os.Args\` is a \`[]string\` where:

- **\`os.Args[0]\`** is the program name (the path used to invoke it)
- **\`os.Args[1:]\`** are the actual arguments your user passed in

So if someone runs \`./myapp --verbose file.txt\`, you get \`["./myapp", "--verbose", "file.txt"]\`. No magic parsing, no interpretation -- just raw strings exactly as the shell delivered them. Your program decides what they mean.

## When to Use Raw \`os.Args\`

For simple programs that just need a filename, a search term, or a couple of positional arguments, \`os.Args\` is perfect. Check \`len(os.Args)\`, grab what you need by index, and print a usage message if something's missing. No need to import a whole flag-parsing library for a tool that takes one argument.

> Think of \`os.Args\` like a restaurant's raw ingredients -- sometimes you just need a tomato, not a five-course meal framework.

## When to Level Up

Once you need optional flags, typed values, default values, or auto-generated help text, reach for the \`flag\` package or community libraries like **cobra** and **urfave/cli**. But here's the thing: every argument parsing library ultimately reads from \`os.Args\` under the hood. Many production CLI tools also use raw \`os.Args\` for subcommand routing before handing off to flag parsing.

## Slice Superpowers

Since \`os.Args\` is a regular Go slice, you get all the slice operations for free -- \`len(os.Args)\` for the count, \`os.Args[1:]\` to skip the program name, range loops to iterate, and slicing to grab subsets. Arguments with spaces just need shell quoting (\`./app "hello world"\`), but that's the shell's job, not yours.`,

    realWorld: [
      {
        title: 'Build tools that accept file paths',
        description: 'A code formatting tool like gofmt accepts file paths as positional arguments: gofmt main.go utils.go. The tool iterates over os.Args[1:], treating each argument as a file path to format. If no arguments are provided, it reads from standard input. This simple pattern of "files as arguments, stdin as fallback" is used by most Unix text processing tools and works naturally with shell globbing.',
      },
      {
        title: 'Subcommand routing in CLI applications',
        description: 'Tools like git, docker, and kubectl check os.Args[1] to determine the subcommand (git commit, docker run, kubectl apply) before delegating to subcommand-specific flag parsing. The initial routing reads os.Args directly because flag parsing has not happened yet. This is the first step in building any multi-command CLI application.',
      },
      {
        title: 'Simple scripts and automation tools',
        description: 'DevOps scripts written in Go often take a single argument like a hostname, environment name, or deployment tag. A deploy tool might be invoked as ./deploy staging, where os.Args[1] is "staging". For these single-purpose tools, os.Args is simpler and more appropriate than importing a flag parsing library.',
      },
    ],

    patterns: [
      {
        name: 'Accessing raw command-line arguments',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    // os.Args[0] is the program name\n    fmt.Println("Program:", os.Args[0])\n\n    // os.Args[1:] are the actual arguments\n    args := os.Args[1:]\n    fmt.Println("Arguments:", args)\n    fmt.Println("Count:", len(args))\n\n    for i, arg := range args {\n        fmt.Printf("  arg[%d] = %s\\n", i, arg)\n    }\n}`,
        description: 'Basic access to command-line arguments. os.Args is a string slice populated before main runs. Slicing with [1:] skips the program name and gives you just the user-supplied arguments.',
      },
      {
        name: 'Validating required arguments',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    if len(os.Args) < 3 {\n        fmt.Fprintf(os.Stderr, "Usage: %s <source> <destination>\\n", os.Args[0])\n        os.Exit(1)\n    }\n\n    source := os.Args[1]\n    destination := os.Args[2]\n    fmt.Printf("Copying from %s to %s\\n", source, destination)\n}`,
        description: 'Always validate argument count before accessing by index. Print a usage message to stderr and exit with a non-zero code when arguments are missing. Using os.Args[0] in the usage message shows the correct program name regardless of how it was invoked.',
      },
      {
        name: 'Collecting variadic file arguments',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    if len(os.Args) < 2 {\n        fmt.Fprintf(os.Stderr, "Usage: %s <file>...\\n", os.Args[0])\n        os.Exit(1)\n    }\n\n    files := os.Args[1:]\n    for _, file := range files {\n        fmt.Printf("Processing: %s\\n", file)\n        // processFile(file)\n    }\n}`,
        description: 'Many Unix tools accept a variable number of file arguments. Shell globbing expands patterns like *.go into individual arguments, so the program sees each matching file as a separate element in os.Args.',
      },
    ],

    bestPractices: [
      'Always check len(os.Args) before accessing specific indices. Accessing os.Args[1] when no arguments were provided causes an index-out-of-range panic that crashes the program with an unhelpful stack trace.',
      'Print usage messages to os.Stderr, not os.Stdout. This follows Unix convention and ensures usage information is visible even when stdout is piped to another program or redirected to a file.',
      'Exit with a non-zero code (os.Exit(1)) when required arguments are missing. Scripts and CI systems rely on exit codes to detect failures. A program that prints an error but exits with code 0 is silently broken.',
      'Use os.Args[0] in usage messages rather than hardcoding the program name. This ensures the usage message is correct even when the binary is renamed or invoked via a symlink.',
      'Use os.Args for simple positional arguments only. Once you need optional flags, default values, or help text, switch to the flag package or a library like cobra. Manually parsing flags from os.Args leads to fragile, hard-to-maintain code.',
      'Remember that os.Args elements are always strings. If you need numeric arguments, explicitly parse them with strconv.Atoi or strconv.ParseFloat, and handle the error when the user provides non-numeric input.',
      'Consider supporting stdin as a fallback when no file arguments are provided. This enables Unix pipeline usage like cat file | mytool, which is a standard expectation for text processing tools.',
    ],

    mistakes: [
      'Accessing os.Args[1] without checking length first. This panics with an index-out-of-range error when the program is run without arguments. Always guard with len(os.Args) >= 2 before accessing.',
      'Printing error messages to stdout instead of stderr. When a program is part of a pipeline (mytool | grep something), error messages printed to stdout corrupt the pipeline output. Use fmt.Fprintf(os.Stderr, ...) for errors and usage text.',
      'Exiting with code 0 on error. Many developers use fmt.Println for errors and let main return naturally (exit code 0). CI systems and scripts treat exit code 0 as success. Use os.Exit(1) or log.Fatal for error exits.',
      'Forgetting that os.Args[0] is the program name. The actual arguments start at index 1. Off-by-one errors here mean you process the program name as input data, which produces confusing results.',
      'Attempting to parse flags manually from os.Args with string matching. Writing custom --flag=value parsing is error-prone and does not handle edge cases like --flag value (space-separated), -flag (single dash), or combined short flags. Use the flag package instead.',
      'Not handling spaces in arguments correctly. Arguments with spaces must be quoted in the shell (./app "hello world"), but the Go program receives them as a single string. Programs that split arguments on spaces internally break when file paths or values contain spaces.',
    ],
  },

  'command-line-flags': {
    explanation: `The \`flag\` package is Go's built-in answer to "my CLI tool needs more than just positional arguments." It gives you typed flags with defaults, usage descriptions, and auto-generated help text -- all without any third-party dependencies.

## Two Flavors of Flag Definition

Flags come in two forms:

- **Pointer form**: \`host := flag.String("host", "localhost", "server hostname")\` -- returns a \`*string\` you dereference with \`*host\`
- **Var form**: \`flag.StringVar(&cfg.Host, "host", "localhost", "server hostname")\` -- writes directly into an existing variable

The Var form is great when you're populating struct fields. The pointer form is more concise for quick scripts. Pick your favorite -- both work with \`flag.Int\`, \`flag.Bool\`, \`flag.Float64\`, and friends.

## Parsing: The One Rule

Call \`flag.Parse()\` **after** defining all flags and **before** reading any values. That's it. Forget this call and every flag silently has its default value. Ask me how I know.

The user can write \`-flag value\`, \`-flag=value\`, \`--flag value\`, or \`--flag=value\` -- all work. Booleans are special: \`-verbose\` alone sets it to \`true\`. Anything that's not a flag ends up in \`flag.Args()\` as leftover positional arguments.

## Custom Flag Types

Want a flag that accepts comma-separated lists or custom formats? Implement the \`flag.Value\` interface -- just two methods: \`String() string\` and \`Set(string) error\`. The standard library uses this trick internally for \`time.Duration\` flags.

## FlagSets for Subcommands

\`flag.NewFlagSet\` creates an independent set of flags with its own name and error handling. This is the building block for subcommand-based CLIs where \`serve\` and \`migrate\` each have their own flags. Each FlagSet can be configured to exit on error, panic, or return errors for custom handling.

> If your unrecognized-flag error messages feel too generic, you can override \`flag.Usage\` with a custom function that includes examples and context. Your users will thank you.`,

    realWorld: [
      {
        title: 'Web server with configurable port and host',
        description: 'A production HTTP server uses flags for runtime configuration: -port 8080 -host 0.0.0.0 -read-timeout 30s -tls-cert cert.pem. Flags provide sensible defaults so the server runs with zero configuration in development but can be customized for deployment. The usage message generated by flag.PrintDefaults serves as self-documenting configuration reference.',
      },
      {
        title: 'Database migration tool with operation flags',
        description: 'A migration tool uses flags to control its behavior: -dir migrations/ -db postgres://... -steps 3 -dry-run. Boolean flags like -dry-run toggle behavior modes, integer flags like -steps limit operations, and string flags specify paths and connection strings. The type safety ensures -steps abc fails with a clear error message rather than silently misbehaving.',
      },
      {
        title: 'Log processing tool with filter options',
        description: 'A log analysis tool accepts -level error -since 2024-01-01 -format json -output report.txt. Each flag has a default (level defaults to "info", format defaults to "text") so the tool works with minimal configuration. Custom flag types parse the -since value as a time.Time and -level as an enum, providing validation at parse time.',
      },
    ],

    patterns: [
      {
        name: 'Basic flag definitions',
        code: `package main\n\nimport (\n    "flag"\n    "fmt"\n)\n\nfunc main() {\n    // Pointer-returning form\n    host := flag.String("host", "localhost", "server hostname")\n    port := flag.Int("port", 8080, "server port")\n    verbose := flag.Bool("verbose", false, "enable verbose logging")\n\n    // Must call Parse after defining all flags\n    flag.Parse()\n\n    fmt.Printf("Host: %s\\n", *host)\n    fmt.Printf("Port: %d\\n", *port)\n    fmt.Printf("Verbose: %t\\n", *verbose)\n\n    // Non-flag positional arguments\n    fmt.Printf("Remaining args: %v\\n", flag.Args())\n}`,
        description: 'Define flags with type-specific functions that return pointers. Call flag.Parse() to process command-line arguments. Access flag values by dereferencing the pointers. flag.Args() returns any remaining positional arguments after all flags.',
      },
      {
        name: 'Flags with StringVar (no pointers)',
        code: `package main\n\nimport (\n    "flag"\n    "fmt"\n)\n\ntype Config struct {\n    Host    string\n    Port    int\n    Debug   bool\n}\n\nfunc main() {\n    var cfg Config\n    flag.StringVar(&cfg.Host, "host", "localhost", "server hostname")\n    flag.IntVar(&cfg.Port, "port", 8080, "server port")\n    flag.BoolVar(&cfg.Debug, "debug", false, "enable debug mode")\n    flag.Parse()\n\n    fmt.Printf("Config: %+v\\n", cfg)\n}`,
        description: 'The Var form writes flag values directly into existing variables, including struct fields. This avoids pointer dereferencing and integrates cleanly with configuration structs that are passed to other parts of the program.',
      },
      {
        name: 'Custom flag type implementing flag.Value',
        code: `package main\n\nimport (\n    "flag"\n    "fmt"\n    "strings"\n)\n\ntype StringList []string\n\nfunc (s *StringList) String() string {\n    return strings.Join(*s, ",")\n}\n\nfunc (s *StringList) Set(value string) error {\n    *s = append(*s, value)\n    return nil\n}\n\nfunc main() {\n    var tags StringList\n    flag.Var(&tags, "tag", "add a tag (can be specified multiple times)")\n    flag.Parse()\n\n    fmt.Println("Tags:", tags)\n    // Usage: ./app -tag web -tag api -tag v2\n}`,
        description: 'Implement the flag.Value interface (String and Set methods) for custom types. This example creates a flag that can be specified multiple times: each -tag invocation appends to the list. The Set method can also perform validation and return errors.',
      },
      {
        name: 'Flags with usage customization',
        code: `package main\n\nimport (\n    "flag"\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    flag.Usage = func() {\n        fmt.Fprintf(os.Stderr, "Usage: %s [options] <input-file>\\n\\n", os.Args[0])\n        fmt.Fprintf(os.Stderr, "Process and transform the input file.\\n\\n")\n        fmt.Fprintf(os.Stderr, "Options:\\n")\n        flag.PrintDefaults()\n        fmt.Fprintf(os.Stderr, "\\nExamples:\\n")\n        fmt.Fprintf(os.Stderr, "  %s -format json data.csv\\n", os.Args[0])\n    }\n\n    format := flag.String("format", "text", "output format (text, json, csv)")\n    flag.Parse()\n\n    if flag.NArg() < 1 {\n        flag.Usage()\n        os.Exit(1)\n    }\n\n    inputFile := flag.Arg(0)\n    fmt.Printf("Processing %s as %s\\n", inputFile, *format)\n}`,
        description: 'Override flag.Usage for custom help output. flag.PrintDefaults still generates the flag list, but you add context around it. flag.NArg returns the count of non-flag arguments, and flag.Arg(n) accesses them by index.',
      },
    ],

    bestPractices: [
      'Call flag.Parse() exactly once after all flags are defined and before reading any flag values. Forgetting Parse means all flags have their default values, which is a silent bug that can be very confusing.',
      'Use the Var form (flag.StringVar, flag.IntVar, etc.) when populating struct fields. This produces cleaner code than working with pointers and integrates naturally with configuration structs.',
      'Provide meaningful default values for every flag. A program should work reasonably with zero flags specified. Development defaults (localhost, port 8080, debug off) are best for quick local use.',
      'Write descriptive usage strings that explain what the flag does, not just what it is. Write "maximum number of concurrent connections" rather than just "max connections".',
      'Use flag.Args() and flag.NArg() for positional arguments that follow the flags. Validate the expected number of positional arguments and print usage if they are missing.',
      'Override flag.Usage with a custom function that includes examples and context. The default usage output is functional but bland. A custom message with usage examples significantly improves the developer experience.',
      'For environment-specific configuration, combine flags with environment variables. Check the environment variable first as a default, then let the flag override it: flag.String("port", envOrDefault("PORT", "8080"), "server port").',
      'Implement the flag.Value interface for custom types like comma-separated lists, enums, duration values, or regex patterns. This provides type safety and validation at parse time rather than in application logic.',
    ],

    mistakes: [
      'Forgetting to call flag.Parse() before reading flag values. All flags silently have their default values, and no command-line arguments are processed. This is one of the most common flag-related bugs.',
      'Defining flags after calling flag.Parse(). Flags defined after Parse are never populated from the command line. All flag definitions must happen before the Parse call.',
      'Confusing the pointer form with the Var form. flag.String returns a *string, so you must dereference with *host to get the value. Passing a *string where a string is expected causes type errors.',
      'Not handling the case where non-flag arguments are missing. When your program expects positional arguments after flags, always check flag.NArg() and print usage with os.Exit(1) if required arguments are absent.',
      'Assuming flag ordering matters. The flag package processes all flags regardless of order: -port 8080 -host localhost is identical to -host localhost -port 8080. Do not write code that depends on flag order.',
      'Using the flag package for complex CLI applications with subcommands. While flag.NewFlagSet supports subcommands, the code becomes verbose quickly. For applications with multiple subcommands, each with their own flags, consider cobra or urfave/cli.',
      'Not documenting flag units in the usage string. A flag described as "timeout" is ambiguous — is it seconds, milliseconds, or a Go duration? Write "request timeout as a duration (e.g., 30s, 5m)" instead.',
    ],
  },

  'command-line-subcommands': {
    explanation: `Ever used \`git commit\`, \`docker run\`, or \`kubectl apply\`? That first word after the program name is a **subcommand**, and Go lets you build the same thing with \`flag.NewFlagSet\`.

## The Pattern

The idea is beautifully simple: peek at \`os.Args[1]\` to figure out which subcommand the user wants, then hand off the remaining arguments to that subcommand's own FlagSet. Each subcommand gets its own flags, its own usage message, and its own error handling -- completely independent.

So \`serve\` can have a \`-port\` flag while \`migrate\` has a \`-steps\` flag, and they never interfere with each other. It's like each subcommand lives in its own little apartment.

## Creating a FlagSet

\`flag.NewFlagSet\` takes two arguments: a **name** (for error messages) and an **error handling mode**:

- \`flag.ContinueOnError\` -- returns an error from \`Parse\` (gives you full control)
- \`flag.ExitOnError\` -- prints usage and exits on bad input (convenient but rigid)
- \`flag.PanicOnError\` -- panics on errors (rarely used)

For production CLIs, \`ContinueOnError\` is the way to go -- you get to format your own error messages and pick your own exit codes.

## Routing and Parsing

The standard flow is a \`switch\` on \`os.Args[1]\`, where each case calls the appropriate FlagSet's \`Parse(os.Args[2:])\`. Note the \`[2:]\` -- you skip both the program name and the subcommand name. After parsing, grab positional args with the FlagSet's \`Args()\` method (not the global \`flag.Args()\`).

## When to Reach for a Library

The standard library approach works great for a handful of subcommands, but it gets verbose fast. Libraries like **cobra** (powers kubectl, Hugo, GitHub CLI) and **urfave/cli** give you declarative subcommand registration, auto-generated help, shell completion, and nested subcommand hierarchies. But understanding the stdlib pattern shows you exactly what those libraries are automating under the hood.`,

    realWorld: [
      {
        title: 'Database administration tool',
        description: 'A database tool implements subcommands like "migrate up", "migrate down", "seed", and "dump". Each subcommand has distinct flags: migrate accepts -steps and -dry-run, seed accepts -file and -env, dump accepts -output and -tables. The routing logic reads os.Args[1] and dispatches to the appropriate handler with its own FlagSet. This mirrors how real tools like goose and golang-migrate are structured.',
      },
      {
        title: 'Deployment CLI with environment management',
        description: 'A deployment tool uses subcommands: "deploy -env staging -tag v1.2", "rollback -env production -steps 1", "status -env staging". Each subcommand encapsulates a different workflow with specific required and optional flags. The tool validates that the -env flag is provided for every subcommand and prints subcommand-specific usage when flags are wrong.',
      },
      {
        title: 'Multi-protocol server manager',
        description: 'A server management tool with subcommands: "serve http -port 8080 -tls", "serve grpc -port 9090", "config show", "config set key=value". Nested subcommands (serve http, serve grpc) are handled by a two-level dispatch: os.Args[1] selects the top-level command, and os.Args[2] selects the variant. Each combination has its own FlagSet.',
      },
    ],

    patterns: [
      {
        name: 'Basic subcommand routing with flag.NewFlagSet',
        code: `package main\n\nimport (\n    "flag"\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    serveCmd := flag.NewFlagSet("serve", flag.ExitOnError)\n    servePort := serveCmd.Int("port", 8080, "server port")\n    serveHost := serveCmd.String("host", "localhost", "server host")\n\n    migrateCmd := flag.NewFlagSet("migrate", flag.ExitOnError)\n    migrateSteps := migrateCmd.Int("steps", 0, "migration steps (0 = all)")\n    migrateDry := migrateCmd.Bool("dry-run", false, "preview without applying")\n\n    if len(os.Args) < 2 {\n        fmt.Fprintf(os.Stderr, "Usage: %s <command> [flags]\\n", os.Args[0])\n        fmt.Fprintf(os.Stderr, "Commands: serve, migrate\\n")\n        os.Exit(1)\n    }\n\n    switch os.Args[1] {\n    case "serve":\n        serveCmd.Parse(os.Args[2:])\n        fmt.Printf("Starting server on %s:%d\\n", *serveHost, *servePort)\n    case "migrate":\n        migrateCmd.Parse(os.Args[2:])\n        fmt.Printf("Running migration: steps=%d dry=%t\\n", *migrateSteps, *migrateDry)\n    default:\n        fmt.Fprintf(os.Stderr, "Unknown command: %s\\n", os.Args[1])\n        os.Exit(1)\n    }\n}`,
        description: 'Each subcommand gets its own FlagSet with independent flags. The switch on os.Args[1] routes to the correct subcommand, and Parse receives os.Args[2:] to skip both the program name and the subcommand name.',
      },
      {
        name: 'Subcommands with shared global flags',
        code: `package main\n\nimport (\n    "flag"\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    // Global flags parsed first\n    verbose := flag.Bool("verbose", false, "enable verbose output")\n    flag.Parse()\n\n    // Remaining args after global flags\n    args := flag.Args()\n    if len(args) < 1 {\n        fmt.Fprintf(os.Stderr, "Usage: %s [-verbose] <command> [flags]\\n", os.Args[0])\n        os.Exit(1)\n    }\n\n    listCmd := flag.NewFlagSet("list", flag.ExitOnError)\n    listFormat := listCmd.String("format", "table", "output format")\n\n    switch args[0] {\n    case "list":\n        listCmd.Parse(args[1:])\n        if *verbose {\n            fmt.Println("Verbose mode enabled")\n        }\n        fmt.Printf("Listing in %s format\\n", *listFormat)\n    default:\n        fmt.Fprintf(os.Stderr, "Unknown command: %s\\n", args[0])\n        os.Exit(1)\n    }\n}`,
        description: 'Global flags like -verbose are parsed first with the default flag.Parse(). The remaining arguments from flag.Args() contain the subcommand and its flags. The subcommand FlagSet then parses subcommand-specific flags.',
      },
      {
        name: 'Subcommands with ContinueOnError for custom error handling',
        code: `package main\n\nimport (\n    "flag"\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    deployCmd := flag.NewFlagSet("deploy", flag.ContinueOnError)\n    deployEnv := deployCmd.String("env", "", "target environment (required)")\n    deployTag := deployCmd.String("tag", "latest", "deployment tag")\n\n    if len(os.Args) < 2 {\n        fmt.Fprintf(os.Stderr, "Usage: %s <command> [flags]\\n", os.Args[0])\n        os.Exit(1)\n    }\n\n    switch os.Args[1] {\n    case "deploy":\n        if err := deployCmd.Parse(os.Args[2:]); err != nil {\n            os.Exit(1)\n        }\n        if *deployEnv == "" {\n            fmt.Fprintf(os.Stderr, "Error: -env flag is required\\n")\n            deployCmd.Usage()\n            os.Exit(1)\n        }\n        fmt.Printf("Deploying %s to %s\\n", *deployTag, *deployEnv)\n    default:\n        fmt.Fprintf(os.Stderr, "Unknown command: %s\\n", os.Args[1])\n        os.Exit(1)\n    }\n}`,
        description: 'Using ContinueOnError lets you handle parse errors yourself instead of the program automatically exiting. This enables custom validation like checking required flags and printing specific error messages.',
      },
    ],

    bestPractices: [
      'Check len(os.Args) before accessing os.Args[1] for the subcommand. Without this check, running the program with no arguments causes an index-out-of-range panic.',
      'Pass os.Args[2:] to the subcommand FlagSet Parse method, skipping both the program name (os.Args[0]) and the subcommand name (os.Args[1]). Passing os.Args[1:] includes the subcommand as a flag, causing errors.',
      'Use flag.ContinueOnError for subcommand FlagSets when you need custom error handling, required flag validation, or specific exit codes. ExitOnError is convenient but gives you no control over the error message format.',
      'Print a top-level usage message listing all available subcommands when no subcommand is provided or when an unknown subcommand is given. Include a brief description of each subcommand.',
      'Consider using cobra or urfave/cli for applications with more than three subcommands. The standard library approach scales linearly in verbosity, while these frameworks provide automatic help, shell completion, and nested commands.',
      'Keep subcommand handler logic in separate functions rather than inlining everything in the switch case. This keeps main() readable and makes each handler independently testable.',
      'Define each FlagSet outside the switch block so that the usage function can reference all commands. If FlagSets are defined inside cases, you cannot print a comprehensive help message.',
    ],

    mistakes: [
      'Passing os.Args[1:] instead of os.Args[2:] to the subcommand FlagSet Parse. This includes the subcommand name itself as an argument, causing an "argument provided but not defined" error or treating the subcommand as a positional argument.',
      'Defining flags on the global flag set and expecting them to work with subcommands. The global flag.Parse() consumes arguments before the subcommand routing happens. Global flags must come before the subcommand name.',
      'Forgetting to handle the default case in the subcommand switch. An unrecognized subcommand should print an error message and available commands, not silently do nothing.',
      'Not validating required flags after parsing. flag.Parse succeeds even when a required flag is not provided — it just uses the default value. You must check for required flags manually and print errors.',
      'Using flag.ExitOnError for all subcommands, which prevents custom error formatting. When the user types a flag incorrectly, they see a generic error message instead of a helpful, context-specific one.',
      'Mixing global flags and subcommands inconsistently. Decide on a convention: either global flags come before the subcommand (app -verbose serve) or all flags are subcommand-specific. Mixing both confuses users.',
    ],
  },

  'environment-variables': {
    explanation: `Environment variables are the universal language of app configuration. Every deployment platform speaks it -- Docker, Kubernetes, systemd, Heroku, AWS Lambda -- and Go makes them dead simple to work with.

## The Core Functions

The \`os\` package gives you everything you need:

- **\`os.Getenv(key)\`** -- returns the value as a string, or \`""\` if not set
- **\`os.LookupEnv(key)\`** -- returns the value AND a boolean (was it actually set?)
- **\`os.Setenv(key, value)\`** -- sets a variable for this process and its children
- **\`os.Environ()\`** -- returns all variables as a \`[]string\` of \`KEY=VALUE\` pairs
- **\`os.Unsetenv(key)\`** -- removes a variable

## The Sneaky \`Getenv\` Trap

Here's a gotcha that bites people: \`os.Getenv("API_KEY")\` returns \`""\` whether the variable is empty *or* completely unset. If you need to tell the difference (and you often do -- "no API key" vs "API key intentionally blank" are very different situations), use \`os.LookupEnv\` instead. The boolean second return value is your friend.

## The Twelve-Factor Way

The twelve-factor app methodology basically says: put your config in env vars. Database URLs, API keys, feature flags, log levels -- all of it. The beauty is that your Go code stays identical across environments. Only the environment changes: \`.env\` file for dev, Docker Compose for staging, Kubernetes secrets for production.

> Think of env vars as your app's "settings menu" that the infrastructure controls, not the code.

## Leveling Up with Libraries

For production apps with lots of config, hand-rolling \`os.Getenv\` calls gets tedious. Libraries like **envconfig**, **cleanenv**, and **viper** map env vars to struct fields using struct tags, handle type conversion (strings to ints, durations, booleans), and validate that required variables are actually set. Worth the import for anything beyond a simple script.`,

    realWorld: [
      {
        title: 'Twelve-factor app configuration',
        description: 'A microservice reads DATABASE_URL, REDIS_URL, PORT, LOG_LEVEL, and API_KEY from environment variables. In development, these are set in a .env file loaded by a tool like direnv or godotenv. In staging, they are set in the Docker Compose file. In production, they come from Kubernetes secrets and ConfigMaps. The Go code is identical across all environments — only the environment changes.',
      },
      {
        title: 'Feature flags via environment variables',
        description: 'A web application checks ENABLE_NEW_CHECKOUT, ENABLE_DARK_MODE, and MAINTENANCE_MODE environment variables to toggle features without code changes or redeployment. The ops team can enable maintenance mode by changing an environment variable and restarting the service, which takes seconds compared to a full deployment cycle.',
      },
      {
        title: 'Test environment configuration',
        description: 'Integration tests set TEST_DATABASE_URL to point at a test database, TEST_REDIS_URL for a test Redis instance, and TEST_TIMEOUT to control test timeouts. Using os.Setenv in TestMain configures the test environment, and tests use os.LookupEnv to determine whether external services are available, skipping integration tests with t.Skip when they are not.',
      },
    ],

    patterns: [
      {
        name: 'Reading environment variables with fallback defaults',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc getEnv(key, fallback string) string {\n    if value, ok := os.LookupEnv(key); ok {\n        return value\n    }\n    return fallback\n}\n\nfunc main() {\n    host := getEnv("APP_HOST", "localhost")\n    port := getEnv("APP_PORT", "8080")\n    env := getEnv("APP_ENV", "development")\n\n    fmt.Printf("Starting %s server on %s:%s\\n", env, host, port)\n}`,
        description: 'The getEnv helper uses os.LookupEnv to distinguish between empty and unset variables. If the variable is set (even to empty), its value is used. If unset, the fallback default is returned. This is cleaner than checking os.Getenv against empty string.',
      },
      {
        name: 'LookupEnv to distinguish empty from unset',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    // os.Getenv cannot tell these apart:\n    //   API_KEY=""  (set but empty)\n    //   API_KEY not set at all\n\n    value, exists := os.LookupEnv("API_KEY")\n    switch {\n    case !exists:\n        fmt.Println("API_KEY is not set — using default auth")\n    case value == "":\n        fmt.Println("API_KEY is empty — auth disabled")\n    default:\n        fmt.Printf("API_KEY is set: %s...\\n", value[:4])\n    }\n}`,
        description: 'LookupEnv returns a boolean indicating whether the variable exists. This lets you implement three-way logic: unset (use default), empty (explicit disable), or set (use value). This distinction matters for sensitive configuration like API keys.',
      },
      {
        name: 'Loading configuration into a struct',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n    "strconv"\n    "time"\n)\n\ntype Config struct {\n    Host         string\n    Port         int\n    ReadTimeout  time.Duration\n    Debug        bool\n}\n\nfunc loadConfig() (Config, error) {\n    port, err := strconv.Atoi(getEnv("PORT", "8080"))\n    if err != nil {\n        return Config{}, fmt.Errorf("invalid PORT: %w", err)\n    }\n\n    timeout, err := time.ParseDuration(getEnv("READ_TIMEOUT", "30s"))\n    if err != nil {\n        return Config{}, fmt.Errorf("invalid READ_TIMEOUT: %w", err)\n    }\n\n    return Config{\n        Host:        getEnv("HOST", "0.0.0.0"),\n        Port:        port,\n        ReadTimeout: timeout,\n        Debug:       getEnv("DEBUG", "false") == "true",\n    }, nil\n}\n\nfunc getEnv(key, fallback string) string {\n    if v, ok := os.LookupEnv(key); ok {\n        return v\n    }\n    return fallback\n}\n\nfunc main() {\n    cfg, err := loadConfig()\n    if err != nil {\n        fmt.Println("Config error:", err)\n        os.Exit(1)\n    }\n    fmt.Printf("Config: %+v\\n", cfg)\n}`,
        description: 'Production pattern for loading typed configuration from environment variables. Each variable is converted from string to its actual type with error handling. The loadConfig function validates all configuration at startup, failing fast with clear error messages rather than crashing later at runtime.',
      },
      {
        name: 'Setting environment variables in tests',
        code: `package config\n\nimport (\n    "os"\n    "testing"\n)\n\nfunc TestLoadConfig(t *testing.T) {\n    // Set env vars for test\n    t.Setenv("PORT", "9090")\n    t.Setenv("HOST", "127.0.0.1")\n    t.Setenv("DEBUG", "true")\n\n    cfg, err := loadConfig()\n    if err != nil {\n        t.Fatalf("unexpected error: %v", err)\n    }\n    if cfg.Port != 9090 {\n        t.Errorf("Port = %d, want 9090", cfg.Port)\n    }\n    if cfg.Host != "127.0.0.1" {\n        t.Errorf("Host = %s, want 127.0.0.1", cfg.Host)\n    }\n    // t.Setenv automatically restores original value after test\n}`,
        description: 'Use t.Setenv in tests (Go 1.17+) to set environment variables that are automatically restored when the test completes. This is cleaner than manual os.Setenv/os.Unsetenv and prevents tests from leaking environment changes to other tests.',
      },
    ],

    bestPractices: [
      'Use os.LookupEnv instead of os.Getenv when you need to distinguish between an empty value and an unset variable. For most configuration, this distinction matters — an empty DATABASE_URL means something different from an unset one.',
      'Validate all environment-based configuration at startup, not at first use. A loadConfig function that reads, converts, and validates all environment variables during initialization fails fast with a clear error rather than crashing minutes later when a database connection is first attempted.',
      'Use t.Setenv in tests instead of os.Setenv/os.Unsetenv pairs. t.Setenv is concurrency-safe, cannot be used with t.Parallel (the testing framework enforces this), and automatically restores the original value.',
      'Prefix your environment variables with your application name to avoid collisions. Use MYAPP_PORT instead of PORT, MYAPP_DB_URL instead of DB_URL. This prevents conflicts with other tools and system variables.',
      'Never log sensitive environment variables like API keys, passwords, or tokens. When logging configuration at startup, redact sensitive values or only log their presence: "API_KEY: [set]" rather than the actual value.',
      'Use a .env.example file in your repository listing all required environment variables with descriptions and example values. This serves as documentation for new developers and deployment checklists.',
      'Convert environment variable strings to typed values (int, bool, duration) as early as possible. Do not scatter strconv.Atoi calls throughout your codebase — centralize all conversion in a configuration loader.',
      'Consider using a configuration library like envconfig for applications with many environment variables. It maps environment variables to struct fields using struct tags and handles type conversion automatically.',
    ],

    mistakes: [
      'Using os.Getenv and checking for empty string to determine if a variable is set. os.Getenv returns empty string for both "not set" and "set to empty". Use os.LookupEnv when the distinction matters.',
      'Setting sensitive configuration values as flag defaults. Flags show up in process listings (ps aux) and usage output. Environment variables are not visible in process listings on most systems, making them more appropriate for secrets.',
      'Not providing default values for optional configuration. A program that crashes because LOG_LEVEL is not set frustrates developers who just want to run it locally. Provide sensible defaults for development and require explicit values only for production-critical settings.',
      'Calling os.Setenv in parallel tests. Environment variables are process-global state. Calling os.Setenv in tests marked with t.Parallel causes data races. Use t.Setenv which panics if t.Parallel has been called, preventing this mistake.',
      'Trusting environment variable values without validation. A PORT value of "abc" will cause strconv.Atoi to fail. A TIMEOUT value of "-5s" will parse as a negative duration. Always validate that converted values are within acceptable ranges.',
      'Hardcoding configuration values instead of reading from environment variables. This forces recompilation for configuration changes and makes the same binary unusable across environments (dev, staging, production).',
      'Modifying environment variables at runtime and expecting them to take effect globally. os.Setenv only affects the current process. It does not update the parent shell, other processes, or persistent system configuration.',
    ],
  },

  'logging': {
    explanation: `Go gives you two logging tools in the standard library: the classic \`log\` package (simple, been around forever) and the modern \`log/slog\` package (structured, production-ready, Go 1.21+). For new code, \`slog\` is the way to go -- but you'll see \`log\` everywhere in existing codebases.

## The Classic \`log\` Package

\`log.Println\`, \`log.Printf\`, and \`log.Fatalf\` write timestamped text messages to stderr. It's goroutine-safe, simple, and does the job for scripts and small tools. You can customize the prefix and timestamp with \`log.SetFlags\` and \`log.SetPrefix\`.

> Fair warning: \`log.Fatal\` calls \`os.Exit(1)\` after logging. That means no deferred cleanup, no graceful shutdown -- just *poof*. Great for startup errors in \`main()\`, dangerous everywhere else.

## Enter \`slog\`: Structured Logging for Grown-Ups

\`slog\` is a game-changer. Instead of formatting log messages as free-form text that nobody can search, it produces **key-value pairs** that come out as human-readable text OR machine-parseable JSON. When your logs end up in Elasticsearch, Datadog, or Loki, structured JSON means you can search by field instead of playing regex roulette.

## Log Levels

\`slog\` has four levels: **Debug**, **Info**, **Warn**, and **Error**. The default suppresses Debug messages. Set the level via environment variables so ops teams can crank up verbosity without redeploying.

## Two Handlers, Two Audiences

- **\`slog.TextHandler\`** -- outputs \`key=value\` pairs, great for reading in your terminal during development
- **\`slog.JSONHandler\`** -- outputs JSON objects, essential for production log aggregation tools

## Structured Attributes

You can attach context to log entries in two ways:

- Alternating key-value pairs: \`slog.Info("request handled", "method", "GET", "status", 200)\`
- Typed constructors: \`slog.Info("request handled", slog.String("method", "GET"), slog.Int("status", 200))\`

The typed form is more efficient and avoids runtime type assertions.

## Per-Request Logging with \`slog.With\`

\`slog.With\` creates a child logger with pre-baked attributes. Create one per request with the request ID, and every subsequent log call automatically carries that context. No more manually adding \`request_id\` to every single log line.

\`slog.Group\` nests attributes under a key for cleaner JSON output, and \`slog.LogAttrs\` is the performance-optimized path for hot loops logging millions of events.`,

    realWorld: [
      {
        title: 'Production web service with JSON logging',
        description: 'A Kubernetes-deployed API server configures slog.JSONHandler writing to stdout, which is captured by the container runtime and forwarded to a log aggregation system like Loki or Elasticsearch. Each request handler creates a child logger with slog.With attaching the request ID, user ID, and trace ID. All log calls within the request carry these fields automatically, enabling correlation of all log entries for a single request across the service.',
      },
      {
        title: 'Debug-level logging for development troubleshooting',
        description: 'A service configures its log level from the LOG_LEVEL environment variable. In production, it runs at Info level, suppressing verbose Debug output. When investigating a production issue, an operator changes the environment variable to debug and restarts the pod. The Debug-level logs reveal the detailed state transitions causing the bug. After fixing the issue, the level returns to Info, reducing log volume and storage costs.',
      },
      {
        title: 'Audit logging with structured fields',
        description: 'A financial application logs every state-changing operation as a structured slog entry with fields like "action", "user_id", "resource_type", "resource_id", "old_value", "new_value", and "timestamp". These structured audit logs are stored in a separate log stream and can be queried by any combination of fields for compliance reporting, security investigations, and change tracking.',
      },
    ],

    patterns: [
      {
        name: 'Basic log package usage',
        code: `package main\n\nimport (\n    "log"\n    "os"\n)\n\nfunc main() {\n    // Default: timestamp + message to stderr\n    log.Println("Server starting")\n\n    // Custom logger with prefix and flags\n    logger := log.New(os.Stdout, "[APP] ",\n        log.Ldate|log.Ltime|log.Lshortfile)\n    logger.Println("Custom logger output")\n\n    // Fatal logs and exits with code 1\n    err := doSomething()\n    if err != nil {\n        log.Fatalf("Fatal error: %v", err)\n    }\n}`,
        description: 'The log package provides simple text logging. log.New creates a custom logger with a specific output, prefix, and flags (date, time, file/line). log.Fatalf is commonly used for startup errors where the program cannot continue.',
      },
      {
        name: 'Structured logging with slog (Go 1.21+)',
        code: `package main\n\nimport (\n    "log/slog"\n    "os"\n)\n\nfunc main() {\n    // JSON handler for production\n    handler := slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{\n        Level: slog.LevelInfo,\n    })\n    logger := slog.New(handler)\n    slog.SetDefault(logger)\n\n    // Structured key-value logging\n    slog.Info("server starting",\n        "host", "0.0.0.0",\n        "port", 8080,\n        "env", "production",\n    )\n    // Output: {"time":"...","level":"INFO","msg":"server starting","host":"0.0.0.0","port":8080,"env":"production"}\n\n    slog.Warn("high memory usage",\n        "used_mb", 1524,\n        "limit_mb", 2048,\n    )\n\n    slog.Error("database connection failed",\n        "error", "connection refused",\n        "host", "db.internal",\n        "retry_in", "5s",\n    )\n}`,
        description: 'slog produces structured log entries with typed key-value pairs. JSONHandler outputs machine-parseable JSON. Each log level method (Info, Warn, Error, Debug) takes a message followed by alternating key-value pairs. slog.SetDefault makes it the default for the slog package-level functions.',
      },
      {
        name: 'Logger with pre-set attributes using slog.With',
        code: `package main\n\nimport (\n    "log/slog"\n    "net/http"\n    "os"\n)\n\nfunc main() {\n    handler := slog.NewJSONHandler(os.Stdout, nil)\n    slog.SetDefault(slog.New(handler))\n\n    http.HandleFunc("/api/users", func(w http.ResponseWriter, r *http.Request) {\n        // Create per-request logger with context fields\n        reqLogger := slog.With(\n            "request_id", r.Header.Get("X-Request-ID"),\n            "method", r.Method,\n            "path", r.URL.Path,\n        )\n\n        reqLogger.Info("handling request")\n\n        // All subsequent logs carry request context\n        users, err := fetchUsers(reqLogger)\n        if err != nil {\n            reqLogger.Error("failed to fetch users", "error", err)\n            http.Error(w, "internal error", 500)\n            return\n        }\n\n        reqLogger.Info("request completed",\n            "user_count", len(users))\n    })\n}`,
        description: 'slog.With creates a child logger with pre-set attributes. Every log call on the child logger automatically includes these attributes. This is the standard pattern for per-request logging — create a logger with the request ID at the start of the handler and pass it to all called functions.',
      },
      {
        name: 'Text handler for development, JSON for production',
        code: `package main\n\nimport (\n    "log/slog"\n    "os"\n)\n\nfunc setupLogger(env string) *slog.Logger {\n    opts := &slog.HandlerOptions{\n        Level: slog.LevelInfo,\n    }\n\n    if env == "development" {\n        opts.Level = slog.LevelDebug\n        return slog.New(slog.NewTextHandler(os.Stdout, opts))\n    }\n\n    return slog.New(slog.NewJSONHandler(os.Stdout, opts))\n}\n\nfunc main() {\n    env := os.Getenv("APP_ENV")\n    logger := setupLogger(env)\n    slog.SetDefault(logger)\n\n    slog.Debug("debug info", "detail", "only visible in dev")\n    slog.Info("server ready", "env", env)\n}`,
        description: 'Use TextHandler in development for human-readable output and JSONHandler in production for machine-parseable logs. Set Debug level in development to see verbose output, and Info or higher in production to reduce log volume.',
      },
      {
        name: 'Grouped attributes with slog.Group',
        code: `package main\n\nimport (\n    "log/slog"\n    "os"\n)\n\nfunc main() {\n    handler := slog.NewJSONHandler(os.Stdout, nil)\n    slog.SetDefault(slog.New(handler))\n\n    slog.Info("request processed",\n        slog.Group("request",\n            slog.String("method", "POST"),\n            slog.String("path", "/api/orders"),\n            slog.Int("size", 1024),\n        ),\n        slog.Group("response",\n            slog.Int("status", 201),\n            slog.String("duration", "45ms"),\n        ),\n    )\n    // Output: {"time":"...","level":"INFO","msg":"request processed",\n    //   "request":{"method":"POST","path":"/api/orders","size":1024},\n    //   "response":{"status":201,"duration":"45ms"}}\n}`,
        description: 'slog.Group nests attributes under a named key in the output. This produces clean, hierarchical JSON output without flat key name collisions. The typed attribute constructors (slog.String, slog.Int) are more efficient than the alternating key-value form.',
      },
    ],

    bestPractices: [
      'Use slog (Go 1.21+) for all new code. The structured output is essential for production log aggregation, and slog is now part of the standard library. Reserve the log package for simple scripts and prototypes.',
      'Configure JSONHandler for production deployments. Log aggregation tools (Elasticsearch, Loki, Datadog) parse JSON efficiently. Text logs require regex parsing which is fragile and slow.',
      'Use slog.With to create per-request or per-operation loggers with contextual attributes. This ensures every log entry within a request carries the request ID, user ID, and trace ID without repeating them in every log call.',
      'Set log levels via environment variables. This lets operations teams adjust verbosity without redeploying. Use Debug for troubleshooting, Info for normal operation, Warn for concerning situations, and Error for failures.',
      'Log at the right level: Debug for detailed internal state, Info for normal operational events, Warn for unexpected but handled situations, Error for failures that need attention. Over-using Error causes alert fatigue.',
      'Include error values as structured attributes rather than formatting them into the message string. slog.Error("query failed", "error", err, "query", sql) is searchable by error type, while slog.Error(fmt.Sprintf("query failed: %v", err)) is not.',
      'Do not log sensitive data like passwords, tokens, credit card numbers, or personal information. Implement a custom slog.Handler that redacts or hashes sensitive fields if your application handles regulated data.',
      'Pass *slog.Logger as a function parameter or embed it in structs rather than using the global default. This makes dependencies explicit, enables per-component log levels, and simplifies testing.',
      'Use slog.LogAttrs for performance-critical hot paths. It avoids the overhead of interface{} boxing that the variadic key-value form incurs. The difference matters when logging millions of events per second.',
      'Include a "component" or "service" attribute in production loggers to identify which part of the system produced each log entry. In a microservice with multiple background goroutines, this attribute is essential for troubleshooting.',
    ],

    mistakes: [
      'Using log.Fatal in HTTP handlers or library code. log.Fatal calls os.Exit(1), which kills the entire process including all other goroutines. In an HTTP handler, this takes down the server for all users instead of just failing one request. Use slog.Error and return an error response instead.',
      'Logging unstructured text with slog by concatenating values into the message string. slog.Info(fmt.Sprintf("user %d logged in from %s", id, ip)) defeats the purpose of structured logging. Use slog.Info("user logged in", "user_id", id, "ip", ip) instead.',
      'Not setting a default logger, leaving slog output going to stderr with TextHandler. Production deployments need JSONHandler writing to stdout (for container log collection). Always configure slog explicitly at startup.',
      'Logging at Debug level in production without a way to change it. If Debug is the default level, production logs become enormous. Default to Info and only enable Debug for troubleshooting specific issues.',
      'Using fmt.Println for logging in production code. fmt.Println has no timestamps, no levels, no structure, and is not goroutine-safe for concurrent writes to stdout. Always use slog or log.',
      'Creating a new logger for every log call instead of reusing a configured logger. Logger creation allocates memory. Create the logger once and reuse it throughout the request or component lifetime.',
      'Logging every incoming request at Info level in high-traffic services. At 10,000 requests per second, Info-level request logging produces 864 million log entries per day. Use Debug for request logging, or sample logs at Info level.',
      'Not including enough context in error logs. slog.Error("failed") is useless for debugging. Include what operation failed, what input caused it, and the actual error: slog.Error("failed to process order", "order_id", id, "error", err).',
    ],
  },

  'http-client': {
    explanation: `Go's \`net/http\` package ships a production-quality HTTP client right out of the box. You can fire off a request with \`http.Get(url)\` in one line -- but the default client has a dirty secret: **no timeout**. Your request could hang forever, which is basically a ticking time bomb in production.

## Rule #1: Always Set a Timeout

Create a custom \`http.Client\` with an explicit \`Timeout\`. This covers the entire request lifecycle -- dialing, TLS handshake, sending, and reading the response. For finer control, configure the \`Transport\` with per-phase timeouts.

## Rule #2: Always Close the Body

\`resp.Body\` is an \`io.ReadCloser\` that **must** be closed when you're done, even if you don't need the body. Skip this and you'll leak TCP connections until your app chokes with "too many open files." The pattern is simple: check the error, then immediately \`defer resp.Body.Close()\`.

> Think of it like checking out a library book -- if you never return it, eventually nobody else can borrow one either.

## Building Requests with Context

For anything beyond a simple GET, use \`http.NewRequestWithContext\`. It takes a \`context.Context\` for cancellation, a method, URL, and optional body. Pass the request to \`client.Do(req)\` to execute it. The magic: if the parent context is cancelled (user navigated away, deadline expired), the HTTP request gets cancelled automatically. No wasted work.

## Reading Responses

Read the body with \`io.ReadAll\` or decode directly with \`json.NewDecoder(resp.Body).Decode(&target)\`. For untrusted sources, wrap the body in \`io.LimitReader(resp.Body, maxBytes)\` to protect against servers that try to send you the entire internet.

## Gotcha: Status Codes Are Not Errors

A \`nil\` error from \`client.Do\` just means the HTTP round-trip succeeded -- you could still be looking at a 404 or 500. Always check \`resp.StatusCode\` before celebrating.

## Bonus Features

Go's client automatically follows redirects (up to 10), handles cookies, supports HTTP/2 over HTTPS, and manages a connection pool for reuse. Reuse your \`http.Client\` across requests -- creating a new one each time throws away connection pooling.`,

    realWorld: [
      {
        title: 'Microservice-to-microservice communication',
        description: 'In a microservice architecture, services communicate via HTTP APIs. A user service calls the payment service to process a charge, using http.Client with a 5-second timeout and context propagation from the original user request. If the user cancels their browser request, the context cancellation propagates through the chain, cancelling the payment API call and freeing resources. The client is configured with connection pooling to handle hundreds of concurrent outbound requests.',
      },
      {
        title: 'Third-party API integration',
        description: 'An application integrates with the Stripe API, GitHub API, or Twilio API using an http.Client configured with appropriate timeouts, retry logic with exponential backoff, and rate limiting. The client adds authentication headers to every request, parses JSON responses into Go structs, and handles API-specific error responses by checking status codes and parsing error bodies.',
      },
      {
        title: 'Health check and service discovery',
        description: 'A load balancer or orchestrator periodically checks the health of downstream services by making HTTP GET requests to their /health endpoints. The http.Client has a short timeout (2 seconds) because health checks must fail quickly. The checker runs in a goroutine with a ticker and reports results through channels to the routing table that directs traffic away from unhealthy instances.',
      },
    ],

    patterns: [
      {
        name: 'Simple GET request',
        code: `package main\n\nimport (\n    "fmt"\n    "io"\n    "log"\n    "net/http"\n)\n\nfunc main() {\n    resp, err := http.Get("https://api.example.com/data")\n    if err != nil {\n        log.Fatal(err)\n    }\n    defer resp.Body.Close()\n\n    body, err := io.ReadAll(resp.Body)\n    if err != nil {\n        log.Fatal(err)\n    }\n\n    fmt.Printf("Status: %d\\n", resp.StatusCode)\n    fmt.Printf("Body: %s\\n", body)\n}`,
        description: 'The simplest HTTP request. Always check the error from http.Get, always defer resp.Body.Close(), and always read the body. Note that http.Get uses http.DefaultClient which has no timeout — this is acceptable for scripts but not for production services.',
      },
      {
        name: 'HTTP client with timeout and context',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "io"\n    "log"\n    "net/http"\n    "time"\n)\n\nfunc main() {\n    client := &http.Client{\n        Timeout: 10 * time.Second,\n    }\n\n    ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)\n    defer cancel()\n\n    req, err := http.NewRequestWithContext(ctx, http.MethodGet,\n        "https://api.example.com/users", nil)\n    if err != nil {\n        log.Fatal(err)\n    }\n\n    req.Header.Set("Authorization", "Bearer token123")\n    req.Header.Set("Accept", "application/json")\n\n    resp, err := client.Do(req)\n    if err != nil {\n        log.Fatal(err)\n    }\n    defer resp.Body.Close()\n\n    body, err := io.ReadAll(resp.Body)\n    if err != nil {\n        log.Fatal(err)\n    }\n\n    fmt.Printf("Status: %d\\nBody: %s\\n", resp.StatusCode, body)\n}`,
        description: 'Production pattern with explicit timeout, context for cancellation, custom headers, and proper cleanup. http.NewRequestWithContext ties the request to a context, so cancelling the context cancels the request. The client Timeout provides a safety net if the context does not have its own deadline.',
      },
      {
        name: 'POST request with JSON body',
        code: `package main\n\nimport (\n    "bytes"\n    "context"\n    "encoding/json"\n    "fmt"\n    "log"\n    "net/http"\n    "time"\n)\n\ntype CreateUserReq struct {\n    Name  string ` + "`" + `json:"name"` + "`" + `\n    Email string ` + "`" + `json:"email"` + "`" + `\n}\n\ntype CreateUserResp struct {\n    ID    int    ` + "`" + `json:"id"` + "`" + `\n    Name  string ` + "`" + `json:"name"` + "`" + `\n}\n\nfunc main() {\n    client := &http.Client{Timeout: 10 * time.Second}\n\n    payload := CreateUserReq{Name: "Alice", Email: "alice@example.com"}\n    body, err := json.Marshal(payload)\n    if err != nil {\n        log.Fatal(err)\n    }\n\n    ctx := context.Background()\n    req, err := http.NewRequestWithContext(ctx, http.MethodPost,\n        "https://api.example.com/users", bytes.NewReader(body))\n    if err != nil {\n        log.Fatal(err)\n    }\n    req.Header.Set("Content-Type", "application/json")\n\n    resp, err := client.Do(req)\n    if err != nil {\n        log.Fatal(err)\n    }\n    defer resp.Body.Close()\n\n    if resp.StatusCode != http.StatusCreated {\n        log.Fatalf("unexpected status: %d", resp.StatusCode)\n    }\n\n    var user CreateUserResp\n    if err := json.NewDecoder(resp.Body).Decode(&user); err != nil {\n        log.Fatal(err)\n    }\n    fmt.Printf("Created user: %+v\\n", user)\n}`,
        description: 'POST request with JSON encoding/decoding. Marshal the request body, create the request with bytes.NewReader, set Content-Type header, check the response status code, and decode the JSON response body into a struct. This pattern covers 90% of REST API client interactions.',
      },
      {
        name: 'Reusable API client with connection pooling',
        code: `package main\n\nimport (\n    "context"\n    "encoding/json"\n    "fmt"\n    "net"\n    "net/http"\n    "time"\n)\n\ntype APIClient struct {\n    baseURL    string\n    httpClient *http.Client\n}\n\nfunc NewAPIClient(baseURL string) *APIClient {\n    transport := &http.Transport{\n        MaxIdleConns:        100,\n        MaxIdleConnsPerHost: 10,\n        IdleConnTimeout:     90 * time.Second,\n        DialContext: (&net.Dialer{\n            Timeout:   5 * time.Second,\n            KeepAlive: 30 * time.Second,\n        }).DialContext,\n    }\n\n    return &APIClient{\n        baseURL: baseURL,\n        httpClient: &http.Client{\n            Timeout:   30 * time.Second,\n            Transport: transport,\n        },\n    }\n}\n\nfunc (c *APIClient) Get(ctx context.Context, path string, result interface{}) error {\n    req, err := http.NewRequestWithContext(ctx, http.MethodGet,\n        c.baseURL+path, nil)\n    if err != nil {\n        return fmt.Errorf("creating request: %w", err)\n    }\n\n    resp, err := c.httpClient.Do(req)\n    if err != nil {\n        return fmt.Errorf("executing request: %w", err)\n    }\n    defer resp.Body.Close()\n\n    if resp.StatusCode >= 400 {\n        return fmt.Errorf("API error: status %d", resp.StatusCode)\n    }\n\n    if err := json.NewDecoder(resp.Body).Decode(result); err != nil {\n        return fmt.Errorf("decoding response: %w", err)\n    }\n    return nil\n}`,
        description: 'A reusable HTTP client wrapper with configured transport for connection pooling, per-phase timeouts, and context propagation. The Transport settings control connection pool size, idle connection lifetime, and dial timeout. This client is safe for concurrent use by multiple goroutines.',
      },
    ],

    bestPractices: [
      'Always set a Timeout on http.Client for production code. The default http.DefaultClient has no timeout, meaning a slow or unresponsive server causes your goroutine to hang indefinitely, eventually exhausting resources.',
      'Always close resp.Body, even if you do not need to read it. Unclosed bodies prevent TCP connection reuse, leading to connection pool exhaustion. Use defer resp.Body.Close() immediately after the error check.',
      'Use http.NewRequestWithContext instead of http.NewRequest. Context integration enables cancellation propagation — if the parent request is cancelled, the outgoing HTTP request is cancelled automatically.',
      'Check resp.StatusCode before reading the body. A non-nil error from client.Do only indicates transport-level failures (DNS, connection, timeout). HTTP error responses (4xx, 5xx) return a nil error with the status code in the response.',
      'Reuse http.Client instances across requests. Creating a new client per request wastes the connection pool. Create one client at startup and share it — http.Client is safe for concurrent use.',
      'Configure the Transport for connection pooling: MaxIdleConns, MaxIdleConnsPerHost, and IdleConnTimeout. The defaults (100 idle conns, 2 per host) are conservative for services that make many requests to the same backend.',
      'Use io.LimitReader(resp.Body, maxBytes) when reading responses from untrusted sources. Without a limit, a malicious server can send gigabytes of data, exhausting your memory.',
      'Read the response body completely before closing it. Closing without reading prevents connection reuse because the client cannot know if there is more data in the TCP stream. If you truly do not need the body, use io.Copy(io.Discard, resp.Body).',
      'Implement retry logic with exponential backoff for transient failures. Check for network errors and 5xx status codes, retry with increasing delays, and use a maximum retry count to avoid infinite loops.',
    ],

    mistakes: [
      'Not setting a timeout on http.Client. The default client waits forever. In production, a downstream service outage causes goroutines to pile up waiting for responses, eventually crashing the process with out-of-memory errors.',
      'Not closing resp.Body after reading. Each unclosed body holds a TCP connection open. After the connection pool is exhausted, new requests fail with "too many open files" or hang waiting for a free connection.',
      'Treating a nil error from client.Do as success. A 404 or 500 response returns a nil error — the HTTP round trip succeeded even though the server returned an error status. Always check resp.StatusCode.',
      'Creating a new http.Client for every request. Each client has its own connection pool. Creating clients per-request means no connection reuse, leading to excessive TCP connections and high latency from repeated TLS handshakes.',
      'Using http.Get or http.Post in library code without accepting a context. This prevents callers from cancelling requests. Always accept context.Context as the first parameter and use http.NewRequestWithContext.',
      'Not reading the response body before closing it. Calling resp.Body.Close() without reading prevents connection reuse. Drain unneeded bodies with io.Copy(io.Discard, resp.Body) before closing.',
      'Ignoring Content-Type headers on POST/PUT requests. Many APIs require Content-Type: application/json to be set explicitly. Missing it can cause the server to reject the request or misinterpret the body.',
      'Using string concatenation for URLs instead of url.URL or path.Join. Building URLs with fmt.Sprintf can produce invalid URLs when parameters contain special characters. Use the url package for proper URL construction and encoding.',
    ],
  },

  'http-server': {
    explanation: `Here's something wild: Go's standard library HTTP server is the *same one* used in production at Google, Cloudflare, and Twitch. No nginx reverse proxy required for basic setups, no "development only" disclaimers. It's production-grade out of the box.

## The Basics

Register a handler with \`http.HandleFunc\`, start the server with \`http.ListenAndServe\`, and you're live. Each handler gets an \`http.ResponseWriter\` (to write responses) and an \`*http.Request\` (the incoming request). The server spins up a goroutine per connection, so handlers run concurrently -- keep that in mind.

## Go 1.22: Routing Got Awesome

Before 1.22, the default router was... embarrassingly basic. No method matching, no path parameters, just prefix matching. Now you can write patterns like:

- \`"GET /api/users/\`\`{id}"\` -- matches GET requests and extracts \`id\` via \`r.PathValue("id")\`
- \`"POST /api/users"\` -- only matches POST
- \`"/api/\`\`{$}"\` -- exact match only (no prefix matching)
- \`"/static/\`\`{path...}"\` -- wildcard that captures the rest of the URL

This eliminates the need for third-party routers in most applications. Huge upgrade.

## Production: Timeouts Are Not Optional

For production, create an \`http.Server\` struct instead of using the convenience function. Configure \`ReadTimeout\`, \`WriteTimeout\`, and \`IdleTimeout\`. Without them, a slow client can hold connections open forever -- this is literally how Slowloris attacks work.

## Middleware: The Composable Wrapper

Middleware is a function that takes an \`http.Handler\` and returns a new one, wrapping behavior around it. Logging, auth, CORS, rate limiting, panic recovery -- they all compose beautifully: \`handler = logging(auth(rateLimit(myHandler)))\`. It's like Russian nesting dolls, but useful.

## Graceful Shutdown

\`server.Shutdown(ctx)\` stops accepting new connections while letting in-flight requests finish within a deadline. This is essential for zero-downtime deployments in Kubernetes -- when the pod gets SIGTERM, you want to finish serving current requests before exiting, not just pull the plug.`,

    realWorld: [
      {
        title: 'REST API microservice',
        description: 'A user management service exposes REST endpoints: GET /api/users, GET /api/users/{id}, POST /api/users, PUT /api/users/{id}, DELETE /api/users/{id}. Using Go 1.22 enhanced routing, each endpoint is a separate handler with the HTTP method embedded in the pattern. The server configures read and write timeouts, runs behind a load balancer, and implements graceful shutdown for zero-downtime deployments.',
      },
      {
        title: 'API gateway with middleware chain',
        description: 'An API gateway routes requests to backend services with a middleware chain: request logging, authentication (validating JWT tokens), rate limiting (per API key), CORS header injection, and panic recovery. Each middleware is a function wrapping the next handler. The gateway uses Go 1.22 path parameters to extract the service name and forwards requests to the appropriate backend.',
      },
      {
        title: 'Static file server with API routes',
        description: 'A web application serves a React frontend from a /static/ directory and exposes API endpoints under /api/. http.FileServer handles static files, while custom handlers serve the API. The Go 1.22 wildcard pattern "/static/{path...}" captures the file path, and the exact match "/{$}" serves the index.html for the SPA. This single Go binary serves both the frontend and backend.',
      },
    ],

    patterns: [
      {
        name: 'Basic HTTP server with Go 1.22 routing',
        code: `package main\n\nimport (\n    "encoding/json"\n    "fmt"\n    "log"\n    "net/http"\n)\n\nfunc main() {\n    mux := http.NewServeMux()\n\n    // Go 1.22 enhanced patterns with method + path params\n    mux.HandleFunc("GET /api/users", listUsers)\n    mux.HandleFunc("GET /api/users/{id}", getUser)\n    mux.HandleFunc("POST /api/users", createUser)\n    mux.HandleFunc("DELETE /api/users/{id}", deleteUser)\n\n    // Exact match with {$} — only matches /health, not /health/foo\n    mux.HandleFunc("GET /health/{$}", healthCheck)\n\n    fmt.Println("Server starting on :8080")\n    log.Fatal(http.ListenAndServe(":8080", mux))\n}\n\nfunc getUser(w http.ResponseWriter, r *http.Request) {\n    id := r.PathValue("id") // Go 1.22 path parameter\n    json.NewEncoder(w).Encode(map[string]string{\n        "id": id, "name": "Alice",\n    })\n}\n\nfunc listUsers(w http.ResponseWriter, r *http.Request) {\n    w.Header().Set("Content-Type", "application/json")\n    json.NewEncoder(w).Encode([]string{"Alice", "Bob"})\n}\n\nfunc createUser(w http.ResponseWriter, r *http.Request) {\n    w.WriteHeader(http.StatusCreated)\n    fmt.Fprintln(w, "User created")\n}\n\nfunc deleteUser(w http.ResponseWriter, r *http.Request) {\n    id := r.PathValue("id")\n    fmt.Fprintf(w, "Deleted user %s", id)\n}\n\nfunc healthCheck(w http.ResponseWriter, r *http.Request) {\n    w.Write([]byte("OK"))\n}`,
        description: 'Go 1.22 enhanced ServeMux supports HTTP method matching and path parameters in patterns. "GET /api/users/{id}" matches only GET requests and extracts the id parameter. r.PathValue("id") retrieves the captured value. This eliminates the need for third-party routers for most applications.',
      },
      {
        name: 'Production server with timeouts and graceful shutdown',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "log"\n    "net/http"\n    "os"\n    "os/signal"\n    "syscall"\n    "time"\n)\n\nfunc main() {\n    mux := http.NewServeMux()\n    mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {\n        w.Write([]byte("OK"))\n    })\n\n    server := &http.Server{\n        Addr:         ":8080",\n        Handler:      mux,\n        ReadTimeout:  15 * time.Second,\n        WriteTimeout: 15 * time.Second,\n        IdleTimeout:  60 * time.Second,\n    }\n\n    // Start server in a goroutine\n    go func() {\n        fmt.Println("Server starting on :8080")\n        if err := server.ListenAndServe(); err != http.ErrServerClosed {\n            log.Fatalf("Server error: %v", err)\n        }\n    }()\n\n    // Wait for interrupt signal\n    quit := make(chan os.Signal, 1)\n    signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)\n    <-quit\n\n    fmt.Println("Shutting down gracefully...")\n    ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)\n    defer cancel()\n\n    if err := server.Shutdown(ctx); err != nil {\n        log.Fatalf("Forced shutdown: %v", err)\n    }\n    fmt.Println("Server stopped")\n}`,
        description: 'Production pattern with read/write/idle timeouts to prevent slow client attacks, and graceful shutdown that finishes in-flight requests before exiting. The server runs in a goroutine while main blocks on a signal. Shutdown waits up to 30 seconds for active requests to complete.',
      },
      {
        name: 'Middleware pattern',
        code: `package main\n\nimport (\n    "log"\n    "net/http"\n    "time"\n)\n\n// Middleware type: takes a handler, returns a handler\nfunc loggingMiddleware(next http.Handler) http.Handler {\n    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n        start := time.Now()\n        next.ServeHTTP(w, r)\n        log.Printf("%s %s %s", r.Method, r.URL.Path, time.Since(start))\n    })\n}\n\nfunc recoveryMiddleware(next http.Handler) http.Handler {\n    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n        defer func() {\n            if err := recover(); err != nil {\n                log.Printf("Panic recovered: %v", err)\n                http.Error(w, "Internal Server Error", 500)\n            }\n        }()\n        next.ServeHTTP(w, r)\n    })\n}\n\nfunc main() {\n    mux := http.NewServeMux()\n    mux.HandleFunc("GET /api/data", func(w http.ResponseWriter, r *http.Request) {\n        w.Write([]byte("Hello, World!"))\n    })\n\n    // Compose middleware: recovery wraps logging wraps mux\n    handler := recoveryMiddleware(loggingMiddleware(mux))\n    log.Fatal(http.ListenAndServe(":8080", handler))\n}`,
        description: 'Middleware wraps an http.Handler with additional behavior. The logging middleware records request duration, and the recovery middleware catches panics to prevent server crashes. Middleware composes by nesting: the outermost middleware runs first.',
      },
      {
        name: 'Wildcard path and file serving',
        code: `package main\n\nimport (\n    "log"\n    "net/http"\n)\n\nfunc main() {\n    mux := http.NewServeMux()\n\n    // Go 1.22 wildcard: {path...} captures the rest of the URL\n    mux.Handle("GET /static/{path...}",\n        http.StripPrefix("/static/",\n            http.FileServer(http.Dir("./public"))))\n\n    // API routes\n    mux.HandleFunc("GET /api/status", func(w http.ResponseWriter, r *http.Request) {\n        w.Write([]byte("OK"))\n    })\n\n    // SPA fallback: serve index.html for all other GET requests\n    mux.HandleFunc("GET /{$}", func(w http.ResponseWriter, r *http.Request) {\n        http.ServeFile(w, r, "./public/index.html")\n    })\n\n    log.Fatal(http.ListenAndServe(":8080", mux))\n}`,
        description: 'The {path...} wildcard captures the remainder of the URL path, enabling file serving. StripPrefix removes the /static/ prefix before looking up files. The {$} exact match serves the SPA index.html only for the root path.',
      },
    ],

    bestPractices: [
      'Always set ReadTimeout, WriteTimeout, and IdleTimeout on production http.Server instances. Without them, slow or malicious clients can hold connections open indefinitely, exhausting server resources.',
      'Use Go 1.22 enhanced ServeMux patterns with method matching instead of checking r.Method inside handlers. "GET /api/users/{id}" is cleaner and more declarative than a handler that switches on r.Method.',
      'Implement graceful shutdown with server.Shutdown to finish in-flight requests before exiting. Kubernetes sends SIGTERM before killing a pod, giving the server time to drain connections.',
      'Use middleware for cross-cutting concerns like logging, authentication, CORS, and panic recovery. This keeps handler functions focused on business logic.',
      'Always set Content-Type headers explicitly. Go sets Content-Type by sniffing the first 512 bytes of the response, which can be wrong. Set w.Header().Set("Content-Type", "application/json") before writing JSON responses.',
      'Call w.WriteHeader before writing the body. Writing the body implicitly sends a 200 status code. If you need a different status, call w.WriteHeader(http.StatusCreated) before w.Write or json.NewEncoder(w).Encode.',
      'Recover from panics in handlers with middleware. An unrecovered panic in a handler crashes only that goroutine (the net/http server recovers panics per-connection), but the client gets a broken response. Recovery middleware sends a proper 500 response.',
      'Use httptest.NewServer and httptest.NewRecorder for testing handlers. httptest provides an in-process HTTP server and a response recorder that captures handler output without network overhead.',
      'Do not store request-scoped values in global variables. With goroutine-per-request concurrency, global state causes data races. Use context.WithValue or pass values through function parameters.',
      'Serve health check endpoints for load balancers and orchestrators. A /health or /readyz endpoint returns 200 when the server is ready to accept traffic. Kubernetes readiness probes check this endpoint.',
    ],

    mistakes: [
      'Using http.ListenAndServe without timeouts in production. This is vulnerable to Slowloris attacks where a client opens a connection and sends data very slowly, holding a goroutine and connection open indefinitely.',
      'Not calling w.WriteHeader before w.Write when you need a non-200 status. The first call to w.Write sends a 200 status implicitly. After that, calling w.WriteHeader has no effect and logs a "superfluous response.WriteHeader call" warning.',
      'Writing to the ResponseWriter after the handler returns. The ResponseWriter and Request are only valid during the handler call. Launching a goroutine that writes to w after the handler returns causes data races and corrupted responses.',
      'Not draining the request body before closing it. For keep-alive connections, the next request body might be confused with leftover data from the previous request. Read and discard unused body data.',
      'Forgetting that ServeMux patterns with trailing slashes are prefix matches. The pattern "/api/" matches /api/anything. Use "/api/{$}" (Go 1.22) for exact path matching when you want only /api/ to match.',
      'Using the default ServeMux (http.DefaultServeMux) in production. Any library that calls http.HandleFunc registers handlers on the default mux, potentially exposing debug endpoints like /debug/pprof/. Create an explicit http.NewServeMux().',
      'Not handling the case where ListenAndServe returns http.ErrServerClosed after graceful shutdown. ErrServerClosed is the expected error from Shutdown — treat it as success, not failure.',
      'Blocking in handler functions with expensive synchronous operations. Since each request runs in its own goroutine, blocking is safe for correctness, but it limits throughput. Consider using context deadlines to bound handler execution time.',
    ],
  },

  'tcp-server': {
    explanation: `When HTTP is too high-level and you need to go deeper -- custom protocols, game servers, database drivers, chat systems, load balancers -- you reach for Go's \`net\` package and build a raw TCP server.

## The Goroutine-Per-Connection Model

The pattern is elegantly simple:

1. Call \`net.Listen("tcp", ":9000")\` to bind a port
2. Loop forever calling \`listener.Accept()\` (blocks until a client connects)
3. Hand each connection to its own goroutine with \`go handleConnection(conn)\`

That's it. This scales beautifully because goroutines are cheap -- 10,000 concurrent TCP connections means 10,000 goroutines using only tens of megabytes of stack memory. You get the simplicity of blocking I/O with the performance of async I/O. This is Go's superpower.

## Reading and Writing

\`net.Conn\` implements both \`io.Reader\` and \`io.Writer\`, so all your favorite I/O tools work. For text-based protocols, use \`bufio.Scanner\` for line-by-line reading. For binary protocols, \`encoding/binary\` and \`io.ReadFull\` handle structured data. Writing is just \`fmt.Fprintf(conn, ...)\` or \`conn.Write(data)\`.

## Timeouts: Don't Skip These

Without deadlines, a client that connects and just... sits there... holds your goroutine hostage forever. Set \`conn.SetReadDeadline\` and \`conn.SetWriteDeadline\` to clean up unresponsive connections automatically. Reset the deadline before each operation to implement an inactivity timeout rather than an absolute one.

> It's like a restaurant table with a time limit -- if you stop ordering, we give the table to someone else.

## Graceful Shutdown

Close the listener (makes \`Accept\` return an error), then use a \`sync.WaitGroup\` to wait for all active connection goroutines to finish. A context or done channel tells handlers it's time to wrap up. This is essential for zero-downtime deployments where you want to finish current conversations before shutting the door.`,

    realWorld: [
      {
        title: 'Custom protocol server (Redis-like key-value store)',
        description: 'A lightweight key-value store implements a custom text protocol over TCP: "SET key value", "GET key", "DEL key". Each client connection runs in its own goroutine, reading commands with bufio.Scanner and writing responses. A sync.RWMutex protects the in-memory map. This is essentially how Redis, Memcached, and similar systems work — a TCP server with a command parser and in-memory data structure.',
      },
      {
        title: 'TCP proxy or load balancer',
        description: 'A layer-4 load balancer accepts TCP connections on a frontend port and proxies them to backend servers using round-robin selection. For each client connection, it opens a connection to a backend, then launches two goroutines to copy data bidirectionally using io.Copy. This is the basic architecture of tools like HAProxy, envoy (at the TCP layer), and Go-based proxies.',
      },
      {
        title: 'Chat server with broadcast',
        description: 'A chat server accepts TCP connections from multiple clients, each handled by a goroutine. When a client sends a message, the handler sends it to a central broadcast channel. A hub goroutine reads from the broadcast channel and writes the message to all connected clients through their individual connection channels. Disconnected clients are removed from the client list.',
      },
    ],

    patterns: [
      {
        name: 'Basic TCP server with goroutine-per-connection',
        code: `package main\n\nimport (\n    "bufio"\n    "fmt"\n    "log"\n    "net"\n)\n\nfunc main() {\n    listener, err := net.Listen("tcp", ":9000")\n    if err != nil {\n        log.Fatal(err)\n    }\n    defer listener.Close()\n    fmt.Println("TCP server listening on :9000")\n\n    for {\n        conn, err := listener.Accept()\n        if err != nil {\n            log.Println("Accept error:", err)\n            continue\n        }\n        go handleConnection(conn)\n    }\n}\n\nfunc handleConnection(conn net.Conn) {\n    defer conn.Close()\n    remoteAddr := conn.RemoteAddr().String()\n    fmt.Printf("Client connected: %s\\n", remoteAddr)\n\n    scanner := bufio.NewScanner(conn)\n    for scanner.Scan() {\n        message := scanner.Text()\n        fmt.Printf("[%s] %s\\n", remoteAddr, message)\n        // Echo back\n        fmt.Fprintf(conn, "Echo: %s\\n", message)\n    }\n    fmt.Printf("Client disconnected: %s\\n", remoteAddr)\n}`,
        description: 'The fundamental TCP server pattern. net.Listen creates a listener, Accept blocks until a client connects, and each connection is handled in its own goroutine. bufio.Scanner reads line by line, and fmt.Fprintf writes back to the connection. Always defer conn.Close() to clean up.',
      },
      {
        name: 'TCP server with connection timeouts',
        code: `package main\n\nimport (\n    "bufio"\n    "fmt"\n    "log"\n    "net"\n    "time"\n)\n\nfunc main() {\n    listener, err := net.Listen("tcp", ":9000")\n    if err != nil {\n        log.Fatal(err)\n    }\n    defer listener.Close()\n\n    for {\n        conn, err := listener.Accept()\n        if err != nil {\n            log.Println("Accept error:", err)\n            continue\n        }\n        go handleConn(conn)\n    }\n}\n\nfunc handleConn(conn net.Conn) {\n    defer conn.Close()\n\n    scanner := bufio.NewScanner(conn)\n    for {\n        // Reset read deadline before each read\n        conn.SetReadDeadline(time.Now().Add(30 * time.Second))\n        if !scanner.Scan() {\n            break // timeout, EOF, or error\n        }\n        msg := scanner.Text()\n\n        // Reset write deadline before writing\n        conn.SetWriteDeadline(time.Now().Add(10 * time.Second))\n        fmt.Fprintf(conn, "Received: %s\\n", msg)\n    }\n\n    if err := scanner.Err(); err != nil {\n        log.Printf("Connection error: %v\\n", err)\n    }\n}`,
        description: 'Production TCP servers must set deadlines to prevent idle connections from consuming resources. SetReadDeadline causes Read to return an error after the deadline, and SetWriteDeadline does the same for Write. Reset the deadline before each operation to implement an inactivity timeout rather than an absolute timeout.',
      },
      {
        name: 'TCP server with graceful shutdown',
        code: `package main\n\nimport (\n    "bufio"\n    "context"\n    "fmt"\n    "log"\n    "net"\n    "os"\n    "os/signal"\n    "sync"\n    "syscall"\n)\n\nfunc main() {\n    ctx, stop := signal.NotifyContext(context.Background(),\n        syscall.SIGINT, syscall.SIGTERM)\n    defer stop()\n\n    listener, err := net.Listen("tcp", ":9000")\n    if err != nil {\n        log.Fatal(err)\n    }\n    fmt.Println("TCP server on :9000")\n\n    var wg sync.WaitGroup\n\n    // Close listener when context is cancelled\n    go func() {\n        <-ctx.Done()\n        fmt.Println("Shutting down...")\n        listener.Close()\n    }()\n\n    for {\n        conn, err := listener.Accept()\n        if err != nil {\n            if ctx.Err() != nil {\n                break // shutdown requested\n            }\n            log.Println("Accept error:", err)\n            continue\n        }\n\n        wg.Add(1)\n        go func() {\n            defer wg.Done()\n            handleConn(ctx, conn)\n        }()\n    }\n\n    wg.Wait()\n    fmt.Println("All connections closed. Server stopped.")\n}\n\nfunc handleConn(ctx context.Context, conn net.Conn) {\n    defer conn.Close()\n    scanner := bufio.NewScanner(conn)\n    for scanner.Scan() {\n        select {\n        case <-ctx.Done():\n            fmt.Fprintf(conn, "Server shutting down\\n")\n            return\n        default:\n            fmt.Fprintf(conn, "Echo: %s\\n", scanner.Text())\n        }\n    }\n}`,
        description: 'Graceful shutdown pattern: signal.NotifyContext creates a context cancelled by SIGINT/SIGTERM. Closing the listener makes Accept return an error. WaitGroup tracks active connections and ensures main waits for all handlers to finish before exiting. Handlers check ctx.Done() to exit promptly.',
      },
    ],

    bestPractices: [
      'Always handle each connection in its own goroutine using go handleConnection(conn). Handling connections serially in the Accept loop means only one client can be served at a time, defeating the purpose of a server.',
      'Set read and write deadlines on connections to prevent resource exhaustion from idle or slow clients. A connection without deadlines can hold a goroutine and file descriptor indefinitely.',
      'Always defer conn.Close() at the start of the connection handler. This ensures the connection is closed even if the handler panics. Unclosed connections leak file descriptors and eventually cause "too many open files" errors.',
      'Use bufio.Scanner or bufio.Reader for text protocols instead of raw conn.Read. Scanner handles line splitting, partial reads, and buffering automatically, reducing the chance of protocol parsing bugs.',
      'Implement graceful shutdown using a context, WaitGroup, and listener close. This ensures active connections finish processing before the server exits, which is essential for zero-downtime deployments.',
      'Log client addresses on connect and disconnect for debugging. Use conn.RemoteAddr().String() to identify clients in log messages.',
      'Limit the maximum number of concurrent connections using a semaphore (buffered channel) or a connection counter. Without limits, a server under heavy load can exhaust memory and file descriptors.',
      'Use net.ListenConfig for advanced listener configuration like SO_REUSEPORT, which allows multiple server processes to listen on the same port for load distribution.',
    ],

    mistakes: [
      'Handling connections in the Accept loop instead of in goroutines. This serializes all client handling — while one client is being served, no other clients can connect.',
      'Not setting timeouts on connections. A client that connects and then stops sending data holds a goroutine open forever. In production, this leads to goroutine leaks that slowly exhaust server resources.',
      'Not closing connections when the handler finishes. Forgetting conn.Close() leaks file descriptors. After reaching the OS file descriptor limit (often 1024 by default), the server cannot accept new connections.',
      'Ignoring Accept errors. Transient errors like "too many open files" should be logged and retried. Only fatal errors (like the listener being closed for shutdown) should break the Accept loop.',
      'Assuming conn.Read fills the entire buffer. TCP is a stream protocol — Read can return any number of bytes from 1 to len(buffer). Use io.ReadFull for fixed-size reads or bufio.Scanner for line-delimited protocols.',
      'Not handling the error from conn.Write. Write can fail if the client disconnects mid-transmission. Ignoring the error means the server continues processing a request for a client that will never receive the response.',
      'Using a single buffer across goroutines. Each connection handler must have its own buffer. Sharing a buffer between concurrent handlers causes data corruption.',
    ],
  },

  'context': {
    explanation: `If goroutines and channels are Go's concurrency engine, \`context\` is the steering wheel. It's how you tell a bunch of goroutines "hey, time's up" or "never mind, the user left." Every production Go server uses it, and once it clicks, you'll wonder how you ever lived without it.

## The Starting Points

- **\`context.Background()\`** -- the root context. Use it in \`main()\`, init code, and tests.
- **\`context.TODO()\`** -- identical to Background, but says "I haven't figured out which context to use yet." It's a placeholder for refactoring.

## Cancellation: One Call to Rule Them All

\`context.WithCancel(parent)\` creates a child context with a cancel function. Call \`cancel()\`, the \`Done()\` channel closes, and every goroutine watching it knows to clean up and go home. The killer feature: **cancellation propagates downward**. Cancel a parent, and all its children cancel too. One cancel call at the top of an HTTP handler can stop database queries, API calls, and background goroutines -- all at once.

## Timeouts: Auto-Cancel on a Timer

\`context.WithTimeout(parent, 5*time.Second)\` creates a context that cancels itself after 5 seconds. Set it on an HTTP handler's context and every operation downstream -- database queries, cache lookups, API calls -- automatically respects the deadline. When time's up, \`ctx.Err()\` returns \`context.DeadlineExceeded\`.

> Think of it like a festival wristband with an expiration time. Every ride (function) checks your wristband -- expired means you're done, no matter which ride you're on.

## Values: Request-Scoped Metadata

\`context.WithValue\` attaches key-value pairs for things like request IDs, authenticated users, and trace spans. Use **unexported key types** to prevent collisions between packages. But use this sparingly -- context values are for metadata, not for sneaking function parameters through the back door.

## The Convention

Pass \`context.Context\` as the **first parameter** of any function that does I/O or could take a while: \`func DoSomething(ctx context.Context, ...) (Result, error)\`. Every standard library I/O API follows this convention, creating a seamless cancellation chain from HTTP request to database query to outgoing API call.

## Signal Integration (Go 1.16+)

\`signal.NotifyContext\` creates a context that auto-cancels on OS signals like SIGTERM. Your entire app's context tree -- HTTP server, background workers, database connections -- gets cancelled by a single signal. Graceful shutdown in one line of setup.`,

    realWorld: [
      {
        title: 'HTTP request timeout propagation',
        description: 'An HTTP handler receives a request with a 10-second deadline. The handler calls a service layer, which queries a PostgreSQL database and calls a Redis cache. Both database/sql and Redis client libraries accept context.Context. If the user closes their browser (cancelling the HTTP request context), the database query and Redis lookup are cancelled immediately, freeing database connections and goroutines. Without context, these operations would run to completion even though nobody is waiting for the result.',
      },
      {
        title: 'Graceful shutdown with context cancellation',
        description: 'A server creates a root context with signal.NotifyContext for SIGTERM. All background goroutines (queue consumers, cache refreshers, health checkers) receive this context. When Kubernetes sends SIGTERM, the context is cancelled, all goroutines see ctx.Done() and begin cleanup, the HTTP server calls Shutdown, and the process exits cleanly after all operations complete. The entire shutdown is coordinated through a single context tree.',
      },
      {
        title: 'Request-scoped tracing and logging',
        description: 'An API gateway generates a trace ID for each incoming request and stores it in the context using context.WithValue. Every function in the call chain extracts the trace ID from the context and includes it in log entries and outgoing HTTP request headers. When a request spans multiple microservices, the trace ID connects all log entries and spans in the distributed tracing system (Jaeger, Zipkin, Datadog APM).',
      },
    ],

    patterns: [
      {
        name: 'WithCancel for goroutine lifecycle management',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "time"\n)\n\nfunc worker(ctx context.Context, id int) {\n    for {\n        select {\n        case <-ctx.Done():\n            fmt.Printf("Worker %d stopped: %v\\n", id, ctx.Err())\n            return\n        default:\n            fmt.Printf("Worker %d working...\\n", id)\n            time.Sleep(500 * time.Millisecond)\n        }\n    }\n}\n\nfunc main() {\n    ctx, cancel := context.WithCancel(context.Background())\n\n    for i := 1; i <= 3; i++ {\n        go worker(ctx, i)\n    }\n\n    time.Sleep(2 * time.Second)\n    fmt.Println("Cancelling all workers...")\n    cancel() // All workers see ctx.Done()\n\n    time.Sleep(100 * time.Millisecond)\n    fmt.Println("Done")\n}`,
        description: 'WithCancel creates a cancellable context. All goroutines watching ctx.Done() are notified when cancel() is called. This is the standard pattern for stopping background goroutines. Cancellation propagates to all children — one cancel call stops all workers.',
      },
      {
        name: 'WithTimeout for deadline enforcement',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "time"\n)\n\nfunc slowOperation(ctx context.Context) (string, error) {\n    select {\n    case <-time.After(3 * time.Second):\n        return "result", nil\n    case <-ctx.Done():\n        return "", ctx.Err()\n    }\n}\n\nfunc main() {\n    // 1-second timeout on a 3-second operation\n    ctx, cancel := context.WithTimeout(context.Background(), 1*time.Second)\n    defer cancel() // Always call cancel to free resources\n\n    result, err := slowOperation(ctx)\n    if err != nil {\n        fmt.Println("Operation failed:", err)\n        // Output: Operation failed: context deadline exceeded\n        return\n    }\n    fmt.Println("Result:", result)\n}`,
        description: 'WithTimeout creates a context that auto-cancels after the specified duration. The operation checks ctx.Done() and returns ctx.Err() (which is context.DeadlineExceeded) when the timeout fires. Always defer cancel() even with timeouts — it frees resources immediately if the operation completes early.',
      },
      {
        name: 'Context propagation through HTTP handlers',
        code: `package main\n\nimport (\n    "context"\n    "encoding/json"\n    "log"\n    "net/http"\n    "time"\n)\n\nfunc getUser(ctx context.Context, id string) (map[string]string, error) {\n    // Simulate a database query that respects context\n    select {\n    case <-time.After(100 * time.Millisecond):\n        return map[string]string{"id": id, "name": "Alice"}, nil\n    case <-ctx.Done():\n        return nil, ctx.Err()\n    }\n}\n\nfunc userHandler(w http.ResponseWriter, r *http.Request) {\n    // r.Context() carries the request's context\n    // It is cancelled when the client disconnects\n    ctx := r.Context()\n\n    // Add a timeout for this specific handler\n    ctx, cancel := context.WithTimeout(ctx, 5*time.Second)\n    defer cancel()\n\n    user, err := getUser(ctx, r.PathValue("id"))\n    if err != nil {\n        if err == context.DeadlineExceeded {\n            http.Error(w, "Request timed out", http.StatusGatewayTimeout)\n            return\n        }\n        http.Error(w, "Internal error", http.StatusInternalServerError)\n        return\n    }\n\n    json.NewEncoder(w).Encode(user)\n}\n\nfunc main() {\n    mux := http.NewServeMux()\n    mux.HandleFunc("GET /users/{id}", userHandler)\n    log.Fatal(http.ListenAndServe(":8080", mux))\n}`,
        description: 'HTTP handlers receive a context via r.Context() that is cancelled when the client disconnects. The handler adds its own timeout and passes the context to the database function. If the client disconnects or the timeout fires, the database operation is cancelled. This is the standard pattern for timeout propagation in HTTP services.',
      },
      {
        name: 'WithValue for request-scoped data',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "log"\n    "net/http"\n)\n\n// Use unexported key type to prevent collisions\ntype contextKey string\n\nconst requestIDKey contextKey = "requestID"\n\nfunc requestIDMiddleware(next http.Handler) http.Handler {\n    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n        reqID := r.Header.Get("X-Request-ID")\n        if reqID == "" {\n            reqID = generateID()\n        }\n        ctx := context.WithValue(r.Context(), requestIDKey, reqID)\n        next.ServeHTTP(w, r.WithContext(ctx))\n    })\n}\n\nfunc getRequestID(ctx context.Context) string {\n    if id, ok := ctx.Value(requestIDKey).(string); ok {\n        return id\n    }\n    return "unknown"\n}\n\nfunc handler(w http.ResponseWriter, r *http.Request) {\n    reqID := getRequestID(r.Context())\n    log.Printf("[%s] Handling request\\n", reqID)\n    fmt.Fprintf(w, "Request ID: %s\\n", reqID)\n}\n\nfunc generateID() string { return "req-12345" }\n\nfunc main() {\n    mux := http.NewServeMux()\n    mux.HandleFunc("GET /api/data", handler)\n    log.Fatal(http.ListenAndServe(":8080", requestIDMiddleware(mux)))\n}`,
        description: 'Context values carry request-scoped metadata like request IDs and authenticated users. The key is an unexported type to prevent collisions between packages. A helper function (getRequestID) provides type-safe value extraction. Middleware injects the value, and handlers retrieve it.',
      },
    ],

    bestPractices: [
      'Pass context.Context as the first parameter of any function that does I/O, makes network calls, or runs potentially long operations. This is the universal Go convention, and all standard library I/O APIs follow it.',
      'Always call the cancel function returned by WithCancel, WithTimeout, or WithDeadline, even if the context has already expired. defer cancel() immediately after creation frees associated resources (timers, goroutines) without waiting for garbage collection.',
      'Do not store contexts in structs. Pass them explicitly as function parameters. Storing a context in a struct makes it ambiguous when the context was created and whether it is still valid.',
      'Use context.WithValue only for request-scoped metadata (request IDs, trace spans, authenticated user), never for passing function parameters like database connections or configuration. If a function needs a value to work, make it an explicit parameter.',
      'Use unexported types for context value keys to prevent collisions between packages. Two packages using the string "userID" as a context key would overwrite each other. An unexported type like type ctxKey string is unique to the package.',
      'Check ctx.Err() to determine why a context was cancelled. It returns context.Canceled for explicit cancellation and context.DeadlineExceeded for timeout expiry. This distinction matters for error handling and logging.',
      'Propagate the parent context, do not create new ones from scratch. When an HTTP handler calls a service function, pass r.Context() (possibly wrapped with WithTimeout), do not create a new context.Background(). New backgrounds break the cancellation chain.',
      'Set timeouts at the entry point (HTTP handler, CLI command) rather than deep in the call stack. A handler with a 5-second timeout ensures all operations within that handler complete in 5 seconds, regardless of how many layers of function calls are involved.',
      'Use signal.NotifyContext (Go 1.16+) for graceful shutdown instead of manually managing signal channels. It integrates OS signals directly with the context system.',
    ],

    mistakes: [
      'Using context.Background() in functions called during request handling. This breaks the cancellation chain — if the HTTP client disconnects, operations using a fresh Background context continue wasting resources. Always propagate the request context.',
      'Forgetting to call the cancel function from WithCancel or WithTimeout. This leaks the goroutine that the runtime uses internally to track the timeout. Always defer cancel() immediately after creation.',
      'Passing context.TODO() in production code and forgetting to replace it. TODO is meant as a temporary placeholder. Production code should use a proper context derived from the request or application lifecycle.',
      'Storing contexts in struct fields and reusing them across requests. A context from one HTTP request should not be used for a different request. Each request must propagate its own context for correct cancellation behavior.',
      'Using context.WithValue for passing mandatory function parameters. A function that panics or fails when a context value is missing has a hidden dependency. Make required values explicit function parameters.',
      'Ignoring context cancellation in long-running operations. A loop that processes items without checking ctx.Done() continues running even after the context is cancelled. Check ctx.Err() or select on ctx.Done() periodically.',
      'Creating timeouts that are longer than the parent context. If the HTTP handler has a 5-second context, creating a WithTimeout of 30 seconds for a database query is misleading — the query will still be cancelled at 5 seconds by the parent.',
      'Using string keys for context values. String keys from different packages can collide. Use unexported typed keys: type contextKey struct{} or type contextKey string ensures uniqueness.',
    ],
  },

  'spawning-processes': {
    explanation: `Need to run \`git\`, \`docker\`, \`ffmpeg\`, or any other external tool from your Go program? The \`os/exec\` package lets you spawn child processes and interact with their input, output, and exit status -- while your Go program keeps running alongside them.

## Creating Commands

\`exec.Command\` takes the program name and arguments as **separate strings**: \`exec.Command("ls", "-la", "/tmp")\`. This is important -- arguments are NOT passed through a shell. No wildcard expansion, no pipe interpretation, no \`$VARIABLE\` substitution. This is actually a security feature: it prevents shell injection attacks by design.

> If you *do* need shell features like pipes or wildcards, explicitly invoke the shell: \`exec.Command("sh", "-c", "ls *.go | wc -l")\`.

## Running and Capturing Output

For the common case, you have three options:

- **\`cmd.CombinedOutput()\`** -- runs the command, waits, returns stdout+stderr combined as \`[]byte\`
- **\`cmd.Output()\`** -- captures stdout only (stderr goes into the error on failure)
- **\`cmd.Run()\`** -- runs without capturing output (set \`cmd.Stdout\` and \`cmd.Stderr\` yourself)

## Interactive Processes with Pipes

For long-running or interactive processes, grab pipes with \`cmd.StdinPipe()\`, \`cmd.StdoutPipe()\`, and \`cmd.StderrPipe()\`. Then call \`cmd.Start()\` (starts without waiting), interact with the pipes, and call \`cmd.Wait()\` when you're done. Don't forget to close \`StdinPipe\` when finished writing -- many programs wait for EOF before exiting.

## Configuration

The \`exec.Cmd\` struct is loaded with knobs:

- **\`cmd.Dir\`** -- sets the working directory
- **\`cmd.Env\`** -- sets environment variables (\`nil\` = inherit parent's env)
- **\`cmd.SysProcAttr\`** -- OS-specific process attributes

Build a custom environment by appending to \`os.Environ()\` to inherit existing variables while overriding specific ones.

## Exit Codes

When a command exits with a non-zero code, the error is an \`*exec.ExitError\`. Extract it with \`errors.As\` and call \`ExitCode()\` to get the number. Other error types mean the command couldn't even start (not found, permission denied).`,

    realWorld: [
      {
        title: 'Build and deployment automation',
        description: 'A CI/CD pipeline tool written in Go executes build commands: exec.Command("go", "build", "./..."), exec.Command("docker", "build", "-t", image, "."), and exec.Command("kubectl", "apply", "-f", manifest). Each command captures stdout and stderr separately, checks exit codes, and logs output. If any step fails, the pipeline stops and reports the failing command with its output.',
      },
      {
        title: 'Git operations in a code management tool',
        description: 'A code review tool executes git commands to inspect repositories: exec.Command("git", "log", "--oneline", "-10"), exec.Command("git", "diff", "--name-only", "main...HEAD"), and exec.Command("git", "rev-parse", "HEAD"). The tool sets cmd.Dir to the repository path and parses the text output. This is how tools like GitHub CLI, lazygit, and source management platforms interact with git.',
      },
      {
        title: 'System information gathering',
        description: 'A monitoring agent gathers system information by spawning commands: exec.Command("df", "-h") for disk usage, exec.Command("free", "-m") for memory, and exec.Command("uname", "-a") for kernel info. The agent parses the output into structured metrics and sends them to a monitoring system. The exec approach works universally across Linux distributions without depending on specific libraries for each metric source.',
      },
    ],

    patterns: [
      {
        name: 'Simple command execution with CombinedOutput',
        code: `package main\n\nimport (\n    "fmt"\n    "log"\n    "os/exec"\n)\n\nfunc main() {\n    cmd := exec.Command("ls", "-la", "/tmp")\n    output, err := cmd.CombinedOutput()\n    if err != nil {\n        log.Fatalf("Command failed: %v\\nOutput: %s", err, output)\n    }\n    fmt.Printf("Output:\\n%s", output)\n}`,
        description: 'CombinedOutput runs the command and returns stdout+stderr combined. If the command exits with a non-zero code, err is non-nil and the output still contains whatever was written. Always include the output in error messages for debugging.',
      },
      {
        name: 'Capturing stdout and stderr separately',
        code: `package main\n\nimport (\n    "bytes"\n    "fmt"\n    "log"\n    "os/exec"\n)\n\nfunc main() {\n    cmd := exec.Command("go", "build", "./...")\n\n    var stdout, stderr bytes.Buffer\n    cmd.Stdout = &stdout\n    cmd.Stderr = &stderr\n\n    err := cmd.Run()\n    if err != nil {\n        fmt.Printf("Error: %v\\n", err)\n        fmt.Printf("Stderr: %s\\n", stderr.String())\n    }\n    if stdout.Len() > 0 {\n        fmt.Printf("Stdout: %s\\n", stdout.String())\n    }\n}`,
        description: 'Set cmd.Stdout and cmd.Stderr to separate bytes.Buffer instances before calling Run. This lets you process program output and error messages independently. Stderr often contains error details even when the exit code is 0 (warnings, progress output).',
      },
      {
        name: 'Interactive process with StdinPipe',
        code: `package main\n\nimport (\n    "fmt"\n    "io"\n    "log"\n    "os/exec"\n)\n\nfunc main() {\n    cmd := exec.Command("cat")\n\n    stdin, err := cmd.StdinPipe()\n    if err != nil {\n        log.Fatal(err)\n    }\n\n    cmd.Stdout = io.Discard\n\n    if err := cmd.Start(); err != nil {\n        log.Fatal(err)\n    }\n\n    // Write to the process stdin\n    fmt.Fprintln(stdin, "Hello from Go")\n    fmt.Fprintln(stdin, "Another line")\n\n    // Close stdin to signal EOF\n    stdin.Close()\n\n    // Wait for process to finish\n    if err := cmd.Wait(); err != nil {\n        log.Fatal(err)\n    }\n    fmt.Println("Process completed")\n}`,
        description: 'StdinPipe returns a pipe connected to the command stdin. Use Start to begin the process, write to the pipe, then Close it to send EOF. Finally call Wait to wait for the process to exit. Pipes must be set up before Start.',
      },
      {
        name: 'Command with custom environment and working directory',
        code: `package main\n\nimport (\n    "fmt"\n    "log"\n    "os"\n    "os/exec"\n)\n\nfunc main() {\n    cmd := exec.Command("go", "test", "./...")\n    cmd.Dir = "/path/to/project"\n\n    // Inherit current env and add/override specific vars\n    cmd.Env = append(os.Environ(),\n        "CGO_ENABLED=0",\n        "GOFLAGS=-count=1",\n    )\n\n    output, err := cmd.CombinedOutput()\n    if err != nil {\n        log.Printf("Tests failed: %v\\n%s", err, output)\n        os.Exit(1)\n    }\n    fmt.Printf("Tests passed:\\n%s", output)\n}`,
        description: 'Set cmd.Dir for the working directory and cmd.Env for environment variables. Appending to os.Environ() inherits the current environment while adding or overriding specific variables. If cmd.Env is nil, the child inherits the parent environment unchanged.',
      },
      {
        name: 'Extracting exit codes',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n    "os/exec"\n)\n\nfunc main() {\n    cmd := exec.Command("sh", "-c", "exit 42")\n    err := cmd.Run()\n\n    if err != nil {\n        var exitErr *exec.ExitError\n        if errors.As(err, &exitErr) {\n            fmt.Printf("Exit code: %d\\n", exitErr.ExitCode())\n        } else {\n            fmt.Printf("Failed to run: %v\\n", err)\n        }\n    } else {\n        fmt.Println("Exit code: 0")\n    }\n}`,
        description: 'When a command exits with a non-zero code, the error is an *exec.ExitError. Use errors.As to extract it and call ExitCode() to get the code. Other error types indicate the command could not be started at all (not found, permission denied).',
      },
    ],

    bestPractices: [
      'Pass command arguments as separate strings to exec.Command, not as a single shell string. exec.Command("ls", "-la", "/tmp") is correct. exec.Command("ls -la /tmp") looks for a binary literally named "ls -la /tmp" and fails.',
      'Use exec.CommandContext to tie command execution to a context for timeout and cancellation. When the context is cancelled, the process is killed with SIGKILL. This prevents spawned processes from outliving their purpose.',
      'Always check the error from Run, Output, or CombinedOutput. A non-nil error can mean the command was not found (exec.ErrNotFound), the command failed (exec.ExitError), or the process could not be started.',
      'Include command output in error messages. log.Fatalf("failed: %v\\noutput: %s", err, output) is far more useful than log.Fatal(err) because the command output usually explains why it failed.',
      'Use exec.LookPath to verify a command exists before running it. This gives you a clear error message ("git not found") instead of a confusing exec error.',
      'Close StdinPipe when done writing to signal EOF to the child process. Many programs (like cat, grep, wc) read until EOF and then exit. Not closing the pipe causes them to hang indefinitely.',
      'Be aware that exec.Command does NOT invoke a shell. Shell features like pipes (|), globbing (*), variable expansion ($VAR), and redirects (>, >>) do not work. If you need them, use exec.Command("sh", "-c", "your shell command").',
      'Avoid constructing shell commands from user input. Even when using sh -c, user-controlled strings in the command can lead to shell injection. Use exec.Command with separate arguments to eliminate this risk entirely.',
    ],

    mistakes: [
      'Passing the entire command as a single string: exec.Command("ls -la") fails because it looks for a binary named "ls -la". Split into exec.Command("ls", "-la").',
      'Expecting shell features like pipes or wildcards to work. exec.Command("ls", "*.go") passes the literal string "*.go" to ls without shell expansion. Use exec.Command("sh", "-c", "ls *.go") for shell features.',
      'Not reading stdout/stderr before calling Wait when using pipes. If the child process fills its stdout buffer (typically 64KB), it blocks waiting for the parent to read. If the parent is waiting in Wait, both processes deadlock. Read the pipes concurrently or use CombinedOutput instead.',
      'Forgetting to call Wait after Start. Without Wait, the child process becomes a zombie process, and its resources are not reclaimed. Always call Wait even if you do not need the exit code.',
      'Building commands from user input without sanitization: exec.Command("sh", "-c", "grep " + userInput + " file.txt") is vulnerable to shell injection. Use exec.Command("grep", userInput, "file.txt") instead, which passes userInput as a literal argument.',
      'Not setting cmd.Env and then wondering why the child process behaves differently. When cmd.Env is nil, the child inherits the parent environment. When set to a non-nil slice, only those variables are available — even PATH might be missing, causing command not found errors.',
      'Ignoring the difference between Run and Start. Run blocks until the process completes. Start returns immediately. Using Start when you meant Run means you proceed before the process finishes, leading to incorrect behavior.',
    ],
  },

  'execing-processes': {
    explanation: `\`syscall.Exec\` is the nuclear option of process management: it doesn't *spawn* a new process -- it **becomes** one. Your Go program is completely replaced by the new program. Same PID, same file descriptors, but the Go runtime, all goroutines, all deferred functions -- gone. Poof. It's like a caterpillar becoming a butterfly, except there's no going back.

## How It Works

The signature is \`syscall.Exec(path, args, env)\`:

- **\`path\`** -- full path to the executable (does NOT search PATH)
- **\`args\`** -- full argument list, including the program name as \`args[0]\`
- **\`env\`** -- environment variables as \`KEY=VALUE\` strings

If exec succeeds, the next line of your Go code **never executes**. If it fails (binary not found, permission denied), it returns an error and your program continues.

> This is a Unix-specific operation (the \`execve\` syscall). It doesn't exist on Windows.

## Exec vs Spawn: The Key Difference

\`exec.Command\` creates a parent-child relationship -- both processes exist at the same time. \`syscall.Exec\` replaces the current process in-place. After exec, there is no Go process to return to. No cleanup, no deferred functions, no nothing.

## The "Defers Don't Run" Warning

This is the biggest gotcha. Since exec replaces the process, \`defer\` statements never execute. Close files, flush logs, finish transactions, and remove temp files *before* calling exec. This breaks the normal Go guarantee that deferred functions reliably run.

## The Wrapper Pattern

The main use case is building wrapper programs: load secrets from a vault, generate config files, set up environment variables, then exec the actual service. After exec, the service *is* the process -- signals like SIGTERM go directly to it, not to your wrapper. This is how tools like **chamber**, **aws-vault**, and Docker entrypoint wrappers work.

## Don't Forget \`exec.LookPath\`

\`syscall.Exec\` needs the full path to the binary -- \`"python"\` won't work, you need \`"/usr/bin/python"\`. Use \`exec.LookPath("python")\` to resolve the name to a full path first.`,

    realWorld: [
      {
        title: 'Docker entrypoint wrapper',
        description: 'A Go binary serves as a Docker entrypoint that reads secrets from AWS Secrets Manager, writes them as environment variables, and then execs the actual application (like a Python web server or Node.js app). After exec, the Go process no longer exists — the application process receives signals directly from Docker. This is how tools like chamber, aws-vault, and envconsul work.',
      },
      {
        title: 'Configuration bootstrapper',
        description: 'A deployment tool prepares the environment for a service: it reads configuration from Consul or etcd, generates config files from templates, validates the configuration, and then execs the service binary. The exec ensures the service process is PID 1 in the container (or the direct child of the init system), receiving signals correctly for graceful shutdown.',
      },
      {
        title: 'Shell-like command dispatcher',
        description: 'A custom terminal multiplexer or shell replacement that reads user input, resolves the command, sets up redirections and environment, and then execs the requested program. After exec, the terminal is running the target program directly, with full signal handling and job control support.',
      },
    ],

    patterns: [
      {
        name: 'Basic process replacement with syscall.Exec',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n    "os/exec"\n    "syscall"\n)\n\nfunc main() {\n    // Find the full path to the binary\n    binary, err := exec.LookPath("ls")\n    if err != nil {\n        fmt.Fprintf(os.Stderr, "ls not found: %v\\n", err)\n        os.Exit(1)\n    }\n\n    // argv[0] must be the program name\n    args := []string{"ls", "-la", "/tmp"}\n\n    // Environment (nil = inherit parent)\n    env := os.Environ()\n\n    // Replace this process with ls\n    // If successful, this line never returns\n    err = syscall.Exec(binary, args, env)\n\n    // Only reached if exec fails\n    fmt.Fprintf(os.Stderr, "exec failed: %v\\n", err)\n    os.Exit(1)\n}`,
        description: 'syscall.Exec replaces the current process. exec.LookPath finds the full path (required — syscall.Exec does not search PATH). The args slice must include the program name as the first element. If Exec succeeds, the lines after it never execute.',
      },
      {
        name: 'Environment wrapper that exec\'s a service',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n    "os/exec"\n    "syscall"\n)\n\nfunc main() {\n    // Setup phase: prepare environment\n    secretKey := loadSecret("API_KEY")\n\n    env := append(os.Environ(),\n        "API_KEY="+secretKey,\n        "APP_ENV=production",\n        "LOG_FORMAT=json",\n    )\n\n    // Find the target binary\n    target := os.Args[1]  // e.g., ./wrapper python app.py\n    binary, err := exec.LookPath(target)\n    if err != nil {\n        fmt.Fprintf(os.Stderr, "%s not found: %v\\n", target, err)\n        os.Exit(1)\n    }\n\n    // Replace this process with the target\n    // Remaining args are passed to the target\n    fmt.Println("Wrapper: setup complete, exec'ing", target)\n    err = syscall.Exec(binary, os.Args[1:], env)\n    fmt.Fprintf(os.Stderr, "exec failed: %v\\n", err)\n    os.Exit(1)\n}\n\nfunc loadSecret(name string) string {\n    // In production: fetch from vault/secrets manager\n    return "secret-value-from-vault"\n}`,
        description: 'The wrapper pattern: perform initialization (load secrets, generate config files, set up environment), then exec the actual service. After exec, the service receives signals directly. This is the standard pattern for Docker entrypoint wrappers and secret injection tools.',
      },
    ],

    bestPractices: [
      'Always use exec.LookPath to resolve the program name to a full path before calling syscall.Exec. Exec does not search PATH, so passing just "python" fails even if python is in PATH.',
      'Include the program name as argv[0] in the args slice. syscall.Exec requires the complete argument vector, and many programs use argv[0] to determine their behavior (like busybox). Omitting it shifts all arguments by one.',
      'Clean up all resources before calling syscall.Exec. Deferred functions do not run after exec. Close files, flush logs, finish database transactions, and remove temp files before the exec call.',
      'Use os.Environ() to inherit the current environment and append additional variables. Passing a nil environment to syscall.Exec does not inherit the parent environment — it starts with no environment variables.',
      'Print a log message before exec for debugging. Since exec replaces the process, any issues after exec come from the new program, not your wrapper. A "exec-ing target" message helps distinguish wrapper logs from application logs.',
      'Handle the exec error case. If syscall.Exec fails (binary not found, permission denied), it returns an error and your program continues. Always check the error and exit with a non-zero code.',
    ],

    mistakes: [
      'Expecting code after syscall.Exec to run on success. Exec replaces the process entirely. There is no "after exec" — the Go program ceases to exist. Only use exec when you truly want to replace the process.',
      'Not using exec.LookPath and passing a bare command name like "python". syscall.Exec requires the full path ("/usr/bin/python"). Without LookPath, you get "no such file or directory" errors.',
      'Forgetting argv[0] in the args slice. args := []string{"-la"} is wrong because ls receives "-la" as its program name and nothing as arguments. args := []string{"ls", "-la"} is correct.',
      'Expecting deferred functions to run after exec. They do not. defer file.Close() before syscall.Exec never executes on success. Explicitly close resources before the exec call.',
      'Using syscall.Exec on Windows. The execve system call does not exist on Windows. Use os/exec.Command with Start/Wait for cross-platform process management.',
      'Not passing os.Environ() as the environment, resulting in the child process having no environment variables. This causes PATH lookup failures and missing configuration in the exec-ed program.',
    ],
  },

  'signals': {
    explanation: `When a user hits Ctrl+C or Kubernetes says "time to go," your program gets an OS **signal**. By default, signals like SIGINT and SIGTERM just kill your process immediately -- which can leave database connections dangling, requests half-finished, and data corrupted. The \`os/signal\` package lets you intercept these signals and shut down *gracefully* instead.

## The Important Signals

- **SIGINT** -- user pressed Ctrl+C (the "please stop" signal)
- **SIGTERM** -- sent by process managers and orchestrators like Kubernetes (the "shut down gracefully" signal)
- **SIGHUP** -- traditionally means "reload your config" (the "hey, check your settings" signal)
- **SIGKILL** -- the OS-level force kill. You **cannot** catch this one. Period.

## Catching Signals with \`signal.Notify\`

\`signal.Notify(ch, syscall.SIGINT, syscall.SIGTERM)\` registers a **buffered** channel to receive those signals. When a signal arrives, it gets sent to the channel. Your program reads from the channel and does its cleanup.

> Use a buffered channel (capacity at least 1). If the channel is full when a signal arrives, the signal gets dropped -- and your graceful shutdown becomes a not-so-graceful crash.

## The Modern Way: \`signal.NotifyContext\` (Go 1.16+)

\`signal.NotifyContext\` creates a \`context.Context\` that auto-cancels on a signal. This bridges OS signals directly into Go's context system -- pass this context to your HTTP server, background workers, and database calls, and when SIGTERM arrives, *everything* starts shutting down through the standard context machinery. It's elegant.

## The Graceful Shutdown Recipe

1. Start the server in a goroutine
2. Wait for SIGINT or SIGTERM on a signal channel
3. Call \`server.Shutdown(ctx)\` with a timeout context
4. Shutdown stops accepting new connections, waits for in-flight requests to finish
5. If the timeout expires, force-close remaining connections

## The Double Ctrl+C Pattern

After the first signal, call \`stop()\` to reset signal handling to default. Now a second Ctrl+C triggers immediate termination. This is the standard UX users expect: first signal = graceful, second signal = "I mean it."

Kubernetes follows the same idea: SIGTERM first, then SIGKILL after 30 seconds if you're still hanging around.`,

    realWorld: [
      {
        title: 'Kubernetes pod graceful shutdown',
        description: 'When Kubernetes scales down or deploys a new version, it sends SIGTERM to the pod. The Go service catches SIGTERM, stops accepting new HTTP requests, finishes processing in-flight requests (up to 30 seconds), closes database connections, flushes log buffers, and exits with code 0. This ensures no requests are dropped during deployment. If the service does not exit within the terminationGracePeriodSeconds (default 30s), Kubernetes sends SIGKILL.',
      },
      {
        title: 'Worker process with job completion guarantee',
        description: 'A background worker processes jobs from a message queue. When SIGTERM is received, the worker stops pulling new jobs but finishes the current job before exiting. This prevents job duplication (where a half-processed job is re-queued and processed again) and ensures data consistency. The worker sets a shutdown flag, the job processing loop checks it after each job, and the main goroutine waits for the current job to complete.',
      },
      {
        title: 'Configuration hot reload on SIGHUP',
        description: 'A long-running service catches SIGHUP (traditionally sent with kill -HUP pid) and reloads its configuration file without restarting. The signal handler sets a reload flag, the main loop detects it, re-reads the config file, and applies the new settings. This enables zero-downtime configuration changes for settings like log levels, rate limits, and feature flags.',
      },
    ],

    patterns: [
      {
        name: 'Basic signal handling with signal.Notify',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n    "os/signal"\n    "syscall"\n)\n\nfunc main() {\n    // Buffered channel (capacity 1) for signals\n    sigs := make(chan os.Signal, 1)\n\n    // Register for SIGINT and SIGTERM\n    signal.Notify(sigs, syscall.SIGINT, syscall.SIGTERM)\n\n    fmt.Println("Running. Press Ctrl+C to stop.")\n\n    // Block until a signal is received\n    sig := <-sigs\n    fmt.Printf("\\nReceived signal: %s\\n", sig)\n\n    // Perform cleanup\n    fmt.Println("Cleaning up...")\n    fmt.Println("Shutdown complete")\n}`,
        description: 'signal.Notify registers the channel to receive SIGINT and SIGTERM. The program blocks on the channel receive until a signal arrives. Use a buffered channel with capacity at least 1 to ensure the signal is not dropped.',
      },
      {
        name: 'Graceful HTTP server shutdown with signal.NotifyContext',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "log"\n    "net/http"\n    "os/signal"\n    "syscall"\n    "time"\n)\n\nfunc main() {\n    // Context cancelled on SIGINT or SIGTERM\n    ctx, stop := signal.NotifyContext(context.Background(),\n        syscall.SIGINT, syscall.SIGTERM)\n    defer stop()\n\n    mux := http.NewServeMux()\n    mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {\n        w.Write([]byte("OK"))\n    })\n\n    server := &http.Server{\n        Addr:    ":8080",\n        Handler: mux,\n    }\n\n    // Start server in background\n    go func() {\n        fmt.Println("Server starting on :8080")\n        if err := server.ListenAndServe(); err != http.ErrServerClosed {\n            log.Fatalf("Server error: %v", err)\n        }\n    }()\n\n    // Block until signal\n    <-ctx.Done()\n    stop() // Stop receiving more signals\n    fmt.Println("\\nShutdown signal received")\n\n    // Give in-flight requests 30 seconds to complete\n    shutdownCtx, cancel := context.WithTimeout(context.Background(), 30*time.Second)\n    defer cancel()\n\n    if err := server.Shutdown(shutdownCtx); err != nil {\n        log.Fatalf("Forced shutdown: %v", err)\n    }\n    fmt.Println("Server stopped gracefully")\n}`,
        description: 'signal.NotifyContext (Go 1.16+) creates a context cancelled by OS signals. This integrates signal handling with Go context cancellation. The server shuts down gracefully, finishing in-flight requests within the 30-second timeout. This is the modern, idiomatic approach to graceful shutdown.',
      },
      {
        name: 'Handling multiple signals differently',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n    "os/signal"\n    "syscall"\n)\n\nfunc main() {\n    sigs := make(chan os.Signal, 1)\n    signal.Notify(sigs, syscall.SIGINT, syscall.SIGTERM, syscall.SIGHUP)\n\n    fmt.Println("Running. Send signals to control:")\n    fmt.Println("  SIGHUP  = reload config")\n    fmt.Println("  SIGINT  = graceful shutdown")\n    fmt.Println("  SIGTERM = graceful shutdown")\n\n    for sig := range sigs {\n        switch sig {\n        case syscall.SIGHUP:\n            fmt.Println("Reloading configuration...")\n            // reloadConfig()\n        case syscall.SIGINT, syscall.SIGTERM:\n            fmt.Printf("\\nReceived %s, shutting down...\\n", sig)\n            // performGracefulShutdown()\n            os.Exit(0)\n        }\n    }\n}`,
        description: 'Different signals trigger different behaviors. SIGHUP reloads configuration without restarting, while SIGINT and SIGTERM trigger graceful shutdown. The for-range loop continuously processes signals, enabling repeated SIGHUP reloads during the program lifetime.',
      },
      {
        name: 'Double-signal force shutdown',
        code: `package main\n\nimport (\n    "context"\n    "fmt"\n    "os"\n    "os/signal"\n    "syscall"\n    "time"\n)\n\nfunc main() {\n    ctx, stop := signal.NotifyContext(context.Background(),\n        syscall.SIGINT, syscall.SIGTERM)\n    defer stop()\n\n    // Start application...\n    fmt.Println("Application running")\n\n    // Wait for first signal\n    <-ctx.Done()\n    stop() // Reset signal handling to default\n    fmt.Println("\\nShutting down gracefully (Ctrl+C again to force)...")\n\n    // Graceful shutdown with timeout\n    done := make(chan struct{})\n    go func() {\n        // Perform cleanup (simulated)\n        time.Sleep(5 * time.Second)\n        close(done)\n    }()\n\n    select {\n    case <-done:\n        fmt.Println("Shutdown complete")\n    case <-time.After(30 * time.Second):\n        fmt.Println("Shutdown timed out, forcing exit")\n        os.Exit(1)\n    }\n}`,
        description: 'After the first signal, stop() resets signal handling to the default behavior. A second Ctrl+C triggers the default action (immediate termination). This is the standard UX: first signal = graceful shutdown, second signal = force quit. Many production servers implement this pattern.',
      },
    ],

    bestPractices: [
      'Use a buffered channel with capacity at least 1 for signal.Notify. An unbuffered channel might miss signals if the receiver is not ready when the signal arrives.',
      'Use signal.NotifyContext (Go 1.16+) instead of manually managing signal channels. It integrates directly with Go context cancellation, which is already used throughout your application for lifecycle management.',
      'Handle both SIGINT and SIGTERM. SIGINT comes from Ctrl+C during development, while SIGTERM comes from Kubernetes, systemd, and process managers during deployment. Your shutdown logic should handle both identically.',
      'Reset signal handling after the first signal to allow force-quit with a second Ctrl+C. Call stop() or signal.Reset() after receiving the shutdown signal so the default behavior (immediate exit) applies to subsequent signals.',
      'Set a timeout on graceful shutdown. If cleanup takes too long (stuck database connections, deadlocked goroutines), the program should force-exit rather than hang indefinitely. Kubernetes will SIGKILL after 30 seconds anyway.',
      'Perform cleanup in order of dependency: stop accepting new work, finish in-flight work, close external connections (database, cache), flush logs. Closing a database connection before in-flight queries finish causes errors.',
      'Log the received signal for debugging. Knowing whether the process received SIGINT or SIGTERM helps diagnose unexpected shutdowns in production.',
      'Use signal.Stop to unregister a channel when you no longer need to handle signals. This prevents goroutine leaks if the signal handling code is in a long-running component that gets restarted.',
    ],

    mistakes: [
      'Using an unbuffered channel for signal.Notify. If no goroutine is receiving from the channel when the signal arrives, the signal is dropped and your program does not shut down gracefully.',
      'Not handling SIGTERM. Many developers only handle SIGINT (Ctrl+C) and forget SIGTERM. In production, orchestrators send SIGTERM for graceful shutdown. Without handling it, the default behavior terminates immediately, dropping in-flight requests.',
      'Calling os.Exit in a deferred function or goroutine during shutdown. os.Exit terminates immediately without running other deferred functions. Use controlled return paths instead, letting deferred cleanup functions run naturally.',
      'Not setting a shutdown timeout. If a goroutine is deadlocked or a connection is stuck, the graceful shutdown hangs forever. Always wrap shutdown operations in a context.WithTimeout.',
      'Trying to catch SIGKILL. SIGKILL (signal 9) cannot be caught, blocked, or handled by any program. It is the OS-level force kill. Design your application to handle SIGTERM gracefully so SIGKILL is never needed under normal operation.',
      'Performing long-running cleanup during signal handling. The signal handler should initiate shutdown quickly (cancel contexts, close listeners) and let existing goroutines finish their work. Doing heavy work in the signal handler delays the response to subsequent signals.',
      'Not testing the shutdown path. Signal handling code often goes untested because it is difficult to simulate. Use context cancellation in tests to exercise the same shutdown logic that signals trigger in production.',
    ],
  },

  'exit': {
    explanation: `\`os.Exit\` is the emergency stop button. It terminates your program **immediately** -- no deferred functions run, no buffers get flushed, no cleanup happens. It's like pulling the power cord on a computer. Use it carefully.

## Exit Codes: Talking to the Outside World

Exit codes are how your program tells the shell, CI system, or orchestrator what happened:

- **0** -- success (everything went great)
- **1** -- general error (something went wrong)
- **2** -- usage error (wrong arguments, by Unix convention)
- **126-128** -- reserved for exec and signal-related exits

Unix shells and CI pipelines rely on these. If your program prints "error!" but exits with code 0, the CI thinks everything is fine. Whoops.

## The Big Gotcha: Defers Don't Run

This is the most important thing to understand about \`os.Exit\`: **deferred functions are skipped**. That means:

- Database connections? Not closed cleanly.
- File buffers? Not flushed. Data may be lost.
- Temp files? Not deleted.
- All that carefully written cleanup code? Never executes.

> \`log.Fatal\` has the same problem -- it calls \`os.Exit(1)\` under the hood. Using it in an HTTP handler kills the entire server for one bad request. Don't do that.

## The Right Way to Exit

The normal way to end a Go program is to **return from \`main()\`**. Deferred functions run, and the runtime exits with code 0. Need a non-zero code? Use the **run-function pattern**:

Put all your logic in a \`run() error\` function. \`main()\` calls it, and if it returns an error, prints the error and calls \`os.Exit(1)\`. All deferred cleanup inside \`run()\` executes normally because \`run()\` returns before \`os.Exit\` is called. Best of both worlds.

## Testing Gotcha

Calling \`os.Exit\` in code under test terminates the *entire test process*. If you need to test exit behavior, run the code as a subprocess with \`exec.Command\` and check the exit code from outside.`,

    realWorld: [
      {
        title: 'CLI tool with structured exit codes',
        description: 'A build tool returns different exit codes for different failure types: 0 for success, 1 for build errors, 2 for invalid arguments, 3 for dependency resolution failures, and 4 for network errors. CI pipelines and scripts check these codes to determine the appropriate response — retry on network errors (code 4), fail immediately on invalid arguments (code 2), and report build errors (code 1) to the developer.',
      },
      {
        title: 'Health check binary for Docker',
        description: 'A Docker HEALTHCHECK runs a small Go binary that makes an HTTP request to the application health endpoint. If the response is 200, the binary exits with code 0 (healthy). If the request fails or returns non-200, it exits with code 1 (unhealthy). Docker uses this exit code to determine container health status and trigger restarts for unhealthy containers.',
      },
      {
        title: 'Startup validation in main',
        description: 'A server validates its configuration at startup. If required environment variables are missing, a config file is invalid, or the database is unreachable, the program logs the error and calls os.Exit(1). This fails fast with a clear message rather than starting in a broken state. Since no resources have been acquired yet, the lack of deferred cleanup from os.Exit is not a concern.',
      },
    ],

    patterns: [
      {
        name: 'Basic exit with status code',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    fmt.Println("Starting...")\n\n    err := doWork()\n    if err != nil {\n        fmt.Fprintf(os.Stderr, "Error: %v\\n", err)\n        os.Exit(1) // Deferred functions in main do NOT run\n    }\n\n    fmt.Println("Success")\n    // Implicit exit with code 0 when main returns\n}`,
        description: 'os.Exit terminates immediately with the given exit code. Code 0 means success, non-zero means failure. Important: deferred functions do NOT run when os.Exit is called. Print errors to stderr before exiting.',
      },
      {
        name: 'Structured main with run function (best practice)',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc run() error {\n    // All application logic here\n    // Deferred functions work normally\n    db, err := openDatabase()\n    if err != nil {\n        return fmt.Errorf("database: %w", err)\n    }\n    defer db.Close() // This WILL run when run() returns\n\n    if err := serve(db); err != nil {\n        return fmt.Errorf("server: %w", err)\n    }\n    return nil\n}\n\nfunc main() {\n    if err := run(); err != nil {\n        fmt.Fprintf(os.Stderr, "Error: %v\\n", err)\n        os.Exit(1)\n    }\n}`,
        description: 'The recommended pattern: main calls a run function that returns an error. All application logic lives in run, where defer works normally. Main only handles the exit code. This ensures deferred cleanup runs for all error paths except the final os.Exit in main (which is safe because all cleanup already happened in run).',
      },
      {
        name: 'Exit codes for different error types',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n    "os"\n)\n\nconst (\n    ExitSuccess      = 0\n    ExitGeneralError = 1\n    ExitUsageError   = 2\n    ExitConfigError  = 3\n)\n\nvar ErrUsage = errors.New("usage error")\nvar ErrConfig = errors.New("config error")\n\nfunc run() error {\n    if len(os.Args) < 2 {\n        return fmt.Errorf("%w: missing required argument", ErrUsage)\n    }\n    // ... application logic\n    return nil\n}\n\nfunc main() {\n    if err := run(); err != nil {\n        fmt.Fprintf(os.Stderr, "Error: %v\\n", err)\n\n        switch {\n        case errors.Is(err, ErrUsage):\n            os.Exit(ExitUsageError)\n        case errors.Is(err, ErrConfig):\n            os.Exit(ExitConfigError)\n        default:\n            os.Exit(ExitGeneralError)\n        }\n    }\n}`,
        description: 'Define named exit code constants and map error types to exit codes. This makes the program usable by scripts and CI systems that need to distinguish between different failure modes. errors.Is walks the error chain to find the right category.',
      },
      {
        name: 'Demonstrating that defer does not run with os.Exit',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    defer fmt.Println("This will NOT print")\n\n    fmt.Println("About to exit")\n    os.Exit(0)\n\n    // This line is unreachable\n    fmt.Println("This will NOT print either")\n}`,
        description: 'os.Exit skips all deferred functions. The defer fmt.Println never executes. This is the most important thing to understand about os.Exit. If you need deferred cleanup to run, return from main instead or use the run-function pattern.',
      },
    ],

    bestPractices: [
      'Use the run-function pattern: put all logic in a run() error function called from main. This ensures deferred cleanup runs for all code paths, with os.Exit only called in main after run returns.',
      'Always print an error message before calling os.Exit with a non-zero code. A program that exits with code 1 and no output is impossible to debug. Print to stderr so the message is visible even when stdout is redirected.',
      'Use exit code 0 for success and 1 for general errors. Use 2 for usage errors (wrong arguments) following Unix convention. Define named constants for exit codes to make the code self-documenting.',
      'Avoid os.Exit in library code. Libraries should return errors, not terminate the program. Only main should decide whether to exit. Library code that calls os.Exit is untestable and hostile to its callers.',
      'Avoid log.Fatal in HTTP handlers, goroutines, and library functions. log.Fatal calls os.Exit(1), which skips deferred cleanup and terminates the entire process. Use log.Error or return errors instead.',
      'Be aware that os.Exit does not flush buffered I/O. If you use bufio.Writer or similar buffered output, explicitly call Flush() before os.Exit. Data in unflushed buffers is lost.',
      'When testing code that should exit, use exec.Command to run the code as a subprocess and check the exit code. Direct calls to os.Exit in tests terminate the test process itself.',
      'Use defer only when you are confident the function will return normally. If the function might call os.Exit (directly or through log.Fatal), cleanup must be done explicitly before the exit call.',
    ],

    mistakes: [
      'Expecting deferred functions to run after os.Exit. They do not. defer db.Close() before os.Exit means the database connection is abandoned without a clean close. This can leave locks held, transactions uncommitted, and connections in a bad state.',
      'Using log.Fatal in HTTP handlers. log.Fatal calls os.Exit(1), which kills the entire server process for one bad request. All other concurrent requests are dropped, all goroutines are terminated, and no deferred cleanup runs. Use log.Error and return an HTTP error response instead.',
      'Not printing an error message before os.Exit(1). The user or CI system sees a non-zero exit code with no explanation. Always fmt.Fprintf(os.Stderr, ...) before exiting with an error.',
      'Using os.Exit(0) where return would suffice. At the end of main, simply returning (or falling off the end) exits with code 0 and runs all deferred functions. os.Exit(0) is only needed in goroutines or deeply nested code that cannot propagate the exit decision to main.',
      'Calling os.Exit in a goroutine. This terminates the entire process from any goroutine. Other goroutines get no chance to clean up. Goroutines should send errors through channels or return errors, letting main decide whether to exit.',
      'Using large exit codes. Exit codes above 125 have special meanings in Unix shells: 126 means the command was found but not executable, 127 means command not found, and 128+N means the process was killed by signal N. Avoid exit codes above 125 to prevent confusion.',
      'Forgetting that fmt.Print does not flush immediately to the terminal in all cases. When stdout is redirected to a file or pipe, output may be buffered. Combine fmt.Fprintf(os.Stderr, ...) (unbuffered) with os.Exit for reliable error reporting.',
    ],
  },
};
