// Code tracer data for: Sorting by Functions (Strings & Data)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares the main package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("fmt", "sort")', desc: 'Imports fmt for output and sort for sort.Slice -- the flexible sorting function that accepts custom comparison logic.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Execution begins. We will sort by a custom rule -- string length instead of alphabetical order.', icon: '🚪', output: null },
  { id: 'create', label: 'fruits := []string{"peach", "kiwi", "apple"}', desc: 'Creates a string slice. Alphabetically this would sort to ["apple", "kiwi", "peach"], but we want to sort by length instead.', icon: '📝', output: null },
  { id: 'sort-slice', label: 'sort.Slice(fruits, func(i, j int) bool { ... })', desc: 'sort.Slice takes the slice and a "less" function. The less function receives two indices and returns true if element i should come before element j. Here we compare lengths: len(fruits[i]) < len(fruits[j]).', icon: '🔀', output: null },
  { id: 'compare-logic', label: 'len(fruits[i]) < len(fruits[j])', desc: 'The comparison: "kiwi"(4) < "peach"(5) < "apple"(5). Since "peach" and "apple" have equal length, their relative order depends on the sort algorithm (not guaranteed stable).', icon: '⚖️', output: null },
  { id: 'print', label: 'fmt.Println(fruits)', desc: 'Prints the result: sorted by string length, shortest first. "kiwi" (4 chars) comes first, then "peach" and "apple" (5 chars each).', icon: '💬', output: '[kiwi peach apple]' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. sort.Slice is the most flexible sorting tool -- sort structs by any field, reverse order, or multi-key sorting. For stable ordering of equal elements, use sort.SliceStable.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "sort"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    fruits := []string{"peach", "kiwi", "apple"}', stepIdx: 3 },
  { text: '    sort.Slice(fruits, func(i, j int) bool {', stepIdx: 4 },
  { text: '        return len(fruits[i]) < len(fruits[j])', stepIdx: 5 },
  { text: '    })', stepIdx: 4 },
  { text: '    fmt.Println(fruits) // [kiwi peach apple]', stepIdx: 6 },
  { text: '}', stepIdx: 7 },
];
