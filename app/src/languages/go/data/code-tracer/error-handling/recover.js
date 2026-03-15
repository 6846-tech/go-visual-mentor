// Code tracer data for: Recover (Error Handling)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for printing the recovered panic value and status messages.', icon: '📥', output: null },
  { id: 'func-maypanic', label: 'func mayPanic()', desc: 'Defines mayPanic -- a function that always panics. In real code, this represents any operation that might unexpectedly fail.', icon: '🔧', output: null },
  { id: 'func-safediv', label: 'func safeDiv()', desc: 'Defines safeDiv -- this function wraps the dangerous call with a recover mechanism, acting as a safety net.', icon: '🛡️', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins. We will see how recover() catches a panic inside a deferred function, preventing the program from crashing.', icon: '🚪', output: null },
  { id: 'call-safediv', label: 'safeDiv()', desc: 'Enters safeDiv. The first thing it does is set up a deferred recovery function -- the safety net must be in place BEFORE the panic happens.', icon: '📤', output: null },
  { id: 'defer-recover', label: 'defer func() { recover() }()', desc: 'Schedules an anonymous function with recover() to run when safeDiv returns. This is the safety net. recover() can ONLY work inside a deferred function -- calling it elsewhere returns nil.', icon: '📌', output: null },
  { id: 'call-maypanic', label: 'mayPanic()', desc: 'Calls mayPanic(), which immediately panics with "a problem". Normal execution in safeDiv STOPS here. Go begins unwinding the stack.', icon: '🚨', output: null },
  { id: 'panic-unwind', label: 'panic("a problem") triggers', desc: 'The panic propagates up. But before safeDiv exits, Go runs its deferred functions. The deferred recover function catches the panic value "a problem".', icon: '🔄', output: 'Recovered: a problem' },
  { id: 'skip-after', label: 'fmt.Println("After mayPanic()")', desc: 'This line NEVER executes. Once a panic occurs, code after the panicking call in that function is skipped. Only deferred functions run.', icon: '🚫', output: null },
  { id: 'safediv-returns', label: 'safeDiv() returns normally', desc: 'Because recover() caught the panic, safeDiv returns normally instead of crashing. Execution continues in main() as if nothing happened.', icon: '↩️', output: null },
  { id: 'after-safediv', label: 'fmt.Println("After safeDiv()")', desc: 'This line RUNS! The panic was fully recovered in safeDiv, so main() continues normally. Without recover, the program would have crashed.', icon: '💬', output: 'After safeDiv()' },
  { id: 'exit', label: 'program exits', desc: 'main() returns normally. Key insight: recover() is the safety net for panics. It ONLY works inside deferred functions and prevents panic from propagating further up the call stack.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func mayPanic() {', stepIdx: 2 },
  { text: '    panic("a problem")', stepIdx: 7 },
  { text: '}', stepIdx: 2 },
  { text: '', stepIdx: -1 },
  { text: 'func safeDiv() {', stepIdx: 3 },
  { text: '    defer func() {', stepIdx: 6 },
  { text: '        if r := recover(); r != nil {', stepIdx: 8 },
  { text: '            fmt.Println("Recovered:", r)', stepIdx: 8 },
  { text: '        }', stepIdx: 8 },
  { text: '    }()', stepIdx: 6 },
  { text: '    mayPanic()', stepIdx: 7 },
  { text: '    fmt.Println("After mayPanic()") // won\'t run', stepIdx: 9 },
  { text: '}', stepIdx: 10 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 4 },
  { text: '    safeDiv()', stepIdx: 5 },
  { text: '    fmt.Println("After safeDiv()") // runs!', stepIdx: 11 },
  { text: '}', stepIdx: 12 },
];
