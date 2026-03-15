export default {

  // ---------------------------------------------------------------------------
  // 1. Arrays
  // ---------------------------------------------------------------------------
  'arrays': {
    explanation:
      `Arrays are Go's most straightforward collection — a fixed-size, ordered list of elements that all share the same type. Think of them like an egg carton: you pick the size up front, and that's what you get. No expanding, no shrinking.

## The Size Is Part of the Type

This is the thing that trips people up first. \`[3]int\` and \`[5]int\` are **completely different types** in Go. You can't assign one to the other, pass one where the other is expected, or even compare them. It's like trying to fit a 6-pack into a 12-pack slot — the compiler just says no.

> Coming from Python or JavaScript? Over there, arrays/lists grow dynamically. In Go, if you want that flexibility, you want **slices** (the next topic). Arrays are the rigid foundation that slices are built on.

## Declaration and Zero Values

When you declare an array with \`var a [5]int\`, all five elements are immediately set to their **zero value** (\`0\` for \`int\`, \`""\` for \`string\`, etc.). There's no such thing as a "nil" or "empty" array — the memory is allocated and ready to go.

You've got a few ways to create them:
- \`[3]string{"go", "rust", "python"}\` — literal with explicit size
- \`[...]int{10, 20, 30}\` — let the compiler count for you (lazy in the best way)
- \`[8]bool{1: true, 5: true}\` — sparse init, only set specific indices

## Value Semantics (The Big One)

Here's where arrays get interesting. When you assign an array to another variable or pass it to a function, **the entire array is copied**. Every. Single. Element. Mutations to the copy don't touch the original.

This is the *opposite* of how slices, maps, and channels work, and it catches a lot of newcomers off guard. The upside? No accidental side effects. The downside? Passing a \`[10000]int\` to a function copies 80KB of data every time. Ouch.

## When to Actually Use Arrays

Honestly? Most Go code uses slices instead. But arrays shine in specific spots:
- **Cryptographic digests** — \`[32]byte\` for SHA-256
- **Fixed-size lookup tables** — when the size is truly known at compile time
- **Backing store for slices** — arrays are what slices reference under the hood
- **Map keys** — arrays are comparable with \`==\`, so they work as map keys (slices can't do this!)

## Iteration and Comparison

You can loop over arrays with \`for i, v := range arr\` just like slices. \`len()\` returns the array length, which always matches the compile-time size. And if the element type is comparable, you can use \`==\` to compare two arrays directly — handy for things like coordinate pairs or composite map keys.`,

    realWorld: [
      {
        title: 'Cryptographic hash storage',
        description:
          'The Go standard library uses arrays for cryptographic digests. For example, sha256.Sum256() returns [32]byte, not a slice. This guarantees at the type level that the result is always exactly 32 bytes, preventing accidental truncation or extension. If you need to pass this to a function expecting a slice, you can use hash[:] to create a slice backed by the array.',
      },
      {
        title: 'Fixed-size pixel buffers in image processing',
        description:
          'When processing images of a known, fixed resolution (such as 8x8 DCT blocks in JPEG encoding), arrays like [64]float64 guarantee the block size at compile time. The value semantics mean each processing stage gets its own copy of the block, avoiding data races in concurrent pipelines without any explicit synchronization.',
      },
    ],

    patterns: [
      {
        name: 'Array Declaration and Initialization',
        code:
`// Zero-value initialization
var counts [5]int // [0, 0, 0, 0, 0]

// Literal initialization
primes := [5]int{2, 3, 5, 7, 11}

// Compiler-counted length
vowels := [...]byte{'a', 'e', 'i', 'o', 'u'}

// Sparse initialization with indices
flags := [8]bool{1: true, 5: true} // index 1 and 5 are true, rest false`,
        description:
          'Go offers several ways to declare and initialize arrays. Use [...] when you want the compiler to infer the length from the literal, which avoids manually counting elements and keeps the length in sync with the data.',
      },
      {
        name: 'Iterating with for-range',
        code:
`func sumArray(nums [5]int) int {
    total := 0
    for _, v := range nums {
        total += v
    }
    return total
}`,
        description:
          'The for-range loop is the idiomatic way to iterate over arrays. Use _ for the index if you only need the value. Note that nums is a copy of the array since arrays have value semantics.',
      },
      {
        name: 'Using arrays as map keys',
        code:
`// Counting unique coordinate pairs
type Point [2]int

func countUniquePoints(pts []Point) int {
    seen := make(map[Point]bool)
    for _, p := range pts {
        seen[p] = true
    }
    return len(seen)
}`,
        description:
          'Because arrays are comparable, they can serve as map keys. This is useful for coordinate pairs, composite keys, and deduplication. Slices cannot be used as map keys, so converting to an array is a common workaround.',
      },
      {
        name: 'Passing arrays by pointer to avoid copies',
        code:
`func zero(arr *[1024]int) {
    for i := range arr {
        arr[i] = 0
    }
}

func main() {
    var bigArray [1024]int
    // ... populate bigArray ...
    zero(&bigArray) // pass pointer, no copy
}`,
        description:
          'For large arrays, pass a pointer to avoid copying the entire array on each function call. The function receives a reference to the original array, so mutations affect the caller. In practice, this is rare because slices are preferred for large collections.',
      },
    ],

    bestPractices: [
      'Prefer slices over arrays unless you specifically need a fixed, compile-time-known size — slices are more flexible, more idiomatic, and passed by reference automatically.',
      'Use [...] syntax when initializing array literals so the compiler counts the elements for you, reducing the risk of a mismatch between the declared length and the number of elements.',
      'Remember that array assignment creates a full copy — if you pass a [10000]int to a function, 80KB of data is copied on every call. Use a pointer or convert to a slice if this is a concern.',
      'Use arrays as map keys when you need composite keys (like coordinate pairs), since slices are not comparable and cannot be used as map keys.',
      'Leverage zero-value initialization — var buf [256]byte gives you a ready-to-use 256-byte buffer filled with zeros, no make() or explicit initialization needed.',
      'When converting an array to a slice with arr[:], understand that the resulting slice references the original array memory. Modifying the slice modifies the array.',
      'Use named array types (type Digest [32]byte) to add semantic meaning and enable methods on the type, rather than using raw [32]byte everywhere.',
    ],

    mistakes: [
      'Expecting arrays of different sizes to be interchangeable — [3]int and [5]int are completely different types in Go. You cannot assign one to the other or pass one where the other is expected. Use slices if you need variable-length collections.',
      'Forgetting value semantics and expecting mutations to propagate — when you pass an array to a function or assign it to another variable, a copy is made. Changes to the copy do not affect the original. Pass a pointer if you need mutation.',
      'Using arrays when slices would be more appropriate — new Go developers sometimes use arrays out of habit from other languages. If the size could ever change, or if you want to pass data without copying, use a slice.',
      'Confusing array length with slice capacity — arrays have no concept of capacity separate from length. len() always returns the compile-time size. This distinction only applies to slices.',
      'Indexing out of bounds — accessing arr[5] on a [5]int array panics at runtime. The valid indices are 0 through 4. Go performs bounds checking at runtime, and there is no way to disable it.',
      'Not realizing that range copies the element — in for i, v := range arr, v is a copy of arr[i]. Modifying v does not modify the array. Modify arr[i] directly if you need to change elements during iteration.',
      'Creating very large arrays on the stack — arrays are stack-allocated by default. A [1000000]int (8MB) could cause a stack overflow. For large buffers, use slices with make(), which allocates on the heap.',
    ],
  },

  // ---------------------------------------------------------------------------
  // 2. Slices
  // ---------------------------------------------------------------------------
  'slices': {
    explanation:
      `If arrays are egg cartons, slices are those expandable accordion folders — they grow, shrink, and adapt. Slices are *the* collection type in Go. You'll use them everywhere, so understanding how they actually work under the hood will save you from some truly head-scratching bugs.

## The Slice Header: Three Fields That Run the Show

A slice isn't the data itself — it's a **lightweight descriptor** (just 24 bytes on 64-bit systems) with three fields:
- **Pointer** — points to the first element in an underlying array
- **Length** — how many elements are currently in the slice
- **Capacity** — how many elements fit before the backing array needs to grow

When you write \`make([]int, 5, 10)\`, Go allocates a backing array of 10 ints. Your slice points to it with length 5 and capacity 10. You can access elements up to the length, but \`append\` can grow the slice up to the capacity for free — no new memory needed.

## The Append Dance

When \`append()\` exceeds the capacity, Go allocates a **new, larger array** (roughly double the size), copies everything over, and returns a fresh slice header. The old array gets garbage collected if nothing else points to it.

**Critical rule:** always assign the result back — \`s = append(s, elem)\`. If you throw away the return value, you might lose your data when a reallocation happens. This is probably the #1 slice mistake in Go.

## Shared Backing Arrays (Here Be Dragons)

Two slices can share the same backing array. Modify an element through one slice, and the other sees the change. This is useful... until it isn't.

The sneaky part: appending to one slice *might* affect the other, or it might not — it depends on whether the append triggered a reallocation. This "sometimes shared, sometimes not" behavior is the source of many subtle bugs.

> Think of it like two people editing the same Google Doc. If one person makes a copy (reallocation), they're now working on separate documents — but there's no notification that this happened.

## Sub-Slicing and the Three-Index Trick

\`s[low:high]\` creates a new slice header sharing the same backing array. The three-index form \`s[low:high:max]\` sets the capacity to \`max-low\`, which limits how far the sub-slice can grow before it *must* reallocate. This prevents one sub-slice from accidentally stomping on data visible to another.

## Nil vs Empty Slices

A **nil slice** (\`var s []int\`) and an **empty slice** (\`s := []int{}\`) behave identically for \`len\`, \`cap\`, \`append\`, and \`range\`. The only real difference? JSON marshaling — nil becomes \`null\`, empty becomes \`[]\`. Prefer nil slices as zero values unless your API specifically needs a non-null JSON array.

## The Standard Library Has Your Back

Go 1.21+ introduced the \`slices\` package with generic helpers like \`slices.Sort\`, \`slices.Contains\`, \`slices.Delete\`, and \`slices.Compact\`. Use them instead of rolling your own — they're tested, optimized, and idiomatic.`,

    realWorld: [
      {
        title: 'HTTP request batching in an API gateway',
        description:
          'An API gateway collects incoming requests into batches before forwarding them to a backend service. A slice is used as the batch buffer, with make([]Request, 0, batchSize) pre-allocating capacity to avoid repeated allocations during the batching window. When the batch is full or the timer fires, the slice is sent on a channel and a new one is allocated. The explicit capacity ensures that typical batch sizes incur zero allocations during the collection phase.',
      },
      {
        title: 'Log processing pipeline with sub-slicing',
        description:
          'A log processor reads a large file into memory as a []byte and uses sub-slicing to extract individual log lines without copying. Each line is a []byte pointing into the original buffer. This technique processes multi-gigabyte log files with minimal memory overhead, but requires awareness that the entire original buffer stays in memory as long as any sub-slice references it. If only a few lines are needed long-term, they should be copied with append([]byte{}, line...) to let the large buffer be garbage collected.',
      },
    ],

    patterns: [
      {
        name: 'Creating slices',
        code:
`// Nil slice (preferred zero value)
var names []string // nil, len=0, cap=0

// Empty literal (non-nil, len=0)
tags := []string{} // not nil, len=0, cap=0

// Initialized literal
primes := []int{2, 3, 5, 7, 11}

// make with length and capacity
buf := make([]byte, 0, 4096) // len=0, cap=4096

// make with length only (capacity = length)
grid := make([]int, 100) // len=100, cap=100, all zeros`,
        description:
          'The four ways to create slices serve different purposes. Use nil slices as default values, literals for known data, make with capacity for append-heavy workloads, and make with length for fixed-size buffers.',
      },
      {
        name: 'Append and grow',
        code:
`func collectEvenNumbers(max int) []int {
    // Pre-allocate estimated capacity
    evens := make([]int, 0, max/2)
    for i := 0; i <= max; i += 2 {
        evens = append(evens, i)
    }
    return evens
}

// Append another slice with ...
func merge(a, b []int) []int {
    result := make([]int, 0, len(a)+len(b))
    result = append(result, a...)
    result = append(result, b...)
    return result
}`,
        description:
          'Always assign the return value of append back to the slice variable. Pre-allocating capacity with make avoids repeated reallocations when the final size is known or estimable. Use the ... spread operator to append all elements of another slice.',
      },
      {
        name: 'Copy for independent data',
        code:
`func safeCopy(src []int) []int {
    dst := make([]int, len(src))
    copy(dst, src)
    return dst
}

// Alternative: clone with append
func clone(src []int) []int {
    return append([]int(nil), src...)
}

// Go 1.21+ standard library
// import "slices"
// dst := slices.Clone(src)`,
        description:
          'copy() creates an independent clone of slice data, breaking the shared backing array. Use this when you need to store a snapshot that will not be affected by future modifications to the original. In Go 1.21+, slices.Clone is the idiomatic approach.',
      },
      {
        name: 'Three-index slicing to limit capacity',
        code:
`func processChunk(data []byte) {
    // chunk shares data's array, but capacity is limited
    chunk := data[10:20:20] // len=10, cap=10

    // Appending to chunk will allocate a new array
    // instead of overwriting data[20:]
    chunk = append(chunk, 0xFF)
}`,
        description:
          'The three-index slice expression s[low:high:max] sets the capacity to max-low. This is crucial when passing sub-slices to functions that may append, preventing them from overwriting data beyond their intended range.',
      },
      {
        name: 'Deleting elements from a slice',
        code:
`// Delete element at index i (order-preserving)
func deleteOrdered(s []int, i int) []int {
    return append(s[:i], s[i+1:]...)
}

// Delete element at index i (fast, does not preserve order)
func deleteUnordered(s []int, i int) []int {
    s[i] = s[len(s)-1]
    return s[:len(s)-1]
}

// Go 1.21+: slices.Delete(s, i, i+1)`,
        description:
          'Deleting from the middle of a slice requires shifting elements. The order-preserving version uses append to shift left, while the unordered version swaps with the last element for O(1) performance. Go 1.21+ provides slices.Delete as the standard approach.',
      },
      {
        name: 'Filter in place without allocation',
        code:
`func filterInPlace(s []string, keep func(string) bool) []string {
    n := 0
    for _, v := range s {
        if keep(v) {
            s[n] = v
            n++
        }
    }
    return s[:n]
}`,
        description:
          'This pattern reuses the existing backing array by writing kept elements to the front and reslicing. It avoids allocation entirely, making it suitable for hot paths. The trade-off is that it mutates the original slice.',
      },
    ],

    bestPractices: [
      'Always assign the return value of append — s = append(s, x). Discarding the return value is a bug because append may allocate a new backing array, and the old slice header will be stale.',
      'Pre-allocate capacity with make([]T, 0, estimatedSize) when the approximate final size is known. This avoids repeated reallocation and copying during append loops, which can be the difference between O(n) and O(n log n) allocation cost.',
      'Prefer nil slices (var s []T) over empty literals (s := []T{}) as zero values. They behave identically for len, cap, range, and append, but nil slices use no memory and are the idiomatic Go default.',
      'Use the three-index slice s[low:high:max] when sub-slicing data that another part of the code may also reference. This prevents append from overwriting shared data beyond the sub-slice boundary.',
      'Use copy() or slices.Clone() to break backing array sharing when you need an independent copy. Sub-slices share memory with the original, which can cause subtle bugs and prevent garbage collection of large buffers.',
      'Be aware that a small sub-slice of a large slice keeps the entire backing array alive in memory. Copy the needed data into a new slice if the original can be large and the sub-slice is long-lived.',
      'Use the slices package (Go 1.21+) for sorting, searching, comparing, and manipulating slices. Functions like slices.Sort, slices.Contains, and slices.Compact are generic, tested, and idiomatic.',
      'For concurrent access to a slice, protect it with a mutex or use channels. Slices are not safe for concurrent reads and writes. Even concurrent reads are only safe if no goroutine is writing.',
      'When returning a slice from a function, document whether the caller owns the data or shares it with the function. Ownership ambiguity is a common source of bugs in Go.',
      'Use clear(s) (Go 1.21+) to zero all elements of a slice without changing its length or capacity, which is useful for resetting buffers.',
    ],

    mistakes: [
      'Forgetting to assign the return value of append — writing append(s, x) without s = means the updated slice header is discarded. If append triggered a reallocation, the original s still points at the old, smaller array and the new element is lost.',
      'Assuming sub-slices are independent — a := []int{1,2,3,4,5}; b := a[1:3] makes b share memory with a. Modifying b[0] changes a[1]. Use copy or slices.Clone when independence is needed.',
      'Appending to a sub-slice and overwriting shared data — if b := a[:2] and a has capacity beyond index 2, then append(b, 99) overwrites a[2]. Use three-index slicing b := a[:2:2] to prevent this.',
      'Iterating and modifying the same slice — deleting elements while iterating with range can skip elements or panic because the slice length changes underneath the loop. Iterate backwards, use a filter pattern, or build a new slice.',
      'Passing a slice to a goroutine without considering that the caller may modify it later — the goroutine and caller share the backing array. Copy the slice before sending it to a goroutine if the caller continues to modify it.',
      'Growing a slice in a loop without pre-allocating capacity — for i := 0; i < 1000000; i++ { s = append(s, i) } performs approximately 20 reallocations and copies. make([]int, 0, 1000000) eliminates all of them.',
      'Confusing length and capacity — s := make([]int, 5) creates a slice with length 5, so s[0] through s[4] are valid. s := make([]int, 0, 5) creates an empty slice with capacity 5, and s[0] panics. Use append to add elements to a zero-length slice.',
      'Keeping a reference to a huge backing array through a small slice — reading a 1GB file into a []byte and storing file[:100] keeps the entire 1GB alive. Copy the 100 bytes to a new slice to allow garbage collection.',
      'Using a nil slice where a non-nil empty slice is needed for JSON marshaling — json.Marshal on a nil []int produces null, while json.Marshal on []int{} produces []. API consumers often expect [] for empty arrays.',
      'Not using slices.Grow (Go 1.21+) before a batch append — slices.Grow(s, n) ensures s has room for n more elements without reallocating, which is clearer and more efficient than manual capacity math.',
    ],
  },

  // ---------------------------------------------------------------------------
  // 3. Maps
  // ---------------------------------------------------------------------------
  'maps': {
    explanation:
      `Maps are Go's built-in hash tables — your go-to for storing key-value pairs with blazing fast lookups. Think of them as a phone book: give me a name (key), I'll give you a number (value). Average O(1) for lookups, inserts, and deletes.

## Creating Maps

You've got two main options:
- \`make(map[string]int)\` — empty map, ready for business
- \`map[string]int{"alice": 30, "bob": 25}\` — literal with initial data

**Watch out for nil maps!** A \`var m map[string]int\` is nil. You can *read* from it (you'll just get zero values), but *writing* to a nil map causes a runtime panic. Always initialize before writing. This one bites everyone at least once.

## Key Requirements

Map keys must be **comparable** — types that support \`==\` and \`!=\`. This includes numbers, strings, booleans, pointers, channels, arrays, and structs with all-comparable fields. Things that *can't* be keys: slices, maps, and functions. Need a composite key? Use a struct or an array.

## The Comma-Ok Idiom (Your New Best Friend)

Here's a classic gotcha: looking up a missing key doesn't error — it silently returns the zero value. Is that \`0\` because the key doesn't exist, or because someone stored \`0\`? Enter the **comma-ok idiom**:

\`value, ok := m[key]\` — \`ok\` is \`true\` if the key exists, \`false\` if it doesn't. Always use this when zero values are meaningful in your domain.

## Iteration Order Is Random (On Purpose!)

Go intentionally randomizes map iteration order. This isn't a bug — it's a feature. The language spec says "don't depend on iteration order," and the runtime enforces it by shuffling things around between runs. If you need sorted output, collect the keys into a slice, sort it, and iterate in that order.

## Concurrency: Maps Will Crash Your Program

This one's serious. Reading from a map while another goroutine writes to it doesn't just give you bad data — it triggers a **fatal runtime error** and your program dies. Not a panic you can recover from. Dead.

For concurrent access, wrap your map with \`sync.RWMutex\` (good for most cases) or use \`sync.Map\` (only faster for read-heavy workloads with stable keys). Don't skip this.

## Handy Built-ins

- \`delete(m, key)\` — removes a key (safe to call even if the key doesn't exist)
- \`clear(m)\` — (Go 1.21+) wipes all entries, keeps the allocated memory
- The \`maps\` package (Go 1.21+) gives you \`maps.Keys\`, \`maps.Values\`, \`maps.Clone\`, and \`maps.Equal\`

> Go doesn't have a built-in set type, but \`map[T]struct{}\` is the idiomatic workaround. The empty struct costs zero bytes per entry — it's just a collection of keys with no values.`,

    realWorld: [
      {
        title: 'In-memory cache for database query results',
        description:
          'A web service caches database query results in a map[string]CachedResult where the key is a normalized query string. The cache uses a sync.RWMutex to allow concurrent reads while serializing writes. On cache miss, the query is executed against the database, the result stored in the map with a TTL, and a background goroutine periodically evicts expired entries using range and delete. The comma-ok idiom is used to distinguish between a cached "not found" result and a cache miss.',
      },
      {
        title: 'Configuration registry for feature flags',
        description:
          'A feature flag system uses map[string]bool to store which features are enabled. At startup, flags are loaded from a YAML config file into the map. The map is then read concurrently by HTTP handlers, so it is wrapped in a struct with a sync.RWMutex. The comma-ok idiom detects unknown flags (typos in config), and maps.Clone creates snapshots for audit logging.',
      },
    ],

    patterns: [
      {
        name: 'Creating and populating maps',
        code:
`// make
userAges := make(map[string]int)
userAges["alice"] = 30
userAges["bob"] = 25

// Literal
statusCodes := map[int]string{
    200: "OK",
    404: "Not Found",
    500: "Internal Server Error",
}

// Nested map
graph := make(map[string]map[string]int)
graph["A"] = map[string]int{"B": 5, "C": 3}`,
        description:
          'Use make for empty maps that will be populated later. Use literals for maps with known initial data. Nested maps require initializing the inner map before use, or you will panic on a nil map write.',
      },
      {
        name: 'Comma-ok idiom for safe lookups',
        code:
`func getUser(users map[string]User, name string) (User, error) {
    user, ok := users[name]
    if !ok {
        return User{}, fmt.Errorf("user %q not found", name)
    }
    return user, nil
}

// Useful for zero-value ambiguity
count, exists := wordCounts[word]
if !exists {
    fmt.Println("word never seen before")
} else if count == 0 {
    fmt.Println("word seen but count reset to zero")
}`,
        description:
          'The comma-ok idiom is essential when the zero value is a valid value in your domain. It distinguishes between "key not found" and "key exists with zero value." Always use it for user-facing lookups and when zero values are meaningful.',
      },
      {
        name: 'Sorted iteration',
        code:
`import (
    "fmt"
    "slices"
    "maps"
)

func printSorted(m map[string]int) {
    keys := slices.Sorted(maps.Keys(m))
    for _, k := range keys {
        fmt.Printf("%s: %d\\n", k, m[k])
    }
}`,
        description:
          'Since map iteration order is random, collect keys, sort them, and iterate in order. Go 1.23+ provides maps.Keys which returns an iterator, and slices.Sorted collects and sorts it. For Go 1.21-1.22, collect keys manually into a slice.',
      },
      {
        name: 'Map as a set',
        code:
`type Set[T comparable] map[T]struct{}

func NewSet[T comparable](items ...T) Set[T] {
    s := make(Set[T], len(items))
    for _, item := range items {
        s[item] = struct{}{}
    }
    return s
}

func (s Set[T]) Contains(item T) bool {
    _, ok := s[item]
    return ok
}

func (s Set[T]) Add(item T) {
    s[item] = struct{}{}
}`,
        description:
          'Go has no built-in set type. A map[T]struct{} is the idiomatic replacement. Using struct{} as the value type costs zero bytes per entry compared to map[T]bool which costs one byte. The generic version works with any comparable type.',
      },
      {
        name: 'Concurrent map with mutex',
        code:
`type SafeMap[K comparable, V any] struct {
    mu sync.RWMutex
    m  map[K]V
}

func NewSafeMap[K comparable, V any]() *SafeMap[K, V] {
    return &SafeMap[K, V]{m: make(map[K]V)}
}

func (sm *SafeMap[K, V]) Get(key K) (V, bool) {
    sm.mu.RLock()
    defer sm.mu.RUnlock()
    v, ok := sm.m[key]
    return v, ok
}

func (sm *SafeMap[K, V]) Set(key K, value V) {
    sm.mu.Lock()
    defer sm.mu.Unlock()
    sm.m[key] = value
}`,
        description:
          'Wrap a map with sync.RWMutex for concurrent access. Use RLock for reads (allows concurrent readers) and Lock for writes (exclusive access). This outperforms sync.Map for most use cases except the two patterns sync.Map is optimized for.',
      },
    ],

    bestPractices: [
      'Always initialize maps before writing to them — var m map[string]int is nil, and m["key"] = 1 will panic. Use make() or a literal to initialize.',
      'Use the comma-ok idiom whenever the zero value could be a valid entry. count, ok := m[key] distinguishes "not found" from "found with value zero."',
      'Prefer map[T]struct{} over map[T]bool for sets. struct{} uses zero bytes, and the comma-ok idiom already provides the existence check.',
      'Never rely on map iteration order — it is randomized by design. If you need deterministic output (for tests, logging, serialization), sort the keys first.',
      'Pre-size maps with make(map[K]V, expectedSize) when the approximate number of entries is known. This reduces rehashing and improves insertion performance.',
      'Protect maps with sync.RWMutex for concurrent access, or use sync.Map for read-heavy workloads where keys are stable. Never read and write a map concurrently without synchronization.',
      'Use delete(m, key) to remove entries. It is safe to call even if the key does not exist. Use clear(m) (Go 1.21+) to remove all entries without reallocating.',
      'Be aware that maps hold references to their keys and values, preventing garbage collection. If you store large values, consider storing pointers map[K]*V instead, and delete entries when they are no longer needed.',
      'Use the maps package (Go 1.21+) for utility functions like maps.Clone (deep copy of the map structure), maps.Keys, maps.Values, and maps.Equal instead of writing manual loops.',
    ],

    mistakes: [
      'Writing to a nil map — var m map[string]int followed by m["key"] = 1 causes a runtime panic. Always initialize with make() or a literal before the first write.',
      'Reading from a map without the comma-ok idiom when zero values are meaningful — m["missing"] returns 0 for map[string]int, which is indistinguishable from a key that exists with value 0.',
      'Depending on map iteration order in tests or serialization — tests that compare map output against a fixed string will be flaky because iteration order changes between runs.',
      'Concurrent map access without synchronization — Go detects concurrent map read/write at runtime and crashes with "fatal error: concurrent map read and map write." This is not a recoverable panic.',
      'Using sync.Map everywhere instead of a regular map with a mutex — sync.Map has higher overhead for typical workloads. It is only faster when keys are written once and read many times, or when goroutines access disjoint key sets.',
      'Not checking for nil inner maps in nested maps — graph["A"]["B"] panics if graph["A"] has not been initialized. Always check and initialize inner maps before writing.',
      'Taking the address of a map value — m["key"].field = x does not compile for map[string]MyStruct. You must read the value, modify it, and write it back: v := m["key"]; v.field = x; m["key"] = v. Alternatively, use map[string]*MyStruct.',
      'Forgetting that map values are not addressable — you cannot take a pointer to m[key] because the map might relocate values during growth. Store pointers in the map if you need addressable values.',
      'Deleting map entries during iteration — this is actually safe in Go (unlike some languages). The specification guarantees that deleting entries during range is well-defined. However, additions during range may or may not be visited.',
    ],
  },

  // ---------------------------------------------------------------------------
  // 4. Structs
  // ---------------------------------------------------------------------------
  'structs': {
    explanation:
      `Structs are how you group related data together in Go — think of them as blueprints or form templates. If you're coming from an OOP language, structs are *kind of* like classes, except they don't do inheritance. They're simpler, and honestly, that's the point.

## Defining and Using Structs

You define a struct with the \`type\` keyword:

\`type User struct { Name string; Email string; Age int }\`

Fields are accessed with dot notation: \`u.Name\`. Structs can hold anything — other structs, slices, maps, even function types. **Unexported fields** (lowercase first letter) are only visible within the defining package, which is Go's version of "private."

## No Constructors? No Problem

Go doesn't have constructors. Instead, the convention is a \`NewXxx\` function:

\`func NewUser(name, email string) (*User, error)\`

For simple structs, direct initialization works great: \`u := User{Name: "Alice", Email: "alice@example.com"}\`. Just **always use named fields** — positional init like \`User{"Alice", "", 0}\` silently breaks when someone adds or reorders fields. Future-you will thank present-you.

## Value Semantics (Copies Everywhere)

Structs are **value types**. Assign a struct to a new variable? Copy. Pass it to a function? Copy. This means changes to the copy don't affect the original — safe, but potentially expensive for large structs.

## Methods: Value vs Pointer Receivers

Methods attach behavior to your structs. The big decision is the **receiver type**:
- **Value receiver** \`func (u User) FullName() string\` — works on a copy, can't modify the original
- **Pointer receiver** \`func (u *User) SetEmail(e string)\` — works on the original, can modify it

> Rule of thumb: use pointer receivers when the method modifies state, when the struct is large, or for consistency (if *any* method uses a pointer receiver, all of them should). Go auto-dereferences for you, so \`u.SetEmail("new@email.com")\` works whether \`u\` is a value or a pointer.

## Design for Useful Zero Values

The zero value of a struct has every field set to *its* zero value. Go's philosophy is that zero values should be **useful out of the box**. \`sync.Mutex\`'s zero value? An unlocked mutex. \`bytes.Buffer\`'s zero value? An empty buffer, ready to write. Try to follow the same principle in your own types.

## Comparability

You can compare structs with \`==\` as long as all fields are comparable types. Got a slice or map field? The struct becomes non-comparable — you'll need a custom comparison function (or \`reflect.DeepEqual\`, but that's slow and best avoided in production).`,

    realWorld: [
      {
        title: 'Domain models in a REST API',
        description:
          'A REST API defines domain models as structs with JSON tags: type Product struct { ID int json:"id"; Name string json:"name"; Price float64 json:"price"; CreatedAt time.Time json:"created_at" }. The struct serves as both the database row representation and the API response shape. A NewProduct constructor validates inputs and returns an error for invalid data. Methods like IsExpired() encapsulate business logic. Pointer receivers are used on methods that update state, while value receivers handle read-only queries.',
      },
      {
        title: 'Configuration management',
        description:
          'A server configuration struct aggregates settings from environment variables, config files, and command-line flags: type Config struct { Port int; DBHost string; LogLevel string; ReadTimeout time.Duration }. A constructor loads defaults, then applies overrides from each source in priority order. The struct is designed so its zero value represents safe defaults (port 8080, log level "info"). The config is created once at startup and passed as a value or pointer to subsystems.',
      },
    ],

    patterns: [
      {
        name: 'Struct definition and initialization',
        code:
`type User struct {
    ID        int
    Name      string
    Email     string
    CreatedAt time.Time
    Active    bool
}

// Named field initialization (always preferred)
u := User{
    Name:  "Alice",
    Email: "alice@example.com",
    Active: true,
}

// Zero-value fields are omitted (ID=0, CreatedAt=zero time)`,
        description:
          'Always use named fields in struct literals. This makes code resilient to field additions and reordering, and clearly documents which fields are being set. Unspecified fields get their zero value.',
      },
      {
        name: 'Constructor pattern',
        code:
`func NewUser(name, email string) (*User, error) {
    if name == "" {
        return nil, errors.New("name is required")
    }
    if !strings.Contains(email, "@") {
        return nil, errors.New("invalid email address")
    }
    return &User{
        Name:      name,
        Email:     email,
        CreatedAt: time.Now(),
        Active:    true,
    }, nil
}`,
        description:
          'The NewXxx constructor pattern validates inputs, sets defaults, and returns a pointer along with an error. Return a pointer when the struct is large, when it will be used with pointer receiver methods, or when nil is a meaningful return value.',
      },
      {
        name: 'Value vs pointer receivers',
        code:
`// Value receiver: does NOT modify the original
func (u User) FullName() string {
    return u.Name
}

// Pointer receiver: DOES modify the original
func (u *User) Deactivate() {
    u.Active = false
}

// Pointer receiver for consistency (even if not mutating)
func (u *User) String() string {
    return fmt.Sprintf("%s <%s>", u.Name, u.Email)
}`,
        description:
          'Use pointer receivers when the method modifies state or the struct is large. For consistency, if any method on a type uses a pointer receiver, all methods should. Go automatically takes the address or dereferences when calling methods, so u.Deactivate() works even if u is a value.',
      },
      {
        name: 'Struct tags for serialization',
        code:
`type APIResponse struct {
    StatusCode int       \`json:"status_code"\`
    Message    string    \`json:"message"\`
    Data       any       \`json:"data,omitempty"\`
    Internal   string    \`json:"-"\`
    CreatedAt  time.Time \`json:"created_at" db:"created_at"\`
}`,
        description:
          'Struct tags control how fields are serialized to JSON, XML, database columns, and more. Use omitempty to skip zero-value fields, "-" to exclude fields entirely, and multiple tags separated by spaces for different serialization targets.',
      },
      {
        name: 'Functional options pattern',
        code:
`type Server struct {
    host    string
    port    int
    timeout time.Duration
}

type Option func(*Server)

func WithPort(port int) Option {
    return func(s *Server) { s.port = port }
}

func WithTimeout(d time.Duration) Option {
    return func(s *Server) { s.timeout = d }
}

func NewServer(host string, opts ...Option) *Server {
    s := &Server{
        host:    host,
        port:    8080,       // default
        timeout: 30 * time.Second, // default
    }
    for _, opt := range opts {
        opt(s)
    }
    return s
}

// Usage:
// srv := NewServer("localhost", WithPort(9090), WithTimeout(10*time.Second))`,
        description:
          'The functional options pattern provides a clean API for configurable structs with many optional fields. Each option is a function that modifies the struct. This avoids long parameter lists, supports defaults, and allows adding new options without breaking existing callers.',
      },
    ],

    bestPractices: [
      'Always use named fields in struct literals — User{Name: "Alice"} is safe against field reordering, while User{"Alice", "", 0} breaks silently when fields are added or moved.',
      'Design structs so their zero value is useful — a zero-value Config should represent safe defaults, a zero-value Counter should count from zero, and a zero-value Builder should be ready to use.',
      'Use unexported fields for encapsulation and provide exported methods for controlled access. This prevents external packages from creating invalid states.',
      'Be consistent with receiver types — if any method on a type has a pointer receiver, all methods should use pointer receivers. Mixing receiver types is confusing and can lead to subtle bugs with interface satisfaction.',
      'Return pointers from constructors when the struct is large, will have pointer receiver methods, or when nil is a meaningful "not found" return value. Return values for small, immutable structs.',
      'Use the functional options pattern for structs with many optional configuration fields. It scales better than positional parameters or config structs as the API evolves.',
      'Use struct tags for serialization but keep them consistent across the codebase. Prefer json:"snake_case" and use omitempty to avoid null fields in API responses.',
      'Prefer composition (struct embedding) over deep nesting. A User with an embedded Address is cleaner than a User with street, city, state, zip fields.',
      'Keep structs focused on a single responsibility. If a struct has 15+ fields, consider breaking it into smaller structs that are composed together.',
    ],

    mistakes: [
      'Using positional initialization in struct literals — User{"Alice", "alice@example.com", 30} compiles but breaks when fields are added, removed, or reordered. Always use named fields.',
      'Mixing value and pointer receivers on the same type — this causes confusion about whether methods modify the receiver and can prevent the type from satisfying interfaces. Pick one receiver type and use it consistently.',
      'Forgetting that structs are value types — passing a User to a function copies all fields. If the function needs to modify the original, it must receive a *User pointer.',
      'Not returning errors from constructors — a NewUser that panics on invalid input is not idiomatic Go. Return (T, error) and let the caller decide how to handle invalid data.',
      'Exporting all struct fields when encapsulation is needed — once a field is exported, it becomes part of the public API and cannot be removed without a breaking change. Start with unexported fields and add accessors as needed.',
      'Comparing structs that contain non-comparable fields — a struct with a slice field cannot use ==. The compiler will catch this, but it means such structs also cannot be used as map keys.',
      'Ignoring the zero value when designing APIs — if a struct field zero value means "use default," document this clearly. Ambiguity about whether zero means "not set" or "intentionally zero" causes bugs.',
      'Over-using the functional options pattern for simple structs — if a struct has 2-3 fields, a simple constructor with parameters is clearer. Functional options add indirection that is only justified for complex configuration.',
    ],
  },

  // ---------------------------------------------------------------------------
  // 5. Struct Embedding
  // ---------------------------------------------------------------------------
  'struct-embedding': {
    explanation:
      `Struct embedding is Go's take on composition — and it's honestly one of the cleverest things about the language. Instead of inheritance (which Go deliberately avoids), you get to *include* one type inside another and have its fields and methods "promoted" as if they belonged to the outer type. All the reuse, none of the inheritance headaches.

## How It Works

You embed a type by declaring a field with **just the type name, no field name**:

\`type Admin struct { User; Role string }\`

Now \`Admin\` has all of \`User\`'s fields and methods directly accessible: \`admin.Name\` works instead of \`admin.User.Name\` (though the long form works too). It feels like inheritance, but it's not — it's composition with syntactic sugar.

## Shadowing, Not Overriding

If the outer type defines a method with the same name as the embedded type, the outer one wins. But this is **shadowing**, not overriding — there's no virtual dispatch, no polymorphism. The inner method is still accessible through the embedded field name: \`admin.User.Describe()\`.

> Think of it like a receptionist at a company. If you ask for "Alice" and there's an Alice at the front desk and an Alice in accounting, you get front-desk Alice by default. But you can still say "Alice in accounting" to reach the other one.

## The Interface Superpower

This is where embedding really shines. If you embed a type that satisfies an interface, **the outer struct automatically satisfies that interface too** through the promoted methods. This unlocks the **decorator pattern** — wrap an existing implementation, intercept calls, add logging or metrics, and delegate to the original.

For example, embedding \`http.Handler\` lets you create middleware that just works anywhere a handler is expected.

## Embedding Interfaces (Yes, Really)

You can embed interfaces in structs, not just other structs. The struct then satisfies that interface but needs a concrete implementation at runtime. This is great for **partial implementation** — embed the interface, override the methods you care about, and let everything else delegate to the embedded value. The standard library uses this pattern all over the place.

## Pointer Embedding

You can also embed pointer types: \`type Admin struct { *User }\`. The fields are still promoted, but be careful — if the embedded pointer is \`nil\`, accessing any promoted field will panic. With value embedding, the embedded struct always starts at its zero value, which is safer.

## Name Conflicts

If you embed two types that both have a \`Name\` field, neither gets promoted. You'll need to qualify: \`admin.User.Name\` or \`admin.Person.Name\`. The compiler won't complain until you actually try to access the ambiguous name without qualification.`,

    realWorld: [
      {
        title: 'HTTP middleware with embedded handler',
        description:
          'An HTTP middleware wraps an existing handler with logging and metrics. The struct embeds http.Handler and adds fields for a logger and metrics collector. The ServeHTTP method records the start time, calls the embedded handler via e.Handler.ServeHTTP, then logs the duration and increments a request counter. Because it satisfies http.Handler, it can be used anywhere a handler is expected, enabling middleware stacking.',
      },
      {
        title: 'Database model with shared audit fields',
        description:
          'All database models share common audit fields. A base struct type BaseModel struct { ID int; CreatedAt time.Time; UpdatedAt time.Time; DeletedAt *time.Time } is embedded in every domain model: type Product struct { BaseModel; Name string; Price float64 }. This avoids repeating the four audit fields in every model, ensures consistent naming, and allows writing generic functions that operate on any type with a BaseModel.',
      },
    ],

    patterns: [
      {
        name: 'Basic struct embedding',
        code:
`type Address struct {
    Street string
    City   string
    State  string
}

type Person struct {
    Name string
    Age  int
    Address // embedded - fields promoted
}

func main() {
    p := Person{
        Name: "Alice",
        Age:  30,
        Address: Address{
            Street: "123 Main St",
            City:   "Portland",
            State:  "OR",
        },
    }
    // Access promoted fields directly
    fmt.Println(p.City)    // "Portland"
    fmt.Println(p.Address.City) // also works
}`,
        description:
          'Embedding promotes all fields and methods of the embedded type. Access works both directly (p.City) and qualified (p.Address.City). Initialization must use the embedded type name as the field name in the struct literal.',
      },
      {
        name: 'Method promotion and shadowing',
        code:
`type Base struct {
    ID int
}

func (b Base) Describe() string {
    return fmt.Sprintf("Base{ID: %d}", b.ID)
}

type Extended struct {
    Base
    Label string
}

// Shadows Base.Describe
func (e Extended) Describe() string {
    return fmt.Sprintf("Extended{ID: %d, Label: %s}", e.ID, e.Label)
}

func main() {
    e := Extended{Base: Base{ID: 1}, Label: "test"}
    fmt.Println(e.Describe())      // Extended version
    fmt.Println(e.Base.Describe())  // Base version still accessible
}`,
        description:
          'When the outer type defines a method with the same name as the embedded type, the outer method shadows (not overrides) the inner one. The inner method is still accessible through the embedded field name. This is not polymorphism — it is name resolution.',
      },
      {
        name: 'Interface embedding for the decorator pattern',
        code:
`type LoggingWriter struct {
    io.Writer
    logger *log.Logger
}

func (lw *LoggingWriter) Write(p []byte) (int, error) {
    lw.logger.Printf("writing %d bytes", len(p))
    return lw.Writer.Write(p)
}

// Usage:
// lw := &LoggingWriter{Writer: os.Stdout, logger: log.Default()}
// fmt.Fprintln(lw, "hello") // logs then writes`,
        description:
          'Embedding an interface in a struct creates a decorator. The struct satisfies the interface, and you override only the methods you want to intercept. Unoverridden methods delegate to the embedded implementation. Initialize the embedded interface with a concrete value.',
      },
      {
        name: 'Embedding for shared base model fields',
        code:
`type BaseModel struct {
    ID        int64
    CreatedAt time.Time
    UpdatedAt time.Time
}

func (b *BaseModel) BeforeSave() {
    b.UpdatedAt = time.Now()
    if b.CreatedAt.IsZero() {
        b.CreatedAt = time.Now()
    }
}

type User struct {
    BaseModel
    Name  string
    Email string
}

type Order struct {
    BaseModel
    UserID int64
    Total  float64
}

// Both User and Order have ID, CreatedAt, UpdatedAt, and BeforeSave()`,
        description:
          'Embed a base model struct to share common fields across multiple types. All embedded fields and methods are promoted, so u.ID and u.BeforeSave() work directly. This is Go s answer to base classes, achieved through composition.',
      },
    ],

    bestPractices: [
      'Use embedding for "is composed of" relationships, not "is a" relationships. Admin embeds User because admin has user properties, but the relationship is composition, not inheritance.',
      'Prefer embedding over manual delegation when you want all methods promoted. If you only need one or two methods from the inner type, a regular field with explicit delegation is clearer.',
      'Be mindful of the promoted method set when satisfying interfaces. Embedding a type that satisfies an interface means the outer type also satisfies it, which may be unintended.',
      'Use the decorator pattern with interface embedding to wrap and extend behavior. This is idiomatic for middleware, logging wrappers, and instrumented I/O.',
      'Initialize embedded fields explicitly in struct literals — p := Person{Address: Address{City: "Portland"}}. The embedded type name acts as the field name.',
      'Avoid deep embedding chains (A embeds B embeds C embeds D). Two levels of embedding is usually the practical maximum for readability.',
      'When embedding a pointer type, always ensure it is non-nil before accessing promoted fields. A nil embedded pointer causes panics on field access.',
      'Document which embedded fields are intentional API surface and which are implementation details. Embedding can accidentally expose methods you did not intend to make public.',
    ],

    mistakes: [
      'Treating embedding as inheritance — Go embedding is composition with syntactic sugar. There is no virtual dispatch, no super calls, and no polymorphism. Shadowed methods are not overrides.',
      'Accidentally satisfying interfaces through embedding — embedding a type that implements io.Reader makes your struct also implement io.Reader, which may cause it to be used in contexts you did not intend.',
      'Accessing promoted fields on a nil embedded pointer — type Admin struct { *User } with a nil User field will panic when you access admin.Name because it dereferences a nil pointer.',
      'Name conflicts with multiple embeddings — if you embed two types that both have a Name field, neither is promoted and accessing Name without qualification is a compile error. You must say s.TypeA.Name or s.TypeB.Name.',
      'Forgetting that the embedded value receives method calls, not the outer struct — when calling a promoted method, the receiver is the embedded value, not the outer struct. The method has no access to the outer struct fields.',
      'Over-embedding to avoid typing — embedding every dependency into a struct makes the API surface huge and unclear. Only embed when promotion of fields and methods is genuinely desirable.',
      'Not realizing that embedding exports the embedded type — if you embed a type in an exported struct, the embedded type is accessible to external packages, even if the embedded field is of an unexported type. This can leak internal types.',
    ],
  },

  // ---------------------------------------------------------------------------
  // 6. Enums
  // ---------------------------------------------------------------------------
  'enums': {
    explanation:
      `Go doesn't have an \`enum\` keyword. If you're coming from Java, C#, or Rust, this might feel like something's missing. But Go pulls off enums with a clever combo of custom types, \`const\` blocks, and the magical \`iota\` — and honestly, it works really well.

## The Basic Pattern

It always starts the same way — define a custom type, then use \`iota\` in a \`const\` block:

\`type Status int\`

\`const ( Pending Status = iota; Active; Suspended; Deleted )\`

\`iota\` starts at 0 and auto-increments for each line in the block. That's it — \`Pending\` is 0, \`Active\` is 1, and so on. You can also do math with it: \`iota + 1\` starts from 1, \`1 << iota\` generates powers of 2, \`iota * 100\` gives you multiples of 100.

## Type Safety (Partial but Helpful)

Because \`Status\` is its own type (distinct from \`int\`), you can't accidentally pass a raw integer where a \`Status\` is expected. The compiler will catch that. However, Go doesn't have **exhaustiveness checking** — if you add a new status and forget to handle it in a \`switch\`, the compiler won't warn you. Third-party linters like \`exhaustive\` fill that gap.

## Making Enums Human-Readable

By default, \`fmt.Println(Active)\` prints \`1\`. Not super helpful. Add a \`String()\` method (implementing \`fmt.Stringer\`) and you get \`"Active"\` instead. You can write the switch manually or use \`go generate\` with the \`stringer\` tool to auto-generate it.

## The Zero-Value Trick

Here's a neat pattern: skip zero with the blank identifier so the zero value means "unset":

\`const ( _ Status = iota; Pending; Active; Suspended; Deleted; statusEnd )\`

Now \`Pending\` starts at 1, and any uninitialized \`Status\` variable is clearly invalid (0). The unexported \`statusEnd\` sentinel lets you write a validation method: \`func (s Status) IsValid() bool { return s > 0 && s < statusEnd }\`. Adding new values before \`statusEnd\` automatically updates the validation — no manual maintenance.

## Bit Flags

For permissions and feature flags where values combine with OR, use bit shifting:

\`const ( Read Permission = 1 << iota; Write; Execute )\`

This gives you 1, 2, 4 (binary 001, 010, 100). Combine them: \`Read | Write\` yields 3. Check them: \`if perm & Write != 0\`. It's the same pattern Unix file permissions use, and it's beautifully compact.

> Fun fact: you can store up to 64 independent boolean flags in a single \`uint64\`. That's a lot of feature toggles in 8 bytes.`,

    realWorld: [
      {
        title: 'Order status state machine in an e-commerce system',
        description:
          'An e-commerce backend defines type OrderStatus int with iota values: Pending, Confirmed, Shipped, Delivered, Cancelled, Refunded. A String() method converts statuses to human-readable labels for API responses and logging. A transition validation method AllowedTransitions() returns which statuses can follow the current one (Pending can go to Confirmed or Cancelled, but not directly to Delivered). The enum type is stored in the database as an integer and marshaled to JSON as a string.',
      },
      {
        title: 'File permission bit flags in a storage system',
        description:
          'A cloud storage service defines file permissions as bit flags: type Permission uint8 with Read = 1 << iota, Write, Execute, Share. Permissions are combined with OR (Read | Write) and checked with AND (perm & Write != 0). The Permission type has a String() method that outputs "rwxs" format for logging. This approach mirrors Unix file permissions and allows storing all permissions in a single byte.',
      },
    ],

    patterns: [
      {
        name: 'Basic enum with iota',
        code:
`type Direction int

const (
    North Direction = iota // 0
    East                   // 1
    South                  // 2
    West                   // 3
)

func (d Direction) String() string {
    switch d {
    case North:
        return "North"
    case East:
        return "East"
    case South:
        return "South"
    case West:
        return "West"
    default:
        return fmt.Sprintf("Direction(%d)", d)
    }
}`,
        description:
          'The standard enum pattern: custom type, const block with iota, and a String() method for human-readable output. The default case in String() handles invalid values gracefully instead of panicking.',
      },
      {
        name: 'Skip zero value with blank identifier',
        code:
`type Role int

const (
    _     Role = iota // 0 is skipped (invalid/unknown)
    Admin             // 1
    Editor            // 2
    Viewer            // 3
    roleEnd           // unexported, marks the boundary
)

func (r Role) IsValid() bool {
    return r > 0 && r < roleEnd
}`,
        description:
          'Skipping zero with _ reserves it as an invalid/unset sentinel. The unexported roleEnd constant enables range validation without hardcoding the last valid value. Adding a new role before roleEnd automatically updates the validation.',
      },
      {
        name: 'Bit flags with iota',
        code:
`type Permission uint8

const (
    Read    Permission = 1 << iota // 1  (001)
    Write                          // 2  (010)
    Execute                        // 4  (100)
)

func (p Permission) Has(flag Permission) bool {
    return p&flag != 0
}

func (p Permission) String() string {
    var s string
    if p.Has(Read)    { s += "r" } else { s += "-" }
    if p.Has(Write)   { s += "w" } else { s += "-" }
    if p.Has(Execute) { s += "x" } else { s += "-" }
    return s
}

// Usage: perm := Read | Write  // perm.String() == "rw-"`,
        description:
          'Bit flags use 1 << iota to generate powers of 2 that can be combined with OR and tested with AND. This pattern stores multiple boolean properties in a single integer, which is memory-efficient and fast.',
      },
      {
        name: 'String-based enum for JSON compatibility',
        code:
`type Color string

const (
    Red   Color = "red"
    Green Color = "green"
    Blue  Color = "blue"
)

func (c Color) IsValid() bool {
    switch c {
    case Red, Green, Blue:
        return true
    }
    return false
}

// JSON marshals/unmarshals directly as a string
// {"color": "red"} maps to Color("red")`,
        description:
          'String-based enums are convenient for JSON APIs because they serialize naturally without custom marshaling. The trade-off is that they use more memory than integer-based enums and cannot use iota for auto-generation.',
      },
      {
        name: 'Enum with associated data using a method',
        code:
`type LogLevel int

const (
    Debug LogLevel = iota
    Info
    Warn
    Error
    Fatal
)

func (l LogLevel) Severity() int {
    return int(l) * 10
}

func (l LogLevel) ShouldAlert() bool {
    return l >= Error
}`,
        description:
          'Methods on enum types associate behavior with each value without lookup tables. The underlying integer value can drive computed properties like severity scores. This is Go s version of enum methods found in languages like Rust or Java.',
      },
    ],

    bestPractices: [
      'Skip the zero value with _ when zero should not be a valid enum value. This makes the zero value clearly "unset" or "invalid" and catches uninitialized variables.',
      'Always implement the fmt.Stringer interface (String() method) for enum types. This ensures meaningful output in fmt.Println, logging, and debugging instead of raw integer values.',
      'Use the go generate tool with stringer (golang.org/x/tools/cmd/stringer) to auto-generate String() methods. This avoids manual maintenance when enum values are added or renamed.',
      'Add an IsValid() method that checks the range, using an unexported sentinel constant as the upper bound. This centralizes validation and automatically adapts when new values are added.',
      'Use string-based enums (type T string) when the primary use case is JSON serialization and human readability. Use integer-based enums when performance, memory, or bit flags are priorities.',
      'Handle unknown enum values gracefully in String() and switch statements. External data (JSON, databases, config files) may contain values outside your defined range.',
      'Use a linter like exhaustive to catch non-exhaustive switches on enum types. Go does not enforce exhaustiveness natively, so tooling fills this gap.',
      'Group related enum constants in a single const block. Multiple const blocks each restart iota at 0, which can cause accidental value collisions.',
    ],

    mistakes: [
      'Forgetting that iota resets to 0 in each const block — if you split enum values across two const blocks, values will collide. Keep all values of one enum type in a single const block.',
      'Using the zero value as a meaningful enum value without intention — if Pending is iota (value 0), any uninitialized Status variable is Pending by default. This may mask bugs where a status was never set.',
      'Not implementing String() and getting raw integer output — fmt.Println(myStatus) prints "2" instead of "Active", making logs and debugging output useless.',
      'Assuming exhaustiveness checking exists — Go does not warn when a switch on an enum type misses cases. Without a linter, you can add new enum values and forget to handle them in switch statements.',
      'Using iota for non-sequential values like HTTP status codes — iota is for sequential or formula-based generation. For arbitrary values like 200, 404, 500, use explicit constants.',
      'Mixing types in const blocks — const ( StatusA MyStatus = iota; FlagB MyFlag = iota ) does not work as expected because iota continues incrementing. Use separate const blocks for separate types.',
      'Forgetting that anyone can create an enum value with a cast — Status(999) compiles and produces an invalid status. Always validate enum values received from external input.',
      'Not providing a default case in switches — a switch without default silently does nothing for unknown values. Always handle the unexpected case, even if it is just logging an error.',
    ],
  },

  // ---------------------------------------------------------------------------
  // 7. Generics
  // ---------------------------------------------------------------------------
  'generics': {
    explanation:
      `Generics landed in Go 1.18 and they were *the* most anticipated feature in Go's history. The idea is simple: write a function or type once, and have it work with multiple types — all while keeping full type safety at compile time. No more \`interface{}\` casting gymnastics, no more code generation. Just clean, reusable, type-safe code.

## Your First Generic Function

A generic function declares **type parameters** in square brackets before the regular parameters:

\`func Map[T, U any](s []T, f func(T) U) []U\`

\`T\` and \`U\` are type parameters. When you call \`Map([]int{1,2,3}, strconv.Itoa)\`, the compiler figures out that \`T\` is \`int\` and \`U\` is \`string\` — no need to spell it out. (You *can* be explicit with \`Map[int, string](...)\` if you want, but inference usually handles it.)

## Constraints: What Can T Do?

Type constraints control what operations are available on your type parameters:
- **\`any\`** — the most permissive; T can be anything, but you can only assign it and pass it around
- **\`comparable\`** — allows \`==\` and \`!=\`, so you can use T as a map key
- **Custom constraints** — defined as interfaces: \`type Number interface { int | float64 | int64 }\`

## The Tilde (~) Is Important

This is subtle but critical. A constraint of \`int\` only matches the built-in \`int\`. But what about \`type UserID int\`? That's where \`~int\` comes in — the tilde means "int **or any type whose underlying type is int**." Without it, your generic functions won't work with named types, which is... most of the types in a real codebase.

> The standard library's \`cmp.Ordered\` constraint already uses tildes correctly, so prefer it over rolling your own "orderable" constraint.

## Generic Types

Types can be generic too: \`type Stack[T any] struct { items []T }\`. Methods must redeclare the type parameter: \`func (s *Stack[T]) Push(item T)\`. One catch: you **cannot add new type parameters on methods**. If you need a method like \`Map\` that transforms types, it has to be a standalone function.

## Intentional Limitations

Go's generics are deliberately simpler than Rust's or C++'s:
- **No specialization** — you can't provide different implementations for specific types
- **No generic methods** — methods can't introduce new type parameters
- **No operator overloading** — you need a constraint to guarantee \`+\` or \`<\` works

This keeps compilation fast and the feature approachable. Classic Go philosophy: good enough beats perfect, and simple beats clever.

## The Standard Library Went Generic

Go 1.21+ added packages that make generics practical out of the box:
- \`slices\` — \`slices.Sort\`, \`slices.Contains\`, \`slices.Compact\`
- \`maps\` — \`maps.Clone\`, \`maps.Keys\`, \`maps.Values\`
- \`cmp\` — \`cmp.Ordered\`, \`cmp.Compare\`, \`cmp.Or\`

These replace patterns that used to require hand-written loops for every type.

> **When to use generics:** if you catch yourself writing the same function body with only the types changed, that's your cue. But don't reach for generics preemptively — write the concrete version first, then generalize when you actually have duplication.`,

    realWorld: [
      {
        title: 'Generic repository pattern for database access',
        description:
          'A web application defines a generic CRUD repository: type Repository[T any, ID comparable] struct { db *sql.DB; table string }. Methods like FindByID(id ID) (T, error), Create(entity T) error, and List() ([]T, error) work with any model type. Each model implements a Scannable interface that knows how to scan a database row into itself. This eliminates writing nearly identical repository code for User, Product, Order, and every other model.',
      },
      {
        title: 'Generic worker pool for parallel task processing',
        description:
          'A data pipeline uses a generic worker pool: func Pool[In, Out any](workers int, input <-chan In, fn func(In) Out) <-chan Out. The pool reads items from the input channel, processes them in parallel with fn, and sends results to the output channel. This single function replaces separate implementations for image resizing, PDF generation, email sending, and API calls — all with full type safety.',
      },
    ],

    patterns: [
      {
        name: 'Generic function with any constraint',
        code:
`func Filter[T any](s []T, predicate func(T) bool) []T {
    var result []T
    for _, v := range s {
        if predicate(v) {
            result = append(result, v)
        }
    }
    return result
}

// Usage:
// evens := Filter([]int{1,2,3,4,5}, func(n int) bool { return n%2 == 0 })
// long := Filter([]string{"a","bb","ccc"}, func(s string) bool { return len(s) > 1 })`,
        description:
          'A generic filter function works with any type. The any constraint means no operations on T are assumed beyond passing it around. The compiler infers T from the argument, so you do not need to specify it explicitly.',
      },
      {
        name: 'Custom constraints with type unions',
        code:
`type Number interface {
    ~int | ~int8 | ~int16 | ~int32 | ~int64 |
    ~float32 | ~float64
}

func Sum[T Number](nums []T) T {
    var total T
    for _, n := range nums {
        total += n
    }
    return total
}

// Works with built-in types and named types
type Celsius float64
// Sum([]Celsius{20.5, 22.3, 19.8}) works because of ~float64`,
        description:
          'Type union constraints list the allowed types. The ~ prefix includes types whose underlying type matches (like type Celsius float64). Without ~, only the exact built-in type is matched. This is essential for making generics work with domain-specific named types.',
      },
      {
        name: 'Generic data structure',
        code:
`type Stack[T any] struct {
    items []T
}

func (s *Stack[T]) Push(item T) {
    s.items = append(s.items, item)
}

func (s *Stack[T]) Pop() (T, bool) {
    if len(s.items) == 0 {
        var zero T
        return zero, false
    }
    item := s.items[len(s.items)-1]
    s.items = s.items[:len(s.items)-1]
    return item, true
}

func (s *Stack[T]) Peek() (T, bool) {
    if len(s.items) == 0 {
        var zero T
        return zero, false
    }
    return s.items[len(s.items)-1], true
}

func (s *Stack[T]) Len() int {
    return len(s.items)
}`,
        description:
          'Generic types parameterize the struct and all its methods. Note the var zero T pattern for returning the zero value of a generic type. Methods on generic types must repeat the type parameter: func (s *Stack[T]) Push(item T).',
      },
      {
        name: 'comparable constraint for map keys',
        code:
`func GroupBy[T any, K comparable](items []T, keyFn func(T) K) map[K][]T {
    groups := make(map[K][]T)
    for _, item := range items {
        key := keyFn(item)
        groups[key] = append(groups[key], item)
    }
    return groups
}

// Group users by role:
// byRole := GroupBy(users, func(u User) string { return u.Role })`,
        description:
          'The comparable constraint is required for map keys because Go maps require key types that support == and !=. This is the most common built-in constraint after any.',
      },
      {
        name: 'Constraints from the standard library',
        code:
`import "cmp"

func Max[T cmp.Ordered](a, b T) T {
    if a > b {
        return a
    }
    return b
}

func MinMax[T cmp.Ordered](s []T) (T, T) {
    if len(s) == 0 {
        var zero T
        return zero, zero
    }
    min, max := s[0], s[0]
    for _, v := range s[1:] {
        if v < min {
            min = v
        }
        if v > max {
            max = v
        }
    }
    return min, max
}`,
        description:
          'The cmp.Ordered constraint (Go 1.21+) covers all types that support < > <= >= operators: integers, floats, and strings. Use it instead of defining your own ordered constraint. The cmp package also provides cmp.Compare and cmp.Or utilities.',
      },
      {
        name: 'Interface constraint with methods',
        code:
`type Validator interface {
    Validate() error
}

func ValidateAll[T Validator](items []T) error {
    for i, item := range items {
        if err := item.Validate(); err != nil {
            return fmt.Errorf("item %d: %w", i, err)
        }
    }
    return nil
}

type Email struct{ Address string }

func (e Email) Validate() error {
    if !strings.Contains(e.Address, "@") {
        return errors.New("invalid email")
    }
    return nil
}

// ValidateAll([]Email{{Address: "a@b.com"}, {Address: "bad"}})`,
        description:
          'Interface constraints can require methods. Any type that implements the interface methods can be used as the type argument. This combines the power of generics (type-safe collections) with the power of interfaces (behavioral contracts).',
      },
    ],

    bestPractices: [
      'Start without generics — write concrete functions first, then generalize only when you have two or more identical function bodies differing only in types. Premature generalization adds complexity.',
      'Use the ~ (tilde) operator in constraints to support named types. A constraint of int only matches the built-in int, while ~int also matches type UserID int, type Age int, etc.',
      'Prefer standard library constraints (cmp.Ordered, comparable, any) over defining custom constraints when they fit. Custom constraints are for domain-specific type sets.',
      'Return zero values with var zero T instead of *new(T). The var pattern is clearer, allocates nothing, and is the standard idiom for generic zero values.',
      'Use type inference whenever possible — call Filter(mySlice, fn) instead of Filter[int](mySlice, fn). Explicit type arguments should only be used when inference fails or for clarity in complex cases.',
      'Keep type parameter lists short. If you need more than 2-3 type parameters, the function may be doing too much. Consider breaking it into smaller generic functions.',
      'Use generics for data structures and algorithms (stacks, queues, trees, sort, filter, map, reduce). Avoid generics for business logic where concrete types are clearer.',
      'Remember that generic functions are compiled to specialized versions for each type combination. There is no runtime overhead compared to non-generic code, but compile time increases with many instantiations.',
      'Combine generics with interfaces when you need both type safety and behavioral contracts. A constraint can include both type unions and method requirements.',
      'Use the slices, maps, and cmp packages (Go 1.21+) instead of writing your own generic utilities. They are well-tested, optimized, and idiomatic.',
    ],

    mistakes: [
      'Over-using generics when concrete types are clearer — func ProcessUser(u User) is more readable than func Process[T UserLike](item T) when there is only one type involved. Generics add mental overhead; use them when they eliminate real duplication.',
      'Forgetting the ~ operator in constraints — type Number interface { int | float64 } does not match type Celsius float64. Use ~float64 to include types based on float64.',
      'Trying to add new type parameters on methods — func (s *Stack[T]) Map[U any](f func(T) U) []U does not compile. Methods cannot introduce new type parameters. Use a top-level function instead: func Map[T, U any](s *Stack[T], f func(T) U) []U.',
      'Using any when a tighter constraint is needed — func Add[T any](a, b T) T does not compile because + is not defined for any. Use a constraint like Number or cmp.Ordered that guarantees the operator.',
      'Assuming generics replace interfaces — generics and interfaces solve different problems. Interfaces abstract behavior (what a type can do). Generics abstract types (making code work with multiple types). They complement each other.',
      'Not handling the zero value of a generic type — when a generic function must return a "not found" result, you need var zero T to get the zero value. You cannot use nil unless T is constrained to a nilable type.',
      'Writing overly broad constraints — interface { ~int | ~string | ~float64 | ~bool } suggests the function is doing too much. A function that works on such disparate types probably should not be generic.',
      'Ignoring that comparable includes struct types — comparable allows == for any comparable type, including structs. This is broader than just primitives, and may allow types you did not intend.',
      'Creating generic types where a generic function would suffice — type Mapper[T, U any] struct{} with one method is over-engineering. A standalone Map[T, U any] function is simpler and more idiomatic.',
    ],
  },

};
