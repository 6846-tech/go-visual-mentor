// Code tracer data for: Errors (Error Handling)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("errors", "fmt")', desc: 'Loads "errors" for creating error values and "fmt" for printing. Go treats errors as ordinary values, not exceptions.', icon: '📥', output: null },
  { id: 'func-f1', label: 'func f1(arg int) (int, error)', desc: 'Defines f1 with TWO return values: a result int and an error. This is Go\'s idiomatic error pattern -- functions return errors alongside results.', icon: '🔧', output: null },
  { id: 'f1-check', label: 'if arg == 42 { return -1, errors.New(...) }', desc: 'If arg is 42, returns -1 and a new error. errors.New() creates a simple error with a message string. The -1 is a sentinel value indicating failure.', icon: '⚠️', output: null },
  { id: 'f1-success', label: 'return arg + 3, nil', desc: 'For valid args, returns the result and nil for the error. nil error means "no error" -- the operation succeeded.', icon: '✓', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins. We will call f1 with two different arguments to see both success and failure paths.', icon: '🚪', output: null },
  { id: 'loop-start', label: 'for _, i := range []int{7, 42}', desc: 'Loops through two values: 7 (will succeed) and 42 (will fail). This demonstrates both error paths.', icon: '🔄', output: null },
  { id: 'call-f1-7', label: 'r, e := f1(7); e == nil', desc: 'Calls f1(7). Returns (10, nil). The error is nil, so we take the success branch. This is the "if err != nil" pattern you will see everywhere in Go.', icon: '✓', output: 'f1 worked: 10' },
  { id: 'call-f1-42', label: 'r, e := f1(42); e != nil', desc: 'Calls f1(42). Returns (-1, error). The error is non-nil, so we take the failure branch and print the error message.', icon: '⚠️', output: "f1 failed: can't work with 42" },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Key insight: Go uses explicit error returns instead of try/catch. The "if err != nil" pattern gives you control at every error point -- no hidden control flow.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "errors"', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func f1(arg int) (int, error) {', stepIdx: 2 },
  { text: '    if arg == 42 {', stepIdx: 3 },
  { text: '        return -1, errors.New("can\'t work with 42")', stepIdx: 3 },
  { text: '    }', stepIdx: 3 },
  { text: '    return arg + 3, nil', stepIdx: 4 },
  { text: '}', stepIdx: 4 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 5 },
  { text: '    for _, i := range []int{7, 42} {', stepIdx: 6 },
  { text: '        if r, e := f1(i); e != nil {', stepIdx: 7 },
  { text: '            fmt.Println("f1 failed:", e)', stepIdx: 8 },
  { text: '        } else {', stepIdx: 7 },
  { text: '            fmt.Println("f1 worked:", r)', stepIdx: 7 },
  { text: '        }', stepIdx: 7 },
  { text: '    }', stepIdx: 6 },
  { text: '}', stepIdx: 9 },
];
