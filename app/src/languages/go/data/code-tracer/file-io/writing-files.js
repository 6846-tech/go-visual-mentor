// Code tracer data for: Writing Files (File I/O)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("bufio", "fmt", "os")', desc: 'Loads "bufio" for buffered writing, "fmt" for printing, and "os" for file system operations.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins. We will demonstrate three approaches: WriteFile, direct Write, and buffered writing.', icon: '🚪', output: null },
  { id: 'make-data', label: 'd1 := []byte("hello\\ngo\\n")', desc: 'Creates a byte slice from a string. File write functions work with []byte, not strings.', icon: '🧱', output: null },
  { id: 'writefile', label: 'os.WriteFile("/tmp/dat1", d1, 0644)', desc: 'Writes the entire byte slice to a file in one call. 0644 sets Unix permissions (owner read/write, others read-only). Creates the file if it does not exist.', icon: '✏️', output: null },
  { id: 'create', label: 'f, _ := os.Create("/tmp/dat2")', desc: 'Creates a new file (or truncates an existing one) and returns an *os.File handle for fine-grained writing.', icon: '📂', output: null },
  { id: 'defer-close', label: 'defer f.Close()', desc: 'Schedules f.Close() to run when main() returns. Always close files to flush OS buffers and release the handle.', icon: '🔒', output: null },
  { id: 'bufio-writer', label: 'w := bufio.NewWriter(f)', desc: 'Wraps the file in a buffered writer. Writes accumulate in memory and flush to disk in larger chunks -- much faster for many small writes.', icon: '📝', output: null },
  { id: 'writestring', label: 'w.WriteString("buffered\\n")', desc: 'Writes the string into the in-memory buffer. Nothing has been written to disk yet -- the data sits in the buffer.', icon: '✏️', output: null },
  { id: 'flush', label: 'w.Flush()', desc: 'Flushes the buffer, writing all accumulated data to the underlying file. Without Flush(), buffered data could be lost.', icon: '💾', output: null },
  { id: 'println', label: 'fmt.Println("wrote files")', desc: 'Confirms both files were written successfully.', icon: '💬', output: 'wrote files' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. The deferred f.Close() runs now. Key takeaway: os.WriteFile for simple writes, bufio.Writer for performance with many small writes.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "bufio"', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "os"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    d1 := []byte("hello\\ngo\\n")', stepIdx: 3 },
  { text: '    os.WriteFile("/tmp/dat1", d1, 0644)', stepIdx: 4 },
  { text: '', stepIdx: -1 },
  { text: '    f, _ := os.Create("/tmp/dat2")', stepIdx: 5 },
  { text: '    defer f.Close()', stepIdx: 6 },
  { text: '    w := bufio.NewWriter(f)', stepIdx: 7 },
  { text: '    w.WriteString("buffered\\n")', stepIdx: 8 },
  { text: '    w.Flush()', stepIdx: 9 },
  { text: '    fmt.Println("wrote files")', stepIdx: 10 },
  { text: '}', stepIdx: 11 },
];
