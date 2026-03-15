// Code tracer data for: Command-Line Arguments (System & Net)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Entry point package for the executable program.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("fmt", "os")', desc: 'fmt for printing, os for accessing command-line arguments via os.Args.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program starts. Imagine running: ./program a b c d e', icon: '🚪', output: null },
  { id: 'argswithprog', label: 'argsWithProg := os.Args', desc: 'os.Args is a slice of ALL arguments including the program name. os.Args[0] is always the program path.', icon: '📋', output: null },
  { id: 'argswithout', label: 'argsWithoutProg := os.Args[1:]', desc: 'Slicing from index 1 skips the program name, giving just the user-provided arguments.', icon: '✂️', output: null },
  { id: 'singlearg', label: 'arg := os.Args[3]', desc: 'Access a specific argument by index. Index 3 means the 3rd user argument (0-based from os.Args, so 4th element).', icon: '🎯', output: null },
  { id: 'print1', label: 'fmt.Println(argsWithProg)', desc: 'Prints all args including program name as a slice.', icon: '💬', output: '[./program a b c d e]' },
  { id: 'print2', label: 'fmt.Println(argsWithoutProg)', desc: 'Prints only user-provided arguments, without the program name.', icon: '💬', output: '[a b c d e]' },
  { id: 'print3', label: 'fmt.Println(arg)', desc: 'Prints the single argument at index 3 (the letter "c" in our example).', icon: '💬', output: 'c' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. os.Args is the simplest way to read CLI input -- for named flags, use the flag package.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "os"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    argsWithProg := os.Args', stepIdx: 3 },
  { text: '    argsWithoutProg := os.Args[1:]', stepIdx: 4 },
  { text: '    arg := os.Args[3]', stepIdx: 5 },
  { text: '    fmt.Println(argsWithProg)', stepIdx: 6 },
  { text: '    fmt.Println(argsWithoutProg)', stepIdx: 7 },
  { text: '    fmt.Println(arg)', stepIdx: 8 },
  { text: '}', stepIdx: 9 },
];
