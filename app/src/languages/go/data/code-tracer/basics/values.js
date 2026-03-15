// Code tracer data for: Values (Basics)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for printing values to the console.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here. We will explore Go\'s basic value types.', icon: '🚪', output: null },
  { id: 'string-concat', label: 'fmt.Println("go" + "lang")', desc: 'Strings can be concatenated with +. Go joins "go" and "lang" into "golang" at runtime.', icon: '🔤', output: 'golang' },
  { id: 'int-add', label: 'fmt.Println("1+1 =", 1+1)', desc: 'Integer arithmetic. Println accepts multiple args separated by commas -- it spaces them automatically.', icon: '🔢', output: '1+1 = 2' },
  { id: 'float-div', label: 'fmt.Println("7.0/3.0 =", 7.0/3.0)', desc: 'Float division preserves decimals. Without the .0, Go would do integer division and truncate to 2.', icon: '➗', output: '7.0/3.0 = 2.3333333333333335' },
  { id: 'bool-and', label: 'fmt.Println(true && false)', desc: 'Logical AND: both sides must be true. true && false evaluates to false.', icon: '🔗', output: 'false' },
  { id: 'bool-or', label: 'fmt.Println(true || false)', desc: 'Logical OR: at least one side must be true. true || false evaluates to true.', icon: '🔗', output: 'true' },
  { id: 'bool-not', label: 'fmt.Println(!true)', desc: 'Logical NOT: inverts the boolean. !true becomes false.', icon: '🔄', output: 'false' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Go has four basic value types: strings, integers, floats, and booleans.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    fmt.Println("go" + "lang")  // string', stepIdx: 3 },
  { text: '    fmt.Println("1+1 =", 1+1)   // int', stepIdx: 4 },
  { text: '    fmt.Println("7.0/3.0 =", 7.0/3.0) // float', stepIdx: 5 },
  { text: '    fmt.Println(true && false)   // bool', stepIdx: 6 },
  { text: '    fmt.Println(true || false)', stepIdx: 7 },
  { text: '    fmt.Println(!true)', stepIdx: 8 },
  { text: '}', stepIdx: 9 },
];
