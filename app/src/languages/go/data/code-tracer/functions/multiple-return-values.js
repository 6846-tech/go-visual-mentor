// Code tracer data for: Multiple Return Values (Functions)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'def-vals', label: 'func vals() (int, int)', desc: 'Defines a function that returns TWO int values. The return types are listed in parentheses: (int, int). This is one of Go\'s signature features.', icon: '🔧', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'call-vals', label: 'a, b := vals()', desc: 'Calls vals() which returns (3, 7). Both return values are captured using multiple assignment: a gets 3, b gets 7.', icon: '📞', output: null },
  { id: 'print-a', label: 'fmt.Println(a)', desc: 'Prints the first return value: 3.', icon: '💬', output: '3' },
  { id: 'print-b', label: 'fmt.Println(b)', desc: 'Prints the second return value: 7.', icon: '💬', output: '7' },
  { id: 'blank-id', label: '_, c := vals()', desc: 'The blank identifier _ discards the first return value (3). Only the second value (7) is captured in c. Use _ when you don\'t need a return value.', icon: '🗑️', output: null },
  { id: 'print-c', label: 'fmt.Println(c)', desc: 'Prints c which holds the second return value: 7.', icon: '💬', output: '7' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func vals() (int, int) {', stepIdx: 2 },
  { text: '    return 3, 7', stepIdx: 2 },
  { text: '}', stepIdx: 2 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 3 },
  { text: '    a, b := vals()', stepIdx: 4 },
  { text: '    fmt.Println(a) // 3', stepIdx: 5 },
  { text: '    fmt.Println(b) // 7', stepIdx: 6 },
  { text: '', stepIdx: -1 },
  { text: '    _, c := vals() // blank identifier', stepIdx: 7 },
  { text: '    fmt.Println(c) // 7', stepIdx: 8 },
  { text: '}', stepIdx: 9 },
];
