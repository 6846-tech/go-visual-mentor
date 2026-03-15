export default {
  'pointers': {
    explanation: `Pointers are like sharing a Google Doc link instead of emailing someone a copy. With the link, everyone edits the same document. With a copy, your changes stay local and nobody else sees them.

## What's a Pointer?

Every variable in Go lives at a specific **memory address**. A **pointer** is just a variable that holds one of those addresses instead of a direct value. Think of it as a sticky note that says "the thing you want is in locker #42."

Two operators make this work:
- \`&\` (address-of) — gives you the address: \`p := &x\`
- \`*\` (dereference) — follows the address to get the value: \`*p\` gives you back \`x\`

They're perfect inverses of each other. If \`p := &x\`, then \`*p == x\`. Always.

## Why Do Pointers Exist?

Go is a **pass-by-value** language. When you pass a variable to a function, Go copies it. For small types like \`int\` or \`bool\`, that's basically free. But for large structs, copying gets expensive — and more importantly, modifying the copy inside the function does absolutely nothing to the original.

Pointers fix both problems: passing a pointer copies only the address (8 bytes on a 64-bit machine), and dereferencing it inside the function lets you modify the original value. It's the difference between giving someone a photocopy vs. handing them the actual document.

## The nil Trap

A pointer's zero value is \`nil\`. Dereferencing a \`nil\` pointer causes a **runtime panic** — not a compile error, a full-on crash. This is probably the most common crash cause in Go programs.

> Always check for \`nil\` before dereferencing, especially when receiving pointers from functions that might return \`nil\` to mean "not found."

## No Pointer Arithmetic (And That's a Good Thing)

Coming from C? You might expect to do \`p++\` to walk through memory. Go says *nope*. You cannot add integers to pointers, subtract pointers, or cast between pointer types without the \`unsafe\` package. This kills an entire class of bugs — buffer overflows, dangling pointers, memory corruption — all gone.

The \`unsafe\` package exists for low-level wizardry, but it's strongly discouraged and not covered by Go's compatibility guarantee.

## Pointer Receivers on Methods

When you define a method with a **pointer receiver** (\`func (s *Server) Start()\`), that method can modify the receiver's fields. With a **value receiver** (\`func (s Server) Name() string\`), it works on a copy.

The convention is simple: if *any* method on a type needs a pointer receiver, give *all* methods pointer receivers for consistency. Also worth knowing: \`*T\` satisfies any interface that \`T\` satisfies, but not the other way around — you can't call a pointer-receiver method on a non-addressable value.

## Creating Pointers: &Struct{} vs new()

The \`new()\` built-in allocates memory and returns a pointer to the zero value. But idiomatic Go strongly prefers the composite literal style:

- **Preferred:** \`p := &Config{Host: "localhost", Port: 8080}\`
- **Rare:** \`p := new(Config)\`

The composite literal wins because you can set fields inline.

## Escape Analysis: Go's Safety Net

Here's something cool: returning a pointer to a local variable is perfectly safe in Go. The compiler does **escape analysis** to figure out if a variable needs to outlive its function. If it does, Go quietly moves it to the heap. Unlike C, where returning a pointer to a local is undefined behavior, Go just handles it.

> Curious what escapes? Run \`go build -gcflags="-m"\` to peek under the hood.`,

    realWorld: [
      {
        title: 'Modifying configuration in-place',
        description: 'In production services, you often pass a pointer to a configuration struct through an initialization pipeline. Each initializer function receives *Config and sets specific fields — database connection strings, timeouts, feature flags. By passing a pointer, every function modifies the same Config instance rather than working on separate copies. This pattern appears in HTTP middleware chains, dependency injection setups, and option-builder patterns where a single struct accumulates settings from multiple sources.',
      },
      {
        title: 'Optional fields in API responses',
        description: 'When marshaling JSON, Go uses pointer fields to distinguish between "field is absent" and "field is set to the zero value." A field of type *int can be nil (omitted from JSON with omitempty) or point to 0 (explicitly zero in the response). Without pointers, you cannot tell if a user set their age to 0 or simply did not provide it. This pattern is pervasive in database models, API request/response types, and configuration structs where distinguishing "not set" from "zero" matters for correctness.',
      },
    ],

    patterns: [
      {
        name: 'Basic pointer operations: address-of and dereference',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    x := 42\n    p := &x          // p is *int, holds address of x\n    fmt.Println(p)    // prints memory address, e.g. 0xc000012088\n    fmt.Println(*p)   // dereference: prints 42\n\n    *p = 100          // modify x through the pointer\n    fmt.Println(x)    // prints 100\n\n    // Pointer to a different type\n    name := "alice"\n    np := &name\n    *np = "bob"\n    fmt.Println(name) // prints "bob"\n}`,
        description: 'The & operator takes the address of a variable, producing a pointer. The * operator dereferences a pointer to access or modify the underlying value. Changes through the pointer are visible through the original variable because they share the same memory.',
      },
      {
        name: 'Passing pointers to functions for mutation',
        code: `package main\n\nimport "fmt"\n\nfunc double(n *int) {\n    *n *= 2\n}\n\nfunc failsToDouble(n int) {\n    n *= 2 // modifies local copy only\n}\n\nfunc main() {\n    value := 5\n\n    failsToDouble(value)\n    fmt.Println(value)  // still 5 — passed by value\n\n    double(&value)\n    fmt.Println(value)  // now 10 — modified via pointer\n}`,
        description: 'Since Go is pass-by-value, passing an int copies it. The function modifies the copy, leaving the original unchanged. Passing a pointer (*int) lets the function modify the original value. This is the fundamental reason pointers exist in Go.',
      },
      {
        name: 'Pointer receivers vs value receivers on methods',
        code: `package main\n\nimport "fmt"\n\ntype Counter struct {\n    count int\n}\n\n// Pointer receiver: can modify the receiver\nfunc (c *Counter) Increment() {\n    c.count++\n}\n\n// Value receiver: operates on a copy\nfunc (c Counter) Value() int {\n    return c.count\n}\n\nfunc main() {\n    c := Counter{count: 0}\n    c.Increment() // Go automatically takes &c\n    c.Increment()\n    fmt.Println(c.Value()) // 2\n}`,
        description: 'Pointer receivers let methods modify the struct they are called on. Value receivers work on a copy. Go automatically takes the address when calling a pointer-receiver method on a value, so c.Increment() works even though c is not a pointer. The convention is to use pointer receivers consistently across all methods of a type if any method needs one.',
      },
      {
        name: 'Nil pointer checking and safe access',
        code: `package main\n\nimport "fmt"\n\ntype User struct {\n    Name string\n}\n\nfunc findUser(id int) *User {\n    if id == 1 {\n        return &User{Name: "Alice"}\n    }\n    return nil // not found\n}\n\nfunc main() {\n    u := findUser(2)\n\n    // WRONG: this panics if u is nil\n    // fmt.Println(u.Name)\n\n    // CORRECT: check nil first\n    if u != nil {\n        fmt.Println(u.Name)\n    } else {\n        fmt.Println("user not found")\n    }\n}`,
        description: 'Functions commonly return nil pointers to signal "not found" or "no result." Always check for nil before dereferencing. A nil pointer dereference causes a runtime panic that crashes your program. This check-then-use pattern is fundamental to safe Go code.',
      },
      {
        name: 'Pointer to struct with composite literal (idiomatic allocation)',
        code: `package main\n\nimport "fmt"\n\ntype Config struct {\n    Host    string\n    Port    int\n    Verbose bool\n}\n\nfunc defaultConfig() *Config {\n    return &Config{\n        Host:    "localhost",\n        Port:    8080,\n        Verbose: false,\n    }\n}\n\nfunc main() {\n    cfg := defaultConfig()\n    cfg.Port = 9090\n    fmt.Printf("%+v\\n\", cfg) // &{Host:localhost Port:9090 Verbose:false}\n\n    // Using new() — less common but valid\n    cfg2 := new(Config)      // all fields zero-valued\n    cfg2.Host = \"0.0.0.0\"\n    fmt.Printf(\"%+v\\n\", cfg2)\n}`,
        description: 'Returning &Config{...} from a function is safe in Go — escape analysis moves the struct to the heap automatically. This is the idiomatic way to create and return pointers to structs. The new() built-in works but is less expressive since you cannot set fields inline.',
      },
      {
        name: 'Pointers and interfaces: addressability matters',
        code: `package main\n\nimport "fmt"\n\ntype Sizer interface {\n    Size() int\n}\n\ntype File struct {\n    bytes int\n}\n\n// Pointer receiver method\nfunc (f *File) Size() int {\n    return f.bytes\n}\n\nfunc printSize(s Sizer) {\n    fmt.Println(s.Size())\n}\n\nfunc main() {\n    f := &File{bytes: 1024}\n    printSize(f) // works: *File implements Sizer\n\n    // This would NOT compile:\n    // g := File{bytes: 512}\n    // printSize(g) // File does not implement Sizer\n    //              // (Size method has pointer receiver)\n}`,
        description: 'When a method has a pointer receiver, only *T (not T) satisfies the interface. This is because Go cannot always take the address of a value — for example, values returned from functions or stored in maps are not addressable. This compile-time check prevents subtle bugs.',
      },
      {
        name: 'Optional fields with pointer types for JSON',
        code: `package main\n\nimport (\n    "encoding/json"\n    "fmt"\n)\n\ntype UpdateRequest struct {\n    Name  *string \`json:\"name,omitempty\"\`\n    Age   *int    \`json:\"age,omitempty\"\`\n    Email *string \`json:\"email,omitempty\"\`\n}\n\nfunc main() {\n    // Only updating name, leaving other fields unchanged\n    name := \"Bob\"\n    req := UpdateRequest{Name: &name}\n\n    data, _ := json.Marshal(req)\n    fmt.Println(string(data)) // {\"name\":\"Bob\"}\n\n    // Setting age to 0 explicitly (not omitted)\n    age := 0\n    req2 := UpdateRequest{Age: &age}\n    data2, _ := json.Marshal(req2)\n    fmt.Println(string(data2)) // {\"age\":0}\n}`,
        description: 'Pointer fields in JSON structs let you distinguish "field not provided" (nil, omitted) from "field set to zero value" (pointing to 0, "", or false). This is essential for PATCH-style API endpoints where you only update the fields the client sends.',
      },
    ],

    bestPractices: [
      'Use pointer receivers on methods when the method needs to modify the receiver, when the struct is large enough that copying is expensive, or when consistency with other methods on the type requires it. If any method has a pointer receiver, give all methods pointer receivers.',
      'Always check for nil before dereferencing a pointer. Functions that return pointers should document whether they can return nil, and callers should guard against it. A nil pointer dereference is a runtime panic with no recovery unless you explicitly use recover().',
      'Prefer returning a pointer to a struct from constructor functions (func NewServer() *Server) rather than returning the struct by value. This avoids copying large structs and makes it clear that the returned value has identity (it is a specific instance, not a disposable copy).',
      'Do not use pointers for small, immutable types like int, bool, or small structs with only a few fields. The overhead of heap allocation and garbage collection pressure outweighs any benefit of avoiding a copy. Pass small values by value.',
      'Use the &Struct{} composite literal syntax rather than new(Struct). The composite literal lets you initialize fields inline and is the overwhelmingly preferred idiom in Go codebases. Reserve new() for the rare case where you need a pointer to a zero-valued basic type.',
      'Be aware of escape analysis. Returning a pointer to a local variable is safe because Go moves it to the heap, but excessive heap allocations increase garbage collection pressure. Use go build -gcflags="-m" to see what escapes and optimize hot paths.',
      'Never store pointers to loop variables from a for-range loop without copying the value first. Before Go 1.22, the loop variable was reused across iterations, so all pointers would point to the last value. Go 1.22 fixed this by making each iteration create a new variable, but be aware of it when reading older code.',
      'When designing APIs, prefer returning (value, error) over (*value, error) for small result types. A pointer return implies the caller must handle nil, which adds complexity. Reserve pointer returns for large structs or when nil is a meaningful distinct state.',
      'Avoid double pointers (**T) in application code. They are occasionally needed for low-level operations (like atomic.CompareAndSwapPointer) but almost never in business logic. A double pointer usually signals a design that should be restructured.',
      'Use the unsafe package only as a last resort for interfacing with C code or implementing performance-critical data structures. Code using unsafe is not protected by Go compatibility guarantees and can break between Go versions. Always document why unsafe is necessary.',
    ],

    mistakes: [
      'Dereferencing a nil pointer without checking — this is the most common runtime panic in Go. If a function returns *User and the user was not found, calling user.Name immediately panics. Always guard with if user != nil before accessing fields.',
      'Expecting pass-by-value to modify the original — new Go programmers write func update(cfg Config) and are surprised that the caller\'s Config is unchanged. If you need to modify the argument, pass *Config. If you only read it and it is small, passing by value is fine and communicates immutability.',
      'Mixing pointer and value receivers inconsistently on the same type — this causes confusion about which methods modify the receiver and can prevent the type from satisfying interfaces. Pick one receiver type (usually pointer) and use it for all methods on the type.',
      'Taking the address of a map value — you cannot write p := &myMap["key"] because map values are not addressable. Maps may relocate their internal storage during growth, so Go prevents you from holding a pointer that could become invalid. Copy the value out, modify it, and put it back.',
      'Storing pointers to loop variables in pre-Go 1.22 code — in a loop like for _, v := range items, the variable v was reused each iteration. Storing &v gave every pointer the same address pointing to the last value. The fix was v := v (a copy) inside the loop. Go 1.22+ creates a new variable per iteration, but this bug persists in older codebases.',
      'Using pointers everywhere "for performance" — over-using pointers can actually hurt performance by increasing heap allocations and GC pressure. Small structs (under ~64 bytes) are often cheaper to copy than to allocate on the heap. Profile before optimizing with pointers.',
      'Assuming new(T) and &T{} are different — they produce the same result: a pointer to a zero-valued T. The only difference is syntax. Using both interchangeably in the same codebase creates inconsistency. Prefer &T{} because it allows inline field initialization.',
      'Comparing pointers when you mean to compare values — p1 == p2 checks if two pointers point to the same address, not whether the values they point to are equal. To compare the underlying values, dereference first: *p1 == *p2. This is especially tricky with *string fields.',
      'Returning a pointer to an interface value — an interface in Go is already a reference type internally (it holds a pointer to the value and a pointer to the type). Returning *io.Reader is almost always wrong and creates a double indirection. Return the interface directly.',
      'Forgetting that slice, map, and channel types already contain internal pointers — passing a slice to a function already lets the function modify the underlying array elements. You do not need *[]int to modify slice contents. You only need a pointer to a slice if the function needs to reslice (change length/capacity) the caller\'s slice variable.',
    ],
  },

  'strings-and-runes': {
    explanation: `Strings in Go look simple on the surface, but they're hiding a whole world of Unicode complexity underneath. Understanding the difference between bytes and characters will save you from some truly head-scratching bugs.

## Under the Hood

A Go **string** is just an immutable sequence of bytes — internally it's a tiny struct with a pointer to the byte data and a length. That's it. Only 16 bytes get copied when you pass a string around, no matter how long the content is. And because strings are immutable, multiple goroutines can share them without any locking.

## The Bytes vs. Characters Trap

Go source files are always **UTF-8** encoded, and string literals inherit that encoding. For ASCII text, everything feels intuitive — one character, one byte. But for non-ASCII characters (Chinese, emoji, accented letters), a single visible character can be 2 to 4 bytes.

Here's the gotcha: \`len()\` counts **bytes**, not characters. So \`len("Hello")\` is 5, but \`len("世界")\` is 6, even though it's only 2 characters. This trips up almost every Go beginner at least once.

> To count actual characters, use \`utf8.RuneCountInString()\`. Burn this into your brain.

## What's a Rune?

A **rune** is Go's alias for \`int32\`, and it represents a single Unicode code point. The distinction is fundamental:
- **Bytes** (\`uint8\`) — raw data, what \`s[i]\` gives you
- **Runes** (\`int32\`) — characters, what \`for i, r := range s\` gives you

When you \`range\` over a string, Go automatically decodes the UTF-8 for you and hands you runes, advancing the index by the right number of bytes. It's one of those small design choices that makes Go really pleasant to work with.

## Strings Are Immutable (No, Really)

You cannot modify a string in place. \`s[0] = 'H'\` won't even compile. To change characters, you need to:
1. Convert to \`[]byte\` (for byte-level changes) or \`[]rune\` (for character-level changes)
2. Make your modifications
3. Convert back to \`string\`

Each conversion copies the data — that's the price of immutability. If you're building strings piece by piece, use \`strings.Builder\` to avoid an avalanche of allocations.

## Conversions and Copies

\`[]byte(s)\` copies the string into a mutable byte slice. \`string(b)\` copies the byte slice into a new immutable string. These copies are *necessary* — if they were free, you could mutate an "immutable" string through the byte slice, and the whole safety guarantee falls apart.

> The compiler is smart enough to skip the copy in certain patterns, like using \`string(b)\` directly in a map lookup or comparison.

## The Unicode Toolbox

Go gives you two packages for Unicode work:
- **\`unicode/utf8\`** — functions for UTF-8 encoding: \`RuneCountInString()\`, \`DecodeRuneInString()\`, \`ValidString()\`
- **\`unicode\`** — character classification: \`IsLetter()\`, \`IsDigit()\`, \`ToUpper()\` — all work correctly across the full Unicode range, unlike hacky ASCII byte checks

## Raw Strings: Your Regex Best Friend

Wrap a string in backticks instead of double quotes and you get a **raw string literal**. No escape sequences are processed — backslashes are just backslashes. This is a lifesaver for regular expressions, SQL queries, file paths, and JSON templates. The only catch: raw strings can't contain backtick characters.

## String Comparison

The \`==\` operator compares strings **by content**, not by pointer. Two strings with the same bytes are always equal, no matter how they were created. For case-insensitive comparison, use \`strings.EqualFold()\` — it handles Unicode correctly and doesn't allocate. For locale-aware sorting, reach for \`golang.org/x/text/collate\`.`,

    realWorld: [
      {
        title: 'Processing internationalized user input',
        description: 'A web application accepting user input in multiple languages (Chinese, Arabic, emoji) must correctly handle multi-byte characters. Truncating a string by byte count (s[:100]) can cut a UTF-8 character in half, producing invalid text. Instead, convert to []rune, truncate by rune count, and convert back. Similarly, counting "characters" for input validation (like a 280-character tweet limit) must use utf8.RuneCountInString(), not len(). Production systems also need to handle grapheme clusters — some visible characters like flag emoji are composed of multiple runes.',
      },
      {
        title: 'High-performance log processing',
        description: 'Log processing pipelines handle millions of lines per second. Each line is a string that must be parsed, filtered, and possibly transformed. Using strings.Builder instead of concatenation, avoiding unnecessary []byte conversions, and using strings.Index for searching instead of regexp for simple patterns are critical optimizations. The strings.NewReader type lets you wrap a string as an io.Reader without copying, which is useful for feeding string data into parsers or decoders that expect a reader interface.',
      },
    ],

    patterns: [
      {
        name: 'Bytes vs runes: the fundamental distinction',
        code: `package main\n\nimport (\n    "fmt"\n    "unicode/utf8"\n)\n\nfunc main() {\n    s := \"Hello, \u4e16\u754c\" // \"Hello, World\" in Chinese\n\n    fmt.Println(\"byte length:\", len(s))                        // 13\n    fmt.Println(\"rune count:\", utf8.RuneCountInString(s))      // 9\n\n    // Indexing gives bytes\n    fmt.Printf(\"byte at 0: %c (%d)\\n\", s[0], s[0])  // H (72)\n    fmt.Printf(\"byte at 7: %x\\n\", s[7])               // e4 (first byte of \u4e16)\n\n    // Ranging gives runes with correct byte indices\n    for i, r := range s {\n        fmt.Printf(\"index %2d: %c (U+%04X, %d bytes)\\n\",\n            i, r, r, utf8.RuneLen(r))\n    }\n}`,
        description: 'This pattern illustrates the core distinction: len() counts bytes, range iterates runes. For the Chinese characters, each rune is 3 bytes in UTF-8. Indexing with s[i] gives a raw byte, while ranging with for i, r := range s decodes UTF-8 and gives runes. The index i jumps by the byte width of each rune.',
      },
      {
        name: 'Safe string truncation by rune count',
        code: `package main\n\nimport "fmt"\n\n// TruncateRunes truncates a string to at most n runes,\n// appending \"...\" if truncation occurred.\nfunc TruncateRunes(s string, n int) string {\n    runes := []rune(s)\n    if len(runes) <= n {\n        return s\n    }\n    return string(runes[:n]) + \"...\"\n}\n\nfunc main() {\n    text := \"\u3053\u3093\u306b\u3061\u306f\u4e16\u754c\" // 7 Japanese/Chinese chars\n    fmt.Println(TruncateRunes(text, 5))     // \u3053\u3093\u306b\u3061\u306f...\n    fmt.Println(TruncateRunes(\"Hello\", 10)) // Hello (no truncation)\n}`,
        description: 'Truncating strings by byte count with s[:n] can split multi-byte characters, producing invalid UTF-8. Convert to []rune first, truncate by rune count, then convert back. This is essential for any user-facing text truncation in internationalized applications.',
      },
      {
        name: 'String immutability and byte slice conversion',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n    s := \"hello\"\n    // s[0] = 'H'  // COMPILE ERROR: strings are immutable\n\n    // Convert to []byte, modify, convert back\n    b := []byte(s)     // copies string content into byte slice\n    b[0] = 'H'\n    s2 := string(b)    // copies byte slice into new string\n\n    fmt.Println(s)     // \"hello\" (original unchanged)\n    fmt.Println(s2)    // \"Hello\" (new string)\n\n    // []rune conversion for character-level modification\n    r := []rune(\"\u0413\u043e\")\n    r[0] = '\u0413' // already correct, but demonstrates rune modification\n    fmt.Println(string(r))\n}`,
        description: 'Strings cannot be modified in place. To change characters, convert to a mutable type ([]byte for ASCII, []rune for Unicode), modify, and convert back. Each conversion allocates and copies. The original string is always unchanged, which is the safety guarantee of immutability.',
      },
      {
        name: 'Efficient string building with strings.Builder',
        code: `package main\n\nimport (\n    "fmt"\n    "strings"\n)\n\n// BAD: O(n^2) — each + creates a new string\nfunc buildSlow(words []string) string {\n    result := \"\"\n    for _, w := range words {\n        result += w + \" \"\n    }\n    return result\n}\n\n// GOOD: O(n) — writes into a growing buffer\nfunc buildFast(words []string) string {\n    var sb strings.Builder\n    for i, w := range words {\n        if i > 0 {\n            sb.WriteByte(' ')\n        }\n        sb.WriteString(w)\n    }\n    return sb.String()\n}\n\nfunc main() {\n    words := []string{\"Go\", \"strings\", \"are\", \"immutable\"}\n    fmt.Println(buildFast(words))\n}`,
        description: 'String concatenation with + in a loop is O(n^2) because each concatenation allocates a new string. strings.Builder uses an internal byte slice that grows efficiently (like append), giving O(n) performance. Always use strings.Builder when constructing strings from many pieces.',
      },
      {
        name: 'Iterating strings: three approaches',
        code: `package main\n\nimport (\n    "fmt"\n    "unicode/utf8"\n)\n\nfunc main() {\n    s := \"Go\u8a00\u8a9e\" // \"Go language\" in Japanese\n\n    // 1. By byte index (raw bytes)\n    fmt.Println(\"--- bytes ---\")\n    for i := 0; i < len(s); i++ {\n        fmt.Printf(\"%d: 0x%02x\\n\", i, s[i])\n    }\n\n    // 2. By rune using range (idiomatic)\n    fmt.Println(\"--- range runes ---\")\n    for i, r := range s {\n        fmt.Printf(\"byte %d: %c (U+%04X)\\n\", i, r, r)\n    }\n\n    // 3. Manual UTF-8 decoding\n    fmt.Println(\"--- manual decode ---\")\n    for i := 0; i < len(s); {\n        r, size := utf8.DecodeRuneInString(s[i:])\n        fmt.Printf(\"byte %d: %c (%d bytes)\\n\", i, r, size)\n        i += size\n    }\n}`,
        description: 'Three ways to iterate strings: byte-by-byte with a C-style loop (rare, for binary protocols), rune-by-rune with range (idiomatic, handles multi-byte characters automatically), and manual decoding with utf8.DecodeRuneInString (when you need the byte width of each rune). The range approach is correct for almost all text processing.',
      },
      {
        name: 'Common string operations from the strings package',
        code: `package main\n\nimport (\n    "fmt"\n    "strings"\n)\n\nfunc main() {\n    s := \"  Hello, Gopher!  \"\n\n    // Trimming\n    fmt.Println(strings.TrimSpace(s))          // \"Hello, Gopher!\"\n    fmt.Println(strings.Trim(\"***hi***\", \"*\")) // \"hi\"\n\n    // Searching\n    fmt.Println(strings.Contains(s, \"Gopher\"))    // true\n    fmt.Println(strings.HasPrefix(s, \"  Hello\"))   // true\n    fmt.Println(strings.Index(s, \"Gopher\"))        // 9\n\n    // Splitting and joining\n    parts := strings.Split(\"a,b,c\", \",\")\n    fmt.Println(parts)                        // [a b c]\n    fmt.Println(strings.Join(parts, \" | \"))   // a | b | c\n\n    // Replacing\n    fmt.Println(strings.ReplaceAll(\"foo bar foo\", \"foo\", \"baz\")) // baz bar baz\n\n    // Case conversion\n    fmt.Println(strings.ToUpper(\"hello\"))  // HELLO\n    fmt.Println(strings.ToLower(\"HELLO\"))  // hello\n    fmt.Println(strings.EqualFold(\"Go\", \"go\")) // true (case-insensitive)\n}`,
        description: 'The strings package provides all common string operations. Use strings.EqualFold for case-insensitive comparison instead of lowering both strings (which allocates). Use strings.Contains/HasPrefix/HasSuffix for searching. Use strings.Fields(s) to split on whitespace (handles multiple spaces correctly, unlike Split).',
      },
      {
        name: 'Strings as io.Reader with strings.NewReader',
        code: `package main\n\nimport (\n    "encoding/json"\n    "fmt"\n    "strings"\n)\n\ntype Config struct {\n    Host string \`json:\"host\"\`\n    Port int    \`json:\"port\"\`\n}\n\nfunc main() {\n    jsonStr := \`{\"host\": \"localhost\", \"port\": 8080}\`\n\n    // strings.NewReader wraps a string as an io.Reader\n    // No copying — it reads directly from the string\n    reader := strings.NewReader(jsonStr)\n\n    var cfg Config\n    if err := json.NewDecoder(reader).Decode(&cfg); err != nil {\n        fmt.Println(\"decode error:\", err)\n        return\n    }\n    fmt.Printf(\"%+v\\n\", cfg) // {Host:localhost Port:8080}\n}`,
        description: 'strings.NewReader creates an io.Reader from a string without copying the data. This is useful for feeding string content into any function that expects a reader — JSON decoders, XML parsers, HTTP request bodies in tests, or any streaming interface. It is more efficient than converting to []byte and wrapping in bytes.NewReader.',
      },
      {
        name: 'Working with the unicode package for character classification',
        code: `package main\n\nimport (\n    "fmt"\n    "unicode"\n)\n\nfunc categorize(r rune) string {\n    switch {\n    case unicode.IsLetter(r):\n        return \"letter\"\n    case unicode.IsDigit(r):\n        return \"digit\"\n    case unicode.IsSpace(r):\n        return \"space\"\n    case unicode.IsPunct(r):\n        return \"punctuation\"\n    default:\n        return \"other\"\n    }\n}\n\nfunc main() {\n    text := \"Go 1.22! \u4f60\u597d\"\n    for _, r := range text {\n        fmt.Printf(\"%c -> %s\\n\", r, categorize(r))\n    }\n}`,
        description: 'The unicode package provides Unicode-aware character classification. Unlike byte-level checks (r >= \'a\' && r <= \'z\'), these functions work correctly with the full Unicode range. unicode.IsLetter recognizes letters from all scripts, not just ASCII. Use these in validators, parsers, and tokenizers that handle international text.',
      },
    ],

    bestPractices: [
      'Use range to iterate over strings when you care about characters (runes), not bytes. The range loop automatically handles multi-byte UTF-8 decoding and advances the index correctly. A C-style for loop with s[i] should only be used for byte-level operations like binary protocol parsing.',
      'Use utf8.RuneCountInString() to count characters, not len(). The len() function returns the byte count, which differs from the character count for any non-ASCII text. This distinction matters for input validation, text truncation, and UI display width calculations.',
      'Use strings.Builder for constructing strings in loops. String concatenation with + creates a new string and copies all previous content each time, making it O(n^2). strings.Builder uses an internal buffer with amortized O(1) appends, giving O(n) total performance.',
      'Prefer strings.NewReader over []byte conversion when you need an io.Reader from a string. NewReader reads directly from the string without copying, while []byte(s) allocates and copies the entire string content.',
      'Use strings.EqualFold(a, b) for case-insensitive comparison instead of strings.ToLower(a) == strings.ToLower(b). EqualFold is more efficient because it compares rune by rune without allocating new strings, and it handles Unicode case folding correctly.',
      'Use raw string literals (backticks) for regular expressions, SQL queries, JSON templates, and file paths. This avoids double-escaping and makes the content readable. Remember that raw strings cannot contain backtick characters.',
      'Convert between string and []byte only when necessary, as each conversion copies the data. If you need to perform multiple byte-level operations, convert once to []byte, do all the work, and convert back once. Avoid converting back and forth in a loop.',
      'Use strings.Fields(s) instead of strings.Split(s, " ") to split on whitespace. Fields handles multiple consecutive spaces, leading/trailing spaces, and different whitespace characters (tabs, newlines) correctly, while Split produces empty strings for consecutive delimiters.',
      'Be aware that string comparison with == is a content comparison, not a reference comparison. Two strings with the same content are always equal regardless of how they were created. This makes strings safe to use as map keys.',
      'When validating UTF-8 input from external sources (network, files, user input), use utf8.ValidString() or utf8.Valid(). Invalid UTF-8 sequences can cause unexpected behavior in text processing. The range loop replaces invalid bytes with the Unicode replacement character U+FFFD, which can silently corrupt data.',
      'For high-performance string searching, use strings.Index or strings.Contains for simple substring checks instead of compiled regular expressions. The strings package uses optimized algorithms (Rabin-Karp) that are significantly faster than regexp for literal pattern matching.',
    ],

    mistakes: [
      'Using len() to count characters in a string — len("cafe\\u0301") returns the byte count (6), not the visible character count (5 runes, or even 4 grapheme clusters since e\\u0301 renders as one accented e). Use utf8.RuneCountInString() for rune count. For true visual character count, you need the golang.org/x/text/unicode/norm package for grapheme cluster segmentation.',
      'Truncating strings by byte index with s[:n] — this can slice through the middle of a multi-byte UTF-8 character, producing invalid UTF-8 output. For example, s := "\u4e16\u754c"; s[:1] gives a single byte of a 3-byte character, resulting in garbage. Always truncate by rune count using []rune conversion.',
      'Modifying strings in place — writing s[0] = \'H\' does not compile because strings are immutable. You must convert to []byte or []rune, modify, and convert back. New Go programmers coming from Python or JavaScript expect string mutation to work.',
      'Building strings with + in a loop — each concatenation allocates a new string, copies all existing content plus the new part. For n iterations with average string length m, this is O(n*m) total allocations and O(n^2 * m) total bytes copied. Use strings.Builder which pre-allocates and grows efficiently.',
      'Comparing byte values for case-insensitive matching — writing s[i] >= \'A\' && s[i] <= \'Z\' only works for ASCII. For Unicode text, use unicode.ToLower(r) or strings.EqualFold(). German sharp s (\u00df) uppercases to "SS", Turkish dotless i (\u0131) has special casing rules, and many scripts have no concept of case at all.',
      'Assuming one rune equals one visible character — some visible characters are composed of multiple runes. Flag emoji like a flag use two regional indicator runes. Accented characters can be a base letter plus combining diacritical marks (e + \\u0301 = e with accent). Even utf8.RuneCountInString() does not give you the "visible character" count for these cases.',
      'Using string(n) where n is an integer — string(65) does not produce "65", it produces "A" (the character with Unicode code point 65). To convert an integer to its string representation, use strconv.Itoa(65) or fmt.Sprintf("%d", 65). The Go vet tool warns about this common mistake.',
      'Ignoring the second return value of utf8.DecodeRuneInString — when decoding fails (invalid UTF-8), it returns (utf8.RuneError, 1). If you do not check for RuneError, you will process replacement characters silently. Always validate input from untrusted sources with utf8.ValidString() first.',
      'Converting large strings to []rune for a single operation — []rune(s) allocates a new slice with one int32 per character. For a 1MB ASCII string, this creates a 4MB rune slice. If you only need the first few characters, use utf8.DecodeRuneInString() in a loop instead of converting the entire string.',
      'Using strings.Split and expecting no empty strings — strings.Split("a,,b", ",") returns ["a", "", "b"]. The empty string between consecutive delimiters surprises many developers. If you want to skip empty parts, iterate the result and filter, or use strings.FieldsFunc with a custom separator function.',
    ],
  },
};
