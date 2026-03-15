// Code tracer data for: String Formatting (Strings & Data)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares the main package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the fmt package which provides Printf and other formatting functions.', icon: '📥', output: null },
  { id: 'typedef', label: 'type point struct{ x, y int }', desc: 'Defines a simple struct with two integer fields. We will use this to demonstrate how format verbs display structs.', icon: '📐', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Execution begins. We will explore Printf format verbs -- fill-in-the-blank templates for output.', icon: '🚪', output: null },
  { id: 'create-p', label: 'p := point{1, 2}', desc: 'Creates a point struct with x=1, y=2. This value will be printed using several format verbs.', icon: '📌', output: null },
  { id: 'verb-v', label: 'fmt.Printf("struct: %v\\n", p)', desc: '%v is the "default" verb -- it prints the value in a natural format. For structs, it shows field values in braces.', icon: '🏷️', output: 'struct: {1 2}' },
  { id: 'verb-plusv', label: 'fmt.Printf("fields: %+v\\n", p)', desc: '%+v adds field names to struct output. Essential for debugging -- you see which value belongs to which field.', icon: '🏷️', output: 'fields: {x:1 y:2}' },
  { id: 'verb-T', label: 'fmt.Printf("type:   %T\\n", p)', desc: '%T prints the type of the value. Reveals the full type path: main.point. Invaluable for debugging interface values.', icon: '🔎', output: 'type:   main.point' },
  { id: 'verb-d', label: 'fmt.Printf("int:    %d\\n", 123)', desc: '%d formats an integer in base 10 (decimal). The most common verb for numbers.', icon: '🔢', output: 'int:    123' },
  { id: 'verb-f', label: 'fmt.Printf("float:  %.2f\\n", 78.9)', desc: '%.2f formats a float with exactly 2 decimal places. The .2 controls precision -- useful for currency and measurements.', icon: '➗', output: 'float:  78.90' },
  { id: 'verb-s', label: 'fmt.Printf("str:    %s\\n", "hello")', desc: '%s outputs a plain string without quotes. The simplest string formatting verb.', icon: '🔤', output: 'str:    hello' },
  { id: 'verb-q', label: 'fmt.Printf("quoted: %q\\n", "hello")', desc: '%q wraps the string in double quotes with Go escape sequences. Useful for showing exact string boundaries and special characters.', icon: '🔤', output: 'quoted: "hello"' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Printf verbs are your toolkit for controlling output: %v for quick debugging, %+v for structs, %T for types, and precision formatting for numbers.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'type point struct{ x, y int }', stepIdx: 2 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 3 },
  { text: '    p := point{1, 2}', stepIdx: 4 },
  { text: '    fmt.Printf("struct: %v\\n", p)   // {1 2}', stepIdx: 5 },
  { text: '    fmt.Printf("fields: %+v\\n", p)  // {x:1 y:2}', stepIdx: 6 },
  { text: '    fmt.Printf("type:   %T\\n", p)   // main.point', stepIdx: 7 },
  { text: '    fmt.Printf("int:    %d\\n", 123) // 123', stepIdx: 8 },
  { text: '    fmt.Printf("float:  %.2f\\n", 78.9) // 78.90', stepIdx: 9 },
  { text: '    fmt.Printf("str:    %s\\n", "hello")', stepIdx: 10 },
  { text: '    fmt.Printf("quoted: %q\\n", "hello")', stepIdx: 11 },
  { text: '}', stepIdx: 12 },
];
