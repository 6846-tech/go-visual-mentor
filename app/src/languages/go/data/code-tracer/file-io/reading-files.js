// Code tracer data for: Reading Files (File I/O)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt", "os")', desc: 'Loads "fmt" for printing and "os" for file system operations like reading and opening files.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins. We will demonstrate two ways to read files: all-at-once and streaming.', icon: '🚪', output: null },
  { id: 'readfile', label: 'os.ReadFile("/tmp/dat")', desc: 'Reads the ENTIRE file into memory as a []byte. Best for small files. Returns data and an error.', icon: '📖', output: null },
  { id: 'check-err', label: 'if err != nil { panic(err) }', desc: 'File operations can fail (file not found, permissions). Always check the error. panic() crashes the program if something goes wrong.', icon: '⚠️', output: null },
  { id: 'print-dat', label: 'fmt.Print(string(dat))', desc: 'Converts the []byte to a string and prints the full file contents. os.ReadFile gave us everything at once.', icon: '💬', output: 'hello\ngo\n' },
  { id: 'open', label: 'f, _ := os.Open("/tmp/dat")', desc: 'Opens the file for reading, returning an *os.File handle. This lets us read in chunks rather than all at once.', icon: '📂', output: null },
  { id: 'defer-close', label: 'defer f.Close()', desc: 'Schedules f.Close() to run when main() returns. This ensures the file handle is released even if an error occurs later.', icon: '🔒', output: null },
  { id: 'make-buf', label: 'b := make([]byte, 5)', desc: 'Creates a 5-byte buffer. We will read up to 5 bytes at a time from the file -- useful for large files that do not fit in memory.', icon: '🧱', output: null },
  { id: 'read-chunk', label: 'n, _ := f.Read(b)', desc: 'Reads up to 5 bytes into buffer b. Returns n (number of bytes actually read). The file cursor advances by n bytes.', icon: '📖', output: null },
  { id: 'print-chunk', label: 'fmt.Printf("%d bytes: %s\\n", n, string(b[:n]))', desc: 'Prints how many bytes were read and their content. b[:n] slices to only the bytes actually filled.', icon: '💬', output: '5 bytes: hello' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. The deferred f.Close() runs now, releasing the file handle. Key takeaway: os.ReadFile for simplicity, os.Open+Read for control.', icon: '✅', output: null },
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
  { text: '    dat, err := os.ReadFile("/tmp/dat")', stepIdx: 3 },
  { text: '    if err != nil { panic(err) }', stepIdx: 4 },
  { text: '    fmt.Print(string(dat))', stepIdx: 5 },
  { text: '', stepIdx: -1 },
  { text: '    f, _ := os.Open("/tmp/dat")', stepIdx: 6 },
  { text: '    defer f.Close()', stepIdx: 7 },
  { text: '    b := make([]byte, 5)', stepIdx: 8 },
  { text: '    n, _ := f.Read(b)', stepIdx: 9 },
  { text: '    fmt.Printf("%d bytes: %s\\n", n, string(b[:n]))', stepIdx: 10 },
  { text: '}', stepIdx: 11 },
];
