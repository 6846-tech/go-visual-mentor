// Code tracer data for: Recursion (Functions)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'def-fact', label: 'func fact(n int) int', desc: 'Defines a recursive factorial function. A recursive function calls itself to break a problem into smaller sub-problems.', icon: '🔧', output: null },
  { id: 'fact-base', label: 'if n == 0 { return 1 }', desc: 'The BASE CASE -- every recursive function needs one to stop recursion. 0! = 1 by definition.', icon: '🛑', output: null },
  { id: 'fact-recurse', label: 'return n * fact(n-1)', desc: 'The RECURSIVE CASE -- fact(7) calls fact(6), which calls fact(5)... all the way down to fact(0). Then results multiply back up: 1*1*2*3*4*5*6*7 = 5040.', icon: '🔄', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'call-fact', label: 'fmt.Println(fact(7))', desc: 'Calls fact(7). The call chain: fact(7) -> 7*fact(6) -> 7*6*fact(5) -> ... -> 7*6*5*4*3*2*1*1 = 5040.', icon: '💬', output: '5040' },
  { id: 'def-fib-var', label: 'var fib func(n int) int', desc: 'Declares fib as a function variable. We must declare it before the assignment so the anonymous function can reference fib (itself) for recursion.', icon: '📝', output: null },
  { id: 'def-fib-body', label: 'fib = func(n int) int { ... }', desc: 'Assigns an anonymous recursive function to fib. For n < 2, returns n (base case). Otherwise returns fib(n-1) + fib(n-2) -- the Fibonacci recurrence.', icon: '🔧', output: null },
  { id: 'fib-base', label: 'if n < 2 { return n }', desc: 'Base cases: fib(0)=0, fib(1)=1. These are the smallest Fibonacci numbers that don\'t need recursion.', icon: '🛑', output: null },
  { id: 'fib-recurse', label: 'return fib(n-1) + fib(n-2)', desc: 'Each Fibonacci number is the sum of the two before it. fib(7) = fib(6) + fib(5) = 8 + 5 = 13.', icon: '🔄', output: null },
  { id: 'call-fib', label: 'fmt.Println(fib(7))', desc: 'Calls fib(7). The Fibonacci sequence: 0, 1, 1, 2, 3, 5, 8, 13 -- so fib(7) = 13.', icon: '💬', output: '13' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func fact(n int) int {', stepIdx: 2 },
  { text: '    if n == 0 {', stepIdx: 3 },
  { text: '        return 1', stepIdx: 3 },
  { text: '    }', stepIdx: 3 },
  { text: '    return n * fact(n-1)', stepIdx: 4 },
  { text: '}', stepIdx: 4 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 5 },
  { text: '    fmt.Println(fact(7)) // 5040', stepIdx: 6 },
  { text: '', stepIdx: -1 },
  { text: '    var fib func(n int) int', stepIdx: 7 },
  { text: '    fib = func(n int) int {', stepIdx: 8 },
  { text: '        if n < 2 {', stepIdx: 9 },
  { text: '            return n', stepIdx: 9 },
  { text: '        }', stepIdx: 9 },
  { text: '        return fib(n-1) + fib(n-2)', stepIdx: 10 },
  { text: '    }', stepIdx: 10 },
  { text: '    fmt.Println(fib(7)) // 13', stepIdx: 11 },
  { text: '}', stepIdx: 12 },
];
