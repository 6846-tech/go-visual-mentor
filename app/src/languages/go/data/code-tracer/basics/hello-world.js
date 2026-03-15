// Code tracer data for: Hello World (Basics)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package -- Go\'s standard library for formatted I/O.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'The entry point. Go runtime calls this function automatically when the program starts.', icon: '🚪', output: null },
  { id: 'println', label: 'fmt.Println("hello world")', desc: 'Prints "hello world" to stdout, followed by a newline.', icon: '💬', output: 'hello world' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    fmt.Println("hello world")', stepIdx: 3 },
  { text: '}', stepIdx: 4 },
];
