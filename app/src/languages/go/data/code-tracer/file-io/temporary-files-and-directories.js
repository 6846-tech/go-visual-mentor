// Code tracer data for: Temp Files and Dirs (File I/O)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt", "os", "path/filepath")', desc: 'Loads "fmt" for printing, "os" for temp file/dir creation, and "path/filepath" for joining paths inside the temp directory.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins. We will create temporary files and directories with OS-generated unique names.', icon: '🚪', output: null },
  { id: 'createtemp', label: 'f, _ := os.CreateTemp("", "sample")', desc: 'Creates a temporary file in the OS default temp directory. "" means use os.TempDir(). "sample" is a prefix -- the OS appends random characters to ensure uniqueness.', icon: '📄', output: null },
  { id: 'defer-remove-file', label: 'defer os.Remove(f.Name())', desc: 'Schedules deletion of the temp file when main() returns. Temp files are NOT automatically cleaned up -- you must remove them yourself.', icon: '🧹', output: null },
  { id: 'print-name', label: 'fmt.Println("Temp file:", f.Name())', desc: 'Prints the full path of the temp file. It will be something like "/tmp/sample1234567890" with random suffix characters.', icon: '💬', output: 'Temp file: /tmp/sample1234567890' },
  { id: 'write-bytes', label: 'f.Write([]byte{1, 2, 3})', desc: 'Writes three raw bytes to the temp file. The file handle from CreateTemp is already open for writing -- no need to call os.Create.', icon: '✏️', output: null },
  { id: 'mkdirtemp', label: 'dname, _ := os.MkdirTemp("", "sampledir")', desc: 'Creates a temporary directory with a unique name. Like CreateTemp but for directories. Useful for staging files before processing.', icon: '📁', output: null },
  { id: 'defer-remove-dir', label: 'defer os.RemoveAll(dname)', desc: 'Schedules recursive deletion of the temp directory and all its contents. RemoveAll is needed for directories (vs Remove for single files).', icon: '🧹', output: null },
  { id: 'join-path', label: 'fname := filepath.Join(dname, "file1")', desc: 'Builds a file path inside the temp directory. Using filepath.Join ensures the correct OS path separator is used.', icon: '🔗', output: null },
  { id: 'writefile', label: 'os.WriteFile(fname, []byte{1, 2}, 0666)', desc: 'Writes two bytes to "file1" inside the temp directory. 0666 allows read/write for everyone (before umask).', icon: '✏️', output: null },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Both deferred cleanups run: the temp file and temp directory are deleted. Key takeaway: always defer cleanup of temp files -- the OS does not do it for you.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "os"', stepIdx: 1 },
  { text: '    "path/filepath"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    f, _ := os.CreateTemp("", "sample")', stepIdx: 3 },
  { text: '    defer os.Remove(f.Name())', stepIdx: 4 },
  { text: '    fmt.Println("Temp file:", f.Name())', stepIdx: 5 },
  { text: '    f.Write([]byte{1, 2, 3})', stepIdx: 6 },
  { text: '', stepIdx: -1 },
  { text: '    dname, _ := os.MkdirTemp("", "sampledir")', stepIdx: 7 },
  { text: '    defer os.RemoveAll(dname)', stepIdx: 8 },
  { text: '    fname := filepath.Join(dname, "file1")', stepIdx: 9 },
  { text: '    os.WriteFile(fname, []byte{1, 2}, 0666)', stepIdx: 10 },
  { text: '}', stepIdx: 11 },
];
