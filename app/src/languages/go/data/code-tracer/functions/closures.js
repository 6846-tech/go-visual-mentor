// Code tracer data for: Closures (Functions)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'def-intseq', label: 'func intSeq() func() int', desc: 'Defines intSeq which returns a FUNCTION (func() int). This is a function factory -- it creates and returns new functions. Functions are first-class values in Go.', icon: '🔧', output: null },
  { id: 'intseq-body', label: 'i := 0; return func() int { i++; return i }', desc: 'Creates variable i=0, then returns an anonymous function that captures i. This returned function is a CLOSURE -- it carries i in its "backpack" and remembers it across calls.', icon: '🎒', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'create-nextint', label: 'nextInt := intSeq()', desc: 'Calls intSeq() which creates a new i=0 and returns a closure. nextInt now holds that closure, with its own private copy of i.', icon: '📞', output: null },
  { id: 'call-next1', label: 'fmt.Println(nextInt())', desc: 'Calls the closure. It increments its captured i from 0 to 1 and returns 1. The closure remembers i between calls.', icon: '💬', output: '1' },
  { id: 'call-next2', label: 'fmt.Println(nextInt())', desc: 'Calls the same closure again. i goes from 1 to 2. The state persists because the closure still references the same i variable.', icon: '💬', output: '2' },
  { id: 'call-next3', label: 'fmt.Println(nextInt())', desc: 'Third call: i goes from 2 to 3. Each call mutates the same captured variable.', icon: '💬', output: '3' },
  { id: 'create-newints', label: 'newInts := intSeq()', desc: 'Calls intSeq() AGAIN, creating a brand new closure with its OWN fresh i=0. This is independent from nextInt\'s closure.', icon: '📞', output: null },
  { id: 'call-new1', label: 'fmt.Println(newInts())', desc: 'Calls the new closure. Its private i goes from 0 to 1. This proves each closure has its own isolated state -- newInts starts at 1, not 4.', icon: '💬', output: '1' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func intSeq() func() int {', stepIdx: 2 },
  { text: '    i := 0', stepIdx: 3 },
  { text: '    return func() int {', stepIdx: 3 },
  { text: '        i++', stepIdx: 3 },
  { text: '        return i', stepIdx: 3 },
  { text: '    }', stepIdx: 3 },
  { text: '}', stepIdx: 3 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 4 },
  { text: '    nextInt := intSeq()', stepIdx: 5 },
  { text: '    fmt.Println(nextInt()) // 1', stepIdx: 6 },
  { text: '    fmt.Println(nextInt()) // 2', stepIdx: 7 },
  { text: '    fmt.Println(nextInt()) // 3', stepIdx: 8 },
  { text: '', stepIdx: -1 },
  { text: '    newInts := intSeq()', stepIdx: 9 },
  { text: '    fmt.Println(newInts()) // 1', stepIdx: 10 },
  { text: '}', stepIdx: 11 },
];
