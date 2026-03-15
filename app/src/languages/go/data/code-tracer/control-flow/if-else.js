// Code tracer data for: If/Else (Control Flow)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'if-check', label: 'if 7%2 == 0', desc: 'Evaluates 7 % 2 which is 1 (not 0). The condition is false, so the if-branch is skipped. Note: Go does NOT require parentheses around conditions, but braces are always required.', icon: '🔀', output: null },
  { id: 'else-branch', label: 'fmt.Println("7 is odd")', desc: 'The else branch executes because 7 is not evenly divisible by 2.', icon: '💬', output: '7 is odd' },
  { id: 'if-init', label: 'if num := 9; num < 0', desc: 'Go supports an init statement before the condition, separated by a semicolon. "num := 9" declares num, then "num < 0" is evaluated. 9 is not less than 0, so this is false. num is scoped to this if/else block only.', icon: '🔀', output: null },
  { id: 'else-init-branch', label: 'fmt.Println(num, "is positive")', desc: 'The else branch runs because 9 is not negative. num is still accessible here since else is part of the same if-block scope.', icon: '💬', output: '9 is positive' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    if 7%2 == 0 {', stepIdx: 3 },
  { text: '        fmt.Println("7 is even")', stepIdx: 3 },
  { text: '    } else {', stepIdx: 4 },
  { text: '        fmt.Println("7 is odd")', stepIdx: 4 },
  { text: '    }', stepIdx: 4 },
  { text: '    // With init statement', stepIdx: 5 },
  { text: '    if num := 9; num < 0 {', stepIdx: 5 },
  { text: '        fmt.Println(num, "is negative")', stepIdx: 5 },
  { text: '    } else {', stepIdx: 6 },
  { text: '        fmt.Println(num, "is positive")', stepIdx: 6 },
  { text: '    }', stepIdx: 6 },
  { text: '}', stepIdx: 7 },
];
