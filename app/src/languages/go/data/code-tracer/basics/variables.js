// Code tracer data for: Variables (Basics)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for printing variable values.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins. We will declare variables using different syntax forms.', icon: '🚪', output: null },
  { id: 'var-a', label: 'var a = "initial"', desc: 'The "var" keyword declares a variable. Go infers the type as string from the value "initial".', icon: '📝', output: null },
  { id: 'var-bc', label: 'var b, c int = 1, 2', desc: 'Multiple variables of the same type can be declared in one statement. Both b and c are explicitly typed as int.', icon: '📝', output: null },
  { id: 'var-d', label: 'var d = true', desc: 'Type inferred as bool. Go\'s type inference keeps code concise while remaining statically typed.', icon: '📝', output: null },
  { id: 'var-e', label: 'var e int', desc: 'Declared without a value. Go assigns the "zero value" for the type -- 0 for int, "" for string, false for bool.', icon: '0️⃣', output: null },
  { id: 'short-f', label: 'f := "apple"', desc: 'The := operator is shorthand for declare-and-assign. Only available inside functions -- the most common form in Go.', icon: '⚡', output: null },
  { id: 'println', label: 'fmt.Println(a, b, c, d, e, f)', desc: 'Prints all variables space-separated. Notice e is 0 (its zero value) since we never assigned it.', icon: '💬', output: 'initial 1 2 true 0 apple' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Key takeaway: Go offers var for explicit declarations and := for concise shorthand.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    var a = "initial"', stepIdx: 3 },
  { text: '    var b, c int = 1, 2', stepIdx: 4 },
  { text: '    var d = true', stepIdx: 5 },
  { text: '    var e int    // zero-value: 0', stepIdx: 6 },
  { text: '    f := "apple" // shorthand', stepIdx: 7 },
  { text: '    fmt.Println(a, b, c, d, e, f)', stepIdx: 8 },
  { text: '}', stepIdx: 9 },
];
