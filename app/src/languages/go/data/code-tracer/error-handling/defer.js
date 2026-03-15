// Code tracer data for: Defer (Error Handling)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("fmt", "os")', desc: 'Loads "fmt" for printing and "os" for file system operations. We will create, write to, and close a file using defer.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins. We will see how defer ensures cleanup happens no matter how the function exits.', icon: '🚪', output: null },
  { id: 'create-file', label: 'f := createFile("/tmp/defer.txt")', desc: 'Calls createFile which uses os.Create() to make a new file. Returns the file handle. If creation fails, createFile panics.', icon: '📄', output: null },
  { id: 'defer-close', label: 'defer closeFile(f)', desc: 'Schedules closeFile(f) to run AFTER main() returns. This is the "sticky note" pattern -- no matter what happens next (success, error, panic), this cleanup WILL run. The arguments are evaluated NOW, but the call happens later.', icon: '📌', output: null },
  { id: 'write-file', label: 'writeFile(f)', desc: 'Writes "data" to the file using fmt.Fprintln. This runs normally. If it panicked, the deferred closeFile would STILL run.', icon: '✏️', output: null },
  { id: 'main-returns', label: 'main() returns', desc: 'main() finishes. Now Go runs deferred functions in LIFO (last-in, first-out) order. We only have one defer, so closeFile runs next.', icon: '↩️', output: null },
  { id: 'close-runs', label: 'closeFile(f) executes', desc: 'The deferred closeFile runs now, printing "closing" and calling f.Close(). This ensures the file handle is always released -- even if writeFile had panicked.', icon: '🔒', output: 'closing' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Key insight: defer guarantees cleanup runs when the function exits. Use it for closing files, unlocking mutexes, and releasing resources. Multiple defers stack in LIFO order.', icon: '✅', output: null },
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
  { text: '    f := createFile("/tmp/defer.txt")', stepIdx: 3 },
  { text: '    defer closeFile(f)', stepIdx: 4 },
  { text: '    writeFile(f)', stepIdx: 5 },
  { text: '}', stepIdx: 6 },
  { text: 'func createFile(p string) *os.File {', stepIdx: 3 },
  { text: '    f, err := os.Create(p)', stepIdx: 3 },
  { text: '    if err != nil { panic(err) }', stepIdx: 3 },
  { text: '    return f', stepIdx: 3 },
  { text: '}', stepIdx: 3 },
  { text: 'func writeFile(f *os.File) {', stepIdx: 5 },
  { text: '    fmt.Fprintln(f, "data")', stepIdx: 5 },
  { text: '}', stepIdx: 5 },
  { text: 'func closeFile(f *os.File) {', stepIdx: 7 },
  { text: '    fmt.Println("closing")', stepIdx: 7 },
  { text: '    f.Close()', stepIdx: 7 },
  { text: '}', stepIdx: 7 },
];
