// Code tracer data for: For Loops (Control Flow)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'classic-init', label: 'for i := 0; i < 3; i++', desc: 'Go\'s classic 3-part for loop: init (i := 0), condition (i < 3), post (i++). This is Go\'s ONLY loop keyword -- no while or do-while.', icon: '🔁', output: null },
  { id: 'classic-i0', label: 'fmt.Println(0)', desc: 'First iteration: i is 0, which is less than 3, so the body executes.', icon: '💬', output: '0' },
  { id: 'classic-i1', label: 'fmt.Println(1)', desc: 'Second iteration: i incremented to 1, still less than 3.', icon: '💬', output: '1' },
  { id: 'classic-i2', label: 'fmt.Println(2)', desc: 'Third iteration: i incremented to 2, still less than 3. After this, i becomes 3 and the condition fails.', icon: '💬', output: '2' },
  { id: 'while-init', label: 'n := 1', desc: 'Declares n with value 1. Next we use a "while-style" for loop -- omitting init and post parts.', icon: '📝', output: null },
  { id: 'while-loop', label: 'for n < 5', desc: 'A for loop with only a condition acts like "while" in other languages. Runs as long as n < 5.', icon: '🔁', output: null },
  { id: 'while-body', label: 'n *= 2 (1 -> 2 -> 4 -> 8)', desc: 'n doubles each iteration: 1*2=2, 2*2=4, 4*2=8. When n reaches 8, the condition n < 5 is false and the loop exits.', icon: '🔢', output: null },
  { id: 'while-print', label: 'fmt.Println(n)', desc: 'Prints the final value of n after the loop: 8.', icon: '💬', output: '8' },
  { id: 'infinite-loop', label: 'for { ... break }', desc: 'A bare "for" with no condition runs forever -- until break, return, or a runtime exit. This is common for server loops and retry logic.', icon: '♾️', output: null },
  { id: 'infinite-print', label: 'fmt.Println("loop")', desc: 'Prints "loop" on the first (and only) iteration.', icon: '💬', output: 'loop' },
  { id: 'break', label: 'break', desc: 'Immediately exits the innermost for loop. Without this, the loop would run forever.', icon: '🛑', output: null },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    // Classic 3-part', stepIdx: 3 },
  { text: '    for i := 0; i < 3; i++ {', stepIdx: 3 },
  { text: '        fmt.Println(i)', stepIdx: 4 },
  { text: '    }', stepIdx: 6 },
  { text: '    // While-style', stepIdx: 7 },
  { text: '    n := 1', stepIdx: 7 },
  { text: '    for n < 5 {', stepIdx: 8 },
  { text: '        n *= 2', stepIdx: 9 },
  { text: '    }', stepIdx: 9 },
  { text: '    fmt.Println(n)', stepIdx: 10 },
  { text: '    // Infinite + break', stepIdx: 11 },
  { text: '    for {', stepIdx: 11 },
  { text: '        fmt.Println("loop")', stepIdx: 12 },
  { text: '        break', stepIdx: 13 },
  { text: '    }', stepIdx: 14 },
  { text: '}', stepIdx: 14 },
];
