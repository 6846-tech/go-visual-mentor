// Code tracer data for: Variadic Functions (Functions)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'def-sum', label: 'func sum(nums ...int) int', desc: 'Defines a variadic function using "...int". This means sum() can accept ANY number of int arguments. Inside the function, nums is a []int slice.', icon: '🔧', output: null },
  { id: 'sum-body', label: 'for _, num := range nums', desc: 'Iterates over the nums slice, adding each value to total. The _ discards the index since we only need the values.', icon: '🔁', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'call-sum2', label: 'sum(1, 2)', desc: 'Calls sum with 2 arguments. Go packs them into a slice: nums = []int{1, 2}. total = 0 + 1 + 2 = 3.', icon: '📞', output: '3' },
  { id: 'call-sum3', label: 'sum(1, 2, 3)', desc: 'Calls sum with 3 arguments. nums = []int{1, 2, 3}. total = 0 + 1 + 2 + 3 = 6.', icon: '📞', output: '6' },
  { id: 'make-slice', label: 'nums := []int{1, 2, 3, 4}', desc: 'Creates a regular int slice with 4 elements.', icon: '📝', output: null },
  { id: 'spread-call', label: 'sum(nums...)', desc: 'The "..." suffix spreads a slice into individual arguments -- like unpacking. sum receives the slice directly. total = 0 + 1 + 2 + 3 + 4 = 10.', icon: '📞', output: '10' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func sum(nums ...int) int {', stepIdx: 2 },
  { text: '    total := 0', stepIdx: 3 },
  { text: '    for _, num := range nums {', stepIdx: 3 },
  { text: '        total += num', stepIdx: 3 },
  { text: '    }', stepIdx: 3 },
  { text: '    return total', stepIdx: 3 },
  { text: '}', stepIdx: 3 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 4 },
  { text: '    fmt.Println(sum(1, 2))      // 3', stepIdx: 5 },
  { text: '    fmt.Println(sum(1, 2, 3))   // 6', stepIdx: 6 },
  { text: '    nums := []int{1, 2, 3, 4}', stepIdx: 7 },
  { text: '    fmt.Println(sum(nums...))    // 10', stepIdx: 8 },
  { text: '}', stepIdx: 9 },
];
