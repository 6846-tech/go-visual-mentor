export default {
  'string-functions': {
    explanation: `The \`strings\` package is your Swiss Army knife for working with text in Go -- you'll reach for it constantly.

## The Golden Rule: Strings Are Immutable

Here's the thing that trips up newcomers: strings in Go are **immutable byte slices** (typically UTF-8 encoded). Every operation that "modifies" a string actually returns a brand new one. Once you internalize this, a lot of Go's string design starts to make sense.

## The Toolbox at a Glance

The package breaks down into a few handy categories:

- **Search & inspect**: \`Contains\`, \`HasPrefix\`, \`HasSuffix\`, \`Index\`, \`Count\` -- look without touching
- **Transform**: \`ToUpper\`, \`ToLower\`, \`Map\` -- change case or characters (note: \`Title\` is deprecated, use \`golang.org/x/text/cases\` instead)
- **Trim**: \`TrimSpace\`, \`Trim\`, \`TrimLeft\`, \`TrimRight\`, \`TrimPrefix\`, \`TrimSuffix\` -- clean up edges
- **Split & Join**: break strings apart and glue them back together -- they're inverse operations
- **Replace**: \`Replace\` and \`ReplaceAll\` for substring substitution

## Building Strings the Right Way

If you're building a string in a loop using \`+\` concatenation, stop right there. Each \`+\` creates a whole new string and copies everything over -- that's **O(n^2)** and will absolutely tank your performance.

Enter **\`strings.Builder\`**: it uses an internal byte slice that grows efficiently, giving you **O(n)** performance. Think of it like packing a suitcase vs. buying a new suitcase every time you add a sock.

## Hidden Gems Worth Knowing

- **\`strings.NewReader\`** wraps a string as an \`io.Reader\`, perfect for passing string content to functions like \`json.NewDecoder\` or \`http.NewRequest\`
- **\`strings.EqualFold\`** does case-insensitive comparison *without* allocating new strings -- way better than comparing \`ToLower\` results, and it handles Unicode correctly
- **\`strings.Fields\`** splits on *any* whitespace and handles multiple consecutive spaces cleanly, unlike \`strings.Split(s, " ")\` which would give you empty strings between double spaces

> Think of \`Fields\` as the smart splitter that just "gets it" when whitespace is messy.`,

    realWorld: [
      {
        title: 'HTTP request routing and URL parsing',
        description: 'Web frameworks and routers use strings.HasPrefix to match URL path prefixes for middleware groups, strings.TrimPrefix to extract path parameters, and strings.Split to break paths into segments. For example, a route like "/api/v2/users/42/posts" is split into segments, the version prefix is checked with HasPrefix, and the user ID is extracted from the appropriate segment. strings.TrimSuffix removes trailing slashes for consistent matching.',
      },
      {
        title: 'Log parsing and structured data extraction',
        description: 'Production log processing pipelines use strings.Contains to filter log lines by severity or component, strings.Fields to split space-delimited log entries into structured fields, and strings.Cut (Go 1.18+) to split on the first occurrence of a delimiter like "=" for key-value parsing. A log aggregator might process millions of lines per second, making the choice between strings.Split and strings.Cut meaningful for performance.',
      },
      {
        title: 'Configuration file processing',
        description: 'Config parsers use strings.TrimSpace to clean whitespace from values read from .env files or INI files, strings.HasPrefix to detect comment lines (starting with # or ;), and strings.SplitN with n=2 to split "KEY=value=with=equals" correctly into just the key and the full value. strings.TrimPrefix removes quotes from values like "my-value".',
      },
    ],

    patterns: [
      {
        name: 'Search and inspection functions',
        code: `package main\n\nimport (\n    "fmt"\n    "strings"\n)\n\nfunc main() {\n    s := "Hello, Go World!"\n\n    // Containment checks\n    fmt.Println(strings.Contains(s, "Go"))       // true\n    fmt.Println(strings.ContainsAny(s, "aeiou")) // true (has 'o' and 'e')\n    fmt.Println(strings.ContainsRune(s, 'W'))     // true\n\n    // Prefix and suffix\n    fmt.Println(strings.HasPrefix(s, "Hello"))  // true\n    fmt.Println(strings.HasSuffix(s, "World!")) // true\n\n    // Counting and indexing\n    fmt.Println(strings.Count(s, "l"))  // 3\n    fmt.Println(strings.Index(s, "Go")) // 7\n    fmt.Println(strings.LastIndex(s, "l")) // 10\n\n    // Case-insensitive comparison\n    fmt.Println(strings.EqualFold("Go", "go")) // true\n}`,
        description: 'The search functions return booleans or indices without modifying the string. EqualFold is preferred over ToLower comparison because it handles Unicode correctly and avoids allocations.',
      },
      {
        name: 'Split, Join, and Cut operations',
        code: `package main\n\nimport (\n    "fmt"\n    "strings"\n)\n\nfunc main() {\n    // Split into all parts\n    csv := "alice,bob,carol"\n    parts := strings.Split(csv, ",")\n    fmt.Println(parts) // [alice bob carol]\n\n    // SplitN limits the number of substrings\n    kv := "key=value=with=equals"\n    pair := strings.SplitN(kv, "=", 2)\n    fmt.Println(pair[0], pair[1]) // key value=with=equals\n\n    // Cut (Go 1.18+) — splits on first separator\n    before, after, found := strings.Cut("user:admin", ":")\n    fmt.Println(before, after, found) // user admin true\n\n    // CutPrefix and CutSuffix (Go 1.20+)\n    rest, found := strings.CutPrefix("/api/users", "/api/")\n    fmt.Println(rest, found) // users true\n\n    // Join is the inverse of Split\n    joined := strings.Join(parts, " | ")\n    fmt.Println(joined) // alice | bob | carol\n\n    // Fields splits on any whitespace\n    line := "  hello   world   go  "\n    words := strings.Fields(line)\n    fmt.Println(words) // [hello world go]\n}`,
        description: 'Split and Join are inverse operations. SplitN and Cut are essential when you need to split on only the first occurrence. Fields handles irregular whitespace better than Split with a space separator. CutPrefix and CutSuffix (Go 1.20+) combine HasPrefix/HasSuffix with TrimPrefix/TrimSuffix into a single call that also reports whether the prefix was found.',
      },
      {
        name: 'Trim and Replace operations',
        code: `package main\n\nimport (\n    "fmt"\n    "strings"\n)\n\nfunc main() {\n    // TrimSpace removes leading and trailing whitespace\n    input := "  hello world  \\n"\n    fmt.Printf("%q\\n", strings.TrimSpace(input)) // "hello world"\n\n    // Trim removes specified characters from both ends\n    fmt.Println(strings.Trim("***hello***", "*")) // hello\n\n    // TrimPrefix and TrimSuffix remove exact prefixes/suffixes\n    fmt.Println(strings.TrimPrefix("Mr. Smith", "Mr. ")) // Smith\n    fmt.Println(strings.TrimSuffix("file.txt", ".txt"))   // file\n\n    // Replace and ReplaceAll\n    s := "go is great, go is fast"\n    fmt.Println(strings.ReplaceAll(s, "go", "Go")) // Go is great, Go is fast\n    fmt.Println(strings.Replace(s, "go", "Go", 1)) // Go is great, go is fast (only first)\n\n    // Map applies a function to every rune\n    rot13 := strings.Map(func(r rune) rune {\n        if r >= 'a' && r <= 'z' {\n            return 'a' + (r-'a'+13)%26\n        }\n        return r\n    }, "hello")\n    fmt.Println(rot13) // uryyb\n}`,
        description: 'Trim functions are edge-only operations and do not affect the middle of a string. TrimPrefix and TrimSuffix are safe to call even when the prefix or suffix is not present — they return the original string unchanged. Replace with n=-1 is equivalent to ReplaceAll.',
      },
      {
        name: 'strings.Builder for efficient concatenation',
        code: `package main\n\nimport (\n    "fmt"\n    "strings"\n)\n\nfunc main() {\n    // Bad: O(n^2) — each + creates a new string\n    // result := ""\n    // for i := 0; i < 1000; i++ {\n    //     result += fmt.Sprintf("item-%d ", i)\n    // }\n\n    // Good: O(n) — Builder grows its buffer efficiently\n    var b strings.Builder\n    b.Grow(8000) // optional: pre-allocate if you know approximate size\n    for i := 0; i < 1000; i++ {\n        fmt.Fprintf(&b, "item-%d ", i)\n    }\n    result := b.String()\n    fmt.Println(len(result)) // efficient string built\n\n    // Builder also supports WriteString, WriteByte, WriteRune\n    var greeting strings.Builder\n    greeting.WriteString("Hello")\n    greeting.WriteByte(',')\n    greeting.WriteRune(' ')\n    greeting.WriteString("World!")\n    fmt.Println(greeting.String()) // Hello, World!\n}`,
        description: 'strings.Builder is the idiomatic way to build strings incrementally. It implements io.Writer, so you can pass it to fmt.Fprintf and other functions that write to writers. The Grow method pre-allocates capacity to reduce reallocations when the final size is approximately known.',
      },
      {
        name: 'strings.NewReader for io.Reader interface',
        code: `package main\n\nimport (\n    "encoding/json"\n    "fmt"\n    "strings"\n)\n\nfunc main() {\n    jsonStr := ` + '`{"name": "Alice", "age": 30}`' + `\n    reader := strings.NewReader(jsonStr)\n\n    var data map[string]interface{}\n    err := json.NewDecoder(reader).Decode(&data)\n    if err != nil {\n        fmt.Println("error:", err)\n        return\n    }\n    fmt.Println(data["name"]) // Alice\n}`,
        description: 'strings.NewReader wraps a string as an io.Reader, io.ReaderAt, io.Seeker, and io.WriterTo. This is essential when passing string data to functions that expect readers, such as JSON decoders, HTTP request bodies, or file-processing utilities in tests.',
      },
    ],

    bestPractices: [
      'Use strings.EqualFold for case-insensitive comparison instead of comparing ToLower or ToUpper results. EqualFold is more efficient (no allocations) and more correct for Unicode case folding rules.',
      'Use strings.Builder instead of repeated + concatenation in loops. Each + creates a new string, resulting in O(n^2) time complexity, while Builder achieves O(n) through internal buffer growth.',
      'Call Builder.Grow(n) when you can estimate the final string size to minimize reallocations. Even a rough estimate helps: Grow(len(items) * avgItemLen) is better than no pre-allocation.',
      'Use strings.Cut (Go 1.18+) instead of strings.SplitN(s, sep, 2) for key-value parsing. Cut is clearer in intent and returns a boolean indicating whether the separator was found.',
      'Use strings.Fields for whitespace splitting instead of strings.Split(s, " "). Fields handles tabs, multiple spaces, and leading/trailing whitespace correctly, producing no empty strings.',
      'Use strings.CutPrefix and strings.CutSuffix (Go 1.20+) instead of separate HasPrefix + TrimPrefix calls. They combine both operations into one, reducing code and avoiding double scanning.',
      'Prefer strings.TrimSpace over manual Trim calls when you want to remove all leading and trailing whitespace including spaces, tabs, newlines, and carriage returns.',
      'Use strings.NewReader when you need to pass a string to a function expecting io.Reader. This avoids converting the string to a byte slice with []byte(s) which copies the data.',
      'Use strings.Map for character-level transformations that are not covered by ToUpper or ToLower, such as removing non-printable characters or applying custom transliteration.',
      'When checking if a string has a prefix AND you need the remainder, use CutPrefix instead of HasPrefix followed by TrimPrefix or manual slicing, which scans the prefix twice.',
    ],

    mistakes: [
      'Using + concatenation in a loop to build strings. Each concatenation allocates a new string and copies all previous content, resulting in O(n^2) time and memory usage. Use strings.Builder instead.',
      'Confusing Trim with TrimPrefix. strings.Trim("abcba", "ab") removes individual characters a and b from both ends, resulting in "c". strings.TrimPrefix("abcba", "ab") removes the exact prefix "ab", resulting in "cba".',
      'Using strings.Split(s, " ") for whitespace parsing when Fields is more appropriate. Split produces empty strings between consecutive spaces: Split("a  b", " ") gives ["a", "", "b"], while Fields("a  b") gives ["a", "b"].',
      'Comparing strings case-insensitively by converting both to lower case: strings.ToLower(a) == strings.ToLower(b). This allocates two new strings on every comparison. Use strings.EqualFold(a, b) instead.',
      'Forgetting that strings.Replace with n=0 replaces nothing. The count parameter means "max replacements", and 0 means zero replacements. Use n=-1 or ReplaceAll to replace all occurrences.',
      'Assuming len(s) returns the number of characters. len() returns the byte count. For a string containing multibyte UTF-8 characters like emoji or CJK, the byte count differs from the character (rune) count. Use utf8.RuneCountInString(s) for character count.',
      'Using strings.Contains for prefix or suffix checks. Contains("application/json", "json") returns true, but so would Contains("application/json-patch", "json"). Use HasPrefix or HasSuffix for position-specific checks.',
      'Forgetting to check the found boolean from strings.Cut. If the separator is not present, Cut returns the original string as before, an empty string as after, and false. Ignoring the boolean can lead to processing undelimited strings incorrectly.',
      'Using strings.Title for title-casing text. strings.Title is deprecated as of Go 1.18 because it does not handle Unicode word boundaries correctly. Use golang.org/x/text/cases instead.',
      'Creating a strings.Builder, using it, calling Reset(), and then sharing the builder between goroutines. Builder is not safe for concurrent use and must not be copied after first use.',
    ],
  },

  'string-formatting': {
    explanation: `The \`fmt\` package is Go's formatting powerhouse -- think C's \`printf\`, but friendlier and with some Go-flavored superpowers.

## The Big Three Functions

- **\`fmt.Sprintf\`** -- formats and returns a string
- **\`fmt.Printf\`** -- formats and prints to stdout
- **\`fmt.Fprintf\`** -- formats and writes to any \`io.Writer\`

## Format Verbs: Your Formatting Vocabulary

Format verbs are the \`%\`-something placeholders that get replaced with values. Here are the ones you'll actually use:

- **\`%v\`** -- the "just print it" verb (default format for any type)
- **\`%d\`** -- integers, **\`%f\`** -- floats, **\`%s\`** -- strings, **\`%t\`** -- booleans
- **\`%x\`** -- hex, **\`%o\`** -- octal, **\`%b\`** -- binary
- **\`%q\`** -- quoted string (makes invisible characters visible!)
- **\`%T\`** -- prints the *type* of a value (super handy for debugging)
- **\`%p\`** -- pointer address

## The %v Family: Your Debugging Best Friends

\`%v\` is versatile on its own, but its variants are where the magic happens:

- **\`%v\`** -- default: \`{Alice 30}\`
- **\`%+v\`** -- adds field names: \`{Name:Alice Age:30}\`
- **\`%#v\`** -- Go-syntax you can paste right back into code: \`main.User{Name:"Alice", Age:30}\`

> When you're staring at a log wondering "what *is* this struct?", \`%+v\` is your best friend.

## Width and Precision

You can control alignment and truncation between the \`%\` and the verb: \`%10d\` right-pads to 10 chars, \`%-10d\` left-aligns, \`%010d\` zero-pads. For floats, \`%.2f\` gives 2 decimal places. For strings, \`%.5s\` truncates to 5 characters. You can even use \`*\` to pull width from the argument list dynamically.

## Make Your Types Print-Friendly

Implement the **\`fmt.Stringer\`** interface (\`String() string\`) on your custom types and \`%v\`/\`%s\` will use it automatically. Similarly, \`fmt.GoStringer\` (\`GoString() string\`) powers \`%#v\`, and the \`error\` interface's \`Error()\` method works with \`%v\` and \`%s\`.

## Error Wrapping with %w

Go 1.13 introduced **\`%w\`** in \`fmt.Errorf\` -- it wraps an error while keeping the error chain intact for \`errors.Is\` and \`errors.As\`. This is *the* standard way to add context to errors in Go.`,

    realWorld: [
      {
        title: 'Structured logging in production services',
        description: 'Production Go services use fmt.Sprintf extensively to construct log messages with context: fmt.Sprintf("user_id=%d action=%s latency_ms=%d", uid, action, ms). Structured logging libraries like slog use format verbs internally. The %+v verb is particularly useful for logging struct values during debugging, as it shows field names alongside values, making log output immediately interpretable without cross-referencing type definitions.',
      },
      {
        title: 'Error wrapping with context',
        description: 'The fmt.Errorf function with %w creates wrapped errors that maintain the error chain: fmt.Errorf("failed to fetch user %d: %w", userID, err). This pattern is ubiquitous in production Go code. The wrapped error can later be inspected with errors.Is(err, sql.ErrNoRows) or unwrapped with errors.As to check for specific error types, while the message provides human-readable context for logs.',
      },
      {
        title: 'Generating SQL queries and file paths',
        description: 'fmt.Sprintf constructs dynamic strings like file paths (fmt.Sprintf("/data/%s/%d/report.csv", region, year)) or debug output. However, for SQL queries, you should never use Sprintf — use parameterized queries instead to prevent SQL injection. The distinction between safe formatting (file paths, log messages) and unsafe formatting (SQL, HTML) is critical in production code.',
      },
    ],

    patterns: [
      {
        name: 'Common format verbs',
        code: `package main\n\nimport "fmt"\n\ntype User struct {\n    Name string\n    Age  int\n}\n\nfunc main() {\n    u := User{"Alice", 30}\n    n := 42\n    pi := 3.14159\n\n    // General\n    fmt.Printf("%%v:  %v\\n", u)    // {Alice 30}\n    fmt.Printf("%%+v: %+v\\n", u)   // {Name:Alice Age:30}\n    fmt.Printf("%%#v: %#v\\n", u)   // main.User{Name:"Alice", Age:30}\n    fmt.Printf("%%T:  %T\\n", u)    // main.User\n\n    // Integers\n    fmt.Printf("%%d: %d\\n", n)     // 42\n    fmt.Printf("%%b: %b\\n", n)     // 101010\n    fmt.Printf("%%o: %o\\n", n)     // 52\n    fmt.Printf("%%x: %x\\n", n)     // 2a\n    fmt.Printf("%%X: %X\\n", n)     // 2A\n\n    // Strings\n    fmt.Printf("%%s: %s\\n", "hi")  // hi\n    fmt.Printf("%%q: %q\\n", "hi")  // "hi"\n\n    // Floats\n    fmt.Printf("%%f:   %f\\n", pi)    // 3.141590\n    fmt.Printf("%%.2f: %.2f\\n", pi)  // 3.14\n    fmt.Printf("%%e:   %e\\n", pi)    // 3.141590e+00\n\n    // Boolean\n    fmt.Printf("%%t: %t\\n", true)  // true\n}`,
        description: 'The most commonly used format verbs. %v is the go-to default. %+v and %#v are invaluable for debugging structs. %q wraps strings in quotes and escapes special characters, making invisible characters visible.',
      },
      {
        name: 'Width, precision, and alignment',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    // Width: minimum characters (right-aligned by default)\n    fmt.Printf("[%10d]\\n", 42)      // [        42]\n    fmt.Printf("[%-10d]\\n", 42)     // [42        ]  left-aligned\n    fmt.Printf("[%010d]\\n", 42)     // [0000000042]  zero-padded\n\n    // Precision for floats\n    fmt.Printf("[%.2f]\\n", 3.14159)  // [3.14]\n    fmt.Printf("[%8.2f]\\n", 3.14159) // [    3.14]  width + precision\n\n    // Precision for strings (truncation)\n    fmt.Printf("[%.5s]\\n", "Hello, World!") // [Hello]\n    fmt.Printf("[%10.5s]\\n", "Hello, World!") // [     Hello]\n\n    // Dynamic width and precision via *\n    fmt.Printf("[%*d]\\n", 10, 42)     // [        42]\n    fmt.Printf("[%.*f]\\n", 3, 3.14159) // [3.142]\n\n    // Practical: aligned table\n    fmt.Printf("%-15s %5s %10s\\n", "Name", "Age", "Score")\n    fmt.Printf("%-15s %5d %10.2f\\n", "Alice", 30, 95.5)\n    fmt.Printf("%-15s %5d %10.2f\\n", "Bob", 25, 87.333)\n}`,
        description: 'Width and precision control alignment and truncation. Negative width left-aligns. Zero before width zero-pads. The * modifier takes width or precision from the argument list, enabling dynamic formatting.',
      },
      {
        name: 'Sprintf, Fprintf, and the Stringer interface',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\ntype IPAddr [4]byte\n\n// Implementing fmt.Stringer\nfunc (ip IPAddr) String() string {\n    return fmt.Sprintf("%d.%d.%d.%d", ip[0], ip[1], ip[2], ip[3])\n}\n\nfunc main() {\n    // Sprintf returns a string\n    msg := fmt.Sprintf("Hello, %s! You are %d.", "Alice", 30)\n    fmt.Println(msg)\n\n    // Fprintf writes to any io.Writer\n    fmt.Fprintf(os.Stderr, "error: %s\\n", "something failed")\n\n    // Custom type with Stringer\n    ip := IPAddr{192, 168, 1, 1}\n    fmt.Println(ip)           // 192.168.1.1 (uses String())\n    fmt.Printf("IP: %v\\n", ip) // IP: 192.168.1.1\n    fmt.Printf("IP: %s\\n", ip) // IP: 192.168.1.1\n}`,
        description: 'Implementing the fmt.Stringer interface gives your types a natural string representation used by all format verbs that output strings. This is one of the most commonly implemented interfaces in Go codebases.',
      },
      {
        name: 'Error wrapping with %w',
        code: `package main\n\nimport (\n    "errors"\n    "fmt"\n    "io/fs"\n)\n\nvar ErrNotFound = errors.New("not found")\n\nfunc findUser(id int) error {\n    // Wrap the sentinel error with context\n    return fmt.Errorf("findUser(%d): %w", id, ErrNotFound)\n}\n\nfunc main() {\n    err := findUser(42)\n    fmt.Println(err) // findUser(42): not found\n\n    // errors.Is checks through the wrap chain\n    fmt.Println(errors.Is(err, ErrNotFound)) // true\n\n    // %w works with any error type\n    pathErr := &fs.PathError{Op: "open", Path: "/secret", Err: fs.ErrPermission}\n    wrapped := fmt.Errorf("config load failed: %w", pathErr)\n    fmt.Println(errors.Is(wrapped, fs.ErrPermission)) // true\n\n    var pe *fs.PathError\n    fmt.Println(errors.As(wrapped, &pe)) // true\n    fmt.Println(pe.Path)                 // /secret\n}`,
        description: 'The %w verb in fmt.Errorf wraps errors while maintaining the error chain. This is the standard way to add context to errors in Go 1.13+. Wrapped errors support errors.Is for sentinel checks and errors.As for type assertions.',
      },
    ],

    bestPractices: [
      'Use %v as your default verb when you do not need type-specific formatting. It produces sensible output for all types and is the most readable in format strings.',
      'Use %+v when logging structs to include field names. Without field names, struct output like {Alice 30 true} is ambiguous; with them, {Name:Alice Age:30 Active:true} is self-documenting.',
      'Use %q for strings in error messages and debug output. It shows the string with quotes and makes invisible characters (newlines, tabs, null bytes) visible through escape sequences.',
      'Use fmt.Errorf with %w (not %v) to wrap errors. Using %v creates a new error string without maintaining the error chain, breaking errors.Is and errors.As. Only use %v for errors you intentionally want to detach from the chain.',
      'Implement the fmt.Stringer interface (String() string) on your custom types that have a natural text representation. This gives you consistent formatting across Println, Printf with %v or %s, and string concatenation.',
      'Use fmt.Fprintf(os.Stderr, ...) for error messages rather than fmt.Printf. This sends error output to stderr, allowing users to separate normal output from errors in shell pipelines.',
      'Avoid using fmt.Sprintf for simple string-to-string concatenation. For "prefix" + variable, plain concatenation or strings.Builder is faster than fmt.Sprintf("prefix%s", variable).',
      'Use %#v during debugging to see the Go-syntax representation of values. This is especially useful for nested structs, maps, and slices where the default %v output can be ambiguous.',
      'Be careful with %x on strings versus integers. %x on a string produces the hexadecimal encoding of its bytes ("hi" becomes "6869"), which is useful for binary data but confusing for text.',
      'Pre-format expensive-to-compute values outside of frequently called Sprintf calls. The fmt package uses reflection internally, so in hot loops, consider strconv functions or manual formatting instead.',
    ],

    mistakes: [
      'Using %w outside of fmt.Errorf. The %w verb only works with fmt.Errorf to create wrapped errors. Using %w in fmt.Sprintf or fmt.Printf produces incorrect output and does not wrap anything.',
      'Mismatched verb and argument type. fmt.Printf("%d", "hello") prints "%!d(string=hello)" instead of erroring at compile time. Use go vet to catch these mismatches; it detects incorrect format verb usage.',
      'Wrong argument count: more or fewer arguments than verbs. Excess arguments are silently ignored by the fmt package (with extra indicators in the output), and missing arguments produce "MISSING" markers. go vet catches these.',
      'Using Sprintf where Errorf with %w is needed. fmt.Sprintf("query failed: %v", err) creates a plain string; wrapping it in errors.New loses the original error chain. Use fmt.Errorf("query failed: %w", err) to preserve it.',
      'Forgetting that %v on a nil pointer prints "<nil>" rather than causing a panic. This is safe but can be confusing in logs if you expect to see a struct value. Check for nil before formatting if the distinction matters.',
      'Using Printf when you meant Println, or vice versa. Printf requires a format string and does not add a newline; Println does not support format verbs and always adds a newline. Mixing them up produces literal "%d" in output or unexpected formatting.',
      'Infinite recursion in String() methods. If your String() method calls fmt.Sprintf("%v", s) where s is the receiver, it calls String() again, creating infinite recursion. Use the fields directly: fmt.Sprintf("{%s, %d}", s.Name, s.Age).',
      'Not escaping literal % in format strings. To print a literal percent sign, use %%. A bare % followed by an unexpected character produces garbage output like "%!z(MISSING)".',
      'Using %s with byte slices and expecting readable output for binary data. %s on a []byte converts it directly to a string, which produces garbled output for non-UTF-8 data. Use %x for hex representation of binary data.',
      'Assuming Printf is atomic or thread-safe for interleaved goroutine output. While individual Printf calls are safe to call concurrently, the output from multiple goroutines can interleave mid-line. Use a logger with proper synchronization for concurrent output.',
    ],
  },

  'text-templates': {
    explanation: `Go gives you two template packages that share the same syntax but have very different trust levels -- think of them as the "chill" one and the "security guard" one.

## Two Packages, One API

- **\`text/template\`** -- for general text generation (code, configs, emails)
- **\`html/template\`** -- for HTML output, with automatic XSS protection

They have the same API and syntax. The only difference is that \`html/template\` is context-aware and escapes output based on *where* it appears (element content, attribute, URL, CSS, JavaScript). Using \`text/template\` for HTML is a security hole. Just don't.

## The Dot: Your Data Cursor

Templates mix plain text with **actions** inside double curly braces. The most basic action is dot (\`.\`) which outputs the current context. Dot starts as whatever you pass to \`Execute\`, and changes inside \`range\` loops and \`with\` blocks.

## Pipelines: Unix Pipes for Templates

You can chain values through functions with the pipe character, like \`.Name | toUpper | printf "%q"\`. The output of each stage becomes the last argument of the next function. If you've ever used Unix pipes, this will feel like home.

## Template Actions

- **Conditionals**: \`if\`/\`else\`
- **Loops**: \`range\` over slices, arrays, maps, and channels
- **Variable assignment**: \`with\`
- **Template inclusion**: \`template\` and \`block\` for layout composition

Inside a \`range\` block, dot becomes the current element. Use \`$.TopLevelField\` to reach back up to the top-level data.

## Parse Once, Execute Forever

Use **\`template.Must\`** to wrap template parsing -- it panics on errors, which is perfect at startup since a bad template is a programmer mistake, not a runtime condition. In production, templates are parsed once and reused for every request.

## Extend with Custom Functions

The \`Funcs\` method accepts a \`template.FuncMap\` to register your own helpers (date formatters, string transformers, etc.). One catch: **register functions *before* parsing**, because the parser needs to know about them to validate the template.

> Templates are like tiny programs embedded in your text. Learn the basics and you can generate anything from HTML pages to entire Go source files.`,

    realWorld: [
      {
        title: 'Server-side HTML rendering',
        description: 'Go web applications use html/template to render pages with dynamic data. Templates are parsed once at server startup using template.Must(template.ParseGlob("templates/*.html")) and executed on every request with request-specific data. The html/template package automatically prevents XSS by escaping user-supplied data differently depending on whether it appears in element content, attributes, URLs, or script contexts.',
      },
      {
        title: 'Code generation and scaffolding tools',
        description: 'Many Go tools use text/template to generate source code, configuration files, or infrastructure definitions. For example, protoc-gen-go uses templates to generate Go code from Protocol Buffer definitions, and tools like cobra use templates to scaffold CLI boilerplate. Code generation is safe to use text/template because the output is not rendered in a browser.',
      },
      {
        title: 'Email and notification templates',
        description: 'Production notification systems use templates to generate email bodies, Slack messages, and SMS content. A notification service might load templates from a database or filesystem, parse them at startup, and execute them with event-specific data like user names, order numbers, and URLs. For HTML emails, html/template provides XSS safety even though email clients have limited attack surfaces.',
      },
    ],

    patterns: [
      {
        name: 'Basic template execution',
        code: `package main\n\nimport (\n    "os"\n    "text/template"\n)\n\nfunc main() {\n    // Parse and execute in one step\n    t := template.Must(template.New("greeting").Parse(\n        "Hello, {{.Name}}! You have {{.Count}} messages.\\n",\n    ))\n\n    data := struct {\n        Name  string\n        Count int\n    }{"Alice", 5}\n\n    t.Execute(os.Stdout, data)\n    // Output: Hello, Alice! You have 5 messages.\n}`,
        description: 'template.Must wraps parsing and panics on error, appropriate for templates defined at startup. The dot (.) refers to the data passed to Execute. Fields are accessed with .FieldName.',
      },
      {
        name: 'Conditionals, loops, and pipelines',
        code: `package main\n\nimport (\n    "os"\n    "strings"\n    "text/template"\n)\n\nfunc main() {\n    funcMap := template.FuncMap{\n        "upper": strings.ToUpper,\n        "join":  strings.Join,\n    }\n\n    tmpl := ` + "`" + `{{- if .Premium -}}\nWelcome, VIP {{.Name | upper}}!\n{{- else -}}\nHello, {{.Name}}.\n{{- end}}\n\nYour items:\n{{range $i, $item := .Items -}}\n  {{$i}}: {{$item}}\n{{end -}}\n\nTags: {{.Tags | join ", "}}` + "`" + `\n\n    t := template.Must(template.New("demo").Funcs(funcMap).Parse(tmpl))\n\n    data := map[string]interface{}{\n        "Name":    "Alice",\n        "Premium": true,\n        "Items":   []string{"Book", "Laptop", "Coffee"},\n        "Tags":    []string{"vip", "early-access", "beta"},\n    }\n\n    t.Execute(os.Stdout, data)\n}`,
        description: 'Templates support if/else conditionals, range loops with index variables, and pipelines that chain functions. The {{- and -}} trim whitespace around actions for cleaner output. Custom functions are registered via FuncMap before parsing.',
      },
      {
        name: 'html/template for XSS-safe HTML',
        code: `package main\n\nimport (\n    "html/template"\n    "os"\n)\n\nfunc main() {\n    tmpl := ` + "`" + `<!DOCTYPE html>\n<html>\n<body>\n    <h1>{{.Title}}</h1>\n    <p>Comment: {{.Comment}}</p>\n    <a href=\"{{.URL}}\">Link</a>\n</body>\n</html>` + "`" + `\n\n    t := template.Must(template.New("page").Parse(tmpl))\n\n    data := struct {\n        Title   string\n        Comment string\n        URL     string\n    }{\n        Title:   "My Page",\n        Comment: "<script>alert('xss')</script>",\n        URL:     "javascript:alert('xss')",\n    }\n\n    t.Execute(os.Stdout, data)\n    // The <script> tag is escaped to &lt;script&gt;\n    // The javascript: URL is sanitized to #ZgotmplZ\n}`,
        description: 'html/template contextually escapes values based on where they appear. Script tags in content become harmless text. Dangerous URLs like javascript: are replaced with a safe placeholder. This prevents XSS attacks without requiring manual escaping.',
      },
      {
        name: 'Nested templates and template blocks',
        code: `package main\n\nimport (\n    "os"\n    "text/template"\n)\n\nfunc main() {\n    // Define a base layout with a block that can be overridden\n    const base = ` + "`" + `{{define "base"}}=== {{template "title" .}} ===\n{{template "content" .}}\n=========================={{end}}\n\n{{define "title"}}Default Title{{end}}\n{{define "content"}}Default content.{{end}}` + "`" + `\n\n    // Override the blocks\n    const page = ` + "`" + `{{define "title"}}{{.PageTitle}}{{end}}\n{{define "content"}}Hello, {{.User}}! Today is {{.Day}}.{{end}}` + "`" + `\n\n    t := template.Must(template.New("base").Parse(base))\n    t = template.Must(t.Parse(page))\n\n    data := map[string]string{\n        "PageTitle": "Dashboard",\n        "User":      "Alice",\n        "Day":       "Monday",\n    }\n\n    t.ExecuteTemplate(os.Stdout, "base", data)\n}`,
        description: 'Named templates and blocks enable layout inheritance. A base template defines blocks with defaults, and child templates override specific blocks. This is the foundation for Go web application layouts with shared headers, footers, and navigation.',
      },
    ],

    bestPractices: [
      'Always use html/template (not text/template) when generating HTML output that may contain user data. The html package provides context-aware escaping that prevents XSS attacks in content, attributes, URLs, CSS, and JavaScript contexts.',
      'Parse templates once at startup using template.Must and reuse them for every request. Parsing templates on every request is wasteful and error-prone. Store parsed templates in a package-level variable or a struct field.',
      'Register custom functions with Funcs before calling Parse. The template parser needs to know about custom functions during parsing to validate the template. Calling Funcs after Parse has no effect.',
      'Use the {{- and -}} whitespace-trimming markers to control output formatting. Without them, templates that span multiple lines produce extra whitespace and newlines in the output that can be problematic for structured formats.',
      'Use the pipeline syntax (|) to chain transformations readably. {{ .Name | toLower | truncate 20 }} reads left-to-right like a data flow, which is easier to understand than nested function calls.',
      'Define templates in external files and load them with ParseFiles or ParseGlob rather than embedding long templates as string literals. This separates presentation from logic and lets designers work on templates independently.',
      'Use template.HTML, template.URL, and template.JS types only when you have pre-sanitized content that you trust. These types bypass html/template escaping. Marking user input as template.HTML defeats XSS protection.',
      'Test templates with representative data during development. Template errors (missing fields, wrong types, nil pointer dereferences) occur at execution time, not parse time, so they can surprise you in production.',
      'Handle Execute errors. While template.Must panics on parse errors (appropriate at startup), Execute returns an error at runtime that should be checked. A partial write may have already occurred, so consider executing to a buffer first.',
      'Use ExecuteTemplate by name when working with multiple templates in a set. This lets you choose which template to render based on request context, content type, or user preferences.',
    ],

    mistakes: [
      'Using text/template for HTML output. text/template does not escape HTML special characters, allowing attackers to inject <script> tags and other malicious content. Always use html/template for HTML.',
      'Parsing templates inside request handlers. Parsing is expensive and should happen once at startup. Parsing on every request wastes CPU, increases latency, and can lead to memory leaks if parsed templates are not garbage collected.',
      'Calling Funcs after Parse. Custom template functions must be registered before the template is parsed because the parser validates function calls during parsing. Adding functions after parsing silently does nothing.',
      'Ignoring the error from Execute. While the template parsed successfully, execution can fail due to nil pointer dereferences, missing map keys (when Option("missingkey=error") is set), or method calls that return errors. Always check the error return.',
      'Marking user input as template.HTML to bypass escaping. This completely defeats the XSS protection of html/template. Only use template.HTML for content you have sanitized yourself or content from trusted sources like your own database (that was sanitized on input).',
      'Forgetting that dot (.) changes inside range blocks. Inside {{ range .Items }}, the dot becomes the current item, not the top-level data. To access the top-level data from inside a range, use {{ $.TopLevelField }} with the $ variable.',
      'Not handling the case where Execute partially writes before encountering an error. Execute writes output incrementally, so if an error occurs partway through, the output may contain partial content. Execute to a bytes.Buffer first, then write the buffer to the response only on success.',
      'Using nested {{ }} in template text without escaping. If your template output needs to contain literal curly braces (for JSON, JavaScript, or other template languages), you need to use a custom delimiter with Delims or output them via a template function.',
      'Assuming html/template escaping makes all user input safe. html/template prevents XSS but does not validate or sanitize input for other attacks like SQL injection, LDAP injection, or business logic abuse. Escaping is an output concern; validation is an input concern.',
      'Not using template.Must for global template variables. If template.New("x").Parse(tmpl) returns an error at package initialization time, the error is a programming mistake (bad template syntax). Using Must converts this to a panic with a clear message, failing fast at startup rather than producing cryptic nil-pointer errors later.',
    ],
  },

  'regular-expressions': {
    explanation: `Go's \`regexp\` package takes a "safety first" approach to regular expressions -- it guarantees your patterns will never go rogue and eat your CPU alive.

## RE2: The Predictable Engine

Go uses **RE2 syntax**, not PCRE (Perl-compatible). The big win? **Linear-time execution**, always. No catastrophic backtracking, even on untrusted input. The trade-off is you lose some fancy features like backreferences and lookaheads -- but honestly, you rarely need those.

## Compile Once, Match Forever

Two ways to compile:

- **\`regexp.MustCompile\`** -- panics on bad patterns (use for hardcoded patterns known at compile time)
- **\`regexp.Compile\`** -- returns an error (use for user-provided or dynamic patterns)

Compiled \`*Regexp\` values are **goroutine-safe**, so the standard move is to compile once as a package-level variable and share it everywhere.

## The Method Naming System

The \`Regexp\` methods follow a predictable naming convention -- once you see the pattern, you can guess any method name:

- **\`Find\`** = first match, **\`FindAll\`** = all matches
- Add **\`String\`** = works with strings (vs byte slices)
- Add **\`Index\`** = returns positions, not text
- Add **\`Submatch\`** = includes capturing groups

So \`FindAllStringSubmatch\` means: find *all* matches, as *strings*, with *capturing groups*. It's like a build-your-own-method kit.

## The Everyday Methods

- **\`MatchString\`** -- yes or no, does it match?
- **\`FindString\`** -- give me the first match
- **\`FindAllString\`** -- give me all matches
- **\`ReplaceAllString\`** -- find and replace
- **\`Split\`** -- split by pattern

## Named Capturing Groups

Use \`(?P<name>pattern)\` to name your captures, then \`SubexpNames()\` to get the names. This is a lifesaver when parsing structured text like log lines -- your code becomes self-documenting.

> Before reaching for regexp, ask yourself: could \`strings.Contains\` or \`strings.HasPrefix\` do the job? The \`strings\` package is *orders of magnitude* faster for simple checks. Save regexp for when you actually need pattern matching.`,

    realWorld: [
      {
        title: 'Log parsing and metric extraction',
        description: 'Production log processing systems use compiled regexps to extract structured data from unstructured log lines. For example, parsing Nginx access logs to extract IP addresses, timestamps, HTTP methods, paths, status codes, and response times. Named capturing groups make the extracted fields self-documenting. The regexp is compiled once at startup and shared across all worker goroutines processing log lines concurrently.',
      },
      {
        title: 'Input validation for API endpoints',
        description: 'API servers validate input formats like email addresses, phone numbers, and usernames using compiled regexps. For example, a username validator might enforce "3-30 alphanumeric characters, starting with a letter": regexp.MustCompile("^[a-zA-Z][a-zA-Z0-9_]{2,29}$"). These validators are compiled once and called on every request, benefiting from regexp being goroutine-safe.',
      },
      {
        title: 'URL routing and path parameter extraction',
        description: 'HTTP routers that support pattern-based routes use regexp to match incoming URL paths and extract path parameters. A route like /users/{id}/posts/{postID} compiles to a regexp that captures the ID values. The Go standard library http.ServeMux in Go 1.22+ now supports path parameters natively, but many existing frameworks built this on regexp.',
      },
    ],

    patterns: [
      {
        name: 'Compiling and basic matching',
        code: `package main\n\nimport (\n    "fmt"\n    "regexp"\n)\n\n// Compile once at package level\nvar emailRe = regexp.MustCompile(\n    ` + "`" + `^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$` + "`" + `,\n)\n\nfunc main() {\n    // MatchString: does it match?\n    fmt.Println(emailRe.MatchString("alice@example.com")) // true\n    fmt.Println(emailRe.MatchString("not-an-email"))      // false\n\n    // FindString: first match in a larger text\n    text := "Contact us at support@example.com or sales@example.com"\n    fmt.Println(emailRe.FindString(text)) // support@example.com\n\n    // FindAllString: all matches\n    all := emailRe.FindAllString(text, -1) // -1 means all matches\n    fmt.Println(all) // [support@example.com sales@example.com]\n\n    // Compile for user-provided patterns (handle error)\n    pattern := "[invalid"\n    _, err := regexp.Compile(pattern)\n    if err != nil {\n        fmt.Println("bad pattern:", err)\n    }\n}`,
        description: 'MustCompile is for patterns known at compile time; it panics on error. Compile is for runtime patterns and returns an error. Always compile once and reuse the *Regexp. FindAllString with -1 returns all matches.',
      },
      {
        name: 'Submatches and named groups',
        code: `package main\n\nimport (\n    "fmt"\n    "regexp"\n)\n\nfunc main() {\n    // Numbered submatches\n    dateRe := regexp.MustCompile(` + "`" + `(\\d{4})-(\\d{2})-(\\d{2})` + "`" + `)\n    match := dateRe.FindStringSubmatch("Today is 2024-03-15.")\n    if match != nil {\n        fmt.Println("Full:", match[0])  // 2024-03-15\n        fmt.Println("Year:", match[1])  // 2024\n        fmt.Println("Month:", match[2]) // 03\n        fmt.Println("Day:", match[3])   // 15\n    }\n\n    // Named submatches\n    logRe := regexp.MustCompile(\n        ` + "`" + `(?P<level>\\w+)\\s+(?P<timestamp>[\\d:]+)\\s+(?P<msg>.+)` + "`" + `,\n    )\n    line := "ERROR 14:30:05 connection refused"\n    match = logRe.FindStringSubmatch(line)\n    names := logRe.SubexpNames()\n\n    result := make(map[string]string)\n    for i, name := range names {\n        if i != 0 && name != "" {\n            result[name] = match[i]\n        }\n    }\n    fmt.Println(result) // map[level:ERROR msg:connection refused timestamp:14:30:05]\n}`,
        description: 'FindStringSubmatch returns the full match at index 0 followed by each capturing group. Named groups (?P<name>...) make the code self-documenting. SubexpNames returns the names, where index 0 is always empty (the full match).',
      },
      {
        name: 'Replace and Split',
        code: `package main\n\nimport (\n    "fmt"\n    "regexp"\n)\n\nfunc main() {\n    // ReplaceAllString: static replacement\n    re := regexp.MustCompile(` + "`" + `\\b(\\w+)@(\\w+\\.\\w+)` + "`" + `)\n    masked := re.ReplaceAllString(\n        "Email alice@example.com or bob@test.org",\n        "***@$2", // $2 refers to the second capture group\n    )\n    fmt.Println(masked) // Email ***@example.com or ***@test.org\n\n    // ReplaceAllStringFunc: dynamic replacement\n    wordRe := regexp.MustCompile(` + "`" + `\\b[A-Z]\\w+` + "`" + `)\n    result := wordRe.ReplaceAllStringFunc(\n        "Hello World from Go",\n        func(s string) string { return "[" + s + "]" },\n    )\n    fmt.Println(result) // [Hello] [World] from [Go]\n\n    // Split: like strings.Split but with a pattern\n    csvRe := regexp.MustCompile(` + "`" + `[,;\\s]+` + "`" + `)\n    fields := csvRe.Split("one, two; three   four", -1)\n    fmt.Println(fields) // [one two three four]\n}`,
        description: 'ReplaceAllString supports backreferences ($1, $2) to captured groups. ReplaceAllStringFunc applies a custom function to each match for dynamic replacement. Split divides a string by a pattern, useful when delimiters are irregular.',
      },
      {
        name: 'Named group helper function',
        code: `package main\n\nimport (\n    "fmt"\n    "regexp"\n)\n\n// Reusable helper: extract named groups as a map\nfunc extractNamedGroups(re *regexp.Regexp, s string) map[string]string {\n    match := re.FindStringSubmatch(s)\n    if match == nil {\n        return nil\n    }\n    result := make(map[string]string)\n    for i, name := range re.SubexpNames() {\n        if i != 0 && name != "" {\n            result[name] = match[i]\n        }\n    }\n    return result\n}\n\nfunc main() {\n    logRe := regexp.MustCompile(\n        ` + "`" + `^(?P<ip>[\\d.]+) - - \\[(?P<date>[^\\]]+)\\] "(?P<method>\\w+) (?P<path>[^"]+)"` + "`" + `,\n    )\n\n    line := ` + "`" + `192.168.1.1 - - [15/Mar/2024:14:30:05] "GET /api/users"` + "`" + `\n    fields := extractNamedGroups(logRe, line)\n    if fields != nil {\n        fmt.Println("IP:", fields["ip"])       // 192.168.1.1\n        fmt.Println("Method:", fields["method"]) // GET\n        fmt.Println("Path:", fields["path"])     // /api/users\n    }\n}`,
        description: 'A reusable helper that converts named submatch results into a map. This pattern is common in log parsers, data importers, and any code that extracts structured fields from unstructured text using regular expressions.',
      },
    ],

    bestPractices: [
      'Compile regexps once and store them as package-level variables using regexp.MustCompile. Compiling inside functions that are called repeatedly wastes CPU on every call. Compiled regexps are goroutine-safe.',
      'Use MustCompile for constant patterns (string literals) and Compile for user-provided or dynamic patterns. MustCompile panics on invalid patterns, which is appropriate for programmer errors caught at startup.',
      'Use raw string literals (backticks) for regexp patterns to avoid double-escaping backslashes. Compare `\\d+` (raw, readable) vs "\\\\d+" (interpreted, cluttered).',
      'Prefer strings package functions over regexp for simple operations. strings.Contains is orders of magnitude faster than regexp.MatchString for literal substring checks. Only use regexp when you need actual pattern matching.',
      'Use named capturing groups (?P<name>...) for readability, especially when extracting multiple fields. Named groups make the code self-documenting and resilient to pattern changes that add or reorder groups.',
      'Use FindAllString with an explicit count parameter (second argument) to limit matches when processing large input. Passing -1 returns all matches, which could be millions for a large document.',
      'Use ReplaceAllStringFunc when replacement logic depends on the matched text. ReplaceAllString with backreferences handles simple cases, but a function gives you full control.',
      'Remember that Go regexp uses RE2 syntax, not PCRE. Backreferences (\\1), lookahead (?=...), and lookbehind (?<=...) are not supported. If you need these features, consider alternative approaches or the dlclark/regexp2 package.',
      'Anchor patterns with ^ and $ when validating entire strings. Without anchors, regexp.MatchString only checks for a substring match: the pattern "\\d+" matches "abc123def", which may not be your intent.',
      'Benchmark regexp operations on representative data if they are on a hot path. RE2 guarantees linear time but can still be slow for complex patterns on large inputs. Consider whether a state machine or manual parser would be more efficient.',
    ],

    mistakes: [
      'Compiling regexps inside loops or frequently called functions. regexp.Compile allocates and processes the pattern every time. Compile once at package level and reuse the result.',
      'Forgetting to anchor patterns for validation. regexp.MatchString(`\\d+`, "abc123def") returns true because the pattern matches a substring. Use ^\\d+$ to require the entire string to match.',
      'Using Compile instead of MustCompile for constant patterns and ignoring the error. If you know the pattern is valid (it is a literal string), MustCompile is clearer and avoids an impossible error check. If the pattern could be invalid, always handle the error from Compile.',
      'Assuming FindStringSubmatch returns a fixed number of elements. If the regexp does not match, FindStringSubmatch returns nil. Always check for nil before accessing submatch indices.',
      'Using regexp for tasks the strings package handles better. Checking if a string starts with "http" does not need regexp.MatchString("^http", url) — use strings.HasPrefix(url, "http") which is faster and clearer.',
      'Forgetting that SubexpNames() index 0 is always empty (it represents the full match, which has no name). Loop from index 1 when building named group maps.',
      'Expecting PCRE features like lookaheads, lookbehinds, or backreferences. Go uses RE2 syntax which does not support these. Attempting to compile (?=...) results in a compile error. Restructure your pattern or use alternative parsing approaches.',
      'Not escaping special characters in patterns built from user input. If a user provides a literal string that should match exactly, use regexp.QuoteMeta(s) to escape all special regex characters before compiling.',
      'Using . without awareness that it does not match newlines by default. To match across lines, use the (?s) flag to make . match newlines: regexp.MustCompile("(?s)start.*end") matches across line breaks.',
      'Capturing groups you do not need. Every capturing group (...) allocates memory in submatch results. Use non-capturing groups (?:...) when you need grouping for alternation or repetition but do not need to extract the matched text.',
    ],
  },

  'json': {
    explanation: `If Go had a "most popular package" award, \`encoding/json\` would win every year. It's the bridge between your Go structs and the JSON world that basically everything speaks.

## The Core: Marshal and Unmarshal

- **\`json.Marshal\`** -- Go value to JSON bytes (struct goes in, \`[]byte\` comes out)
- **\`json.Unmarshal\`** -- JSON bytes to Go value (the reverse trip)

## Struct Tags: Your API Contract

Struct tags are how you tell Go "this is what the JSON should look like":

- \`json:"fieldName"\` -- rename the key
- \`json:"fieldName,omitempty"\` -- skip it if it's the zero value
- \`json:"-"\` -- never include this field (great for passwords!)
- \`json:",string"\` -- encode a number or bool as a JSON string

> Struct tags are basically the dress code for your data's JSON party.

## Unmarshaling Gotchas

When unmarshaling into a struct, Go matches JSON keys **case-insensitively** and silently ignores unknown fields (use \`DisallowUnknownFields\` to be strict). When unmarshaling into \`interface{}\`, everything becomes its Go equivalent: objects become \`map[string]interface{}\`, arrays become \`[]interface{}\`, and -- here's the fun one -- **all numbers become \`float64\`**. Yes, even your nice integer IDs.

## Streaming: Decoder and Encoder

For HTTP handlers, you'll want the streaming types instead of \`Marshal\`/\`Unmarshal\`:

- **\`json.NewDecoder(r.Body).Decode(&data)\`** -- reads requests without buffering the whole body
- **\`json.NewEncoder(w).Encode(response)\`** -- writes responses directly to the writer

This is more memory-efficient and supports features like \`DisallowUnknownFields\`.

## Power Tools

- **\`json.RawMessage\`** -- defer parsing part of a document. Perfect for the "envelope pattern" where a \`type\` field determines how to decode the \`payload\`
- **\`json.Number\`** -- preserves number precision (via \`Decoder.UseNumber()\`), avoiding \`float64\` precision loss on large integers
- **Custom \`MarshalJSON\`/\`UnmarshalJSON\`** -- implement these interfaces for total control over how your types look in JSON (custom date formats, enums, etc.)`,

    realWorld: [
      {
        title: 'REST API request and response handling',
        description: 'Every REST API in Go uses encoding/json to decode request bodies and encode response bodies. A typical handler reads JSON with json.NewDecoder(r.Body).Decode(&req), validates the decoded struct, processes the business logic, and responds with json.NewEncoder(w).Encode(resp). Struct tags control the API contract: field names, omitted defaults, and string-encoded numbers for JavaScript compatibility.',
      },
      {
        title: 'Configuration file parsing',
        description: 'Many Go applications read JSON configuration files at startup. The pattern is os.ReadFile("config.json") followed by json.Unmarshal(data, &config). Using struct tags with omitempty and pointer fields for optional configuration values lets you distinguish between "not set" (nil pointer) and "set to zero value" (non-nil pointer to zero), which is important for configuration merging and defaults.',
      },
      {
        title: 'Message queue and event processing',
        description: 'Microservices communicate via JSON messages through queues like RabbitMQ, Kafka, or Redis. Each message is marshaled before publishing and unmarshaled on consumption. json.RawMessage is commonly used for envelope patterns where the outer message has a "type" field and the inner "payload" is decoded differently based on that type.',
      },
    ],

    patterns: [
      {
        name: 'Struct tags and marshaling',
        code: `package main\n\nimport (\n    "encoding/json"\n    "fmt"\n)\n\ntype User struct {\n    ID        int       ` + "`" + `json:"id"` + "`" + `\n    Name      string    ` + "`" + `json:"name"` + "`" + `\n    Email     string    ` + "`" + `json:"email"` + "`" + `\n    Password  string    ` + "`" + `json:"-"` + "`" + `                    // never included\n    Age       int       ` + "`" + `json:"age,omitempty"` + "`" + `        // omitted if 0\n    Score     float64   ` + "`" + `json:"score,string"` + "`" + `        // encoded as string\n    Nickname  *string   ` + "`" + `json:"nickname,omitempty"` + "`" + ` // omitted if nil\n}\n\nfunc main() {\n    nick := "ally"\n    u := User{\n        ID: 1, Name: "Alice", Email: "alice@example.com",\n        Password: "secret", Score: 9.5, Nickname: &nick,\n    }\n\n    data, _ := json.Marshal(u)\n    fmt.Println(string(data))\n    // {"id":1,"name":"Alice","email":"alice@example.com","score":"9.5","nickname":"ally"}\n    // Note: Password excluded, Age omitted (zero), Score is a string\n\n    // Pretty print\n    pretty, _ := json.MarshalIndent(u, "", "  ")\n    fmt.Println(string(pretty))\n}`,
        description: 'Struct tags are the primary way to control JSON serialization. Use json:"-" for sensitive fields, omitempty for optional fields, and string for numbers that need JavaScript-safe representation. Pointer fields with omitempty distinguish nil (absent) from zero value.',
      },
      {
        name: 'Unmarshaling and type handling',
        code: `package main\n\nimport (\n    "encoding/json"\n    "fmt"\n)\n\ntype Product struct {\n    Name  string  ` + "`" + `json:"name"` + "`" + `\n    Price float64 ` + "`" + `json:"price"` + "`" + `\n    Tags  []string ` + "`" + `json:"tags"` + "`" + `\n}\n\nfunc main() {\n    // Unmarshal into a struct\n    data := []byte(` + "`" + `{"name":"Widget","price":29.99,"tags":["sale","new"],"unknown":"ignored"}` + "`" + `)\n    var p Product\n    if err := json.Unmarshal(data, &p); err != nil {\n        fmt.Println("error:", err)\n        return\n    }\n    fmt.Printf("%+v\\n", p) // {Name:Widget Price:29.99 Tags:[sale new]}\n\n    // Unmarshal into a generic map\n    var generic map[string]interface{}\n    json.Unmarshal(data, &generic)\n    fmt.Println(generic["name"])  // Widget (string)\n    fmt.Println(generic["price"]) // 29.99 (float64!)\n\n    // Unmarshal handles null gracefully\n    nullJSON := []byte(` + "`" + `{"name":"Widget","price":null,"tags":null}` + "`" + `)\n    var p2 Product\n    json.Unmarshal(nullJSON, &p2)\n    fmt.Printf("%+v\\n", p2) // {Name:Widget Price:0 Tags:[]}\n}`,
        description: 'Unmarshal matches JSON keys to struct fields case-insensitively. Unknown fields are ignored by default. When unmarshaling into interface{}, JSON numbers become float64, which can lose precision for large integers. JSON null sets fields to their zero values.',
      },
      {
        name: 'Streaming with Decoder and Encoder',
        code: `package main\n\nimport (\n    "encoding/json"\n    "fmt"\n    "net/http"\n    "strings"\n)\n\ntype Request struct {\n    Query string ` + "`" + `json:"query"` + "`" + `\n    Limit int    ` + "`" + `json:"limit"` + "`" + `\n}\n\ntype Response struct {\n    Results []string ` + "`" + `json:"results"` + "`" + `\n    Count   int      ` + "`" + `json:"count"` + "`" + `\n}\n\nfunc handler(w http.ResponseWriter, r *http.Request) {\n    // Decode request body\n    var req Request\n    dec := json.NewDecoder(r.Body)\n    dec.DisallowUnknownFields() // reject unexpected fields\n    if err := dec.Decode(&req); err != nil {\n        http.Error(w, err.Error(), http.StatusBadRequest)\n        return\n    }\n\n    // Process...\n    resp := Response{\n        Results: []string{"result1", "result2"},\n        Count:   2,\n    }\n\n    // Encode response\n    w.Header().Set("Content-Type", "application/json")\n    json.NewEncoder(w).Encode(resp)\n}\n\nfunc main() {\n    // Decoder also works with strings.NewReader\n    r := strings.NewReader(` + "`" + `{"query":"golang","limit":10}` + "`" + `)\n    var req Request\n    json.NewDecoder(r).Decode(&req)\n    fmt.Printf("%+v\\n", req) // {Query:golang Limit:10}\n}`,
        description: 'Decoder reads directly from an io.Reader without buffering the entire document. DisallowUnknownFields provides strict validation. Encoder writes directly to an io.Writer. This is the standard pattern for HTTP JSON APIs.',
      },
      {
        name: 'RawMessage for deferred or partial parsing',
        code: `package main\n\nimport (\n    "encoding/json"\n    "fmt"\n)\n\n// Envelope with type discriminator\ntype Event struct {\n    Type    string          ` + "`" + `json:"type"` + "`" + `\n    Payload json.RawMessage ` + "`" + `json:"payload"` + "`" + `\n}\n\ntype UserCreated struct {\n    Name  string ` + "`" + `json:"name"` + "`" + `\n    Email string ` + "`" + `json:"email"` + "`" + `\n}\n\ntype OrderPlaced struct {\n    OrderID int     ` + "`" + `json:"order_id"` + "`" + `\n    Total   float64 ` + "`" + `json:"total"` + "`" + `\n}\n\nfunc main() {\n    raw := []byte(` + "`" + `{"type":"user.created","payload":{"name":"Alice","email":"a@b.com"}}` + "`" + `)\n\n    var event Event\n    json.Unmarshal(raw, &event)\n\n    switch event.Type {\n    case "user.created":\n        var u UserCreated\n        json.Unmarshal(event.Payload, &u)\n        fmt.Printf("User: %+v\\n", u)\n    case "order.placed":\n        var o OrderPlaced\n        json.Unmarshal(event.Payload, &o)\n        fmt.Printf("Order: %+v\\n", o)\n    }\n}`,
        description: 'json.RawMessage defers decoding of a JSON field. This is essential for the envelope pattern where the "type" field determines how to decode the "payload". RawMessage stores the raw JSON bytes without parsing them until you explicitly unmarshal into the correct type.',
      },
      {
        name: 'Custom MarshalJSON and UnmarshalJSON',
        code: `package main\n\nimport (\n    "encoding/json"\n    "fmt"\n    "time"\n)\n\ntype Event struct {\n    Name string    ` + "`" + `json:"name"` + "`" + `\n    Date EventDate ` + "`" + `json:"date"` + "`" + `\n}\n\n// Custom date type with specific JSON format\ntype EventDate struct {\n    time.Time\n}\n\nfunc (d EventDate) MarshalJSON() ([]byte, error) {\n    return json.Marshal(d.Format("2006-01-02"))\n}\n\nfunc (d *EventDate) UnmarshalJSON(data []byte) error {\n    var s string\n    if err := json.Unmarshal(data, &s); err != nil {\n        return err\n    }\n    t, err := time.Parse("2006-01-02", s)\n    if err != nil {\n        return err\n    }\n    d.Time = t\n    return nil\n}\n\nfunc main() {\n    e := Event{Name: "Launch", Date: EventDate{time.Now()}}\n    data, _ := json.Marshal(e)\n    fmt.Println(string(data)) // {"name":"Launch","date":"2024-03-15"}\n\n    var e2 Event\n    json.Unmarshal([]byte(` + "`" + `{"name":"Demo","date":"2024-06-01"}` + "`" + `), &e2)\n    fmt.Println(e2.Date.Format("January 2, 2006")) // June 1, 2024\n}`,
        description: 'Implement json.Marshaler and json.Unmarshaler for custom JSON formats. This is commonly used for date formatting (Go defaults to RFC 3339), enum string representations, and backward-compatible schema changes.',
      },
    ],

    bestPractices: [
      'Use struct tags to define your JSON API contract explicitly. Always name fields with json:"fieldName" rather than relying on Go default capitalization. This decouples your internal Go naming from your external API naming.',
      'Use omitempty on optional fields to produce cleaner JSON output. But understand that omitempty considers zero values (0, "", false, nil) as empty. For fields where zero is a valid value, use a pointer type (*int, *bool) so that nil means absent and zero means explicitly set.',
      'Use json:"-" for sensitive fields like passwords, tokens, and internal IDs that should never appear in JSON output. This is a defense-in-depth measure that protects against accidental exposure.',
      'Use json.Decoder with DisallowUnknownFields for API endpoints that should reject malformed requests. This catches typos in field names and prevents clients from sending data you are not processing.',
      'Use json.RawMessage for polymorphic or dynamically typed JSON fields. This avoids interface{} and lets you defer decoding until you know the concrete type from a discriminator field.',
      'Use json.Number (via Decoder.UseNumber()) when precision matters for large integers. JSON numbers decoded as float64 lose precision beyond 2^53. JavaScript has the same limitation, but Go APIs serving other Go or Java clients should preserve full int64 range.',
      'Prefer json.NewDecoder over json.Unmarshal for HTTP request bodies. Decoder reads from the stream directly without requiring you to buffer the entire body into memory first, and it supports DisallowUnknownFields.',
      'Use json.MarshalIndent only for human-readable output (debugging, CLI tools). For API responses, use json.Marshal or json.Encoder to produce compact JSON that saves bandwidth.',
      'Implement json.Marshaler on types that need non-default JSON representation (custom date formats, enums as strings, flattened nested objects). This keeps formatting logic encapsulated in the type itself.',
      'Always handle Marshal and Unmarshal errors. Marshal can fail for types containing channels, functions, or cycles. Unmarshal can fail for malformed JSON, type mismatches, or custom UnmarshalJSON errors.',
    ],

    mistakes: [
      'Exporting struct fields without JSON tags. An exported field Name serializes as "Name" (capital N), which may not match your API convention (typically "name" in camelCase or snake_case). Always use explicit tags.',
      'Using omitempty on non-pointer fields where zero is a valid value. A field Age int with omitempty will be omitted when age is 0, which may be a valid age. Use *int if you need to distinguish zero from absent.',
      'Unmarshaling JSON numbers into interface{} and assuming they are int. JSON numbers decoded into interface{} become float64, not int. Type-assert to float64 or use json.Number. Casting float64 to int truncates: int(float64(999999999999999999)) may lose precision.',
      'Using fmt.Sprintf to build JSON strings manually. Hand-built JSON is fragile, hard to maintain, and vulnerable to injection. Always use encoding/json to produce correctly escaped JSON output.',
      'Forgetting that json.Unmarshal requires a pointer argument. json.Unmarshal(data, myStruct) does not work — you must pass &myStruct. Without the pointer, Unmarshal cannot modify the value.',
      'Not closing or limiting the request body before decoding. In HTTP handlers, always use http.MaxBytesReader to limit request body size before decoding: r.Body = http.MaxBytesReader(w, r.Body, maxBytes). Without this, a malicious client can send an unlimited body.',
      'Ignoring the error from json.Encoder.Encode in HTTP handlers. If encoding fails after the response has started, the client receives partial JSON. Consider marshaling to a buffer first and writing only on success.',
      'Using json:",string" on non-primitive types. The string option only works on string, bool, and numeric types. Using it on structs, slices, or maps produces an error.',
      'Attempting to marshal maps with non-string keys. JSON objects require string keys. Maps with int or custom type keys must be converted to string-keyed maps before marshaling, or implement json.Marshaler.',
      'Not capitalizing struct fields that need to be included in JSON. Unexported fields (lowercase) are invisible to the json package and will never appear in output or be populated during unmarshaling. This is a common source of "empty JSON" bugs.',
    ],
  },

  'xml': {
    explanation: `The \`encoding/xml\` package follows the same struct-tag pattern as \`encoding/json\`, but XML itself is... well, XML. It's got attributes, namespaces, CDATA sections, and a lot more ceremony. Buckle up.

## Struct Tags: More Options Than JSON

XML tags use \`xml:"name"\` with some extra modifiers you won't find in JSON land:

- \`xml:"name,attr"\` -- serialize as an XML **attribute** (not a child element!)
- \`xml:",chardata"\` -- captures the text content between tags
- \`xml:",cdata"\` -- wraps text in a CDATA section
- \`xml:",innerxml"\` -- captures raw XML content as-is
- \`xml:",comment"\` -- handles XML comments
- \`xml:"name,omitempty"\` -- skip empty values
- \`xml:"-"\` -- exclude entirely

## Elements vs. Attributes: The Big Difference from JSON

Here's what catches people coming from JSON: **fields default to child elements**, not attributes. If you want \`id="1"\` instead of \`<id>1</id>\`, you *must* use the \`,attr\` modifier. This distinction is the #1 source of "why doesn't my XML look right?" moments.

## Controlling Element Names

The special \`XMLName xml.Name\` field controls the root element name for a struct. Without it, Go uses the struct type name, which probably isn't what your XML schema expects.

## Namespaces

Namespaces use the \`xml.Name\` type with \`Space\` and \`Local\` fields. You set them in the \`XMLName\` tag like: \`xml:"http://example.com/ns myElement"\`. When unmarshaling, elements are matched by both namespace URI and local name.

## Streaming with Decoder

For large XML documents, \`xml.Decoder\` provides token-by-token parsing via \`Token()\`. You get individual \`StartElement\`, \`EndElement\`, \`CharData\`, etc. Combine \`Token()\` iteration with \`DecodeElement()\` to cherry-pick just the elements you care about without loading the whole document.

> Think of \`encoding/xml\` as \`encoding/json\`'s older, more complicated sibling. Same family, more baggage -- but essential when enterprise systems come knocking with their SOAP envelopes.`,

    realWorld: [
      {
        title: 'SOAP and enterprise API integration',
        description: 'Many enterprise systems (banking, healthcare, government) expose SOAP APIs that communicate via XML. Go services integrating with these systems parse SOAP envelopes with encoding/xml, extracting the body content while handling namespaces, attributes, and nested elements. The XMLName field with namespace URIs is critical for correctly matching SOAP namespace-qualified elements.',
      },
      {
        title: 'RSS and Atom feed parsing',
        description: 'Feed reader applications and content aggregation services parse RSS and Atom XML feeds. The RSS format has a well-defined structure with channel, item, title, link, and description elements. Go struct tags map these XML elements to Go types, and xml.Decoder handles streaming parsing for feeds with hundreds of items without loading the entire document into memory.',
      },
      {
        title: 'Configuration file formats (Maven POM, Spring XML, plist)',
        description: 'Build tools and deployment systems parse XML configuration files like Maven pom.xml for dependency management, Spring XML configurations, or Apple plist files. These often have deeply nested structures with both elements and attributes, requiring careful struct tag design to capture all relevant data.',
      },
    ],

    patterns: [
      {
        name: 'Basic XML marshaling and unmarshaling',
        code: `package main\n\nimport (\n    "encoding/xml"\n    "fmt"\n)\n\ntype Person struct {\n    XMLName xml.Name ` + "`" + `xml:"person"` + "`" + `\n    ID      int      ` + "`" + `xml:"id,attr"` + "`" + `\n    Name    string   ` + "`" + `xml:"name"` + "`" + `\n    Email   string   ` + "`" + `xml:"email"` + "`" + `\n    Age     int      ` + "`" + `xml:"age,omitempty"` + "`" + `\n}\n\nfunc main() {\n    p := Person{ID: 1, Name: "Alice", Email: "alice@example.com", Age: 30}\n\n    // Marshal to XML\n    data, err := xml.MarshalIndent(p, "", "  ")\n    if err != nil {\n        fmt.Println("error:", err)\n        return\n    }\n    fmt.Println(xml.Header + string(data))\n    // <?xml version="1.0" encoding="UTF-8"?>\n    // <person id="1">\n    //   <name>Alice</name>\n    //   <email>alice@example.com</email>\n    //   <age>30</age>\n    // </person>\n\n    // Unmarshal from XML\n    xmlData := []byte(` + "`" + `<person id="2"><name>Bob</name><email>bob@test.com</email></person>` + "`" + `)\n    var p2 Person\n    xml.Unmarshal(xmlData, &p2)\n    fmt.Printf("%+v\\n", p2) // {XMLName:{Space: Local:person} ID:2 Name:Bob Email:bob@test.com Age:0}\n}`,
        description: 'XMLName controls the element tag name. The ,attr modifier makes a field an XML attribute instead of a child element. xml.Header provides the standard XML declaration. MarshalIndent produces human-readable output.',
      },
      {
        name: 'Nested elements and slices',
        code: `package main\n\nimport (\n    "encoding/xml"\n    "fmt"\n)\n\ntype Catalog struct {\n    XMLName xml.Name  ` + "`" + `xml:"catalog"` + "`" + `\n    Books   []Book    ` + "`" + `xml:"book"` + "`" + `\n}\n\ntype Book struct {\n    ID     string  ` + "`" + `xml:"id,attr"` + "`" + `\n    Title  string  ` + "`" + `xml:"title"` + "`" + `\n    Author Author  ` + "`" + `xml:"author"` + "`" + `\n    Price  float64 ` + "`" + `xml:"price"` + "`" + `\n    Genre  string  ` + "`" + `xml:"genre,attr"` + "`" + `\n}\n\ntype Author struct {\n    First string ` + "`" + `xml:"first"` + "`" + `\n    Last  string ` + "`" + `xml:"last"` + "`" + `\n}\n\nfunc main() {\n    xmlData := []byte(` + "`" + `<catalog>\n  <book id="b1" genre="fiction">\n    <title>The Go Novel</title>\n    <author><first>Alice</first><last>Smith</last></author>\n    <price>29.99</price>\n  </book>\n  <book id="b2" genre="tech">\n    <title>Learning Go</title>\n    <author><first>Bob</first><last>Jones</last></author>\n    <price>39.99</price>\n  </book>\n</catalog>` + "`" + `)\n\n    var catalog Catalog\n    xml.Unmarshal(xmlData, &catalog)\n    for _, b := range catalog.Books {\n        fmt.Printf("%s by %s %s ($%.2f)\\n", b.Title, b.Author.First, b.Author.Last, b.Price)\n    }\n}`,
        description: 'Nested Go structs map to nested XML elements. Slices of structs map to repeated XML elements with the same tag name. Attributes and child elements can be freely mixed on the same struct.',
      },
      {
        name: 'Namespaces and chardata',
        code: `package main\n\nimport (\n    "encoding/xml"\n    "fmt"\n)\n\ntype Feed struct {\n    XMLName xml.Name ` + "`" + `xml:"http://www.w3.org/2005/Atom feed"` + "`" + `\n    Title   string   ` + "`" + `xml:"title"` + "`" + `\n    Entries []Entry  ` + "`" + `xml:"entry"` + "`" + `\n}\n\ntype Entry struct {\n    Title   string ` + "`" + `xml:"title"` + "`" + `\n    Link    Link   ` + "`" + `xml:"link"` + "`" + `\n    Summary string ` + "`" + `xml:"summary"` + "`" + `\n}\n\ntype Link struct {\n    Href string ` + "`" + `xml:"href,attr"` + "`" + `\n    Rel  string ` + "`" + `xml:"rel,attr"` + "`" + `\n}\n\n// Element with character data and attributes\ntype Price struct {\n    Currency string  ` + "`" + `xml:"currency,attr"` + "`" + `\n    Value    float64 ` + "`" + `xml:",chardata"` + "`" + `\n}\n\nfunc main() {\n    atomXML := []byte(` + "`" + `<feed xmlns="http://www.w3.org/2005/Atom">\n  <title>My Blog</title>\n  <entry>\n    <title>First Post</title>\n    <link href="https://example.com/1" rel="alternate"/>\n    <summary>Hello World</summary>\n  </entry>\n</feed>` + "`" + `)\n\n    var feed Feed\n    xml.Unmarshal(atomXML, &feed)\n    fmt.Println("Feed:", feed.Title)\n    for _, e := range feed.Entries {\n        fmt.Printf("  %s -> %s\\n", e.Title, e.Link.Href)\n    }\n\n    // chardata example\n    priceXML := []byte(` + "`" + `<Price currency="USD">29.99</Price>` + "`" + `)\n    var p Price\n    xml.Unmarshal(priceXML, &p)\n    fmt.Printf("%.2f %s\\n", p.Value, p.Currency) // 29.99 USD\n}`,
        description: 'Namespaces are specified in the XMLName tag as "namespace-uri local-name". The ,chardata modifier captures the text content of an element (the text between the opening and closing tags). Self-closing elements like <link/> use only attributes.',
      },
      {
        name: 'Streaming XML with Decoder',
        code: `package main\n\nimport (\n    "encoding/xml"\n    "fmt"\n    "strings"\n)\n\ntype Item struct {\n    Name  string  ` + "`" + `xml:"name"` + "`" + `\n    Price float64 ` + "`" + `xml:"price"` + "`" + `\n}\n\nfunc main() {\n    xmlData := ` + "`" + `<inventory>\n  <item><name>Widget</name><price>9.99</price></item>\n  <item><name>Gadget</name><price>24.99</price></item>\n  <item><name>Doohickey</name><price>4.99</price></item>\n</inventory>` + "`" + `\n\n    decoder := xml.NewDecoder(strings.NewReader(xmlData))\n    var total float64\n\n    for {\n        tok, err := decoder.Token()\n        if err != nil {\n            break\n        }\n\n        // Look for <item> start elements\n        if se, ok := tok.(xml.StartElement); ok && se.Name.Local == "item" {\n            var item Item\n            if err := decoder.DecodeElement(&item, &se); err != nil {\n                fmt.Println("error:", err)\n                continue\n            }\n            fmt.Printf("Item: %s ($%.2f)\\n", item.Name, item.Price)\n            total += item.Price\n        }\n    }\n    fmt.Printf("Total: $%.2f\\n", total)\n}`,
        description: 'Streaming with Token() and DecodeElement() processes XML without loading the entire document into memory. This is essential for large XML files (multi-GB data exports, log files). You iterate tokens until you find elements of interest, then decode just those elements.',
      },
    ],

    bestPractices: [
      'Use XMLName xml.Name with struct tags to control the root element name explicitly. Without it, the element name defaults to the struct type name, which couples your XML schema to your Go naming.',
      'Use ,attr for fields that should be XML attributes and default element rendering for content. Follow the XML schema you are targeting to determine which values are attributes vs elements.',
      'Use ,omitempty to skip empty fields in XML output, just as with JSON. This produces cleaner XML and avoids empty elements like <age></age> or <age>0</age> when the value is not meaningful.',
      'Use xml.MarshalIndent for human-readable output (configuration files, debugging) and xml.Marshal for compact output (network transmission, storage). Include xml.Header for standalone XML documents.',
      'Use xml.Decoder for large XML files instead of xml.Unmarshal. Token-based streaming parsing processes documents of unlimited size with constant memory. Use DecodeElement to parse individual elements of interest.',
      'Define separate Go types for XML input and output when they differ. An API that receives XML in one format and produces it in another should not force a single struct to handle both schemas.',
      'Use ,chardata for elements that contain text content alongside attributes, like <price currency="USD">29.99</price>. Without it, the text content is lost during unmarshaling.',
      'Handle namespaces explicitly when integrating with SOAP or standards-based XML. Set the namespace URI in the XMLName tag and verify that unmarshaled elements match the expected namespace.',
      'Use ,innerxml to capture raw XML content that you want to preserve without parsing. This is useful for XML pass-through scenarios or elements whose structure is unknown at compile time.',
      'Validate XML input before processing in security-sensitive contexts. The encoding/xml decoder does not validate against DTDs or XSD schemas. Use external validation if schema compliance is required.',
    ],

    mistakes: [
      'Forgetting that XML struct tags default to child elements, not attributes. A field ID int with xml:"id" produces <id>1</id>, not id="1". Use xml:"id,attr" for attributes.',
      'Not including xml.Header when generating standalone XML documents. xml.Marshal does not include the <?xml version="1.0"?> declaration. Prepend xml.Header to the output for complete XML documents.',
      'Using json struct tags for XML and vice versa. The json and xml packages use separate tag namespaces. A field with only json:"name" will not be recognized by encoding/xml. You need both tags if a struct is used for both formats.',
      'Ignoring namespaces when parsing namespaced XML. If the XML uses xmlns attributes, elements are namespace-qualified. Without matching namespace URIs in your struct tags, elements may not be matched during unmarshaling.',
      'Trying to unmarshal XML attributes as child elements or vice versa. If the XML has <item id="1">, a struct field with xml:"id" (no ,attr) will not capture the attribute. The tag must be xml:"id,attr".',
      'Not handling self-closing elements properly. In XML, <item/> and <item></item> are equivalent. Go handles both correctly, but be aware that your output may differ in form from your input. Empty elements marshal as <item></item> by default.',
      'Using encoding/xml for HTML parsing. XML requires well-formed documents (properly closed tags, quoted attributes). HTML is often not well-formed XML. Use golang.org/x/net/html for HTML parsing instead.',
      'Forgetting that xml.Unmarshal requires a pointer. Like json.Unmarshal, you must pass a pointer: xml.Unmarshal(data, &p). Passing a non-pointer silently does nothing.',
      'Not escaping special characters in XML content manually. encoding/xml handles escaping automatically, but if you build XML strings by hand (which you should not), characters like <, >, and & must be escaped as &lt;, &gt;, and &amp;.',
      'Assuming the order of XML elements does not matter. While Go unmarshaling is order-independent, some XML schemas and consumers require elements in a specific order. Go marshaling outputs fields in struct definition order.',
    ],
  },

  'sorting': {
    explanation: `Sorting in Go has had a bit of a glow-up. The old \`sort\` package still works fine, but the newer \`slices\` package (Go 1.21+) is cleaner, faster, and generic. You'll see both in the wild.

## The Modern Way: \`slices\` (Go 1.21+)

- **\`slices.Sort\`** -- sorts any ordered type (ints, floats, strings) in ascending order
- **\`slices.SortFunc\`** -- sort with a custom comparator: \`func(a, b T) int\` (negative = a first, zero = equal, positive = b first)
- **\`slices.SortStableFunc\`** -- same but preserves order of equal elements

The comparator works beautifully with the **\`cmp.Compare\`** helper, which returns -1, 0, or 1.

## The Classic Way: \`sort\`

- **\`sort.Ints\`**, **\`sort.Strings\`**, **\`sort.Float64s\`** -- convenience functions for basic types
- **\`sort.Slice\`** -- general-purpose with a \`func(i, j int) bool\` comparator (index-based)
- **\`sort.Sort\`** -- the OG, requires implementing \`sort.Interface\` (\`Len\`, \`Less\`, \`Swap\` methods)

## Why \`slices.SortFunc\` Wins

The key difference is the comparator signature. \`sort.Slice\` gives you indices and you access elements yourself (\`s[i] < s[j]\`). \`slices.SortFunc\` gives you the actual elements (\`func(a, b T) int\`). The \`slices\` approach is type-safe, avoids index errors, and is just nicer to read and write.

## Stable vs. Unstable: Does It Matter?

Imagine sorting students by grade. Two students both got a 90. A **stable** sort keeps them in their original order (maybe alphabetical). An **unstable** sort might rearrange them however it likes. Use \`SortStableFunc\` or \`sort.SliceStable\` when the ordering of "ties" matters.

## One Important Detail

All Go sort functions work **in-place** -- they modify the original slice. If you need to keep the original, clone it first with \`slices.Clone()\` or \`copy()\`.

> Think of sorting in Go like choosing between a manual and automatic car. The \`sort\` package is the manual -- more control, more work. The \`slices\` package is the automatic -- smooth, modern, and gets you there faster.`,

    realWorld: [
      {
        title: 'API response ordering',
        description: 'REST APIs frequently return sorted results. A product listing API might sort by price, rating, or name based on a query parameter. The server fetches products from the database, then uses slices.SortFunc with a comparator based on the requested sort field. Stable sorting is important when the secondary sort order (e.g., alphabetical within the same price) needs to be preserved.',
      },
      {
        title: 'Leaderboard and ranking systems',
        description: 'Gaming and competition platforms sort player scores to generate leaderboards. This requires descending sort (highest score first), tie-breaking by secondary criteria (earlier submission wins), and often pagination. slices.SortFunc with a multi-criteria comparator handles all these requirements. The sort is performed in memory for small leaderboards or offloaded to the database for large ones.',
      },
      {
        title: 'Log aggregation and time-series ordering',
        description: 'When merging logs from multiple sources, each source provides time-ordered entries, but the merged result needs re-sorting by timestamp. sort.SliceStable preserves the original order of entries with identical timestamps. For large-scale log processing, the sort might be the bottleneck, making the choice of algorithm (stable vs unstable, the sort overhead per comparison) performance-critical.',
      },
    ],

    patterns: [
      {
        name: 'Basic sorting with the slices package (Go 1.21+)',
        code: `package main\n\nimport (\n    "cmp"\n    "fmt"\n    "slices"\n)\n\nfunc main() {\n    // Sort ordered types directly\n    nums := []int{5, 3, 8, 1, 9, 2}\n    slices.Sort(nums)\n    fmt.Println(nums) // [1 2 3 5 8 9]\n\n    strs := []string{"banana", "apple", "cherry"}\n    slices.Sort(strs)\n    fmt.Println(strs) // [apple banana cherry]\n\n    // Sort with custom comparator\n    slices.SortFunc(nums, func(a, b int) int {\n        return cmp.Compare(b, a) // descending\n    })\n    fmt.Println(nums) // [9 8 5 3 2 1]\n\n    // Check if sorted\n    fmt.Println(slices.IsSorted(strs)) // true\n\n    // Binary search (requires sorted slice)\n    idx, found := slices.BinarySearch(strs, "banana")\n    fmt.Println(idx, found) // 1 true\n}`,
        description: 'slices.Sort is the simplest way to sort in Go 1.21+. It works on any ordered type. SortFunc with cmp.Compare provides custom ordering. IsSorted checks order, and BinarySearch finds elements in sorted slices.',
      },
      {
        name: 'Classic sort package functions',
        code: `package main\n\nimport (\n    "fmt"\n    "sort"\n)\n\nfunc main() {\n    // Convenience functions for basic types\n    ints := []int{5, 3, 8, 1, 9, 2}\n    sort.Ints(ints)\n    fmt.Println(ints) // [1 2 3 5 8 9]\n\n    strs := []string{"banana", "apple", "cherry"}\n    sort.Strings(strs)\n    fmt.Println(strs) // [apple banana cherry]\n\n    floats := []float64{3.14, 1.41, 2.72}\n    sort.Float64s(floats)\n    fmt.Println(floats) // [1.41 2.72 3.14]\n\n    // sort.Slice with custom comparator\n    nums := []int{5, 3, 8, 1, 9, 2}\n    sort.Slice(nums, func(i, j int) bool {\n        return nums[i] > nums[j] // descending\n    })\n    fmt.Println(nums) // [9 8 5 3 2 1]\n\n    // Check if sorted\n    fmt.Println(sort.IntsAreSorted([]int{1, 2, 3})) // true\n\n    // Binary search\n    sorted := []int{1, 2, 3, 5, 8, 9}\n    idx := sort.SearchInts(sorted, 5)\n    fmt.Println(idx) // 3\n}`,
        description: 'The sort package provides type-specific convenience functions (Ints, Strings, Float64s) and the general sort.Slice. These predate generics and are still widely used in existing codebases. sort.Slice uses index-based comparators.',
      },
      {
        name: 'Stable sorting to preserve order of equal elements',
        code: `package main\n\nimport (\n    "cmp"\n    "fmt"\n    "slices"\n)\n\ntype Student struct {\n    Name  string\n    Grade int\n}\n\nfunc main() {\n    students := []Student{\n        {"Alice", 90},\n        {"Bob", 85},\n        {"Carol", 90},\n        {"Dave", 85},\n        {"Eve", 95},\n    }\n\n    // Stable sort preserves original order among equal elements\n    slices.SortStableFunc(students, func(a, b Student) int {\n        return cmp.Compare(b.Grade, a.Grade) // descending by grade\n    })\n\n    for _, s := range students {\n        fmt.Printf("%-6s %d\\n", s.Name, s.Grade)\n    }\n    // Eve    95\n    // Alice  90   <- Alice before Carol (original order preserved)\n    // Carol  90\n    // Bob    85   <- Bob before Dave (original order preserved)\n    // Dave   85\n}`,
        description: 'SortStableFunc preserves the relative order of elements that compare as equal. This is important when you want a primary sort (by grade) without disrupting a pre-existing secondary order (alphabetical). Unstable sort may rearrange equal elements arbitrarily.',
      },
      {
        name: 'Implementing sort.Interface (pre-generics pattern)',
        code: `package main\n\nimport (\n    "fmt"\n    "sort"\n)\n\ntype Employee struct {\n    Name   string\n    Salary int\n}\n\n// ByName implements sort.Interface for []Employee\ntype ByName []Employee\n\nfunc (a ByName) Len() int           { return len(a) }\nfunc (a ByName) Less(i, j int) bool { return a[i].Name < a[j].Name }\nfunc (a ByName) Swap(i, j int)      { a[i], a[j] = a[j], a[i] }\n\nfunc main() {\n    employees := []Employee{\n        {"Carol", 75000},\n        {"Alice", 85000},\n        {"Bob", 65000},\n    }\n\n    sort.Sort(ByName(employees))\n    for _, e := range employees {\n        fmt.Printf("%s: $%d\\n", e.Name, e.Salary)\n    }\n    // Alice: $85000\n    // Bob: $65000\n    // Carol: $75000\n\n    // Reverse sort using sort.Reverse\n    sort.Sort(sort.Reverse(ByName(employees)))\n    fmt.Println(employees[0].Name) // Carol\n}`,
        description: 'sort.Interface requires Len, Less, and Swap methods. This was the standard approach before Go 1.18 generics. While verbose, it creates named sortable types and works with sort.Reverse. Modern code prefers slices.SortFunc.',
      },
    ],

    bestPractices: [
      'Prefer slices.Sort and slices.SortFunc (Go 1.21+) over sort.Slice for new code. The slices package is generic, type-safe, avoids index-based access, and typically performs slightly better due to compile-time type specialization.',
      'Use cmp.Compare in SortFunc comparators for clean, idiomatic code. cmp.Compare(a, b) returns -1, 0, or 1, which is more readable than manual if-else chains for three-way comparison.',
      'Use stable sorting (SortStableFunc or sort.SliceStable) when the order of equal elements matters. If you sort a list by one field, stable sort preserves the original order for elements with the same value in that field.',
      'Copy the slice before sorting if you need to preserve the original order. All Go sort functions modify the slice in-place. Use slices.Clone(s) in Go 1.21+ or manual copy for earlier versions.',
      'For descending sort, reverse the comparator arguments: cmp.Compare(b, a) instead of cmp.Compare(a, b). This is cleaner than sorting ascending and then reversing the slice.',
      'Use slices.IsSorted or sort.SliceIsSorted to check if data is already sorted before performing unnecessary work. This is an O(n) check that can save an O(n log n) sort.',
      'Use slices.BinarySearch or sort.Search on sorted data for O(log n) lookup. Binary search requires the slice to be sorted; using it on unsorted data produces incorrect results.',
      'Benchmark sorting on representative data if it is on a hot path. For small slices (under 20 elements), the sorting algorithm overhead can exceed the comparison cost. For very large slices, memory allocation patterns matter.',
    ],

    mistakes: [
      'Sorting a slice and assuming the original is unchanged. All Go sort functions are in-place. If you need both sorted and unsorted versions, clone the slice first.',
      'Using sort.Slice with incorrect closure capture. The comparator func(i, j int) bool closes over the slice variable. If the slice is reassigned after creating the closure but before sorting, the closure references the wrong data.',
      'Using BinarySearch on an unsorted slice. Binary search assumes the data is sorted and returns incorrect results on unsorted data. Always sort first or verify with IsSorted.',
      'Comparing floats with < in sort comparators without handling NaN. NaN is not less than, equal to, or greater than any value. slices.Sort handles NaN correctly by placing them before other values. For sort.Slice, you may need explicit NaN checks.',
      'Using sort.Ints for descending order and expecting a parameter. sort.Ints always sorts ascending. For descending, use sort.Sort(sort.Reverse(sort.IntSlice(s))) or slices.SortFunc with a reversed comparator.',
      'Implementing sort.Interface with Off-by-one errors in Len, Less, or Swap. Returning len(a)-1 from Len or swapping wrong indices causes panics or incorrect results. The correct Len returns len(a), and Less/Swap use the indices as-is.',
      'Assuming sort.Slice is stable. sort.Slice uses an unstable algorithm (pattern-defeating quicksort). Equal elements may be reordered. Use sort.SliceStable or slices.SortStableFunc when order of equal elements matters.',
      'Using string comparison for numeric sorting. sort.Strings puts "9" after "10" because "9" > "1" lexicographically. Sort numeric strings by converting to int first, or use a natural sort comparator.',
    ],
  },

  'sorting-by-functions': {
    explanation: `This is where sorting gets fun. Real-world data almost never needs a simple "sort these numbers ascending." You need to sort users by last name *then* first name, files by extension *then* size, or alerts by severity using a custom priority. That's what function-based sorting is all about.

## The Comparator Function

With **\`slices.SortFunc\`** (Go 1.21+), you provide a function \`func(a, b T) int\`:

- **Negative** = a comes first
- **Zero** = they're equal
- **Positive** = b comes first

The **\`cmp.Compare\`** helper generates these values for any ordered type, so you almost never write the comparison logic by hand.

## Multi-Key Sorting: The Tiebreaker Chain

The real power move. Compare the primary key first; if they're equal (result is 0), compare the secondary key; still tied? Compare the tertiary key. Return the first non-zero result.

\`\`\`
if c := cmp.Compare(a.Dept, b.Dept); c != 0 { return c }
if c := cmp.Compare(a.Name, b.Name); c != 0 { return c }
return cmp.Compare(b.Salary, a.Salary) // descending!
\`\`\`

Even cleaner with **\`cmp.Or\`** (Go 1.22+), which returns the first non-zero value from a list -- turning multi-key sorts into a flat, readable list of priorities.

## The Classic Way: \`sort.Slice\`

With \`sort.Slice\`, the comparator is \`func(i, j int) bool\` -- return \`true\` if element \`i\` should come before \`j\`. Same idea, slightly more verbose since you access elements by index.

## Sorting by Derived Values

Want to sort strings by length? Structs by a computed score? Just compute the value inside your comparator. But watch out -- if the computation is expensive, the comparator runs **O(n log n)** times. Cache the results first (the "decorate-sort-undecorate" pattern) instead of recomputing every comparison.

## Reversing? Just Swap the Arguments

For descending order, flip \`a\` and \`b\`: \`cmp.Compare(b.Score, a.Score)\`. No special reverse function needed. Simple and readable.

> Custom sorting is like teaching Go your personal filing system. "First by color, then by size, and put the sparkly ones up front." The comparator function is your rule book.`,

    realWorld: [
      {
        title: 'Search results ranking',
        description: 'Search engines sort results by relevance score, then by recency for equal scores, then by popularity. This multi-key sort uses SortFunc with a comparator that chains multiple cmp.Compare calls. The comparator might also incorporate business logic like boosting premium results or penalizing flagged content, which is naturally expressed as a custom comparison function.',
      },
      {
        title: 'Task scheduling and priority queues',
        description: 'Job schedulers sort tasks by priority (critical before normal), then by creation time (oldest first within the same priority), then by estimated duration (shortest first for ties). Each key inverts the natural order differently: priority is descending (higher priority first), time is ascending (oldest first), and duration is ascending (shortest first). Function-based sorting expresses these mixed orderings naturally.',
      },
      {
        title: 'File manager directory listing',
        description: 'File managers sort directory contents with directories before files, then alphabetically within each group, with case-insensitive comparison. This requires a custom comparator that first checks the file type (directory vs file), then compares names with strings.ToLower or strings.EqualFold. Some implementations also sort dotfiles (hidden files) separately.',
      },
    ],

    patterns: [
      {
        name: 'Single-key custom sort with SortFunc',
        code: `package main\n\nimport (\n    "cmp"\n    "fmt"\n    "slices"\n    "strings"\n)\n\nfunc main() {\n    // Sort strings by length\n    words := []string{"go", "python", "c", "javascript", "rust"}\n    slices.SortFunc(words, func(a, b string) int {\n        return cmp.Compare(len(a), len(b))\n    })\n    fmt.Println(words) // [c go rust python javascript]\n\n    // Sort strings case-insensitively\n    names := []string{"bob", "Alice", "Carol", "dave"}\n    slices.SortFunc(names, func(a, b string) int {\n        return cmp.Compare(strings.ToLower(a), strings.ToLower(b))\n    })\n    fmt.Println(names) // [Alice bob Carol dave]\n\n    // Sort by absolute value\n    nums := []int{-5, 3, -1, 4, -2}\n    slices.SortFunc(nums, func(a, b int) int {\n        absA, absB := a, b\n        if absA < 0 { absA = -absA }\n        if absB < 0 { absB = -absB }\n        return cmp.Compare(absA, absB)\n    })\n    fmt.Println(nums) // [-1 -2 3 4 -5]\n}`,
        description: 'SortFunc accepts a comparator that receives the actual elements (not indices). Use cmp.Compare on the derived value you want to sort by. The function returns negative, zero, or positive to indicate ordering.',
      },
      {
        name: 'Multi-key sorting',
        code: `package main\n\nimport (\n    "cmp"\n    "fmt"\n    "slices"\n)\n\ntype Employee struct {\n    Department string\n    Name       string\n    Salary     int\n}\n\nfunc main() {\n    employees := []Employee{\n        {"Engineering", "Carol", 95000},\n        {"Sales", "Alice", 75000},\n        {"Engineering", "Alice", 90000},\n        {"Sales", "Bob", 75000},\n        {"Engineering", "Bob", 95000},\n    }\n\n    // Sort by department, then name, then salary descending\n    slices.SortFunc(employees, func(a, b Employee) int {\n        if c := cmp.Compare(a.Department, b.Department); c != 0 {\n            return c\n        }\n        if c := cmp.Compare(a.Name, b.Name); c != 0 {\n            return c\n        }\n        return cmp.Compare(b.Salary, a.Salary) // descending\n    })\n\n    for _, e := range employees {\n        fmt.Printf("%-12s %-6s $%d\\n", e.Department, e.Name, e.Salary)\n    }\n    // Engineering  Alice  $90000\n    // Engineering  Bob    $95000\n    // Engineering  Carol  $95000\n    // Sales        Alice  $75000\n    // Sales        Bob    $75000\n}`,
        description: 'Multi-key sorting checks each key in order and returns the first non-zero comparison. Primary key: department ascending. Secondary key: name ascending. Tertiary key: salary descending (note the swapped b, a arguments).',
      },
      {
        name: 'Multi-key sorting with cmp.Or (Go 1.22+)',
        code: `package main\n\nimport (\n    "cmp"\n    "fmt"\n    "slices"\n)\n\ntype Task struct {\n    Priority int\n    Name     string\n    Duration int\n}\n\nfunc main() {\n    tasks := []Task{\n        {2, "Deploy", 30},\n        {1, "Fix bug", 15},\n        {1, "Write tests", 45},\n        {2, "Code review", 20},\n        {1, "Fix bug", 10},\n    }\n\n    // cmp.Or returns the first non-zero value\n    slices.SortFunc(tasks, func(a, b Task) int {\n        return cmp.Or(\n            cmp.Compare(a.Priority, b.Priority),   // ascending priority\n            cmp.Compare(a.Name, b.Name),           // alphabetical name\n            cmp.Compare(a.Duration, b.Duration),   // shortest first\n        )\n    })\n\n    for _, t := range tasks {\n        fmt.Printf("P%d %-12s %dm\\n", t.Priority, t.Name, t.Duration)\n    }\n    // P1 Fix bug       10m\n    // P1 Fix bug       15m\n    // P1 Write tests   45m\n    // P2 Code review   20m\n    // P2 Deploy        30m\n}`,
        description: 'cmp.Or (Go 1.22+) takes multiple int values and returns the first non-zero one. This makes multi-key sort comparators concise and readable. Each cmp.Compare call represents one sort key, checked in order of priority.',
      },
      {
        name: 'Custom sort with sort.Slice (pre-generics)',
        code: `package main\n\nimport (\n    "fmt"\n    "sort"\n    "strings"\n)\n\ntype File struct {\n    Name string\n    Size int64\n    IsDir bool\n}\n\nfunc main() {\n    files := []File{\n        {"readme.md", 1024, false},\n        {"src", 0, true},\n        {"main.go", 2048, false},\n        {"docs", 0, true},\n        {"go.mod", 512, false},\n    }\n\n    // Directories first, then alphabetical\n    sort.Slice(files, func(i, j int) bool {\n        // Primary: directories before files\n        if files[i].IsDir != files[j].IsDir {\n            return files[i].IsDir // true (dir) comes before false (file)\n        }\n        // Secondary: alphabetical, case-insensitive\n        return strings.ToLower(files[i].Name) < strings.ToLower(files[j].Name)\n    })\n\n    for _, f := range files {\n        prefix := "  "\n        if f.IsDir {\n            prefix = "d "\n        }\n        fmt.Printf("%s%-12s %5d\\n", prefix, f.Name, f.Size)\n    }\n    // d docs             0\n    // d src              0\n    //   go.mod         512\n    //   main.go       2048\n    //   readme.md     1024\n}`,
        description: 'sort.Slice uses index-based comparators that close over the slice. Multi-key logic uses if-else chains. When the primary key differs, return that comparison; when equal, fall through to the secondary key. This pattern works in all Go versions.',
      },
      {
        name: 'Sorting by enum or custom priority',
        code: `package main\n\nimport (\n    "cmp"\n    "fmt"\n    "slices"\n)\n\ntype Severity int\n\nconst (\n    Critical Severity = iota\n    High\n    Medium\n    Low\n    Info\n)\n\nfunc (s Severity) String() string {\n    return [...]string{"CRITICAL", "HIGH", "MEDIUM", "LOW", "INFO"}[s]\n}\n\ntype Alert struct {\n    Severity Severity\n    Message  string\n}\n\nfunc main() {\n    alerts := []Alert{\n        {Low, "Disk usage above 80%"},\n        {Critical, "Database unreachable"},\n        {Info, "Backup completed"},\n        {High, "Memory usage above 95%"},\n        {Medium, "Response time degraded"},\n        {Critical, "API rate limit exceeded"},\n    }\n\n    // Sort by severity (most critical first), then alphabetically\n    slices.SortFunc(alerts, func(a, b Alert) int {\n        return cmp.Or(\n            cmp.Compare(a.Severity, b.Severity), // lower enum = higher priority\n            cmp.Compare(a.Message, b.Message),\n        )\n    })\n\n    for _, a := range alerts {\n        fmt.Printf("[%-8s] %s\\n", a.Severity, a.Message)\n    }\n}`,
        description: 'Enum types (integer constants with iota) have a natural sort order based on their integer values. Define the enum so that the natural order matches your desired sort order (Critical=0 is first when sorting ascending). Combine with other keys using cmp.Or.',
      },
    ],

    bestPractices: [
      'Use slices.SortFunc with cmp.Compare for new code (Go 1.21+). The generic, three-way comparison approach is more type-safe and idiomatic than sort.Slice with boolean comparators.',
      'Use cmp.Or (Go 1.22+) for multi-key sorting to make the comparator flat and readable. Each cmp.Compare call is one sort key, and cmp.Or short-circuits on the first non-zero result.',
      'For descending order on a specific key, swap the arguments to cmp.Compare: cmp.Compare(b.Score, a.Score). This is clearer than negating the result or using a separate reverse function.',
      'Cache expensive computed values used in comparators. If your comparator calls a function like computeRank(item) that is expensive, compute it once per element in a separate map or parallel slice, then sort using the cached values.',
      'Use SortStableFunc when equal elements must maintain their original relative order. This is important for multi-pass sorting (sort by secondary key first, then stable sort by primary key) and for user-facing displays where flickering order is confusing.',
      'Keep comparator functions pure and deterministic. A comparator that uses random values, reads from channels, or depends on mutable state outside the slice produces unpredictable results and may violate the sort contract.',
      'Extract complex comparators into named functions for readability and reusability. A function like compareEmployees(a, b Employee) int can be tested independently and reused across multiple sort sites.',
      'Ensure your comparator is consistent (if a < b and b < c, then a < c). An inconsistent comparator can cause infinite loops or panics in the sort algorithm. This is especially easy to get wrong with complex multi-key logic.',
      'For sorting by a string field from user input (like sort=name or sort=price), use a map or switch to select the comparator rather than building dynamic comparator logic with reflection.',
      'When sorting large slices on hot paths, benchmark SortFunc vs SortStableFunc. Stable sorting is slightly slower (O(n log n) but with a larger constant factor and more memory) than unstable sorting. Use stable only when needed.',
    ],

    mistakes: [
      'Writing inconsistent comparators where a < b and b < a can both be true. For example, comparing only the first letter of names: Compare("Alice","Amy") and Compare("Amy","Alice") might both return 0 or inconsistent values depending on implementation. The sort algorithm requires strict weak ordering.',
      'Recomputing expensive derived values in every comparator call. The comparator is called O(n log n) times, so a function that computes a hash, makes a database call, or does heavy string processing will be called thousands of times for a large sort. Precompute and cache.',
      'Forgetting that sort.Slice comparators capture the slice by reference. If you reassign the slice variable between creating the closure and calling sort.Slice, the closure still references the old variable. This is usually only a problem in complex code.',
      'Using pointer equality or address comparison as a sort key. Pointer addresses are non-deterministic and change between program runs. Sort by the pointed-to value, not the pointer itself.',
      'Mutating elements inside a comparator function. The comparator should only read elements, never modify them. Modifying elements during sorting produces undefined behavior and corrupt results.',
      'Using a separate sort for each key instead of a multi-key comparator. Sorting by name then sorting by department overwrites the name ordering. Use a single comparator that checks department first, then name, or use stable sort with multiple passes in reverse key order.',
      'Returning 0 from a comparator for elements that are not actually equal. If two elements should be ordered but your comparator returns 0 (treating them as equal), the sort algorithm may place them in any order. Ensure all intended orderings are captured.',
      'Using float comparison without handling NaN in sort.Slice comparators. NaN compared with < or > always returns false, which violates the sort contract. Use math.IsNaN checks or cmp.Compare (which handles NaN) in your comparator.',
      'Confusing the return value convention between sort.Slice (bool: true means i before j) and slices.SortFunc (int: negative means a before b). Mixing these conventions produces reversed sorts.',
      'Not testing edge cases like empty slices, single-element slices, and slices where all elements are equal. While the sort functions handle these correctly, your comparator logic might have issues with nil fields, zero-length strings, or other edge cases in the data.',
    ],
  },
};
