// Code tracer data for: Functions (Functions)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'def-plus', label: 'func plus(a int, b int) int', desc: 'Defines a function "plus" taking two int parameters. Each parameter has an explicit type. Returns a single int.', icon: '🔧', output: null },
  { id: 'def-plusplus', label: 'func plusPlus(a, b, c int) int', desc: 'When consecutive parameters share a type, you can omit the type from all but the last one. a, b, and c are all int.', icon: '🔧', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'call-plus', label: 'res := plus(1, 2)', desc: 'Calls plus(1, 2). Inside plus: a=1, b=2, returns 1+2=3. The result 3 is stored in "res" using short variable declaration (:=).', icon: '📞', output: null },
  { id: 'print-plus', label: 'fmt.Println("1+2 =", res)', desc: 'Prints the result of plus. res is 3.', icon: '💬', output: '1+2 = 3' },
  { id: 'call-plusplus', label: 'res = plusPlus(1, 2, 3)', desc: 'Calls plusPlus(1, 2, 3). Inside plusPlus: a=1, b=2, c=3, returns 1+2+3=6. Reuses "res" with = (not :=) since it already exists.', icon: '📞', output: null },
  { id: 'print-plusplus', label: 'fmt.Println("1+2+3 =", res)', desc: 'Prints the result of plusPlus. res is now 6.', icon: '💬', output: '1+2+3 = 6' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func plus(a int, b int) int {', stepIdx: 2 },
  { text: '    return a + b', stepIdx: 2 },
  { text: '}', stepIdx: 2 },
  { text: '', stepIdx: -1 },
  { text: 'func plusPlus(a, b, c int) int {', stepIdx: 3 },
  { text: '    return a + b + c', stepIdx: 3 },
  { text: '}', stepIdx: 3 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 4 },
  { text: '    res := plus(1, 2)', stepIdx: 5 },
  { text: '    fmt.Println("1+2 =", res)', stepIdx: 6 },
  { text: '    res = plusPlus(1, 2, 3)', stepIdx: 7 },
  { text: '    fmt.Println("1+2+3 =", res)', stepIdx: 8 },
  { text: '}', stepIdx: 9 },
];
