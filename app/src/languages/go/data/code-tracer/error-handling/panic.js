// Code tracer data for: Panic (Error Handling)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "os"', desc: 'Loads the "os" package for file system operations. We will use os.Create() to show a panic triggered by an error.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins. This program demonstrates panic -- Go\'s mechanism for unrecoverable errors.', icon: '🚪', output: null },
  { id: 'panic-call', label: 'panic("a problem")', desc: 'PANIC! Execution stops immediately here. Go begins unwinding the stack -- running any deferred functions, then terminating the program with a stack trace. The string "a problem" becomes the panic value.', icon: '🚨', output: 'panic: a problem\n\ngoroutine 1 [running]:\nmain.main()\n\t/tmp/main.go:6 +0x27\nexit status 2' },
  { id: 'unreachable', label: 'os.Create (unreachable)', desc: 'This code NEVER runs. Once panic is called, normal execution stops. This is a common pattern: code after panic is dead code. In practice, you would only panic after checking an error (if err != nil).', icon: '🚫', output: null },
  { id: 'exit', label: 'program crashed', desc: 'The program terminated abnormally due to panic. Key insight: panic is like pulling the fire alarm -- use it only for truly unrecoverable situations (programmer bugs, impossible states), not for expected errors.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "os"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    panic("a problem")', stepIdx: 3 },
  { text: '', stepIdx: -1 },
  { text: '    _, err := os.Create("/tmp/file")', stepIdx: 4 },
  { text: '    if err != nil {', stepIdx: 4 },
  { text: '        panic(err)', stepIdx: 4 },
  { text: '    }', stepIdx: 4 },
  { text: '}', stepIdx: 5 },
];
