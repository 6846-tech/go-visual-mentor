export default {
  'errors': {
    explanation: `Go doesn't do exceptions. No \`try\`, no \`catch\`, no stack unwinding drama. Instead, errors are just *values* — and that changes everything.

## The \`error\` Interface

An **error** in Go is any type that implements one tiny interface:

\`\`\`go
type error interface {
    Error() string
}
\`\`\`

That's it. One method. This means errors aren't some special language magic — they're regular values you can pass around, store, compare, and inspect just like anything else.

## The \`if err != nil\` Pattern

The standard way to handle errors in Go is beautifully boring: functions return an error as their **last return value**, and you check it right away.

Yes, writing \`if err != nil\` a thousand times might feel verbose. But it buys you something huge: you can *see* every error path in the code. No hidden \`throw\` jumping across function boundaries. No surprise unwinding. Just linear, predictable control flow.

> Think of it like a quality checkpoint on a factory line — every station inspects the product before passing it along.

## Creating Errors

You've got a few ways to create errors:

- **\`errors.New("message")\`** — simple, static error message
- **\`fmt.Errorf("context: %v", val)\`** — formatted error with dynamic info
- **\`fmt.Errorf("loading config: %w", err)\`** — wraps an existing error (Go 1.13+), preserving the original for inspection

The \`%w\` verb is the key to **error chaining**. Each layer adds context while keeping the original error accessible: \`"loading app: reading config: open file: no such file"\`.

## Sentinel Errors & \`errors.Is\`

**Sentinel errors** are package-level variables like \`io.EOF\` or \`sql.ErrNoRows\` — well-known error conditions callers can check by identity.

Always use \`errors.Is(err, target)\` instead of \`==\`. Why? Because \`errors.Is\` walks the *entire* wrapping chain. If \`io.EOF\` is buried three layers deep, \`errors.Is\` will still find it. Plain \`==\` won't.

## \`errors.As\` — Extracting Typed Errors

\`errors.As(err, &target)\` digs through the chain looking for an error that matches your target type. It's like \`errors.Is\` but for *types* instead of values — perfect for pulling out structured data like an HTTP status code from a custom error type.

## \`errors.Join\` (Go 1.20+)

Need to report multiple problems at once? \`errors.Join\` combines several errors into one. Great for validation where multiple fields might fail. Both \`errors.Is\` and \`errors.As\` work against *every* error in the joined set.

## Designing Your Error API

Well-designed Go packages define a small set of sentinel errors and custom error types that callers can match against, while wrapping lower-level errors with context using \`%w\`. This creates informative error chains for debugging while preserving programmatic inspectability.

**Bottom line:** In Go, errors aren't emergencies — they're just part of the conversation between your functions.`,

    realWorld: [
      {
        title: 'HTTP API error responses',
        description: 'In a REST API server, each handler function returns errors that get translated into HTTP status codes. A service layer might return a custom NotFoundError, and the HTTP handler uses errors.As to extract it and respond with 404. If the error is a ValidationError, it responds with 400. Otherwise, it logs the full error chain for debugging and responds with 500. Without error wrapping, you lose the context of what operation failed. Without errors.As, you cannot cleanly map domain errors to status codes.',
      },
      {
        title: 'Database connection retry logic',
        description: 'When a database query fails, the application needs to decide whether to retry. Using errors.Is to check for specific PostgreSQL error codes (like connection refused or serialization failure) lets the retry logic distinguish transient failures from permanent ones. The original driver error gets wrapped with context at each layer — the repository adds "querying users", the service adds "loading dashboard", and the handler can log the full chain while the retry logic inspects the root cause.',
      },
      {
        title: 'Configuration file parsing with multiple errors',
        description: 'A configuration loader validates dozens of fields and accumulates all validation failures rather than stopping at the first one. Using errors.Join from Go 1.20, it combines all validation errors into a single error value returned to the caller. The caller can either display the full message (showing all problems at once) or use errors.Is to check whether a specific field failed, enabling conditional fallback behavior for individual settings.',
      },
    ],

    patterns: [
      {
        name: 'Basic error creation and checking',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n)\n\nfunc divide(a, b float64) (float64, error) {\n    if b == 0 {\n        return 0, errors.New("division by zero")\n    }\n    return a / b, nil\n}\n\nfunc main() {\n    result, err := divide(10, 0)\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("Result:", result)\n}`,
        description: 'The fundamental Go error pattern. Functions return an error as the last value, callers check if it is nil. errors.New creates a simple error with a static message. The error check happens immediately after the call, keeping error handling close to its source.',
      },
      {
        name: 'Error wrapping with fmt.Errorf and %w',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n    "os"\n)\n\nfunc readConfig(path string) ([]byte, error) {\n    data, err := os.ReadFile(path)\n    if err != nil {\n        return nil, fmt.Errorf("reading config %s: %w", path, err)\n    }\n    return data, nil\n}\n\nfunc loadApp() error {\n    _, err := readConfig("/etc/app/config.yaml")\n    if err != nil {\n        return fmt.Errorf("loading app: %w", err)\n    }\n    return nil\n}\n\nfunc main() {\n    err := loadApp()\n    if err != nil {\n        fmt.Println(err)\n        // Output: loading app: reading config /etc/app/config.yaml: open /etc/app/config.yaml: no such file or directory\n\n        if errors.Is(err, os.ErrNotExist) {\n            fmt.Println("Config file is missing")\n        }\n    }\n}`,
        description: 'Each layer wraps the error with %w, adding context while preserving the original error. The full error chain prints as a readable trail of what went wrong and where. errors.Is can still find os.ErrNotExist despite three levels of wrapping.',
      },
      {
        name: 'Sentinel errors and errors.Is',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n)\n\nvar (\n    ErrNotFound     = errors.New("not found")\n    ErrUnauthorized = errors.New("unauthorized")\n    ErrRateLimit    = errors.New("rate limit exceeded")\n)\n\nfunc fetchUser(id int) (string, error) {\n    if id <= 0 {\n        return "", fmt.Errorf("fetching user %d: %w", id, ErrNotFound)\n    }\n    if id == 42 {\n        return "", fmt.Errorf("fetching user %d: %w", id, ErrUnauthorized)\n    }\n    return "Alice", nil\n}\n\nfunc main() {\n    _, err := fetchUser(0)\n    if errors.Is(err, ErrNotFound) {\n        fmt.Println("User does not exist")\n    } else if errors.Is(err, ErrUnauthorized) {\n        fmt.Println("Access denied")\n    }\n}`,
        description: 'Sentinel errors are package-level variables representing specific error conditions. Export them so callers can match against them with errors.Is. Always use errors.Is instead of == comparison, because it walks the entire wrapping chain to find a match.',
      },
      {
        name: 'errors.As for extracting typed errors',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n)\n\ntype ValidationError struct {\n    Field   string\n    Message string\n}\n\nfunc (e *ValidationError) Error() string {\n    return fmt.Sprintf("validation failed on %s: %s", e.Field, e.Message)\n}\n\nfunc validateAge(age int) error {\n    if age < 0 || age > 150 {\n        return &ValidationError{Field: "age", Message: "must be between 0 and 150"}\n    }\n    return nil\n}\n\nfunc processForm(age int) error {\n    if err := validateAge(age); err != nil {\n        return fmt.Errorf("processing form: %w", err)\n    }\n    return nil\n}\n\nfunc main() {\n    err := processForm(200)\n    var valErr *ValidationError\n    if errors.As(err, &valErr) {\n        fmt.Printf("Field %q failed: %s\\n", valErr.Field, valErr.Message)\n    }\n}`,
        description: 'errors.As walks the error chain to find an error matching the target type and extracts it. This lets you access structured data from custom errors even when they are wrapped. The target must be a pointer to the error type you are searching for.',
      },
      {
        name: 'errors.Join for multiple errors (Go 1.20+)',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n)\n\ntype Config struct {\n    Host string\n    Port int\n    Name string\n}\n\nfunc validate(c Config) error {\n    var errs []error\n    if c.Host == "" {\n        errs = append(errs, fmt.Errorf("host is required"))\n    }\n    if c.Port < 1 || c.Port > 65535 {\n        errs = append(errs, fmt.Errorf("port must be 1-65535, got %d", c.Port))\n    }\n    if c.Name == "" {\n        errs = append(errs, fmt.Errorf("name is required"))\n    }\n    return errors.Join(errs...)\n}\n\nfunc main() {\n    err := validate(Config{Port: -1})\n    if err != nil {\n        fmt.Println("Validation errors:")\n        fmt.Println(err)\n    }\n}`,
        description: 'errors.Join combines multiple errors into one. It returns nil if all errors are nil. The resulting error supports errors.Is and errors.As against every individual error in the set. This is the standard way to accumulate errors during validation or batch processing since Go 1.20.',
      },
      {
        name: 'Error inspection with Is and As on joined errors',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n    "io"\n    "os"\n)\n\nfunc processFiles() error {\n    err1 := fmt.Errorf("reading input: %w", io.EOF)\n    err2 := fmt.Errorf("reading config: %w", os.ErrNotExist)\n    return errors.Join(err1, err2)\n}\n\nfunc main() {\n    err := processFiles()\n\n    // errors.Is checks each error in the join\n    fmt.Println("Has EOF:", errors.Is(err, io.EOF))\n    fmt.Println("Has not exist:", errors.Is(err, os.ErrNotExist))\n\n    // Both match even though they are joined\n    var pathErr *os.PathError\n    if errors.As(err, &pathErr) {\n        fmt.Println("Path:", pathErr.Path)\n    }\n}`,
        description: 'When errors are combined with errors.Join, both errors.Is and errors.As search across all the joined errors. This means you can combine multiple failures and still programmatically inspect for any specific condition in the set.',
      },
    ],

    bestPractices: [
      'Always check returned errors immediately after the function call. The if err != nil pattern should appear right after the call, not several lines later. Delaying the check risks using invalid return values.',
      'Use %w in fmt.Errorf to wrap errors when you want callers to be able to inspect the cause with errors.Is or errors.As. Use %v instead when you deliberately want to hide the internal error from programmatic inspection while still including its message.',
      'Add context when wrapping errors that describes what operation was being attempted. Write fmt.Errorf("querying user %d: %w", userID, err) rather than just returning the bare error. The context trail makes debugging production issues dramatically easier.',
      'Define sentinel errors as package-level exported variables for error conditions that callers need to handle specifically. Name them with the Err prefix by convention: ErrNotFound, ErrTimeout, ErrInvalidInput.',
      'Use errors.Is instead of == for error comparison. Direct equality breaks when errors are wrapped. errors.Is handles the entire wrapping chain and also works with joined errors from errors.Join.',
      'Use errors.As instead of type assertions for extracting typed errors. A manual type assertion like err.(*MyError) panics on non-matching types and does not traverse wrapping chains. errors.As handles both safely.',
      'Do not over-wrap errors. If a function adds no useful context beyond what the caller already knows, just return the error as-is. Every layer of wrapping should add genuinely new information about what operation was being performed.',
      'Use errors.Join when you need to accumulate multiple independent errors, such as validating multiple fields or processing multiple items in a batch. Return nil if no errors occurred rather than an empty joined error.',
      'Design your package error surface deliberately. Export a small number of sentinel errors and custom error types that callers need to act on. Keep internal error details unexported to maintain flexibility in your implementation.',
      'Never discard errors silently. If you intentionally ignore an error, assign it to the blank identifier and add a comment explaining why: _ = writer.Close() // best-effort cleanup, already handling primary error.',
    ],

    mistakes: [
      'Comparing errors with == instead of errors.Is. Direct equality fails when errors are wrapped with %w. The code err == io.EOF will be false if the error was wrapped as fmt.Errorf("reading: %w", io.EOF). Always use errors.Is(err, io.EOF).',
      'Using %v instead of %w in fmt.Errorf and then expecting errors.Is to work. The %v verb converts the error to a string — it includes the message but breaks the error chain. Use %w to preserve the original error for programmatic inspection.',
      'Wrapping errors with both %w and additional %w in the same fmt.Errorf call (before Go 1.20). Prior to Go 1.20, only one %w per fmt.Errorf was supported. In Go 1.20+ multiple %w verbs create a multi-error, but be aware of version compatibility.',
      'Ignoring errors by not assigning the error return value. Writing file.Close() instead of err = file.Close() silently discards the error. This is especially dangerous with writes where Close may flush buffered data and report I/O failures.',
      'Creating sentinel errors with fmt.Errorf instead of errors.New. Sentinel errors must be comparable values. Using fmt.Errorf creates a new value each time, making identity comparison unreliable. Use var ErrNotFound = errors.New("not found").',
      'Using error strings for control flow by checking err.Error() == "some message". Error messages are not part of the API contract and can change without notice. Use sentinel errors or custom error types for programmatic error handling.',
      'Wrapping every error at every layer without checking if context adds value. An error like "opening file: opening file: opening file: permission denied" has redundant wrapping. Only wrap when you add new information about the operation or parameters.',
      'Returning a typed nil instead of a plain nil for no-error. If a function returns (error) and you return a nil pointer of a concrete error type, the interface value is non-nil even though the pointer is nil. Always return plain nil when there is no error.',
      'Panicking instead of returning errors for expected failure conditions. Go reserves panic for truly unrecoverable situations like programming bugs. Network failures, invalid input, and missing files should all be returned as error values.',
      'Not handling all relevant error cases after errors.As. When you extract a custom error type, make sure you also handle the case where errors.As returns false — there might be other error types you did not anticipate.',
    ],
  },

  'custom-errors': {
    explanation: `Sometimes \`"something went wrong"\` just isn't enough. Custom errors let you pack *structured data* into your errors — status codes, field names, retry hints, whatever your callers actually need.

## Why Custom Errors?

The \`error\` interface only requires one method: \`Error() string\`. That means *any struct* with that method is a valid error. Want to attach an HTTP status code? A field name? A retry delay? Just add fields to your struct.

\`\`\`go
type NotFoundError struct {
    Resource string
    ID       int
}
func (e *NotFoundError) Error() string {
    return fmt.Sprintf("%s %d not found", e.Resource, e.ID)
}
\`\`\`

> It's like upgrading from a sticky note that says "broken" to a detailed repair report with part numbers.

## Extracting Custom Errors with \`errors.As\`

Here's where things get powerful. When your custom error gets wrapped a few layers deep, you can still pull it out with \`errors.As\`:

\`\`\`go
var notFound *NotFoundError
if errors.As(err, &notFound) {
    fmt.Println(notFound.Resource) // access the structured data!
}
\`\`\`

Don't use direct type assertions like \`err.(*NotFoundError)\` — they break the moment someone wraps your error with \`fmt.Errorf("...: %w", err)\`. And someone *will*.

## The \`Unwrap()\` Method

If your custom error wraps an underlying cause, implement \`Unwrap() error\` to plug into Go's error chain:

- \`errors.Is\` and \`errors.As\` will be able to see *through* your error to the wrapped cause
- For Go 1.20+, you can return multiple wrapped errors with \`Unwrap() []error\`

Without \`Unwrap\`, your custom error is a dead end in the chain — nothing beneath it is discoverable.

## Two Audiences, One Error

A well-designed custom error serves two audiences at once:

- **Humans** (operators reading logs) get a readable message from \`Error()\`
- **Code** (callers making decisions) gets structured data from the exported fields

Keep both happy.

## Error Interfaces for Polymorphism

You can also define *error interfaces* with extra methods. For example, a \`RetryableError\` interface with a \`RetryAfter() time.Duration\` method. Multiple concrete error types can implement it, and \`errors.As\` can match against the interface — no need to know the specific type.

The \`net\` package does this extensively with \`net.Error\`.

## Sentinel vs. Custom: When to Use Which

- **Sentinel errors** (\`ErrNotFound\`, \`ErrTimeout\`) — when callers just need to identify *what* went wrong
- **Custom error types** — when callers need to extract *data* (a status code, a field name, a retry delay)

**The key:** your error types are part of your API contract. Export them deliberately, document them clearly, and think of them as promises to your callers.`,

    realWorld: [
      {
        title: 'API error types with HTTP status codes',
        description: 'A web application defines an APIError struct with StatusCode, Code, and Message fields. When a service layer returns an APIError, the HTTP handler uses errors.As to extract it and write the appropriate HTTP response with the matching status code and a JSON body containing the error code and message. The Error() method produces a log-friendly string, while the struct fields produce the client-facing response. This separation keeps the API surface clean while providing detailed internal logging.',
      },
      {
        title: 'Database errors with retry guidance',
        description: 'A database wrapper defines a DBError struct with fields for the operation, table, underlying error, and a Retryable bool. When a query fails due to a serialization conflict, the error is marked as retryable. The calling code uses errors.As to extract the DBError and checks the Retryable field to decide whether to retry with exponential backoff or fail immediately. This pushes retry-decision knowledge into the layer that understands database semantics.',
      },
      {
        title: 'Validation errors with field-level detail',
        description: 'A form validation package defines a FieldError struct containing the field name, the rejected value, and the validation rule that failed. The validate function returns an errors.Join of all FieldErrors. API handlers use errors.As in a loop to collect all FieldErrors and build a structured JSON response mapping each field to its error message. Frontend clients render inline error messages next to the appropriate form fields.',
      },
    ],

    patterns: [
      {
        name: 'Basic custom error type',
        code: `package main\n\nimport "fmt"\n\ntype NotFoundError struct {\n    Resource string\n    ID       int\n}\n\nfunc (e *NotFoundError) Error() string {\n    return fmt.Sprintf("%s with ID %d not found", e.Resource, e.ID)\n}\n\nfunc findUser(id int) (string, error) {\n    if id != 1 {\n        return "", &NotFoundError{Resource: "user", ID: id}\n    }\n    return "Alice", nil\n}\n\nfunc main() {\n    _, err := findUser(99)\n    if err != nil {\n        fmt.Println(err) // user with ID 99 not found\n    }\n}`,
        description: 'Define a struct with relevant fields and implement the Error() string method. Use a pointer receiver so the error can be extracted with errors.As using a pointer target. Return the error as &NotFoundError to create a pointer.',
      },
      {
        name: 'Custom error with Unwrap for error chaining',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n)\n\ntype OpError struct {\n    Op  string\n    Err error\n}\n\nfunc (e *OpError) Error() string {\n    return fmt.Sprintf("operation %s failed: %v", e.Op, e.Err)\n}\n\nfunc (e *OpError) Unwrap() error {\n    return e.Err\n}\n\nvar ErrPermission = errors.New("permission denied")\n\nfunc deleteFile(name string) error {\n    return &OpError{\n        Op:  "delete",\n        Err: fmt.Errorf("file %s: %w", name, ErrPermission),\n    }\n}\n\nfunc main() {\n    err := deleteFile("secret.txt")\n    fmt.Println(err)\n\n    // errors.Is traverses through OpError.Unwrap()\n    fmt.Println(errors.Is(err, ErrPermission)) // true\n\n    var opErr *OpError\n    if errors.As(err, &opErr) {\n        fmt.Println("Failed operation:", opErr.Op)\n    }\n}`,
        description: 'Implementing Unwrap() error lets your custom error participate in the error chain. errors.Is and errors.As will call Unwrap to traverse through your error to find wrapped causes. This is how you wrap an underlying error inside a structured error type.',
      },
      {
        name: 'Error interface for polymorphic handling',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n    "time"\n)\n\ntype RetryableError interface {\n    error\n    RetryAfter() time.Duration\n}\n\ntype RateLimitError struct {\n    Limit int\n    Reset time.Duration\n}\n\nfunc (e *RateLimitError) Error() string {\n    return fmt.Sprintf("rate limit of %d exceeded, retry after %v", e.Limit, e.Reset)\n}\n\nfunc (e *RateLimitError) RetryAfter() time.Duration {\n    return e.Reset\n}\n\nfunc callAPI() error {\n    return &RateLimitError{Limit: 100, Reset: 30 * time.Second}\n}\n\nfunc main() {\n    err := callAPI()\n    var retryErr RetryableError\n    if errors.As(err, &retryErr) {\n        fmt.Printf("Should retry after %v\\n", retryErr.RetryAfter())\n    }\n}`,
        description: 'Define an error interface with additional methods beyond Error(). Multiple concrete types can implement it. errors.As can match against interfaces, not just concrete types. This lets calling code handle families of errors polymorphically without knowing the specific type.',
      },
      {
        name: 'Structured API error with status code mapping',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n)\n\ntype APIError struct {\n    Status  int\n    Code    string\n    Message string\n}\n\nfunc (e *APIError) Error() string {\n    return fmt.Sprintf("[%d] %s: %s", e.Status, e.Code, e.Message)\n}\n\nfunc NewBadRequest(msg string) error {\n    return &APIError{Status: 400, Code: "BAD_REQUEST", Message: msg}\n}\n\nfunc NewNotFound(resource string) error {\n    return &APIError{Status: 404, Code: "NOT_FOUND", Message: resource + " not found"}\n}\n\nfunc getUser(id int) (string, error) {\n    if id <= 0 {\n        return "", NewBadRequest("user ID must be positive")\n    }\n    if id > 1000 {\n        return "", NewNotFound("user")\n    }\n    return "Alice", nil\n}\n\nfunc handleRequest(id int) {\n    _, err := getUser(id)\n    if err != nil {\n        var apiErr *APIError\n        if errors.As(err, &apiErr) {\n            fmt.Printf("HTTP %d: %s\\n", apiErr.Status, apiErr.Message)\n        }\n    }\n}\n\nfunc main() {\n    handleRequest(-1)   // HTTP 400: user ID must be positive\n    handleRequest(9999) // HTTP 404: user not found\n}`,
        description: 'Constructor functions create specific API error variants. The handler uses errors.As to extract the APIError and access its Status field to determine the HTTP response code. This pattern is the backbone of error-to-HTTP-status mapping in Go web services.',
      },
      {
        name: 'Multi-error unwrapping (Go 1.20+)',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n)\n\ntype MultiError struct {\n    Context string\n    Errs    []error\n}\n\nfunc (e *MultiError) Error() string {\n    return fmt.Sprintf("%s: %d errors occurred", e.Context, len(e.Errs))\n}\n\nfunc (e *MultiError) Unwrap() []error {\n    return e.Errs\n}\n\nvar ErrDiskFull = errors.New("disk full")\nvar ErrTimeout  = errors.New("operation timed out")\n\nfunc backup() error {\n    return &MultiError{\n        Context: "backup",\n        Errs: []error{\n            fmt.Errorf("writing archive: %w", ErrDiskFull),\n            fmt.Errorf("uploading to cloud: %w", ErrTimeout),\n        },\n    }\n}\n\nfunc main() {\n    err := backup()\n    fmt.Println(err)\n    fmt.Println("Disk full?", errors.Is(err, ErrDiskFull))\n    fmt.Println("Timed out?", errors.Is(err, ErrTimeout))\n}`,
        description: 'Since Go 1.20, custom errors can implement Unwrap() []error to expose multiple wrapped errors. errors.Is and errors.As search all branches. This is the mechanism underlying errors.Join and lets you build your own multi-error types with additional metadata like a context string.',
      },
    ],

    bestPractices: [
      'Use pointer receivers for the Error() method on custom error types. This ensures the error interface is satisfied by *MyError, and errors.As can extract it consistently. Return &MyError when creating the error.',
      'Implement Unwrap() error when your custom error wraps an underlying cause. This integrates your error into the standard chain traversal used by errors.Is and errors.As.',
      'Implement Unwrap() []error (Go 1.20+) when your custom error aggregates multiple independent errors. This gives callers the ability to inspect each individual failure in the set.',
      'Export the custom error type and its fields if callers need to make decisions based on the error data. If callers only need to detect the error, a sentinel error is simpler and sufficient.',
      'Provide constructor functions like NewNotFoundError(resource string) that fill in standard fields. This keeps error creation consistent and lets you change internal field names without breaking callers.',
      'Keep the Error() method output human-readable and suitable for logging. Do not include sensitive data like passwords or tokens in error messages, as these frequently end up in log files.',
      'Use error interfaces (like RetryableError or TemporaryError) when multiple error types share a behavioral contract. errors.As can match interfaces, enabling polymorphic error handling across packages.',
      'Do not embed the error interface in your custom error struct. Instead, store the wrapped error in a named field like Cause or Err, and implement Unwrap() explicitly. Embedding the error interface makes the zero value confusing because calling Error() on a nil embedded interface panics.',
      'Test your custom errors with errors.Is and errors.As to verify the chain traversal works correctly. Write tests that wrap your custom error with fmt.Errorf and %w, then confirm extraction still succeeds.',
      'Document what error types and sentinel errors your package returns. Callers depend on these as part of your API contract. Removing or renaming them is a breaking change.',
    ],

    mistakes: [
      'Using a value receiver for Error() and then trying to use errors.As with a pointer target. If Error() is defined on MyError (not *MyError), the error interface is satisfied by both MyError and *MyError, which can cause confusion. Be consistent — use pointer receivers and pointer returns.',
      'Forgetting to implement Unwrap() when your custom error wraps another error. Without Unwrap, errors.Is and errors.As cannot see through your error to the wrapped cause. The chain is broken at your error type.',
      'Returning a concrete nil pointer as an interface value. If your function returns error and you write "var e *MyError; return e", the returned error interface is non-nil even though the pointer is nil. This causes if err != nil to be true. Always return plain nil.',
      'Embedding the error interface in a struct. This creates a struct with an implicit Error() method from the embedded interface, but calling it on a zero-value struct panics because the embedded interface is nil. Use an explicit Err field and implement Error() manually.',
      'Creating overly broad custom error types that try to represent every possible error. A single AppError with a dozen optional fields becomes hard to use. Instead, create focused error types for specific error categories.',
      'Comparing custom errors by their string message instead of using errors.As. The Error() output is for humans and logging — it should not be parsed for control flow. Use the struct fields and type matching for programmatic decisions.',
      'Not testing error wrapping behavior. It is common to add %w wrapping later in development and break errors.As extraction because the custom error was not designed with Unwrap() in mind. Test error chains as part of your API contract.',
      'Defining custom error types in the wrong package. If package A defines an error type that package B returns, callers must import both packages. Define error types in the package that generates them or in a shared errors package.',
      'Using a generic map[string]interface type as your custom error instead of a proper struct. This loses compile-time type safety, makes errors.As impossible, and produces inconsistent error messages.',
      'Not considering error comparison semantics. Two instances of the same custom error struct with the same field values are not equal with == because they are pointers to different allocations. This is correct behavior for errors — use sentinel variables for identity-based matching and custom types for data-based extraction.',
    ],
  },

  'panic': {
    explanation: `\`panic\` is Go's emergency brake. It's not for "oops, bad input" — it's for "the building is literally on fire and we need to stop everything."

## What Happens When You Panic

When a \`panic()\` fires, here's the chain of events:

1. The current function **stops immediately**
2. All **deferred functions** in the current goroutine run (in LIFO order)
3. The goroutine's **stack trace** gets printed
4. The **entire program terminates**

That last part is important — a panic in *any* goroutine takes down the *whole* program (unless you \`recover\`, but that's the next topic).

## Two Kinds of Panics

**Runtime panics** — the Go runtime catches you doing something illegal:
- Nil pointer dereference (\`*p\` when \`p\` is \`nil\`)
- Index out of bounds (\`s[5]\` on a 3-element slice)
- Sending on a closed channel
- Writing to a nil map
- Failed type assertion (without the comma-ok form)

**Explicit panics** — you call \`panic()\` yourself with a value (usually a string or error).

> Think of runtime panics as the Go compiler saying "you promised this would work and it didn't." They're bugs, not expected failures.

## When Should You Actually Use \`panic()\`?

Almost never. Seriously. But here are the legitimate cases:

- **Program startup** — a required config file or database connection is missing and the app literally can't run
- **Invariant violations** — a switch case that should be impossible, indicating a logic bug
- **The \`Must\` pattern** — \`regexp.MustCompile\`, \`template.Must\`, etc. for compile-time constants that should never fail

If a function can fail for *expected* reasons (bad input, network errors, missing files), **return an error**. That's what errors are for.

## The \`Must\` Pattern

The standard library has functions like \`regexp.MustCompile\` that panic if something goes wrong. These are meant for **package-level initialization only** — where failure means the program has a bug and shouldn't start at all.

\`\`\`go
var emailRegex = regexp.MustCompile(\`^[a-zA-Z0-9._%+-]+@...\`)
\`\`\`

Never call \`Must\` functions inside request handlers or anywhere processing user input. That's a crash waiting to happen.

## Stack Traces Are Your Best Friend

The stack trace from a panic shows *exactly* what happened: which goroutine, which function calls, which file and line number. Learning to read stack traces (bottom-to-top: main called A, A called B, B panicked) is one of the most valuable Go debugging skills.

**Remember:** \`panic\` is for bugs, not for bad weather. If it's raining, bring an umbrella (return an error). If the building is collapsing, pull the fire alarm (\`panic\`).`,

    realWorld: [
      {
        title: 'Runtime panic from nil pointer dereference',
        description: 'A web application receives a request and calls a function that returns a pointer to a user struct. A code path exists where the function returns nil (user not found), but the handler dereferences the pointer without checking. In production, this causes a nil pointer dereference panic. The server crashes unless the HTTP framework has panic recovery middleware. The fix is always checking pointer returns for nil before dereferencing, but the real lesson is that panics from nil dereferences are among the most common production Go bugs.',
      },
      {
        title: 'MustCompile for compile-time regex constants',
        description: 'A URL routing package defines its route patterns as package-level variables using regexp.MustCompile. If a developer writes an invalid regex pattern, MustCompile panics during program startup, before any requests are served. This is the correct use of panic — the error is a programming mistake (invalid regex literal), it is detected immediately at startup, and there is no meaningful way to handle it at runtime. The application logs the stack trace and the developer fixes the pattern.',
      },
      {
        title: 'Panic recovery in HTTP middleware',
        description: 'Production HTTP servers wrap every request handler with recovery middleware that catches panics, logs the stack trace, and returns a 500 Internal Server Error response instead of crashing the entire server. Without this middleware, a single handler that panics (due to an index out of range, nil dereference, or explicit panic) would terminate the entire server process, taking down all active connections. The middleware typically integrates with error tracking services like Sentry or Datadog.',
      },
    ],

    patterns: [
      {
        name: 'Common runtime panics',
        code: `package main\n\nimport "fmt"\n\nfunc nilPanic() {\n    var p *int\n    fmt.Println(*p) // panic: runtime error: invalid memory address or nil pointer dereference\n}\n\nfunc indexPanic() {\n    s := []int{1, 2, 3}\n    fmt.Println(s[5]) // panic: runtime error: index out of range [5] with length 3\n}\n\nfunc closedChanPanic() {\n    ch := make(chan int)\n    close(ch)\n    ch <- 1 // panic: send on closed channel\n}\n\nfunc mapPanic() {\n    var m map[string]int\n    m["key"] = 1 // panic: assignment to entry in nil map\n}\n\nfunc assertPanic() {\n    var i interface{} = "hello"\n    _ = i.(int) // panic: interface conversion: interface {} is string, not int\n}`,
        description: 'The five most common runtime panics in Go. Each represents a programming bug caught at runtime: nil dereference, out-of-bounds access, sending on a closed channel, writing to a nil map, and invalid type assertion. All should be prevented through defensive coding, not recovered from.',
      },
      {
        name: 'Explicit panic for invariant violation',
        code: `package main\n\nimport "fmt"\n\ntype Direction int\n\nconst (\n    North Direction = iota\n    South\n    East\n    West\n)\n\nfunc directionName(d Direction) string {\n    switch d {\n    case North:\n        return "North"\n    case South:\n        return "South"\n    case East:\n        return "East"\n    case West:\n        return "West"\n    default:\n        panic(fmt.Sprintf("unknown direction: %d", d))\n    }\n}\n\nfunc main() {\n    fmt.Println(directionName(North))\n    // directionName(Direction(99)) would panic\n}`,
        description: 'Panicking in a switch default case when all valid values are covered. Reaching the default means a programming bug — a new enum value was added but the switch was not updated. This makes bugs fail loudly during development instead of silently returning wrong data.',
      },
      {
        name: 'Must pattern for initialization',
        code: `package main\n\nimport (\n    "fmt"\n    "regexp"\n    "text/template"\n)\n\n// Package-level initialization - panic is appropriate here\nvar (\n    emailRegex = regexp.MustCompile(` + '`^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$`' + `)\n    tmpl       = template.Must(template.New("greeting").Parse("Hello, {{.Name}}!"))\n)\n\n// Custom Must wrapper\nfunc MustParseConfig(path string) map[string]string {\n    cfg, err := parseConfig(path)\n    if err != nil {\n        panic(fmt.Sprintf("failed to parse config %s: %v", path, err))\n    }\n    return cfg\n}\n\nfunc parseConfig(path string) (map[string]string, error) {\n    // In real code, this would read and parse the file\n    return map[string]string{"key": "value"}, nil\n}\n\nfunc main() {\n    fmt.Println(emailRegex.MatchString("user@example.com"))\n    cfg := MustParseConfig("app.conf")\n    fmt.Println(cfg)\n}`,
        description: 'The Must pattern wraps a function that returns (T, error) and panics if the error is non-nil. This is appropriate only at package initialization time, where failure means the program cannot start. Never use Must in request handlers or anywhere that processes external input.',
      },
      {
        name: 'Panic with a string vs error value',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n)\n\nfunc panicWithString() {\n    panic("something went terribly wrong")\n}\n\nfunc panicWithError() {\n    panic(errors.New("database connection lost"))\n}\n\nfunc panicWithFormatted() {\n    userID := 42\n    panic(fmt.Sprintf("invariant violated: user %d has negative balance", userID))\n}\n\nfunc main() {\n    // Uncomment one to see the panic:\n    // panicWithString()\n    // panicWithError()\n    // panicWithFormatted()\n    fmt.Println("No panic occurred")\n}`,
        description: 'panic() accepts any value. Strings are the most common for invariant violations. Error values are useful when you want recover to be able to use errors.Is or errors.As on the recovered value. fmt.Sprintf lets you include dynamic values in the panic message for debugging.',
      },
      {
        name: 'Reading and understanding stack traces',
        code: `package main\n\nimport "fmt"\n\nfunc levelThree() {\n    var s []int\n    fmt.Println(s[0]) // panic here\n}\n\nfunc levelTwo() {\n    levelThree()\n}\n\nfunc levelOne() {\n    levelTwo()\n}\n\nfunc main() {\n    levelOne()\n    // Stack trace shows:\n    // goroutine 1 [running]:\n    // main.levelThree()\n    //     /tmp/main.go:6 +0x18\n    // main.levelTwo()\n    //     /tmp/main.go:10 +0x14\n    // main.levelOne()\n    //     /tmp/main.go:14 +0x14\n    // main.main()\n    //     /tmp/main.go:18 +0x14\n}`,
        description: 'Panic stack traces read bottom to top: main called levelOne, which called levelTwo, which called levelThree, where the panic occurred at line 6. Each frame shows the function name, source file, and line number. The goroutine number and state are shown at the top. This trail is invaluable for diagnosing production crashes.',
      },
    ],

    bestPractices: [
      'Reserve panic for genuine programming bugs and unrecoverable situations. If a function can fail for expected reasons (bad input, network error, file not found), return an error instead. Panic is not a substitute for error handling.',
      'Use the Must pattern only at package-level initialization or in main() before the application starts serving. Never call MustCompile, template.Must, or custom Must functions inside request handlers or goroutines processing external input.',
      'Include helpful context in panic messages. Write panic(fmt.Sprintf("user service: unexpected nil config for tenant %s", tenantID)) rather than just panic("nil config"). The message appears in the stack trace and is your first clue when diagnosing production crashes.',
      'Always check pointers for nil before dereferencing them, especially pointers returned from functions that might return nil. Nil pointer dereferences are the most common source of runtime panics in Go production code.',
      'Use the comma-ok idiom for type assertions: val, ok := iface.(MyType). The single-value form iface.(MyType) panics if the assertion fails. The comma-ok form returns false and a zero value instead, letting you handle the mismatch gracefully.',
      'Initialize maps before writing to them. A nil map can be read from (returns zero values) but writing to a nil map panics. Use make(map[K]V) or a map literal to create an initialized map.',
      'Add panic recovery middleware to HTTP servers and any goroutine that processes external input. A single unrecovered panic in a goroutine terminates the entire program. Recovery middleware converts panics into error responses and log entries.',
      'In tests, use t.Fatal or t.Fatalf instead of panic. Testing functions provide proper test failure reporting, while panic produces a less informative output and stops all tests in the package.',
      'When writing switch statements over enum-like constants, include a default case that panics with the unexpected value. This catches bugs immediately when a new enum value is added but the switch is not updated.',
      'Log stack traces from recovered panics in production. The runtime/debug package provides debug.Stack() which returns the current goroutine stack trace as a byte slice suitable for logging.',
    ],

    mistakes: [
      'Using panic for normal error handling. Writing panic("file not found") instead of returning an error forces callers to use recover, which is clunky and defeats the purpose of Go error-as-value design. Return errors for expected failures.',
      'Not recovering panics in goroutines that handle external input. If an HTTP handler panics and there is no recovery middleware, the entire server process crashes, dropping all active connections. Always protect boundaries where external data enters your system.',
      'Calling panic(nil). Recovering from a panic(nil) returns nil from recover(), making it impossible to distinguish "no panic occurred" from "panic with nil value." Go 1.21 deprecated this, and future versions may disallow it.',
      'Ignoring the comma-ok form of type assertions. Writing val := iface.(int) panics when iface is not an int. Use val, ok := iface.(int) and check ok, or use a type switch for multiple type possibilities.',
      'Writing to a nil map. A common mistake is declaring var m map[string]int and then immediately doing m["key"] = 1. This panics because the map was never initialized. Use m := make(map[string]int) or m := map[string]int before writing.',
      'Assuming recover catches panics in other goroutines. recover() only catches panics in the same goroutine where the deferred recover function is registered. A panic in a child goroutine must be recovered within that same goroutine.',
      'Using panic as a control flow mechanism (like throwing exceptions in Python or Java). Some developers coming from exception-based languages use panic/recover as try/catch. This is unidiomatic in Go and creates confusing code that surprises other Go developers.',
      'Panicking in library code. Libraries should almost never panic. They should return errors and let the caller decide how to handle them. The only exception is the Must pattern for functions that take compile-time constants (like regex patterns).',
      'Not including the value that caused the panic in the message. Writing panic("index out of range") is less helpful than panic(fmt.Sprintf("index %d out of range for slice of length %d", i, len(s))). Context accelerates debugging.',
      'Forgetting that panics run deferred functions. This is actually a feature — deferred cleanup (closing files, releasing locks) still happens during a panic. But it means deferred functions must handle the possibility that the surrounding state is inconsistent.',
    ],
  },

  'defer': {
    explanation: `\`defer\` is like leaving a sticky note on the door that says "do this before you leave." No matter how you exit the function — normal return, early return, or even a panic — your deferred calls *will* run.

## How It Works

When you write \`defer someFunc()\`, Go doesn't run it right away. Instead, it schedules that call to execute **just before the surrounding function returns**. If you defer multiple calls, they run in **LIFO order** (last in, first out) — like a stack of sticky notes where you peel off the top one first.

> Imagine locking mutex A, then mutex B. You *need* to unlock B before A (otherwise: deadlock). Defer's LIFO order handles this automatically. Neat, right?

## The #1 Gotcha: Argument Evaluation

This trips up *everyone* at first. **Deferred function arguments are evaluated immediately**, not when the deferred function runs:

\`\`\`go
x := 10
defer fmt.Println(x) // prints 10, not 20!
x = 20
\`\`\`

If you want the value at execution time, use a **closure**:

\`\`\`go
defer func() { fmt.Println(x) }() // prints 20
\`\`\`

The closure captures \`x\` by reference and reads it when it actually runs. This distinction is the single most common source of \`defer\` bugs.

## Function-Scoped, Not Block-Scoped

Here's a subtle but critical detail: \`defer\` is scoped to the **enclosing function**, not the enclosing block. This matters a lot in loops:

\`\`\`go
for _, path := range files {
    f, _ := os.Open(path)
    defer f.Close() // BAD: none close until the function returns!
}
\`\`\`

If your loop opens 10,000 files, all 10,000 stay open until the function exits. The fix? Extract the loop body into a separate function so each iteration's \`defer\` runs when *that* function returns.

## Modifying Return Values

Deferred closures can **read and modify named return values**. This is a superpower for error handling:

\`\`\`go
func load() (err error) {
    defer func() {
        if err != nil {
            err = fmt.Errorf("load failed: %w", err)
        }
    }()
    // ... every error return gets wrapped automatically
}
\`\`\`

This one deferred closure catches *every* error path, even ones added later by other developers.

## Performance? Don't Worry About It

Since Go 1.14, the compiler can optimize simple \`defer\` calls to near-zero overhead. The old "defer is slow" wisdom is outdated. Don't skip \`defer\` for performance without profiling evidence — the safety and readability benefits are almost always worth it.

**The golden rule:** open a resource, check the error, then immediately \`defer\` the cleanup. Three lines, always together, never forgotten.`,

    realWorld: [
      {
        title: 'File handling with guaranteed close',
        description: 'A file processing function opens a file, defers its close, and then reads and processes the contents. Whether the processing succeeds, fails with an error, or panics, the deferred Close call runs and the file descriptor is released. Without defer, every error return path would need its own f.Close() call, and missing one would leak file descriptors. In production servers processing thousands of files, leaked descriptors accumulate until the process hits the OS limit and starts failing all file operations.',
      },
      {
        title: 'Database transaction commit/rollback',
        description: 'A database operation begins a transaction and immediately defers a rollback. If the function returns an error at any point, the deferred rollback undoes the incomplete transaction. If all operations succeed, the function explicitly commits the transaction. Since Rollback on an already-committed transaction is a no-op in most database drivers, the deferred rollback is harmless after a successful commit. This pattern eliminates the risk of leaving abandoned transactions that hold locks and block other queries.',
      },
      {
        title: 'Mutex unlock with defer',
        description: 'A function acquires a mutex lock and immediately defers the unlock. No matter how complex the function body becomes — multiple conditionals, early returns, loops — the unlock is guaranteed to execute. This is especially important because forgetting to unlock a mutex causes a deadlock that freezes the entire application. Defer makes the lock/unlock pairing visually obvious and mechanically guaranteed, turning a common concurrency bug into a non-issue.',
      },
      {
        title: 'Observability with timing and logging',
        description: 'A function starts by recording the current time, then defers a function that calculates the elapsed duration and logs it along with any error that occurred. This single deferred closure captures the function timing, error status, and any other context needed for monitoring. Production services use this pattern to feed latency metrics to dashboards and alert systems, providing visibility into every significant operation.',
      },
    ],

    patterns: [
      {
        name: 'Basic defer for resource cleanup',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc readFile(path string) (string, error) {\n    f, err := os.Open(path)\n    if err != nil {\n        return "", err\n    }\n    defer f.Close() // Guaranteed to run when readFile returns\n\n    buf := make([]byte, 1024)\n    n, err := f.Read(buf)\n    if err != nil {\n        return "", err // f.Close() still runs\n    }\n    return string(buf[:n]), nil\n}\n\nfunc main() {\n    content, err := readFile("example.txt")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println(content)\n}`,
        description: 'The canonical defer pattern. Open a resource, check for errors, then immediately defer the cleanup. The close runs regardless of which return path the function takes. Place defer right after the error check on the open call, not before it.',
      },
      {
        name: 'LIFO execution order',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("start")\n\n    defer fmt.Println("first deferred")  // runs third\n    defer fmt.Println("second deferred") // runs second\n    defer fmt.Println("third deferred")  // runs first\n\n    fmt.Println("end")\n}\n\n// Output:\n// start\n// end\n// third deferred\n// second deferred\n// first deferred`,
        description: 'Deferred calls execute in last-in, first-out order. The last defer statement registered runs first. This naturally handles nested resource pairs: lock A, lock B, defer unlock B, defer unlock A — B unlocks before A, which is the correct order.',
      },
      {
        name: 'Argument evaluation gotcha',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    x := 10\n\n    // Arguments evaluated NOW, not when deferred func runs\n    defer fmt.Println("Eager value:", x) // prints 10\n\n    x = 20\n\n    // Closure captures variable by reference, reads value LATER\n    defer func() {\n        fmt.Println("Closure value:", x) // prints 20\n    }()\n\n    fmt.Println("Current value:", x) // prints 20\n}\n\n// Output:\n// Current value: 20\n// Closure value: 20\n// Eager value: 10`,
        description: 'This is the most important defer gotcha. When you defer a function call, its arguments are evaluated immediately at the defer statement. To capture the value at execution time, use a closure that references the variable. The closure reads the variable when it runs, not when it is defined.',
      },
      {
        name: 'Defer in loops — the trap and the fix',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\n// BAD: files stay open until processAll returns\nfunc processAllBad(paths []string) error {\n    for _, path := range paths {\n        f, err := os.Open(path)\n        if err != nil {\n            return err\n        }\n        defer f.Close() // Does NOT close until processAllBad returns!\n        // process f...\n        _ = f\n    }\n    return nil\n}\n\n// GOOD: each file closes when processOne returns\nfunc processOne(path string) error {\n    f, err := os.Open(path)\n    if err != nil {\n        return err\n    }\n    defer f.Close()\n    // process f...\n    _ = f\n    return nil\n}\n\nfunc processAllGood(paths []string) error {\n    for _, path := range paths {\n        if err := processOne(path); err != nil {\n            return fmt.Errorf("processing %s: %w", path, err)\n        }\n    }\n    return nil\n}\n\nfunc main() {\n    fmt.Println("Defer in loops example")\n}`,
        description: 'Defer is function-scoped, not block-scoped. In a loop, deferred calls accumulate and only run when the enclosing function returns. This can leak resources if the loop iterates many times. Extract the loop body into a separate function so defer runs on each iteration.',
      },
      {
        name: 'Modifying named return values with defer',
        code: `package main\n\nimport (\n    "fmt"\n)\n\nfunc divide(a, b float64) (result float64, err error) {\n    defer func() {\n        if r := recover(); r != nil {\n            err = fmt.Errorf("panic during divide: %v", r)\n            result = 0\n        }\n    }()\n\n    // This deferred closure can read and modify 'err'\n    defer func() {\n        if err != nil {\n            err = fmt.Errorf("divide(%g, %g): %w", a, b, err)\n        }\n    }()\n\n    if b == 0 {\n        return 0, fmt.Errorf("division by zero")\n    }\n    return a / b, nil\n}\n\nfunc main() {\n    result, err := divide(10, 0)\n    if err != nil {\n        fmt.Println("Error:", err)\n        // Output: Error: divide(10, 0): division by zero\n    } else {\n        fmt.Println("Result:", result)\n    }\n}`,
        description: 'Deferred closures can modify named return values. This is powerful for error wrapping — the deferred function checks if err is non-nil and adds context. It also enables panic recovery that converts a panic into an error return value. The function must use named return values for this to work.',
      },
      {
        name: 'Timing and observability with defer',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc trackDuration(name string) func() {\n    start := time.Now()\n    return func() {\n        fmt.Printf("%s took %v\\n", name, time.Since(start))\n    }\n}\n\nfunc expensiveOperation() {\n    defer trackDuration("expensiveOperation")()\n\n    // Simulate work\n    time.Sleep(100 * time.Millisecond)\n}\n\nfunc main() {\n    expensiveOperation()\n    // Output: expensiveOperation took 100.xxxms\n}`,
        description: 'A function that returns a cleanup function pairs naturally with defer. trackDuration records the start time immediately and returns a closure that calculates elapsed time. The deferred call to the returned function runs when the surrounding function exits, capturing the total duration. This pattern is widely used for metrics collection.',
      },
      {
        name: 'Mutex lock/unlock with defer',
        code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\ntype SafeCounter struct {\n    mu sync.Mutex\n    v  map[string]int\n}\n\nfunc (c *SafeCounter) Inc(key string) {\n    c.mu.Lock()\n    defer c.mu.Unlock()\n    c.v[key]++\n}\n\nfunc (c *SafeCounter) Value(key string) int {\n    c.mu.Lock()\n    defer c.mu.Unlock()\n    return c.v[key]\n}\n\nfunc main() {\n    c := SafeCounter{v: make(map[string]int)}\n    c.Inc("page")\n    c.Inc("page")\n    c.Inc("page")\n    fmt.Println("page:", c.Value("page"))\n}`,
        description: 'Lock followed immediately by defer Unlock is the standard pattern for mutex-protected operations. The defer guarantees the mutex is released even if the critical section panics, preventing deadlocks. Keep the critical section (code between Lock and return) as short as possible.',
      },
    ],

    bestPractices: [
      'Place the defer statement immediately after acquiring the resource, right after the error check on the acquisition call. This makes the acquire/release pairing visually obvious: open-check-defer is a single visual block.',
      'Use closures with defer when you need to capture the value at execution time rather than at defer-registration time. Remember that plain defer arguments are evaluated eagerly. Write defer func() { use(x) }() to read x when the deferred function runs.',
      'Extract loop bodies into separate functions when using defer inside loops. Since defer is function-scoped, deferred calls in a loop accumulate until the outer function returns, potentially leaking resources for the entire loop duration.',
      'Use defer for mutex unlock immediately after the Lock call. This prevents deadlocks from forgotten unlocks on error paths. The pattern mu.Lock(); defer mu.Unlock() is one of the most important Go idioms.',
      'Use named return values with deferred closures for error enrichment. A deferred closure that checks err != nil and wraps it with context ensures every error return path gets consistent context, even paths added later by other developers.',
      'Do not defer inside short, simple functions where explicit cleanup is clearer. If a function has one straight-line path with no early returns, a direct Close() call at the end is fine. Defer shines when there are multiple return paths.',
      'Be aware that defer runs even during panics. This is a feature — it means deferred cleanup happens even in crash scenarios. But it also means deferred functions should be robust against inconsistent state, since a panic may have interrupted the function mid-operation.',
      'Use the defer-with-return-function pattern for timing and tracing. A function like func trace(name string) func() captures the start state and returns a cleanup function. Calling defer trace("op")() is clean and composable.',
      'Handle errors from deferred Close calls on writers. For read-only files, ignoring the Close error is acceptable since no data can be lost. For writers, the Close call may flush buffered data and report write errors. Capture the Close error and merge it with any existing error.',
      'Do not use defer for performance-critical hot paths without profiling. While Go 1.14+ made defer very fast (near-zero overhead for simple cases), in extremely tight loops running millions of iterations, even small overhead can matter. Profile first before optimizing away defer.',
    ],

    mistakes: [
      'Assuming defer arguments are evaluated lazily. Writing x := 1; defer fmt.Println(x); x = 2 prints 1, not 2. The argument x is evaluated at the defer statement. This is the single most common defer mistake. Use a closure to capture the value at execution time.',
      'Deferring inside a loop without extracting the loop body into a function. Writing for { f := open(); defer f.Close() } keeps all files open until the enclosing function returns. With 10000 iterations, you have 10000 open file descriptors. Extract the body into a separate function.',
      'Deferring before checking the error from the resource acquisition. Writing f, err := os.Open(path); defer f.Close(); if err != nil { return err } defers Close on a nil file, which panics. Always check the error first: open, check error, then defer close.',
      'Forgetting that defer runs after the return value is set but before the function actually returns. This matters with named return values. A deferred function can modify named return values, which is a feature but can be surprising if unintended.',
      'Ignoring the error returned by deferred Close calls on writers. For os.File opened for writing, Close flushes the buffer and may report a write error. Ignoring it means silent data loss. Capture the error: defer func() { cerr := f.Close(); if err == nil { err = cerr } }().',
      'Using defer to close a response body outside the error check. Writing resp, err := http.Get(url); defer resp.Body.Close() panics if err is non-nil because resp is nil. Always check err before deferring cleanup on the response.',
      'Expecting defer to be block-scoped like destructors in C++ or try-with-resources in Java. Go defer is function-scoped. A defer inside an if block, for loop, or any other block still runs when the function returns, not when the block ends.',
      'Deferring an expensive operation that should only run on error. If you defer a rollback but the transaction succeeds and commits, you are running an unnecessary rollback on every successful path. While most drivers make rollback-after-commit a no-op, verify this assumption for your specific driver.',
      'Creating a defer closure that accidentally captures a loop variable by reference. In for i := range items { defer func() { process(i) }() }, all closures share the same i variable. By the time they run, i has its final value. Pass i as an argument instead: defer func(n int) { process(n) }(i).',
      'Using defer for operations that must happen at a specific point rather than at function exit. Defer always runs at function return, not at a particular point in the code. If you need to release a resource mid-function, call the cleanup explicitly at that point.',
    ],
  },

  'recover': {
    explanation: `If \`panic\` is the fire alarm, \`recover\` is the fire extinguisher. It lets you catch a panic mid-flight, stop the damage, and keep the program running.

## The Basic Mechanic

\`recover()\` is a built-in function with one very specific rule: **it only works inside a deferred function**. Call it anywhere else and it just returns \`nil\`.

\`\`\`go
defer func() {
    if r := recover(); r != nil {
        fmt.Println("caught panic:", r)
    }
}()
\`\`\`

When a panic happens, Go starts unwinding the call stack. If it hits a deferred function that calls \`recover()\`, the unwinding **stops**. \`recover()\` returns whatever value was passed to \`panic()\`, and the function returns normally.

> It's like having a safety net at a specific floor of a building — the falling stops there, and you get to inspect what fell.

## Where to Use It

\`recover\` belongs at **system boundaries** — the edges where your app meets the outside world:

- **HTTP handlers** — one bad request shouldn't crash the entire server
- **Goroutine entry points** — a panicking worker shouldn't take down the pool
- **Message queue consumers** — one bad message shouldn't stop all processing
- **Public API surfaces** — convert internal panics into clean error returns

The standard library's \`net/http\` package actually includes built-in panic recovery for each request handler. That's how important this is.

## The Critical Limitation: Goroutine Boundaries

This one bites people: **\`recover\` only works in the goroutine where the panic happens**. A parent goroutine *cannot* recover from a child goroutine's panic.

\`\`\`go
// This recover will NOT catch the child's panic!
defer func() { recover() }()
go func() {
    panic("child explodes") // crashes the whole program
}()
\`\`\`

Every goroutine that might panic needs its **own** deferred recover. This is why "safe goroutine wrapper" functions are a common pattern in production code.

## Converting Panics to Errors

The most useful recover pattern converts a panic into a normal error return using **named return values**:

\`\`\`go
func safeOp() (result string, err error) {
    defer func() {
        if r := recover(); r != nil {
            err = fmt.Errorf("panic: %v", r)
        }
    }()
    // ... code that might panic
}
\`\`\`

The caller just sees a regular error. They never know a panic happened.

## When NOT to Use It

- Don't use \`recover\` as a replacement for \`if err != nil\` — that's not what it's for
- Don't silently swallow panics without logging the stack trace (\`debug.Stack()\` is your friend)
- Don't recover from everything — some panics mean your program state is corrupted and you *should* crash

> The standard library itself uses panic/recover internally in packages like \`encoding/json\` for fast unwinding during recursive parsing. But that's an optimization hidden behind a clean API — the caller never sees it.

**Think of \`recover\` as a safety net, not a trampoline.** It's there for when things go unexpectedly wrong, not as part of your regular control flow.`,

    realWorld: [
      {
        title: 'HTTP server panic recovery middleware',
        description: 'Production Go web servers use recovery middleware that wraps every request handler. When a handler panics — due to a nil pointer dereference, index out of range, or any other bug — the middleware catches the panic, logs the full stack trace with request context (URL, method, headers), sends an alert to the error tracking service, and returns a 500 Internal Server Error response to the client. Without this middleware, one panicking handler would crash the entire server, terminating all in-flight requests from all users.',
      },
      {
        title: 'Background worker goroutine protection',
        description: 'A message queue consumer spawns goroutines to process messages in parallel. Each goroutine wraps its processing logic in a deferred recover. If processing a single malformed message causes a panic, that goroutine recovers, logs the error with the message ID, marks the message as failed, and exits gracefully. The consumer continues processing other messages. Without recover, one bad message would crash the entire consumer process, halting all message processing until the service is restarted.',
      },
      {
        title: 'Graceful degradation in a parser',
        description: 'A template engine uses recursive descent parsing internally, with panic as a fast path for aborting deeply nested parsing on syntax errors. The top-level Parse function defers a recover that catches these internal panics and converts them into a structured ParseError with line and column numbers. The caller receives a clean error interface and never knows that panic/recover was used internally. This is a legitimate optimization pattern used by the standard library itself.',
      },
    ],

    patterns: [
      {
        name: 'Basic panic recovery',
        code: `package main\n\nimport "fmt"\n\nfunc safeDivide(a, b int) (result int, err error) {\n    defer func() {\n        if r := recover(); r != nil {\n            err = fmt.Errorf("recovered from panic: %v", r)\n        }\n    }()\n\n    return a / b, nil // panics if b == 0 (integer division by zero)\n}\n\nfunc main() {\n    result, err := safeDivide(10, 0)\n    if err != nil {\n        fmt.Println("Error:", err)\n    } else {\n        fmt.Println("Result:", result)\n    }\n\n    // Program continues running\n    result, err = safeDivide(10, 2)\n    fmt.Println("Result:", result, "Error:", err)\n}`,
        description: 'The basic recover pattern. A deferred anonymous function calls recover(), checks if it returned non-nil (meaning a panic occurred), and converts the panic value into an error using named return values. The function returns normally to its caller with the error set.',
      },
      {
        name: 'HTTP recovery middleware',
        code: `package main\n\nimport (\n    "fmt"\n    "log"\n    "net/http"\n    "runtime/debug"\n)\n\nfunc recoveryMiddleware(next http.Handler) http.Handler {\n    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n        defer func() {\n            if err := recover(); err != nil {\n                // Log the panic with stack trace\n                log.Printf("PANIC: %v\\n%s", err, debug.Stack())\n\n                // Return 500 to the client\n                http.Error(w, "Internal Server Error", http.StatusInternalServerError)\n            }\n        }()\n        next.ServeHTTP(w, r)\n    })\n}\n\nfunc riskyHandler(w http.ResponseWriter, r *http.Request) {\n    var data []string\n    fmt.Fprintf(w, "Item: %s", data[0]) // panic: index out of range\n}\n\nfunc main() {\n    mux := http.NewServeMux()\n    mux.HandleFunc("/risky", riskyHandler)\n\n    // Wrap all handlers with recovery\n    handler := recoveryMiddleware(mux)\n    log.Println("Server starting on :8080")\n    log.Fatal(http.ListenAndServe(":8080", handler))\n}`,
        description: 'Recovery middleware wraps an HTTP handler, catching panics and converting them to 500 responses. debug.Stack() captures the stack trace for logging. This is essential for production HTTP servers — it prevents one bad request from crashing the entire server.',
      },
      {
        name: 'Safe goroutine wrapper',
        code: `package main\n\nimport (\n    "fmt"\n    "log"\n    "runtime/debug"\n    "sync"\n)\n\nfunc safeGo(fn func()) {\n    go func() {\n        defer func() {\n            if r := recover(); r != nil {\n                log.Printf("goroutine panic: %v\\n%s", r, debug.Stack())\n            }\n        }()\n        fn()\n    }()\n}\n\nfunc main() {\n    var wg sync.WaitGroup\n\n    wg.Add(2)\n\n    safeGo(func() {\n        defer wg.Done()\n        fmt.Println("goroutine 1: running safely")\n    })\n\n    safeGo(func() {\n        defer wg.Done()\n        panic("goroutine 2 exploded!")\n    })\n\n    wg.Wait()\n    fmt.Println("main: all goroutines finished, program continues")\n}`,
        description: 'A wrapper function that launches a goroutine with built-in panic recovery. Since recover only works in the goroutine where the panic occurs, each goroutine needs its own recovery mechanism. This pattern prevents panicking goroutines from crashing the entire program.',
      },
      {
        name: 'Recover with typed panic values',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n)\n\ntype ParseError struct {\n    Line    int\n    Col     int\n    Message string\n}\n\nfunc (e *ParseError) Error() string {\n    return fmt.Sprintf("parse error at %d:%d: %s", e.Line, e.Col, e.Message)\n}\n\nfunc parseInternal(input string) {\n    // Simulating a deep recursive parser that panics on error\n    if input == "" {\n        panic(&ParseError{Line: 1, Col: 1, Message: "unexpected end of input"})\n    }\n}\n\nfunc Parse(input string) (result string, err error) {\n    defer func() {\n        if r := recover(); r != nil {\n            switch v := r.(type) {\n            case *ParseError:\n                err = v // Use the structured error directly\n            case error:\n                err = fmt.Errorf("parse failed: %w", v)\n            case string:\n                err = fmt.Errorf("parse failed: %s", v)\n            default:\n                err = fmt.Errorf("parse failed: unknown panic %v", r)\n            }\n        }\n    }()\n\n    parseInternal(input)\n    return "parsed: " + input, nil\n}\n\nfunc main() {\n    _, err := Parse("")\n    if err != nil {\n        var pe *ParseError\n        if errors.As(err, &pe) {\n            fmt.Printf("Parse error at line %d, col %d\\n", pe.Line, pe.Col)\n        }\n    }\n}`,
        description: 'When the panic value is a typed error, recover can extract it with a type switch. This is used in parser implementations where panic provides fast unwinding from deep recursion, and the public API function converts the panic into a returned error. The caller never sees the internal panic/recover mechanism.',
      },
      {
        name: 'Recover does not cross goroutine boundaries',
        code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    // This recover does NOT catch panics in child goroutines\n    defer func() {\n        if r := recover(); r != nil {\n            fmt.Println("recovered:", r) // This will never execute\n        }\n    }()\n\n    go func() {\n        // This goroutine needs its OWN recover\n        defer func() {\n            if r := recover(); r != nil {\n                fmt.Println("child goroutine recovered:", r)\n            }\n        }()\n        panic("child goroutine panic")\n    }()\n\n    time.Sleep(time.Second)\n    fmt.Println("main continues")\n}`,
        description: 'A critical limitation: recover only catches panics in the same goroutine. The deferred recover in main cannot catch a panic in a child goroutine. Each goroutine that might panic must include its own recovery mechanism. Without recovery in the child goroutine, the panic would crash the entire program.',
      },
      {
        name: 'Recover returning error vs re-panicking',
        code: `package main\n\nimport (\n    "fmt"\n    "log"\n    "runtime/debug"\n)\n\nfunc processItem(id int) (err error) {\n    defer func() {\n        if r := recover(); r != nil {\n            stack := debug.Stack()\n            // Log for debugging\n            log.Printf("panic processing item %d: %v\\n%s", id, r, stack)\n            // Convert to error for caller\n            err = fmt.Errorf("internal error processing item %d", id)\n        }\n    }()\n\n    if id == 0 {\n        panic("invariant violation: zero ID")\n    }\n    return nil\n}\n\nfunc mustNotFail() {\n    defer func() {\n        if r := recover(); r != nil {\n            // Log and re-panic — this function cannot handle the failure\n            log.Printf("critical failure: %v\\n%s", r, debug.Stack())\n            panic(r) // re-panic after logging\n        }\n    }()\n\n    // critical operation\n}\n\nfunc main() {\n    err := processItem(0)\n    if err != nil {\n        fmt.Println("Handled error:", err)\n    }\n}`,
        description: 'Two recovery strategies: convert to error (for functions at API boundaries that can gracefully report failures) or log and re-panic (for functions where the panic truly cannot be handled and should propagate). Choose based on whether the caller can meaningfully continue.',
      },
    ],

    bestPractices: [
      'Use recover only at system boundaries — HTTP handlers, goroutine entry points, message consumers, and public API surfaces. These are the places where an unexpected panic should be caught and converted rather than crashing the process.',
      'Always log the stack trace when recovering from a panic. Use runtime/debug.Stack() to capture the full goroutine stack trace. Without this, you lose the critical debugging information that tells you where and why the panic occurred.',
      'Convert recovered panics to errors using named return values. The pattern defer func() { if r := recover(); r != nil { err = fmt.Errorf("panic: %v", r) } }() turns a panic into a normal error return, letting the caller handle it through standard error checking.',
      'Wrap every goroutine that processes external input with a deferred recover. A panic in any goroutine without recover terminates the entire program. This is especially important for HTTP handlers, worker pool tasks, and event processors.',
      'Use a type switch on the recovered value to handle different panic types appropriately. String panics, error panics, and custom error type panics may need different treatment — log formatting, error wrapping, or metric recording.',
      'Do not use panic/recover as a general error handling mechanism. Go has errors for expected failures. Reserve recover for defense-in-depth at boundaries, not for controlling normal program flow.',
      'Consider re-panicking after logging if the failure is truly unrecoverable. Sometimes the right action is to log the stack trace and let the panic continue propagating. Not every panic should be swallowed.',
      'Test your recovery code by deliberately triggering panics in tests. Recovery logic that has never been exercised may have bugs (wrong error format, missing stack trace, incorrect named return value assignment) that only surface in production incidents.',
      'Keep recovery functions small and focused. The deferred recover should capture the panic, log it, and set an error return — not perform complex business logic. Complex logic in a recovery function can itself panic, causing confusion.',
      'Be aware that recover returns nil when called outside a deferred function, when no panic has occurred, or when panic was called with nil (deprecated in Go 1.21). Always check the return value of recover before using it.',
    ],

    mistakes: [
      'Calling recover outside of a deferred function. recover() only works when called directly from a deferred function. Calling it in normal code flow, or in a function called by a deferred function (nested), always returns nil. It must be the direct call from the deferred function.',
      'Assuming recover in a parent goroutine catches panics in child goroutines. Each goroutine has its own stack, and recover only works within the goroutine where the panic occurs. A child goroutine panic will crash the program unless that goroutine has its own recovery.',
      'Silently swallowing panics without logging. Writing defer func() { recover() }() catches the panic but discards all diagnostic information. Always log the recovered value and the stack trace so you can find and fix the root cause.',
      'Using recover as a substitute for proper error handling. If you can detect and handle a condition before it panics (nil check, bounds check, type assertion with comma-ok), do that instead. Recover is a safety net, not a primary error handling strategy.',
      'Forgetting named return values when trying to set an error from recover. If the function uses unnamed returns, the deferred recover cannot set the error return value. The function signature must use named returns like (result T, err error) for the deferred closure to modify err.',
      'Recovering and then continuing execution as if nothing happened. After a panic, the program state may be inconsistent — partially written data, half-initialized structures, broken invariants. Recovery should log, clean up, and return an error, not try to resume normal operation.',
      'Not re-panicking when appropriate. Some panics indicate conditions so severe that the process should terminate (out of memory, corrupted data structures). Blindly recovering everything can mask critical bugs. Evaluate whether recovery is actually the right response.',
      'Calling recover() in a nested function call from a deferred function. Writing defer func() { helper() }() where helper calls recover() does not work. The recover call must be directly in the deferred function, not in a function it calls.',
      'Using recover to handle panics from other packages without understanding what they panic with. Some packages use typed panic values for internal control flow. If you recover and discard these panics, you may break the internal mechanism of those packages.',
      'Testing only the happy path and not verifying that recovery works correctly. Recovery code runs rarely, which means bugs in recovery logic (wrong error type, missing log context, incorrect cleanup) can hide for months until they cause a production incident on top of the original panic.',
    ],
  },
};
