/**
 * Go Language — All 79 Topic Definitions
 *
 * Each topic has: title, difficulty (1-3), analogy, keyInsight, code, interactive (viz key).
 * The `interactive` field maps to a component in the visualization registry.
 *
 * TO ADD A NEW TOPIC:
 *   1. Add entry here with a unique kebab-case key
 *   2. Add the key to the appropriate category in categories.js
 *   3. Create a visualization component and register it in visualizations/registry.js
 */

const TOPICS = {
  // ═══════════════════════════════════════════════════════════════
  // BASICS
  // ═══════════════════════════════════════════════════════════════
  'hello-world': {
    title: 'Hello World', difficulty: 1,
    analogy: "Your first words in a new language. Every Go program needs a 'package main' declaration (like saying which book this chapter belongs to) and a 'func main()' (the front door of your program).",
    keyInsight: 'Every executable Go program starts with package main and func main(). The fmt package provides formatted I/O functions.',
    code: `package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("hello world")\n}`,
    interactive: 'flow',
  },
  'values': {
    title: 'Values', difficulty: 1,
    analogy: "Go has basic building blocks like LEGO bricks — strings (text), integers (whole numbers), floats (decimals), and booleans (true/false). Everything is built from these.",
    keyInsight: "Go's basic value types: strings, integers, floats, booleans. String concatenation uses +, and standard boolean operators work as expected.",
    code: `package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("go" + "lang")  // string\n    fmt.Println("1+1 =", 1+1)   // int\n    fmt.Println("7.0/3.0 =", 7.0/3.0) // float\n    fmt.Println(true && false)   // bool\n    fmt.Println(true || false)\n    fmt.Println(!true)\n}`,
    interactive: 'values',
  },
  'variables': {
    title: 'Variables', difficulty: 1,
    analogy: "Variables are labeled boxes. 'var' is like carefully labeling a box with its type. ':=' is the quick sticky-note shorthand — Go figures out what type belongs inside from what you put in.",
    keyInsight: 'Go has explicit (var x int = 5) and inferred (:=) declarations. Uninitialized variables get zero values: 0, "", false, nil.',
    code: `package main\n\nimport "fmt"\n\nfunc main() {\n    var a = "initial"\n    var b, c int = 1, 2\n    var d = true\n    var e int    // zero-value: 0\n    f := "apple" // shorthand\n    fmt.Println(a, b, c, d, e, f)\n}`,
    interactive: 'variables',
  },
  'constants': {
    title: 'Constants', difficulty: 1,
    analogy: "Constants are values carved in stone — once set, they can never change. Unlike variables (whiteboards you can erase), constants are permanent engravings.",
    keyInsight: 'const declares immutable values. Go constants can be untyped, letting them work flexibly across numeric contexts without explicit casting.',
    code: `package main\n\nimport (\n    "fmt"\n    "math"\n)\n\nconst s string = "constant"\n\nfunc main() {\n    const n = 500000000\n    const d = 3e20 / n\n    fmt.Println(int64(d))\n    fmt.Println(math.Sin(n))\n}`,
    interactive: 'constants',
  },

  // ═══════════════════════════════════════════════════════════════
  // CONTROL FLOW
  // ═══════════════════════════════════════════════════════════════
  'for': {
    title: 'For Loops', difficulty: 1,
    analogy: "Go only has one loop keyword: 'for'. It's a Swiss Army knife — classic 3-part loop, while-style condition loop, or infinite loop. One tool, three modes.",
    keyInsight: "for is Go's ONLY looping construct. No while or do-while. The three forms: for init; cond; post {}, for cond {}, for {} (infinite).",
    code: `package main\n\nimport "fmt"\n\nfunc main() {\n    // Classic 3-part\n    for i := 0; i < 3; i++ {\n        fmt.Println(i)\n    }\n    // While-style\n    n := 1\n    for n < 5 {\n        n *= 2\n    }\n    fmt.Println(n)\n    // Infinite + break\n    for {\n        fmt.Println("loop")\n        break\n    }\n}`,
    interactive: 'forLoop',
  },
  'if-else': {
    title: 'If / Else', difficulty: 1,
    analogy: "A fork in the road — check a condition, go left or right. Go's special twist: you can declare a variable inside the if statement, scoped only to that block (like a temporary toll booth pass).",
    keyInsight: 'No parentheses needed around conditions. An init statement before the condition is scoped to the if/else blocks.',
    code: `package main\n\nimport "fmt"\n\nfunc main() {\n    if 7%2 == 0 {\n        fmt.Println("7 is even")\n    } else {\n        fmt.Println("7 is odd")\n    }\n    // With init statement\n    if num := 9; num < 0 {\n        fmt.Println(num, "is negative")\n    } else {\n        fmt.Println(num, "is positive")\n    }\n}`,
    interactive: 'ifElse',
  },
  'switch': {
    title: 'Switch', difficulty: 1,
    analogy: "A mail sorting machine — letters come in, get routed to the right slot based on their label. Unlike C, Go's switch breaks automatically — no accidental fall-through.",
    keyInsight: "Go switch auto-breaks each case. Can switch without expression (clean if/else chains). Type switches inspect interface types.",
    code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    i := 2\n    switch i {\n    case 1:\n        fmt.Println("one")\n    case 2:\n        fmt.Println("two")\n    case 3:\n        fmt.Println("three")\n    }\n    // Expressionless switch\n    t := time.Now()\n    switch {\n    case t.Hour() < 12:\n        fmt.Println("before noon")\n    default:\n        fmt.Println("after noon")\n    }\n}`,
    interactive: 'switch',
  },

  // ═══════════════════════════════════════════════════════════════
  // DATA STRUCTURES
  // ═══════════════════════════════════════════════════════════════
  'arrays': {
    title: 'Arrays', difficulty: 1,
    analogy: "A fixed row of lockers — you choose how many lockers when you build, and that number can never change. Each locker is numbered starting from 0.",
    keyInsight: "Arrays have a FIXED size that is part of their type — [5]int ≠ [4]int. Use slices for dynamically-sized collections.",
    code: `package main\n\nimport "fmt"\n\nfunc main() {\n    var a [5]int\n    a[4] = 100\n    fmt.Println(a)      // [0 0 0 0 100]\n    fmt.Println(len(a)) // 5\n\n    b := [5]int{1, 2, 3, 4, 5}\n    fmt.Println(b)\n\n    var twoD [2][3]int\n    for i := 0; i < 2; i++ {\n        for j := 0; j < 3; j++ {\n            twoD[i][j] = i + j\n        }\n    }\n    fmt.Println(twoD)\n}`,
    interactive: 'array',
  },
  'slices': {
    title: 'Slices', difficulty: 2,
    analogy: "If arrays are fixed lockers, slices are an elastic accordion folder — they grow as needed. Under the hood, a slice is a window into an array with three parts: a pointer (where to look), length (how many items), and capacity (how much room).",
    keyInsight: 'Slices are dynamic views over arrays. Three components: pointer, length, capacity. append() may allocate a new underlying array when capacity is exceeded.',
    code: `package main\n\nimport "fmt"\n\nfunc main() {\n    s := make([]string, 3)\n    s[0] = "a"\n    s[1] = "b"\n    s[2] = "c"\n    s = append(s, "d")\n    fmt.Println(s) // [a b c d]\n\n    c := make([]string, len(s))\n    copy(c, s)\n\n    l := s[2:4]\n    fmt.Println(l) // [c d]\n}`,
    interactive: 'slice',
  },
  'maps': {
    title: 'Maps', difficulty: 2,
    analogy: "A dictionary or phone book — look up a word (key) to find its definition (value). Instant lookup by key instead of searching one by one.",
    keyInsight: "Maps are key-value stores. Initialize with make(). The two-value lookup (v, ok := m[key]) tells you if the key exists.",
    code: `package main\n\nimport "fmt"\n\nfunc main() {\n    m := make(map[string]int)\n    m["k1"] = 7\n    m["k2"] = 13\n    fmt.Println(m)\n\n    v, ok := m["k1"]\n    fmt.Println(v, ok) // 7 true\n\n    delete(m, "k2")\n    fmt.Println(len(m)) // 1\n}`,
    interactive: 'map',
  },
  'structs': {
    title: 'Structs', difficulty: 2,
    analogy: "A blueprint for a custom form. You define the fields (name, age, email), then stamp out as many filled-in copies as you need. Go uses structs instead of classes.",
    keyInsight: 'Structs group related data. Go uses structs + methods instead of classes. Fields accessed with dot notation. Create with literal syntax or constructor functions.',
    code: `package main\n\nimport "fmt"\n\ntype person struct {\n    name string\n    age  int\n}\n\nfunc newPerson(name string) *person {\n    p := person{name: name}\n    p.age = 42\n    return &p\n}\n\nfunc main() {\n    fmt.Println(person{"Bob", 20})\n    fmt.Println(person{name: "Alice", age: 30})\n    fmt.Println(newPerson("Jon"))\n    s := person{name: "Sean", age: 50}\n    fmt.Println(s.name)\n    sp := &s\n    fmt.Println(sp.age)\n}`,
    interactive: 'struct',
  },
  'struct-embedding': {
    title: 'Struct Embedding', difficulty: 2,
    analogy: "Russian nesting dolls but for data — embed one struct inside another to inherit all its fields and methods. It's Go's version of composition over inheritance.",
    keyInsight: "Embedding promotes the embedded type's fields and methods to the outer type. This is Go's approach to code reuse — composition, not inheritance.",
    code: `package main\n\nimport "fmt"\n\ntype base struct {\n    num int\n}\nfunc (b base) describe() string {\n    return fmt.Sprintf("base with num=%v", b.num)\n}\n\ntype container struct {\n    base       // embedding\n    str string\n}\n\nfunc main() {\n    co := container{\n        base: base{num: 1},\n        str:  "name",\n    }\n    fmt.Println(co.num)        // promoted\n    fmt.Println(co.describe()) // promoted\n    fmt.Println(co.base.num)   // explicit\n}`,
    interactive: 'embedding',
  },
  'enums': {
    title: 'Enums', difficulty: 1,
    analogy: "Numbered jerseys on a team — instead of remembering 'ServerStateIdle = 0, Running = 1', you use iota to auto-number them. Each const gets the next number automatically.",
    keyInsight: "Go doesn't have a built-in enum keyword. Use const + iota for auto-incrementing values. Define a custom type for type safety.",
    code: `package main\n\nimport "fmt"\n\ntype ServerState int\nconst (\n    StateIdle    ServerState = iota // 0\n    StateRunning                    // 1\n    StateStopped                    // 2\n)\n\nfunc (s ServerState) String() string {\n    switch s {\n    case StateIdle:    return "idle"\n    case StateRunning: return "running"\n    case StateStopped: return "stopped"\n    default:           return "unknown"\n    }\n}\n\nfunc main() {\n    fmt.Println(StateIdle)    // idle\n    fmt.Println(StateRunning) // running\n}`,
    interactive: 'enum',
  },
  'generics': {
    title: 'Generics', difficulty: 3,
    analogy: "A universal adapter — instead of writing separate functions for int-lists, string-lists, and float-lists, you write ONE function that works with any type. The type becomes a parameter.",
    keyInsight: 'Generics (Go 1.18+) let you write functions and types parameterized by types. Use type constraints to specify what operations are allowed.',
    code: `package main\n\nimport "fmt"\n\nfunc MapKeys[K comparable, V any](\n  m map[K]V) []K {\n    r := make([]K, 0, len(m))\n    for k := range m {\n        r = append(r, k)\n    }\n    return r\n}\n\ntype List[T any] struct {\n    head, tail *element[T]\n}\ntype element[T any] struct {\n    next *element[T]\n    val  T\n}\nfunc (lst *List[T]) Push(v T) {\n    e := &element[T]{val: v}\n    if lst.tail == nil {\n        lst.head = e; lst.tail = e\n    } else {\n        lst.tail.next = e; lst.tail = e\n    }\n}\n\nfunc main() {\n    m := map[int]string{1: "a", 2: "b"}\n    fmt.Println(MapKeys(m))\n    lst := List[int]{}\n    lst.Push(10)\n    lst.Push(20)\n    fmt.Println(lst.head.val, lst.head.next.val)\n}`,
    interactive: 'generics',
  },

  // ═══════════════════════════════════════════════════════════════
  // FUNCTIONS
  // ═══════════════════════════════════════════════════════════════
  'functions': {
    title: 'Functions', difficulty: 1,
    analogy: "A vending machine — put inputs in (coins + selection), it processes them, and out comes a result. Functions are reusable machines you build once and use anywhere.",
    keyInsight: 'Functions are first-class values in Go. They can have multiple parameters with shared types and are the building blocks of all Go programs.',
    code: `package main\n\nimport "fmt"\n\nfunc plus(a int, b int) int {\n    return a + b\n}\n\nfunc plusPlus(a, b, c int) int {\n    return a + b + c\n}\n\nfunc main() {\n    res := plus(1, 2)\n    fmt.Println("1+2 =", res)\n    res = plusPlus(1, 2, 3)\n    fmt.Println("1+2+3 =", res)\n}`,
    interactive: 'function',
  },
  'multiple-return-values': {
    title: 'Multiple Return Values', difficulty: 1,
    analogy: "A function that hands you back a package AND a receipt. Go functions can return multiple values — most commonly a result AND an error. This is one of Go's signature patterns.",
    keyInsight: 'Go functions can return multiple values. The (result, error) pattern is idiomatic Go — no exceptions, just explicit error returns.',
    code: `package main\n\nimport "fmt"\n\nfunc vals() (int, int) {\n    return 3, 7\n}\n\nfunc main() {\n    a, b := vals()\n    fmt.Println(a) // 3\n    fmt.Println(b) // 7\n\n    _, c := vals() // blank identifier\n    fmt.Println(c) // 7\n}`,
    interactive: 'multiReturn',
  },
  'variadic-functions': {
    title: 'Variadic Functions', difficulty: 1,
    analogy: "A shopping bag — you can throw in any number of items. Variadic functions accept a flexible number of arguments using '...' syntax.",
    keyInsight: 'Use ...Type to accept any number of arguments. Inside the function, the variadic parameter is a slice. Spread a slice with slice... syntax.',
    code: `package main\n\nimport "fmt"\n\nfunc sum(nums ...int) int {\n    total := 0\n    for _, num := range nums {\n        total += num\n    }\n    return total\n}\n\nfunc main() {\n    fmt.Println(sum(1, 2))      // 3\n    fmt.Println(sum(1, 2, 3))   // 6\n    nums := []int{1, 2, 3, 4}\n    fmt.Println(sum(nums...))    // 10\n}`,
    interactive: 'variadic',
  },
  'closures': {
    title: 'Closures', difficulty: 2,
    analogy: "A function with a backpack — it carries variables from its surrounding scope wherever it goes. Even after the outer function returns, the closure still remembers those captured variables.",
    keyInsight: 'Closures capture and retain access to variables from their enclosing scope. Each closure instance has its own copy of the captured state.',
    code: `package main\n\nimport "fmt"\n\nfunc intSeq() func() int {\n    i := 0\n    return func() int {\n        i++\n        return i\n    }\n}\n\nfunc main() {\n    nextInt := intSeq()\n    fmt.Println(nextInt()) // 1\n    fmt.Println(nextInt()) // 2\n    fmt.Println(nextInt()) // 3\n\n    newInts := intSeq()\n    fmt.Println(newInts()) // 1\n}`,
    interactive: 'closure',
  },
  'recursion': {
    title: 'Recursion', difficulty: 2,
    analogy: "Russian nesting dolls — to open the big one, you open the next smaller one, then the next, until you reach the tiniest doll (base case). Then you close them all back up.",
    keyInsight: 'A function that calls itself. Must have a base case to stop. Go handles recursion naturally — classic example is factorial.',
    code: `package main\n\nimport "fmt"\n\nfunc fact(n int) int {\n    if n == 0 {\n        return 1\n    }\n    return n * fact(n-1)\n}\n\nfunc main() {\n    fmt.Println(fact(7)) // 5040\n\n    var fib func(n int) int\n    fib = func(n int) int {\n        if n < 2 {\n            return n\n        }\n        return fib(n-1) + fib(n-2)\n    }\n    fmt.Println(fib(7)) // 13\n}`,
    interactive: 'recursion',
  },
  'range-over-built-in-types': {
    title: 'Range over Built-in Types', difficulty: 1,
    analogy: "A tour guide walking you through a collection one item at a time, telling you both the position number and what's there. Range gives you index AND value for each element.",
    keyInsight: 'range iterates over slices, arrays, maps, strings, and channels. It returns (index, value) for sequences and (key, value) for maps.',
    code: `package main\n\nimport "fmt"\n\nfunc main() {\n    nums := []int{2, 3, 4}\n    for i, num := range nums {\n        fmt.Println(i, num)\n    }\n    m := map[string]string{"a": "apple"}\n    for k, v := range m {\n        fmt.Println(k, v)\n    }\n    for i, c := range "go" {\n        fmt.Println(i, c)\n    }\n}`,
    interactive: 'range',
  },
  'range-over-iterators': {
    title: 'Range over Iterators', difficulty: 3,
    analogy: "Creating your own conveyor belt — you define how items are produced one-by-one, and anyone can use 'range' to pick items off your custom belt, just like they would with a slice.",
    keyInsight: 'Go 1.23+ lets you define custom iterator functions that work with range. An iterator yields values via a callback, enabling lazy evaluation.',
    code: `package main\n\nimport "fmt"\n\ntype List[T any] struct{ head *element[T] }\ntype element[T any] struct{ next *element[T]; val T }\n\nfunc (lst *List[T]) Push(v T) {\n    e := &element[T]{val: v, next: lst.head}\n    lst.head = e\n}\nfunc (lst *List[T]) All() func(func(int, T) bool) {\n    return func(yield func(int, T) bool) {\n        for i, e := 0, lst.head; e != nil; i, e = i+1, e.next {\n            if !yield(i, e.val) { return }\n        }\n    }\n}\n\nfunc main() {\n    lst := List[string]{}\n    lst.Push("c"); lst.Push("b"); lst.Push("a")\n    for i, v := range lst.All() {\n        fmt.Println(i, v)\n    }\n}`,
    interactive: 'iterator',
  },
  'methods': {
    title: 'Methods', difficulty: 2,
    analogy: "Giving a struct superpowers — methods are functions attached to a type. It's like teaching your 'rect' struct how to calculate its own area, rather than having a separate function do it.",
    keyInsight: 'Methods are functions with a receiver argument. Value receivers get a copy; pointer receivers can modify the original. Go auto-converts between them.',
    code: `package main\n\nimport "fmt"\n\ntype rect struct {\n    width, height int\n}\n\nfunc (r *rect) area() int {\n    return r.width * r.height\n}\nfunc (r rect) perim() int {\n    return 2*r.width + 2*r.height\n}\n\nfunc main() {\n    r := rect{width: 10, height: 5}\n    fmt.Println("area: ", r.area())\n    fmt.Println("perim:", r.perim())\n    rp := &r\n    fmt.Println("area: ", rp.area())\n}`,
    interactive: 'methods',
  },
  'interfaces': {
    title: 'Interfaces', difficulty: 3,
    analogy: "An electrical outlet doesn't care if you plug in a lamp, charger, or toaster — it just needs something with the right prongs (methods). Go interfaces are satisfied IMPLICITLY — no 'implements' keyword needed.",
    keyInsight: "Interfaces define method sets. Types satisfy them implicitly by implementing all methods. This enables polymorphism and loose coupling — the core of Go's design philosophy.",
    code: `package main\n\nimport (\n    "fmt"\n    "math"\n)\n\ntype geometry interface {\n    area() float64\n    perim() float64\n}\ntype rect struct{ width, height float64 }\ntype circle struct{ radius float64 }\n\nfunc (r rect) area() float64   { return r.width * r.height }\nfunc (r rect) perim() float64  { return 2*r.width + 2*r.height }\nfunc (c circle) area() float64  { return math.Pi * c.radius * c.radius }\nfunc (c circle) perim() float64 { return 2 * math.Pi * c.radius }\n\nfunc measure(g geometry) { fmt.Println(g.area(), g.perim()) }\n\nfunc main() {\n    r := rect{width: 3, height: 4}\n    c := circle{radius: 5}\n    measure(r)\n    measure(c)\n}`,
    interactive: 'interface',
  },

  // ═══════════════════════════════════════════════════════════════
  // POINTERS & STRINGS
  // ═══════════════════════════════════════════════════════════════
  'pointers': {
    title: 'Pointers', difficulty: 2,
    analogy: "Sharing a Google Doc link vs emailing a copy. With a pointer, everyone edits the SAME document. With a value copy, everyone has their own independent version.",
    keyInsight: '& gets a variable\'s memory address. * dereferences a pointer to get/set the value. Pointers let functions modify the original value, not a copy.',
    code: `package main\n\nimport "fmt"\n\nfunc zeroval(ival int) {\n    ival = 0\n}\nfunc zeroptr(iptr *int) {\n    *iptr = 0\n}\n\nfunc main() {\n    i := 1\n    fmt.Println("initial:", i)\n    zeroval(i)\n    fmt.Println("zeroval:", i)  // still 1\n    zeroptr(&i)\n    fmt.Println("zeroptr:", i)  // now 0\n    fmt.Println("pointer:", &i)\n}`,
    interactive: 'pointer',
  },
  'strings-and-runes': {
    title: 'Strings and Runes', difficulty: 2,
    analogy: "A string is a necklace of beads (bytes), but some characters need multiple beads (UTF-8 multibyte). A rune is a single character regardless of how many bytes it takes — think of it as the 'idea' of a character.",
    keyInsight: 'Strings are byte slices. A rune (int32) represents a Unicode code point. len() counts bytes, not characters. Use utf8.RuneCountInString for character count.',
    code: `package main\n\nimport (\n    "fmt"\n    "unicode/utf8"\n)\n\nfunc main() {\n    s := "Hello, 世界"\n    fmt.Println(len(s))    // 13 bytes\n    fmt.Println(\n      utf8.RuneCountInString(s)) // 9 chars\n\n    for i, r := range s {\n        fmt.Printf("%d: %c\\n", i, r)\n    }\n}`,
    interactive: 'runes',
  },

  // ═══════════════════════════════════════════════════════════════
  // CONCURRENCY
  // ═══════════════════════════════════════════════════════════════
  'goroutines': {
    title: 'Goroutines', difficulty: 2,
    analogy: "Kitchen staff in a restaurant — the head chef (main goroutine) delegates to line cooks (goroutines) who work simultaneously. Each cook is very lightweight, and the kitchen can run thousands without needing thousands of stoves.",
    keyInsight: "Goroutines are lightweight threads managed by Go's runtime (~2KB stack). Launch with 'go f()'. They're multiplexed onto OS threads by the scheduler.",
    code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc f(from string) {\n    for i := 0; i < 3; i++ {\n        fmt.Println(from, ":", i)\n    }\n}\n\nfunc main() {\n    f("direct")       // synchronous\n    go f("goroutine")  // async\n    go func(msg string) {\n        fmt.Println(msg)\n    }("going")\n    time.Sleep(time.Second)\n    fmt.Println("done")\n}`,
    interactive: 'goroutine',
  },
  'channels': {
    title: 'Channels', difficulty: 3,
    analogy: "The pass counter between kitchen and servers — cooks place finished dishes on it (send), servers pick them up (receive). Both sides wait for the other — a cook can't put a dish if no server is ready, and vice versa.",
    keyInsight: 'Channels are typed conduits for goroutine communication. Unbuffered channels block until both sender and receiver are ready — this is synchronization.',
    code: `package main\n\nimport "fmt"\n\nfunc main() {\n    messages := make(chan string)\n\n    go func() { messages <- "ping" }()\n\n    msg := <-messages\n    fmt.Println(msg) // "ping"\n}`,
    interactive: 'channel',
  },
  'channel-buffering': {
    title: 'Channel Buffering', difficulty: 3,
    analogy: "A mailbox with multiple slots — you can drop off letters without waiting for pickup, as long as slots are available. When the mailbox is full, you wait. When empty, the reader waits.",
    keyInsight: 'Buffered channels (make(chan T, size)) accept sends without a receiver up to the buffer size. Sends block when full, receives block when empty.',
    code: `package main\n\nimport "fmt"\n\nfunc main() {\n    messages := make(chan string, 2)\n    messages <- "buffered"\n    messages <- "channel"\n    fmt.Println(<-messages) // buffered\n    fmt.Println(<-messages) // channel\n}`,
    interactive: 'bufferedChannel',
  },
  'channel-synchronization': {
    title: 'Channel Synchronization', difficulty: 2,
    analogy: "A relay race baton pass — the next runner (main) waits until the current runner (goroutine) finishes and passes the baton (sends on the done channel).",
    keyInsight: "Use a 'done' channel to signal completion. The blocking receive <-done waits until the goroutine sends, synchronizing execution.",
    code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc worker(done chan bool) {\n    fmt.Print("working...")\n    time.Sleep(time.Second)\n    fmt.Println("done")\n    done <- true\n}\n\nfunc main() {\n    done := make(chan bool, 1)\n    go worker(done)\n    <-done // wait for worker\n}`,
    interactive: 'channelSync',
  },
  'channel-directions': {
    title: 'Channel Directions', difficulty: 2,
    analogy: "One-way streets — you can mark a channel as send-only (chan<-) or receive-only (<-chan) in function parameters. This prevents accidents, like trying to receive from a channel that should only send.",
    keyInsight: 'Channel direction constraints (chan<- T for send-only, <-chan T for receive-only) increase type safety. Bidirectional channels are auto-converted.',
    code: `package main\n\nimport "fmt"\n\nfunc ping(pings chan<- string, msg string) {\n    pings <- msg\n}\nfunc pong(pings <-chan string, pongs chan<- string) {\n    msg := <-pings\n    pongs <- msg\n}\n\nfunc main() {\n    pings := make(chan string, 1)\n    pongs := make(chan string, 1)\n    ping(pings, "passed message")\n    pong(pings, pongs)\n    fmt.Println(<-pongs)\n}`,
    interactive: 'channelDirection',
  },
  'select': {
    title: 'Select', difficulty: 3,
    analogy: "A customer service agent monitoring multiple phone lines — they answer whichever rings first. 'select' waits on multiple channels and proceeds with whichever is ready first.",
    keyInsight: 'select blocks until one of its cases can proceed. If multiple are ready, it chooses randomly. Fundamental for multiplexing channel operations.',
    code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    c1 := make(chan string)\n    c2 := make(chan string)\n    go func() {\n        time.Sleep(1 * time.Second)\n        c1 <- "one"\n    }()\n    go func() {\n        time.Sleep(2 * time.Second)\n        c2 <- "two"\n    }()\n    for i := 0; i < 2; i++ {\n        select {\n        case msg1 := <-c1:\n            fmt.Println("Received", msg1)\n        case msg2 := <-c2:\n            fmt.Println("Received", msg2)\n        }\n    }\n}`,
    interactive: 'selectStmt',
  },
  'timeouts': {
    title: 'Timeouts', difficulty: 2,
    analogy: "Setting a kitchen timer while waiting for a delivery. If the delivery (channel response) arrives before the timer rings, great. If not, the timer fires and you move on.",
    keyInsight: 'Combine select with time.After() to implement timeouts. Essential for preventing goroutines from blocking forever on channel operations.',
    code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    c1 := make(chan string, 1)\n    go func() {\n        time.Sleep(2 * time.Second)\n        c1 <- "result 1"\n    }()\n    select {\n    case res := <-c1:\n        fmt.Println(res)\n    case <-time.After(1 * time.Second):\n        fmt.Println("timeout 1")\n    }\n}`,
    interactive: 'timeout',
  },
  'non-blocking-channel-operations': {
    title: 'Non-Blocking Channel Ops', difficulty: 2,
    analogy: "Checking your mailbox without waiting — if there's mail, take it. If not, just keep walking. The 'default' case in select makes operations non-blocking.",
    keyInsight: 'Add a default case to select for non-blocking sends and receives. Without default, select blocks. With default, it falls through immediately if no channel is ready.',
    code: `package main\n\nimport "fmt"\n\nfunc main() {\n    messages := make(chan string)\n    select {\n    case msg := <-messages:\n        fmt.Println("received", msg)\n    default:\n        fmt.Println("no message ready")\n    }\n\n    msg := "hi"\n    select {\n    case messages <- msg:\n        fmt.Println("sent", msg)\n    default:\n        fmt.Println("no receiver ready")\n    }\n}`,
    interactive: 'nonBlocking',
  },
  'closing-channels': {
    title: 'Closing Channels', difficulty: 2,
    analogy: "A 'CLOSED' sign on a store door. Once closed, no more items can be sent, but you can still pick up everything already inside. Closing signals that no more values are coming.",
    keyInsight: 'close(ch) signals no more values will be sent. Receivers can detect closure with v, ok := <-ch (ok is false when closed). Range on a channel stops at close.',
    code: `package main\n\nimport "fmt"\n\nfunc main() {\n    jobs := make(chan int, 5)\n    done := make(chan bool)\n\n    go func() {\n        for {\n            j, more := <-jobs\n            if more {\n                fmt.Println("received job", j)\n            } else {\n                fmt.Println("all jobs received")\n                done <- true\n                return\n            }\n        }\n    }()\n\n    for j := 1; j <= 3; j++ {\n        jobs <- j\n    }\n    close(jobs)\n    <-done\n}`,
    interactive: 'closingChannel',
  },
  'range-over-channels': {
    title: 'Range over Channels', difficulty: 2,
    analogy: "A conveyor belt sushi restaurant — you keep picking plates off the belt (range) until the kitchen signals they're done (closes the channel).",
    keyInsight: 'range on a channel receives values until the channel is closed. It\'s the cleanest way to consume all values from a channel.',
    code: `package main\n\nimport "fmt"\n\nfunc main() {\n    queue := make(chan string, 2)\n    queue <- "one"\n    queue <- "two"\n    close(queue)\n\n    for elem := range queue {\n        fmt.Println(elem)\n    }\n}`,
    interactive: 'rangeChannel',
  },
  'timers': {
    title: 'Timers', difficulty: 1,
    analogy: "A single-use alarm clock — set it, and it fires once after the specified duration. You can also cancel it before it rings with Stop().",
    keyInsight: 'time.NewTimer fires once after a duration, sending on its .C channel. Use timer.Stop() to cancel before it fires.',
    code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    timer1 := time.NewTimer(2 * time.Second)\n    <-timer1.C\n    fmt.Println("Timer 1 fired")\n\n    timer2 := time.NewTimer(time.Second)\n    go func() {\n        <-timer2.C\n        fmt.Println("Timer 2 fired")\n    }()\n    stop2 := timer2.Stop()\n    if stop2 {\n        fmt.Println("Timer 2 stopped")\n    }\n}`,
    interactive: 'timer',
  },
  'tickers': {
    title: 'Tickers', difficulty: 1,
    analogy: "A metronome or heartbeat — it fires repeatedly at regular intervals until you stop it. Great for periodic tasks like polling or health checks.",
    keyInsight: 'time.NewTicker fires repeatedly at fixed intervals. Must call ticker.Stop() to release resources. Use in select for multi-channel patterns.',
    code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    ticker := time.NewTicker(500 * time.Millisecond)\n    done := make(chan bool)\n    go func() {\n        for {\n            select {\n            case <-done:\n                return\n            case t := <-ticker.C:\n                fmt.Println("Tick at", t)\n            }\n        }\n    }()\n    time.Sleep(1600 * time.Millisecond)\n    ticker.Stop()\n    done <- true\n    fmt.Println("Ticker stopped")\n}`,
    interactive: 'ticker',
  },
  'worker-pools': {
    title: 'Worker Pools', difficulty: 3,
    analogy: "An assembly line with multiple workers — jobs arrive on a conveyor belt (jobs channel), any free worker grabs the next job, finished products go on the results belt.",
    keyInsight: 'Worker pool: N goroutines reading from a shared jobs channel, writing to a results channel. Core pattern for bounded parallelism in Go.',
    code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc worker(id int, jobs <-chan int, results chan<- int) {\n    for j := range jobs {\n        fmt.Println("worker", id, "started  job", j)\n        time.Sleep(time.Second)\n        fmt.Println("worker", id, "finished job", j)\n        results <- j * 2\n    }\n}\n\nfunc main() {\n    const numJobs = 5\n    jobs := make(chan int, numJobs)\n    results := make(chan int, numJobs)\n    for w := 1; w <= 3; w++ {\n        go worker(w, jobs, results)\n    }\n    for j := 1; j <= numJobs; j++ {\n        jobs <- j\n    }\n    close(jobs)\n    for a := 1; a <= numJobs; a++ {\n        <-results\n    }\n}`,
    interactive: 'workerPool',
  },
  'waitgroups': {
    title: 'WaitGroups', difficulty: 2,
    analogy: "A checklist at a team standup — you add each person's name (Add), each person checks off when done (Done), and the meeting doesn't end until everyone has checked off (Wait).",
    keyInsight: 'sync.WaitGroup tracks goroutine completion. Add(n) sets the counter, Done() decrements it, Wait() blocks until zero. Pass by pointer to goroutines.',
    code: `package main\n\nimport (\n    "fmt"\n    "sync"\n    "time"\n)\n\nfunc worker(id int, wg *sync.WaitGroup) {\n    defer wg.Done()\n    fmt.Printf("Worker %d starting\\n", id)\n    time.Sleep(time.Second)\n    fmt.Printf("Worker %d done\\n", id)\n}\n\nfunc main() {\n    var wg sync.WaitGroup\n    for i := 1; i <= 5; i++ {\n        wg.Add(1)\n        go worker(i, &wg)\n    }\n    wg.Wait()\n}`,
    interactive: 'waitgroup',
  },
  'rate-limiting': {
    title: 'Rate Limiting', difficulty: 3,
    analogy: "A bouncer at a club letting people in one at a time at fixed intervals. A bursty rate limiter is like having a VIP list — a few can skip the line immediately, then everyone waits.",
    keyInsight: 'Use time.Tick for steady rate limiting. Use buffered channels for bursty rate limiting. Essential for controlling resource usage and API calls.',
    code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    requests := make(chan int, 5)\n    for i := 1; i <= 5; i++ {\n        requests <- i\n    }\n    close(requests)\n\n    limiter := time.Tick(200 * time.Millisecond)\n    for req := range requests {\n        <-limiter\n        fmt.Println("request", req, time.Now())\n    }\n}`,
    interactive: 'rateLimiting',
  },
  'atomic-counters': {
    title: 'Atomic Counters', difficulty: 2,
    analogy: "A turnstile counter at a stadium — hundreds of people pass through, but the counter increments correctly because each click is an atomic (indivisible) operation.",
    keyInsight: 'sync/atomic provides lock-free operations for simple counters. atomic.AddInt64 is safe for concurrent access without mutexes.',
    code: `package main\n\nimport (\n    "fmt"\n    "sync"\n    "sync/atomic"\n)\n\nfunc main() {\n    var ops atomic.Uint64\n    var wg sync.WaitGroup\n    for i := 0; i < 50; i++ {\n        wg.Add(1)\n        go func() {\n            for c := 0; c < 1000; c++ {\n                ops.Add(1)\n            }\n            wg.Done()\n        }()\n    }\n    wg.Wait()\n    fmt.Println("ops:", ops.Load()) // 50000\n}`,
    interactive: 'atomic',
  },
  'mutexes': {
    title: 'Mutexes', difficulty: 3,
    analogy: "A bathroom with a lock — only one person can use it at a time. When someone locks the mutex, everyone else waits. When they unlock, the next person enters.",
    keyInsight: 'sync.Mutex provides mutual exclusion. Lock() before accessing shared state, Unlock() after (use defer). Prevents race conditions on complex shared state.',
    code: `package main\n\nimport (\n    "fmt"\n    "sync"\n)\n\ntype Container struct {\n    mu       sync.Mutex\n    counters map[string]int\n}\nfunc (c *Container) inc(name string) {\n    c.mu.Lock()\n    defer c.mu.Unlock()\n    c.counters[name]++\n}\n\nfunc main() {\n    c := Container{counters: map[string]int{"a": 0, "b": 0}}\n    var wg sync.WaitGroup\n    doIncrement := func(name string, n int) {\n        for i := 0; i < n; i++ {\n            c.inc(name)\n        }\n        wg.Done()\n    }\n    wg.Add(3)\n    go doIncrement("a", 10000)\n    go doIncrement("a", 10000)\n    go doIncrement("b", 10000)\n    wg.Wait()\n    fmt.Println(c.counters) // a:20000 b:10000\n}`,
    interactive: 'mutex',
  },
  'stateful-goroutines': {
    title: 'Stateful Goroutines', difficulty: 3,
    analogy: "A single librarian who owns all the books. Instead of everyone grabbing books (shared memory), you send request slips to the librarian (channel messages) and they hand you what you need.",
    keyInsight: "Alternative to mutexes: one goroutine owns the state, others communicate via channels. Aligns with Go's philosophy: 'share memory by communicating'.",
    code: `package main\n\nimport (\n    "fmt"\n    "math/rand"\n    "sync/atomic"\n    "time"\n)\n\ntype readOp struct {\n    key  int\n    resp chan int\n}\ntype writeOp struct {\n    key  int\n    val  int\n    resp chan bool\n}\n\nfunc main() {\n    var readOps, writeOps atomic.Uint64\n    reads := make(chan readOp)\n    writes := make(chan writeOp)\n\n    go func() {\n        state := make(map[int]int)\n        for {\n            select {\n            case read := <-reads:\n                read.resp <- state[read.key]\n            case write := <-writes:\n                state[write.key] = write.val\n                write.resp <- true\n            }\n        }\n    }()\n    _ = readOps; _ = writeOps; _ = reads; _ = writes; _ = rand.Int; _ = time.Now\n    fmt.Println("stateful goroutine pattern")\n}`,
    interactive: 'statefulGoroutine',
  },

  // ═══════════════════════════════════════════════════════════════
  // ERROR HANDLING
  // ═══════════════════════════════════════════════════════════════
  'errors': {
    title: 'Errors', difficulty: 2,
    analogy: "Quality checkpoints on a factory line — after each step, you check if something went wrong. Go returns errors as values (not thrown exceptions), so you explicitly handle every potential problem.",
    keyInsight: 'Go uses error values instead of exceptions. The pattern: result, err := f(); if err != nil { handle }. Errors are just values implementing the error interface.',
    code: `package main\n\nimport (\n    "errors"\n    "fmt"\n)\n\nfunc f1(arg int) (int, error) {\n    if arg == 42 {\n        return -1, errors.New("can't work with 42")\n    }\n    return arg + 3, nil\n}\n\nfunc main() {\n    for _, i := range []int{7, 42} {\n        if r, e := f1(i); e != nil {\n            fmt.Println("f1 failed:", e)\n        } else {\n            fmt.Println("f1 worked:", r)\n        }\n    }\n}`,
    interactive: 'errors',
  },
  'custom-errors': {
    title: 'Custom Errors', difficulty: 2,
    analogy: "Building a custom error report form instead of just writing 'something broke'. Custom errors carry structured data (error codes, context) so the caller can make smart decisions.",
    keyInsight: 'Implement the error interface (Error() string method) on custom types. Use errors.As() to extract specific error types from the chain.',
    code: `package main\n\nimport (\n    "errors"\n    "fmt"\n)\n\ntype argError struct {\n    arg  int\n    prob string\n}\nfunc (e *argError) Error() string {\n    return fmt.Sprintf("%d - %s", e.arg, e.prob)\n}\n\nfunc f2(arg int) (int, error) {\n    if arg == 42 {\n        return -1, &argError{arg, "can't work with it"}\n    }\n    return arg + 3, nil\n}\n\nfunc main() {\n    _, err := f2(42)\n    var ae *argError\n    if errors.As(err, &ae) {\n        fmt.Println(ae.arg, ae.prob)\n    }\n}`,
    interactive: 'customError',
  },
  'panic': {
    title: 'Panic', difficulty: 2,
    analogy: "Pulling the fire alarm — everything stops immediately. Panic is for truly unexpected, unrecoverable situations. The program unwinds the stack, running deferred functions, then crashes.",
    keyInsight: 'panic stops normal execution, runs deferred functions, then terminates. Use for programmer errors (like impossible states), NOT for expected errors.',
    code: `package main\n\nimport "os"\n\nfunc main() {\n    panic("a problem")\n\n    _, err := os.Create("/tmp/file")\n    if err != nil {\n        panic(err)\n    }\n}`,
    interactive: 'panic',
  },
  'defer': {
    title: 'Defer', difficulty: 2,
    analogy: "A sticky note on your desk: 'before leaving, lock the door.' No matter how you exit — finish work, fire alarm, error — deferred calls run. They stack in LIFO order.",
    keyInsight: 'defer schedules a call to run when the surrounding function returns. LIFO order. Essential for cleanup: closing files, unlocking mutexes, releasing resources.',
    code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    f := createFile("/tmp/defer.txt")\n    defer closeFile(f)\n    writeFile(f)\n}\nfunc createFile(p string) *os.File {\n    f, err := os.Create(p)\n    if err != nil { panic(err) }\n    return f\n}\nfunc writeFile(f *os.File) {\n    fmt.Fprintln(f, "data")\n}\nfunc closeFile(f *os.File) {\n    fmt.Println("closing")\n    f.Close()\n}`,
    interactive: 'deferStmt',
  },
  'recover': {
    title: 'Recover', difficulty: 3,
    analogy: "A safety net under a trapeze — if someone falls (panics), the net (recover) catches them inside a deferred function, preventing the whole program from shutting down.",
    keyInsight: 'recover() catches panics inside deferred functions. Returns the panic value or nil. Allows graceful recovery instead of crashing.',
    code: `package main\n\nimport "fmt"\n\nfunc mayPanic() {\n    panic("a problem")\n}\n\nfunc safeDiv() {\n    defer func() {\n        if r := recover(); r != nil {\n            fmt.Println("Recovered:", r)\n        }\n    }()\n    mayPanic()\n    fmt.Println("After mayPanic()") // won't run\n}\n\nfunc main() {\n    safeDiv()\n    fmt.Println("After safeDiv()") // runs!\n}`,
    interactive: 'recover',
  },

  // ═══════════════════════════════════════════════════════════════
  // STRINGS & DATA
  // ═══════════════════════════════════════════════════════════════
  'string-functions': {
    title: 'String Functions', difficulty: 1,
    analogy: "A Swiss Army knife for text — the strings package gives you tools to search, split, join, trim, replace, and transform strings without writing the logic yourself.",
    keyInsight: 'The strings package provides essential functions: Contains, Count, HasPrefix, Index, Join, Repeat, Replace, Split, ToLower, ToUpper, and more.',
    code: `package main\n\nimport (\n    "fmt"\n    s "strings"\n)\n\nfunc main() {\n    fmt.Println(s.Contains("test", "es"))  // true\n    fmt.Println(s.Count("test", "t"))       // 2\n    fmt.Println(s.HasPrefix("test", "te"))  // true\n    fmt.Println(s.Index("test", "e"))       // 1\n    fmt.Println(s.Join([]string{"a","b"}, "-")) // a-b\n    fmt.Println(s.Repeat("a", 5))           // aaaaa\n    fmt.Println(s.Replace("foo","o","0",-1))// f00\n    fmt.Println(s.Split("a-b-c", "-"))      // [a b c]\n    fmt.Println(s.ToLower("TEST"))          // test\n    fmt.Println(s.ToUpper("test"))          // TEST\n}`,
    interactive: 'stringFuncs',
  },
  'string-formatting': {
    title: 'String Formatting', difficulty: 1,
    analogy: "Printf is like a fill-in-the-blanks template. %s for strings, %d for integers, %f for floats, %v for 'just figure it out'. Like mail merge for your output.",
    keyInsight: 'fmt.Printf with verbs: %v (default), %+v (with fields), %T (type), %d (int), %s (string), %f (float), %p (pointer).',
    code: `package main\n\nimport "fmt"\n\ntype point struct{ x, y int }\n\nfunc main() {\n    p := point{1, 2}\n    fmt.Printf("struct: %v\\n", p)   // {1 2}\n    fmt.Printf("fields: %+v\\n", p)  // {x:1 y:2}\n    fmt.Printf("type:   %T\\n", p)   // main.point\n    fmt.Printf("int:    %d\\n", 123) // 123\n    fmt.Printf("float:  %.2f\\n", 78.9) // 78.90\n    fmt.Printf("str:    %s\\n", "hello")\n    fmt.Printf("quoted: %q\\n", "hello")\n}`,
    interactive: 'stringFormat',
  },
  'text-templates': {
    title: 'Text Templates', difficulty: 2,
    analogy: "Mad Libs for code output — you write a template with blanks ({{.Name}}), then fill in the blanks with real data. Go templates support loops, conditionals, and pipelines.",
    keyInsight: 'text/template provides data-driven text output. Templates use {{.Field}} syntax, support range, if/else, and custom functions.',
    code: `package main\n\nimport (\n    "os"\n    "text/template"\n)\n\nfunc main() {\n    t1 := template.Must(\n        template.New("t1").Parse(\n            "Value is {{.}}\\n"))\n    t1.Execute(os.Stdout, "some text")\n\n    t2 := template.Must(\n        template.New("t2").Parse(\n            "Name: {{.Name}}\\n"))\n    t2.Execute(os.Stdout,\n        struct{ Name string }{"Jane"})\n}`,
    interactive: 'template',
  },
  'regular-expressions': {
    title: 'Regular Expressions', difficulty: 2,
    analogy: "A search pattern with wildcards on steroids. Regex is like telling a librarian: 'find me any book whose title has a number followed by a letter' — powerful pattern matching.",
    keyInsight: 'regexp package supports RE2 syntax. Compile once, use many times. MatchString for simple checks, FindString for extraction, ReplaceAll for substitution.',
    code: `package main\n\nimport (\n    "fmt"\n    "regexp"\n)\n\nfunc main() {\n    match, _ := regexp.MatchString("p([a-z]+)ch", "peach")\n    fmt.Println(match) // true\n\n    r, _ := regexp.Compile("p([a-z]+)ch")\n    fmt.Println(r.MatchString("peach"))   // true\n    fmt.Println(r.FindString("peach punch")) // peach\n    fmt.Println(r.ReplaceAllString(\n        "a peach", "<fruit>")) // a <fruit>\n}`,
    interactive: 'regex',
  },
  'json': {
    title: 'JSON', difficulty: 2,
    analogy: "Translating between Go structs and a universal language (JSON) that any system can understand. Marshal packs Go data into JSON; Unmarshal unpacks JSON into Go data.",
    keyInsight: 'encoding/json marshals structs to JSON using field tags. Use json:"name" to control output names. Supports maps, slices, and custom types.',
    code: `package main\n\nimport (\n    "encoding/json"\n    "fmt"\n)\n\ntype response struct {\n    Page   int      \`json:"page"\`\n    Fruits []string \`json:"fruits"\`\n}\n\nfunc main() {\n    res := response{Page: 1,\n        Fruits: []string{"apple", "peach"}}\n    b, _ := json.Marshal(res)\n    fmt.Println(string(b))\n\n    var r response\n    json.Unmarshal(b, &r)\n    fmt.Println(r.Fruits)\n}`,
    interactive: 'json',
  },
  'xml': {
    title: 'XML', difficulty: 2,
    analogy: "Like JSON but with angle brackets and more ceremony. Go handles XML similarly to JSON — struct tags control how fields map to XML elements and attributes.",
    keyInsight: 'encoding/xml works like encoding/json with struct tags: xml:"name,attr" for attributes, xml:"name" for elements.',
    code: `package main\n\nimport (\n    "encoding/xml"\n    "fmt"\n)\n\ntype Plant struct {\n    XMLName xml.Name \`xml:"plant"\`\n    Id      int      \`xml:"id,attr"\`\n    Name    string   \`xml:"name"\`\n}\n\nfunc main() {\n    coffee := Plant{Id: 27, Name: "Coffee"}\n    out, _ := xml.MarshalIndent(coffee, " ", "  ")\n    fmt.Println(string(out))\n}`,
    interactive: 'xml',
  },
  'sorting': {
    title: 'Sorting', difficulty: 1,
    analogy: "Alphabetizing books on a shelf. Go's sort package rearranges slices in-place — the original slice gets reordered.",
    keyInsight: 'sort.Strings, sort.Ints, sort.Float64s sort in-place. sort.IntsAreSorted checks if already sorted. These work on built-in types.',
    code: `package main\n\nimport (\n    "fmt"\n    "sort"\n)\n\nfunc main() {\n    strs := []string{"c", "a", "b"}\n    sort.Strings(strs)\n    fmt.Println("Strings:", strs)\n\n    ints := []int{7, 2, 4}\n    sort.Ints(ints)\n    fmt.Println("Ints:   ", ints)\n\n    s := sort.IntsAreSorted(ints)\n    fmt.Println("Sorted: ", s)\n}`,
    interactive: 'sorting',
  },
  'sorting-by-functions': {
    title: 'Sorting by Functions', difficulty: 2,
    analogy: "Sorting students by height instead of name — you provide your own comparison rule, and the sort follows your custom logic.",
    keyInsight: 'sort.Slice takes a less function for custom sort orders. This lets you sort any data by any criteria without implementing sort.Interface.',
    code: `package main\n\nimport (\n    "fmt"\n    "sort"\n)\n\nfunc main() {\n    fruits := []string{"peach", "kiwi", "apple"}\n    sort.Slice(fruits, func(i, j int) bool {\n        return len(fruits[i]) < len(fruits[j])\n    })\n    fmt.Println(fruits) // [kiwi peach apple]\n}`,
    interactive: 'sortingFunc',
  },

  // ═══════════════════════════════════════════════════════════════
  // TIME & NUMBERS
  // ═══════════════════════════════════════════════════════════════
  'time': {
    title: 'Time', difficulty: 1,
    analogy: "Go's time package is your Swiss watch — it handles moments in time, durations between moments, and time zones.",
    keyInsight: 'time.Time represents an instant. time.Since, time.Until for durations. Time supports Add, Sub, Before, After, Equal comparisons.',
    code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    now := time.Now()\n    fmt.Println(now)\n    then := time.Date(2009, 11, 17, 20, 34, 58, 0, time.UTC)\n    fmt.Println(then.Before(now))\n    fmt.Println(then.After(now))\n    diff := now.Sub(then)\n    fmt.Println(diff.Hours())\n}`,
    interactive: 'timeBasic',
  },
  'epoch': {
    title: 'Epoch', difficulty: 1,
    analogy: "Counting seconds since midnight on January 1, 1970 — the 'birthday of Unix time'. A universal number any system can convert back to a real date.",
    keyInsight: 'Unix epoch: seconds since 1970-01-01 UTC. time.Now().Unix() for seconds, UnixMilli() for milliseconds, UnixNano() for nanoseconds.',
    code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    now := time.Now()\n    fmt.Println(now.Unix())      // seconds\n    fmt.Println(now.UnixMilli()) // milliseconds\n    fmt.Println(now.UnixNano())  // nanoseconds\n    fmt.Println(time.Unix(now.Unix(), 0))\n}`,
    interactive: 'epoch',
  },
  'time-formatting-parsing': {
    title: 'Time Formatting / Parsing', difficulty: 2,
    analogy: "Go uses a REFERENCE time — Mon Jan 2 15:04:05 MST 2006 — as the template. Instead of %Y %m %d, you write the example date in the layout you want.",
    keyInsight: 'Go uses a reference time (Jan 2 15:04:05 2006 MST) as a format template. Each component is a specific number. t.Format(layout) and time.Parse(layout, value).',
    code: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc main() {\n    now := time.Now()\n    fmt.Println(now.Format(time.RFC3339))\n    fmt.Println(now.Format("3:04PM"))\n    fmt.Println(now.Format("Mon Jan _2 15:04:05 2006"))\n    t, _ := time.Parse("2006-01-02", "2024-03-15")\n    fmt.Println(t)\n}`,
    interactive: 'timeFormat',
  },
  'random-numbers': {
    title: 'Random Numbers', difficulty: 1,
    analogy: "Rolling dice — math/rand gives you pseudo-random numbers (reproducible with the same seed). For crypto-level randomness, use crypto/rand.",
    keyInsight: 'math/rand/v2 for general purpose. IntN(n) for [0,n), Float64() for [0.0,1.0). Seed with rand.New for reproducible sequences.',
    code: `package main\n\nimport (\n    "fmt"\n    "math/rand/v2"\n)\n\nfunc main() {\n    fmt.Println(rand.IntN(100))\n    fmt.Println(rand.Float64())\n    s := rand.NewPCG(42, 1024)\n    r := rand.New(s)\n    fmt.Println(r.IntN(100))\n}`,
    interactive: 'random',
  },
  'number-parsing': {
    title: 'Number Parsing', difficulty: 1,
    analogy: "Reading a price tag — converting the text '3.14' into an actual number your program can do math with. strconv is your translator.",
    keyInsight: 'strconv.ParseFloat, ParseInt, ParseBool convert strings to numbers. Atoi is shorthand for ParseInt. Always check errors.',
    code: `package main\n\nimport (\n    "fmt"\n    "strconv"\n)\n\nfunc main() {\n    f, _ := strconv.ParseFloat("1.234", 64)\n    fmt.Println(f)\n    i, _ := strconv.ParseInt("123", 0, 64)\n    fmt.Println(i)\n    d, _ := strconv.Atoi("456")\n    fmt.Println(d)\n}`,
    interactive: 'numParse',
  },
  'url-parsing': {
    title: 'URL Parsing', difficulty: 1,
    analogy: "Dissecting a web address into its parts — like reading a postal address: country (scheme), city (host), street (path), apartment (query params).",
    keyInsight: 'net/url.Parse breaks URLs into scheme, host, port, path, query parameters, and fragment.',
    code: `package main\n\nimport (\n    "fmt"\n    "net/url"\n)\n\nfunc main() {\n    s := "postgres://user:pass@host.com:5432/path?k=v#f"\n    u, _ := url.Parse(s)\n    fmt.Println(u.Scheme)   // postgres\n    fmt.Println(u.Host)     // host.com:5432\n    fmt.Println(u.Path)     // /path\n    fmt.Println(u.RawQuery) // k=v\n    fmt.Println(u.Fragment) // f\n}`,
    interactive: 'urlParse',
  },
  'sha256-hashes': {
    title: 'SHA256 Hashes', difficulty: 1,
    analogy: "A fingerprint for data — feed in any amount of text, and out comes a fixed-size unique fingerprint. Even a tiny change completely alters the fingerprint.",
    keyInsight: 'crypto/sha256 computes fixed-size hashes. Create hasher with sha256.New(), write data, call Sum(nil).',
    code: `package main\n\nimport (\n    "crypto/sha256"\n    "fmt"\n)\n\nfunc main() {\n    s := "sha256 this string"\n    h := sha256.New()\n    h.Write([]byte(s))\n    bs := h.Sum(nil)\n    fmt.Println(s)\n    fmt.Printf("%x\\n", bs)\n}`,
    interactive: 'sha256',
  },
  'base64-encoding': {
    title: 'Base64 Encoding', difficulty: 1,
    analogy: "Packing binary data into a text-safe envelope. Like converting a photo to ASCII art so you can send it in a text message — then converting it back.",
    keyInsight: 'encoding/base64 encodes bytes as text-safe strings. StdEncoding for standard, URLEncoding for URL-safe.',
    code: `package main\n\nimport (\n    b64 "encoding/base64"\n    "fmt"\n)\n\nfunc main() {\n    data := "abc123!?$*&()'-=@~"\n    sEnc := b64.StdEncoding.EncodeToString([]byte(data))\n    fmt.Println(sEnc)\n    sDec, _ := b64.StdEncoding.DecodeString(sEnc)\n    fmt.Println(string(sDec))\n}`,
    interactive: 'base64',
  },

  // ═══════════════════════════════════════════════════════════════
  // FILE I/O
  // ═══════════════════════════════════════════════════════════════
  'reading-files': {
    title: 'Reading Files', difficulty: 1,
    analogy: "Opening a book — you can read the whole thing at once (os.ReadFile), or open it and read page by page (bufio.Scanner) for large files.",
    keyInsight: 'os.ReadFile for small files. os.Open + bufio for streaming. Always check errors and defer file.Close().',
    code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    dat, err := os.ReadFile("/tmp/dat")\n    if err != nil { panic(err) }\n    fmt.Print(string(dat))\n\n    f, _ := os.Open("/tmp/dat")\n    defer f.Close()\n    b := make([]byte, 5)\n    n, _ := f.Read(b)\n    fmt.Printf("%d bytes: %s\\n", n, string(b[:n]))\n}`,
    interactive: 'readFile',
  },
  'writing-files': {
    title: 'Writing Files', difficulty: 1,
    analogy: "Writing in a notebook — scribble the whole page at once (os.WriteFile), or open a notebook and write line by line (bufio.Writer) for more control.",
    keyInsight: 'os.WriteFile for simple writes. os.Create + Write for more control. bufio.NewWriter for buffered output. Always Flush() and Close().',
    code: `package main\n\nimport (\n    "bufio"\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    d1 := []byte("hello\\ngo\\n")\n    os.WriteFile("/tmp/dat1", d1, 0644)\n\n    f, _ := os.Create("/tmp/dat2")\n    defer f.Close()\n    w := bufio.NewWriter(f)\n    w.WriteString("buffered\\n")\n    w.Flush()\n    fmt.Println("wrote files")\n}`,
    interactive: 'writeFile',
  },
  'line-filters': {
    title: 'Line Filters', difficulty: 1,
    analogy: "A conveyor belt inspector — reads each line from stdin, processes it, and writes the result to stdout. Classic Unix pipe pattern.",
    keyInsight: 'bufio.Scanner reads stdin line by line. Write processed output to stdout. This pattern enables Go programs to work in Unix pipelines.',
    code: `package main\n\nimport (\n    "bufio"\n    "fmt"\n    "os"\n    "strings"\n)\n\nfunc main() {\n    scanner := bufio.NewScanner(os.Stdin)\n    for scanner.Scan() {\n        ucl := strings.ToUpper(scanner.Text())\n        fmt.Println(ucl)\n    }\n    if err := scanner.Err(); err != nil {\n        fmt.Fprintln(os.Stderr, "error:", err)\n        os.Exit(1)\n    }\n}`,
    interactive: 'lineFilter',
  },
  'file-paths': {
    title: 'File Paths', difficulty: 1,
    analogy: "GPS for your filesystem — path/filepath handles joining paths, extracting filenames and extensions, and works correctly across operating systems.",
    keyInsight: 'filepath.Join builds paths correctly per-OS. Base, Dir, Ext extract components. Use filepath, not string concatenation.',
    code: `package main\n\nimport (\n    "fmt"\n    "path/filepath"\n)\n\nfunc main() {\n    p := filepath.Join("dir1", "dir2", "filename")\n    fmt.Println(p)\n    fmt.Println(filepath.Dir(p))\n    fmt.Println(filepath.Base(p))\n    fmt.Println(filepath.Ext("config.json"))\n}`,
    interactive: 'filePath',
  },
  'directories': {
    title: 'Directories', difficulty: 1,
    analogy: "Exploring a file cabinet — create new folders, list what's inside, and walk through nested drawers recursively.",
    keyInsight: 'os.Mkdir/MkdirAll create directories. os.ReadDir lists contents. filepath.WalkDir recursively traverses directory trees.',
    code: `package main\n\nimport (\n    "fmt"\n    "os"\n    "path/filepath"\n)\n\nfunc main() {\n    os.Mkdir("subdir", 0755)\n    defer os.RemoveAll("subdir")\n    os.MkdirAll("subdir/parent/child", 0755)\n\n    entries, _ := os.ReadDir("subdir/parent")\n    for _, e := range entries {\n        fmt.Println(e.Name(), e.IsDir())\n    }\n    filepath.WalkDir("subdir", func(path string, d os.DirEntry, err error) error {\n        fmt.Println(path)\n        return nil\n    })\n}`,
    interactive: 'directory',
  },
  'temporary-files-and-directories': {
    title: 'Temp Files and Dirs', difficulty: 1,
    analogy: "Scratch paper — create it when you need it, use it, then throw it away. OS chooses the location so you don't worry about naming collisions.",
    keyInsight: 'os.CreateTemp/MkdirTemp create unique temporary files/dirs. Always defer cleanup (os.Remove). The OS handles unique naming.',
    code: `package main\n\nimport (\n    "fmt"\n    "os"\n    "path/filepath"\n)\n\nfunc main() {\n    f, _ := os.CreateTemp("", "sample")\n    defer os.Remove(f.Name())\n    fmt.Println("Temp file:", f.Name())\n    f.Write([]byte{1, 2, 3})\n\n    dname, _ := os.MkdirTemp("", "sampledir")\n    defer os.RemoveAll(dname)\n    fname := filepath.Join(dname, "file1")\n    os.WriteFile(fname, []byte{1, 2}, 0666)\n}`,
    interactive: 'tempFile',
  },
  'embed-directive': {
    title: 'Embed Directive', difficulty: 2,
    analogy: "Baking assets into your binary — instead of shipping files alongside your program, //go:embed packs them INSIDE the executable.",
    keyInsight: '//go:embed bundles files into the Go binary at compile time. Supports string, []byte, and embed.FS for directories.',
    code: `package main\n\nimport (\n    "embed"\n    "fmt"\n)\n\n//go:embed hello.txt\nvar s string\n\n//go:embed hello.txt\nvar b []byte\n\n//go:embed hello.txt\nvar f embed.FS\n\nfunc main() {\n    fmt.Println(s)\n    fmt.Println(string(b))\n    data, _ := f.ReadFile("hello.txt")\n    fmt.Println(string(data))\n}`,
    interactive: 'embed',
  },

  // ═══════════════════════════════════════════════════════════════
  // SYSTEM & NET
  // ═══════════════════════════════════════════════════════════════
  'testing-and-benchmarking': {
    title: 'Testing & Benchmarking', difficulty: 2,
    analogy: "Quality control and speed testing — _test.go files verify correctness, while Benchmark* functions measure performance.",
    keyInsight: 'Test files end in _test.go. Test functions start with Test*, take *testing.T. Benchmarks start with Benchmark*, take *testing.B.',
    code: `// intutils_test.go\npackage main\n\nimport "testing"\n\nfunc IntMin(a, b int) int {\n    if a < b { return a }\n    return b\n}\n\nfunc TestIntMinBasic(t *testing.T) {\n    ans := IntMin(2, -2)\n    if ans != -2 {\n        t.Errorf("IntMin(2,-2) = %d; want -2", ans)\n    }\n}\n\nfunc BenchmarkIntMin(b *testing.B) {\n    for i := 0; i < b.N; i++ {\n        IntMin(1, 2)\n    }\n}`,
    interactive: 'testing',
  },
  'command-line-arguments': {
    title: 'Command-Line Arguments', difficulty: 1,
    analogy: "Instructions you give when launching a program — like telling a GPS your destination before you start driving.",
    keyInsight: 'os.Args is a slice of strings. os.Args[0] is the program name, os.Args[1:] are the arguments.',
    code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    argsWithProg := os.Args\n    argsWithoutProg := os.Args[1:]\n    arg := os.Args[3]\n    fmt.Println(argsWithProg)\n    fmt.Println(argsWithoutProg)\n    fmt.Println(arg)\n}`,
    interactive: 'cliArgs',
  },
  'command-line-flags': {
    title: 'Command-Line Flags', difficulty: 1,
    analogy: "Switches and dials on a dashboard — named parameters like --port=8080 or --verbose that configure your program.",
    keyInsight: 'flag package parses --name=value args. flag.String/Int/Bool define flags with defaults. flag.Parse() processes them.',
    code: `package main\n\nimport (\n    "flag"\n    "fmt"\n)\n\nfunc main() {\n    wordPtr := flag.String("word", "foo", "a string")\n    numbPtr := flag.Int("numb", 42, "an int")\n    forkPtr := flag.Bool("fork", false, "a bool")\n    flag.Parse()\n    fmt.Println("word:", *wordPtr)\n    fmt.Println("numb:", *numbPtr)\n    fmt.Println("fork:", *forkPtr)\n    fmt.Println("tail:", flag.Args())\n}`,
    interactive: 'cliFlags',
  },
  'command-line-subcommands': {
    title: 'CLI Subcommands', difficulty: 2,
    analogy: "A multi-tool where 'git commit' and 'git push' are different sub-tools under the same umbrella. Each subcommand has its own flags.",
    keyInsight: 'Use flag.NewFlagSet for each subcommand. Check os.Args[1] to determine which subcommand, then parse its specific flags.',
    code: `package main\n\nimport (\n    "flag"\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    fooCmd := flag.NewFlagSet("foo", flag.ExitOnError)\n    fooEnable := fooCmd.Bool("enable", false, "enable")\n\n    barCmd := flag.NewFlagSet("bar", flag.ExitOnError)\n    barLevel := barCmd.Int("level", 0, "level")\n\n    switch os.Args[1] {\n    case "foo":\n        fooCmd.Parse(os.Args[2:])\n        fmt.Println("enable:", *fooEnable)\n    case "bar":\n        barCmd.Parse(os.Args[2:])\n        fmt.Println("level:", *barLevel)\n    }\n}`,
    interactive: 'cliSubcmd',
  },
  'environment-variables': {
    title: 'Environment Variables', difficulty: 1,
    analogy: "Settings written on the walls of a room before you enter — your program reads them to know how to behave.",
    keyInsight: 'os.Setenv/Getenv for individual vars. os.Environ() returns all as key=value strings. Essential for 12-factor app configuration.',
    code: `package main\n\nimport (\n    "fmt"\n    "os"\n    "strings"\n)\n\nfunc main() {\n    os.Setenv("FOO", "1")\n    fmt.Println("FOO:", os.Getenv("FOO"))\n    fmt.Println("BAR:", os.Getenv("BAR"))\n    for _, e := range os.Environ() {\n        pair := strings.SplitN(e, "=", 2)\n        fmt.Println(pair[0])\n    }\n}`,
    interactive: 'envVars',
  },
  'logging': {
    title: 'Logging', difficulty: 1,
    analogy: "A ship's logbook — recording what happened and when. Go's log/slog package provides structured, leveled logging.",
    keyInsight: 'log for simple logging with timestamps. log/slog for structured, leveled logging (Info, Warn, Error). Supports JSON output.',
    code: `package main\n\nimport (\n    "log"\n    "log/slog"\n    "os"\n)\n\nfunc main() {\n    log.Println("standard logger")\n    slog.Info("hello", "key", "val", "age", 25)\n    slog.Warn("warning message")\n\n    handler := slog.NewJSONHandler(os.Stderr,\n        &slog.HandlerOptions{Level: slog.LevelDebug})\n    logger := slog.New(handler)\n    logger.Info("json logger", "count", 3)\n}`,
    interactive: 'logging',
  },
  'http-client': {
    title: 'HTTP Client', difficulty: 2,
    analogy: "Ordering food online — you make a request (GET/POST), the server prepares your order, and sends back a response.",
    keyInsight: 'http.Get for simple requests. Read response.Body (defer Close!). http.NewRequest + Client.Do for customized requests.',
    code: `package main\n\nimport (\n    "bufio"\n    "fmt"\n    "net/http"\n)\n\nfunc main() {\n    resp, err := http.Get("https://gobyexample.com")\n    if err != nil { panic(err) }\n    defer resp.Body.Close()\n\n    fmt.Println("Status:", resp.Status)\n    scanner := bufio.NewScanner(resp.Body)\n    for i := 0; scanner.Scan() && i < 5; i++ {\n        fmt.Println(scanner.Text())\n    }\n}`,
    interactive: 'httpClient',
  },
  'http-server': {
    title: 'HTTP Server', difficulty: 2,
    analogy: "Opening a restaurant — you define handlers (kitchen stations) for different URLs (menu items), then start listening for customers on a port.",
    keyInsight: 'http.HandleFunc registers route handlers. http.ListenAndServe starts the server. Handlers get ResponseWriter and *Request.',
    code: `package main\n\nimport (\n    "fmt"\n    "net/http"\n)\n\nfunc hello(w http.ResponseWriter, req *http.Request) {\n    fmt.Fprintf(w, "hello\\n")\n}\nfunc headers(w http.ResponseWriter, req *http.Request) {\n    for name, headers := range req.Header {\n        for _, h := range headers {\n            fmt.Fprintf(w, "%v: %v\\n", name, h)\n        }\n    }\n}\n\nfunc main() {\n    http.HandleFunc("/hello", hello)\n    http.HandleFunc("/headers", headers)\n    http.ListenAndServe(":8090", nil)\n}`,
    interactive: 'httpServer',
  },
  'tcp-server': {
    title: 'TCP Server', difficulty: 2,
    analogy: "A telephone operator — listen for incoming calls (connections), spawn a new handler (goroutine) for each call.",
    keyInsight: 'net.Listen creates a TCP listener. Accept blocks for connections. Handle each connection in a goroutine for concurrency.',
    code: `package main\n\nimport (\n    "fmt"\n    "net"\n    "os"\n)\n\nfunc main() {\n    l, _ := net.Listen("tcp", ":8080")\n    defer l.Close()\n    for {\n        conn, _ := l.Accept()\n        go func(c net.Conn) {\n            defer c.Close()\n            c.Write([]byte("hello\\n"))\n        }(conn)\n    }\n    _ = fmt.Println; _ = os.Exit\n}`,
    interactive: 'tcpServer',
  },
  'context': {
    title: 'Context', difficulty: 3,
    analogy: "A wristband at a festival — it carries your info (values), your ticket expiry (deadline), and a way to get kicked out early (cancellation). It flows down the call chain.",
    keyInsight: 'context.Context carries deadlines, cancellation signals, and values across API boundaries. Essential for HTTP handlers and goroutine lifecycle.',
    code: `package main\n\nimport (\n    "fmt"\n    "net/http"\n    "time"\n)\n\nfunc hello(w http.ResponseWriter, req *http.Request) {\n    ctx := req.Context()\n    fmt.Println("handler started")\n    defer fmt.Println("handler ended")\n    select {\n    case <-time.After(10 * time.Second):\n        fmt.Fprintf(w, "hello\\n")\n    case <-ctx.Done():\n        err := ctx.Err()\n        fmt.Println("server:", err)\n    }\n}\n\nfunc main() {\n    http.HandleFunc("/hello", hello)\n    http.ListenAndServe(":8090", nil)\n}`,
    interactive: 'context',
  },
  'spawning-processes': {
    title: 'Spawning Processes', difficulty: 2,
    analogy: "Hiring a contractor — your Go program launches an external program, feeds it input, waits for it to finish, and collects the output.",
    keyInsight: 'exec.Command creates a process. Run() blocks until complete. Output() captures stdout. StdinPipe/StdoutPipe for streaming I/O.',
    code: `package main\n\nimport (\n    "fmt"\n    "os/exec"\n)\n\nfunc main() {\n    dateCmd := exec.Command("date")\n    dateOut, _ := dateCmd.Output()\n    fmt.Println("> date")\n    fmt.Println(string(dateOut))\n\n    lsCmd := exec.Command("bash", "-c", "ls -a -l -h")\n    lsOut, _ := lsCmd.Output()\n    fmt.Println("> ls")\n    fmt.Println(string(lsOut))\n}`,
    interactive: 'spawn',
  },
  'execing-processes': {
    title: "Exec'ing Processes", difficulty: 2,
    analogy: "Shape-shifting — your Go program completely REPLACES itself with another program. Unlike spawning, exec transforms you into the new program.",
    keyInsight: 'syscall.Exec replaces the current process entirely (Unix exec). The Go process ceases to exist. Used for wrappers that set up environment.',
    code: `package main\n\nimport (\n    "os"\n    "os/exec"\n    "syscall"\n)\n\nfunc main() {\n    binary, _ := exec.LookPath("ls")\n    args := []string{"ls", "-a", "-l", "-h"}\n    env := os.Environ()\n    syscall.Exec(binary, args, env)\n}`,
    interactive: 'execProcess',
  },
  'signals': {
    title: 'Signals', difficulty: 2,
    analogy: "A fire alarm system — your program registers to listen for specific signals (SIGINT from Ctrl+C, SIGTERM from kill) and responds gracefully.",
    keyInsight: 'signal.Notify routes OS signals to a channel. Listen in a goroutine, handle graceful shutdown. Essential for production services.',
    code: `package main\n\nimport (\n    "fmt"\n    "os"\n    "os/signal"\n    "syscall"\n)\n\nfunc main() {\n    sigs := make(chan os.Signal, 1)\n    signal.Notify(sigs, syscall.SIGINT, syscall.SIGTERM)\n    done := make(chan bool, 1)\n    go func() {\n        sig := <-sigs\n        fmt.Println()\n        fmt.Println(sig)\n        done <- true\n    }()\n    fmt.Println("awaiting signal")\n    <-done\n    fmt.Println("exiting")\n}`,
    interactive: 'signals',
  },
  'exit': {
    title: 'Exit', difficulty: 1,
    analogy: "The emergency exit — os.Exit immediately terminates the program with a status code. Deferred functions do NOT run. Use sparingly.",
    keyInsight: "os.Exit(code) terminates immediately. Deferred functions won't run! Status 0 = success, non-zero = error.",
    code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    defer fmt.Println("!")  // won't run!\n    os.Exit(3)\n}`,
    interactive: 'exit',
  },
};

export default TOPICS;
