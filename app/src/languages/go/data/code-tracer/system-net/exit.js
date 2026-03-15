// Code tracer data for: Exit (System & Net)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Entry point package for the executable.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("fmt", "os")', desc: 'fmt for printing (which will be deferred and never run), os for the Exit function.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program starts. os.Exit is like an emergency exit -- it terminates immediately, skipping all cleanup.', icon: '🚪', output: null },
  { id: 'defer', label: 'defer fmt.Println("!")', desc: 'Registers a deferred call to print "!". BUT this will NEVER execute because os.Exit bypasses all deferred functions.', icon: '⏸️', output: null },
  { id: 'exit', label: 'os.Exit(3)', desc: 'Immediately terminates the program with exit code 3. No deferred functions run, no cleanup happens. The "!" is never printed. Status 0 = success, non-zero = error.', icon: '🚨', output: null },
  { id: 'done', label: 'process terminated (exit code 3)', desc: 'The process is gone. The OS receives exit code 3. Use os.Exit sparingly -- prefer returning from main() so defers run. Common in CLI tools for error codes.', icon: '✅', output: null },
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
  { text: '    defer fmt.Println("!")  // won\'t run!', stepIdx: 3 },
  { text: '    os.Exit(3)', stepIdx: 4 },
  { text: '}', stepIdx: 5 },
];
