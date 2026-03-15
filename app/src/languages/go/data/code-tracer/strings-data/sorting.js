// Code tracer data for: Sorting (Strings & Data)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares the main package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("fmt", "sort")', desc: 'Imports fmt for output and sort for in-place sorting functions. The sort package rearranges slices without creating copies.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Execution begins. We will sort slices in-place -- like alphabetizing books on a shelf, the original shelf gets reordered.', icon: '🚪', output: null },
  { id: 'create-strs', label: 'strs := []string{"c", "a", "b"}', desc: 'Creates a string slice in unsorted order: ["c", "a", "b"]. This slice will be modified in-place by sort.', icon: '📝', output: null },
  { id: 'sort-strs', label: 'sort.Strings(strs)', desc: 'Sorts the string slice alphabetically in-place. After this call, strs is ["a", "b", "c"]. The original slice is mutated -- no new slice is created.', icon: '🔀', output: null },
  { id: 'print-strs', label: 'fmt.Println("Strings:", strs)', desc: 'Prints the sorted string slice. The elements are now in alphabetical order.', icon: '💬', output: 'Strings: [a b c]' },
  { id: 'create-ints', label: 'ints := []int{7, 2, 4}', desc: 'Creates an integer slice in unsorted order: [7, 2, 4].', icon: '📝', output: null },
  { id: 'sort-ints', label: 'sort.Ints(ints)', desc: 'Sorts the integer slice in ascending order in-place. After this call, ints is [2, 4, 7]. Uses an optimized quicksort variant internally.', icon: '🔀', output: null },
  { id: 'print-ints', label: 'fmt.Println("Ints:   ", ints)', desc: 'Prints the sorted integer slice. Numbers are now in ascending order.', icon: '💬', output: 'Ints:    [2 4 7]' },
  { id: 'check-sorted', label: 's := sort.IntsAreSorted(ints)', desc: 'Checks whether the int slice is already sorted. Since we just sorted it, this returns true. Useful for validation or skipping unnecessary sorts.', icon: '🔍', output: null },
  { id: 'print-sorted', label: 'fmt.Println("Sorted: ", s)', desc: 'Prints the sorted check result. Confirms the slice is in order.', icon: '💬', output: 'Sorted:  true' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Key insight: sort functions modify the original slice. If you need to preserve the original, copy it first with copy() or append([]int{}, original...).', icon: '✅', output: null },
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
  { text: '    strs := []string{"c", "a", "b"}', stepIdx: 3 },
  { text: '    sort.Strings(strs)', stepIdx: 4 },
  { text: '    fmt.Println("Strings:", strs)', stepIdx: 5 },
  { text: '', stepIdx: -1 },
  { text: '    ints := []int{7, 2, 4}', stepIdx: 6 },
  { text: '    sort.Ints(ints)', stepIdx: 7 },
  { text: '    fmt.Println("Ints:   ", ints)', stepIdx: 8 },
  { text: '', stepIdx: -1 },
  { text: '    s := sort.IntsAreSorted(ints)', stepIdx: 9 },
  { text: '    fmt.Println("Sorted: ", s)', stepIdx: 10 },
  { text: '}', stepIdx: 11 },
];
