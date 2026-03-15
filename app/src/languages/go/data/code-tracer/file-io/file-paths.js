// Code tracer data for: File Paths (File I/O)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt", "path/filepath")', desc: 'Loads "fmt" for printing and "path/filepath" for OS-aware path manipulation. Always use filepath instead of string concatenation for cross-platform safety.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins. We will use filepath functions to build and decompose file paths portably.', icon: '🚪', output: null },
  { id: 'join', label: 'p := filepath.Join("dir1", "dir2", "filename")', desc: 'Joins path segments with the correct OS separator (/ on Linux/Mac, \\ on Windows). Also cleans redundant separators and dots automatically.', icon: '🔗', output: null },
  { id: 'print-p', label: 'fmt.Println(p)', desc: 'Prints the joined path. On Unix systems this produces "dir1/dir2/filename".', icon: '💬', output: 'dir1/dir2/filename' },
  { id: 'dir', label: 'fmt.Println(filepath.Dir(p))', desc: 'Dir() extracts the directory portion of the path -- everything before the last separator. Like dirname in Unix.', icon: '💬', output: 'dir1/dir2' },
  { id: 'base', label: 'fmt.Println(filepath.Base(p))', desc: 'Base() extracts just the final element of the path -- the filename. Like basename in Unix.', icon: '💬', output: 'filename' },
  { id: 'ext', label: 'fmt.Println(filepath.Ext("config.json"))', desc: 'Ext() returns the file extension including the dot. Returns "" if there is no extension. Useful for routing file types.', icon: '💬', output: '.json' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Key takeaway: filepath.Join builds paths portably, Dir/Base/Ext decompose them. Never hardcode "/" or "\\" in paths.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "path/filepath"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    p := filepath.Join("dir1", "dir2", "filename")', stepIdx: 3 },
  { text: '    fmt.Println(p)', stepIdx: 4 },
  { text: '    fmt.Println(filepath.Dir(p))', stepIdx: 5 },
  { text: '    fmt.Println(filepath.Base(p))', stepIdx: 6 },
  { text: '    fmt.Println(filepath.Ext("config.json"))', stepIdx: 7 },
  { text: '}', stepIdx: 8 },
];
