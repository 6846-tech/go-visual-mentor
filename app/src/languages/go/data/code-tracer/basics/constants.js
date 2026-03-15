// Code tracer data for: Constants (Basics)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt", "math")', desc: 'Loads two packages: "fmt" for printing and "math" for mathematical functions like Sin().', icon: '📥', output: null },
  { id: 'const-s', label: 'const s string = "constant"', desc: 'A package-level constant with an explicit type. Constants are immutable -- they cannot be reassigned after declaration.', icon: '🔒', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins. Constants can also be declared inside functions.', icon: '🚪', output: null },
  { id: 'const-n', label: 'const n = 500000000', desc: 'An untyped numeric constant. Go constants have arbitrary precision -- they are not limited to int64 range during computation.', icon: '🔢', output: null },
  { id: 'const-d', label: 'const d = 3e20 / n', desc: 'Constant arithmetic happens at compile time with arbitrary precision. 3e20 is 3 x 10^20. The result (6e11) stays as an untyped constant.', icon: '🧮', output: null },
  { id: 'print-d', label: 'fmt.Println(int64(d))', desc: 'Converts the untyped constant to int64 for printing. This gives it a concrete type. The value is 600000000000.', icon: '💬', output: '600000000000' },
  { id: 'print-sin', label: 'fmt.Println(math.Sin(n))', desc: 'Untyped constant n is automatically used as float64 (what math.Sin expects). No explicit cast needed -- untyped constants adapt to their context.', icon: '💬', output: '-0.28470407323754404' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Key insight: untyped constants in Go have arbitrary precision and adapt to the type needed by their context.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "math"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'const s string = "constant"', stepIdx: 2 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 3 },
  { text: '    const n = 500000000', stepIdx: 4 },
  { text: '    const d = 3e20 / n', stepIdx: 5 },
  { text: '    fmt.Println(int64(d))', stepIdx: 6 },
  { text: '    fmt.Println(math.Sin(n))', stepIdx: 7 },
  { text: '}', stepIdx: 8 },
];
