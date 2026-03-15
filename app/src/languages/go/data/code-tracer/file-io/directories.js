// Code tracer data for: Directories (File I/O)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt", "os", "path/filepath")', desc: 'Loads "fmt" for printing, "os" for directory operations, and "path/filepath" for recursive directory walking.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins. We will create directories, list contents, and walk a directory tree recursively.', icon: '🚪', output: null },
  { id: 'mkdir', label: 'os.Mkdir("subdir", 0755)', desc: 'Creates a single directory with permissions 0755 (owner: rwx, group/others: rx). Fails if the parent directory does not exist.', icon: '📁', output: null },
  { id: 'defer-remove', label: 'defer os.RemoveAll("subdir")', desc: 'Schedules cleanup to remove "subdir" and everything inside it when main() returns. Good practice for temporary directories.', icon: '🧹', output: null },
  { id: 'mkdirall', label: 'os.MkdirAll("subdir/parent/child", 0755)', desc: 'Creates the full path including any missing parent directories -- like "mkdir -p" in Unix. This creates both "parent" and "child" inside "subdir".', icon: '📁', output: null },
  { id: 'readdir', label: 'entries, _ := os.ReadDir("subdir/parent")', desc: 'Lists the contents of a directory, returning a slice of DirEntry values. Each entry has Name() and IsDir() methods.', icon: '📋', output: null },
  { id: 'range-entries', label: 'for _, e := range entries', desc: 'Iterates over each entry in the directory listing. Here "subdir/parent" contains one entry: the "child" subdirectory.', icon: '🔄', output: null },
  { id: 'print-entry', label: 'fmt.Println(e.Name(), e.IsDir())', desc: 'Prints the entry name and whether it is a directory. "child" is a directory so IsDir() returns true.', icon: '💬', output: 'child true' },
  { id: 'walkdir', label: 'filepath.WalkDir("subdir", func(...))', desc: 'Recursively visits every file and directory under "subdir". The callback receives the path, DirEntry, and any error. Walks in lexical order.', icon: '🚶', output: null },
  { id: 'walk-output', label: 'fmt.Println(path)', desc: 'Prints each path as WalkDir visits it. The walk visits the root first, then descends into children depth-first.', icon: '💬', output: 'subdir\nsubdir/parent\nsubdir/parent/child' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. The deferred os.RemoveAll cleans up. Key takeaway: os.Mkdir for one level, MkdirAll for nested, WalkDir for recursive traversal.', icon: '✅', output: null },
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
  { text: '    os.Mkdir("subdir", 0755)', stepIdx: 3 },
  { text: '    defer os.RemoveAll("subdir")', stepIdx: 4 },
  { text: '    os.MkdirAll("subdir/parent/child", 0755)', stepIdx: 5 },
  { text: '', stepIdx: -1 },
  { text: '    entries, _ := os.ReadDir("subdir/parent")', stepIdx: 6 },
  { text: '    for _, e := range entries {', stepIdx: 7 },
  { text: '        fmt.Println(e.Name(), e.IsDir())', stepIdx: 8 },
  { text: '    }', stepIdx: 7 },
  { text: '    filepath.WalkDir("subdir", func(path string, d os.DirEntry, err error) error {', stepIdx: 9 },
  { text: '        fmt.Println(path)', stepIdx: 10 },
  { text: '        return nil', stepIdx: 9 },
  { text: '    })', stepIdx: 9 },
  { text: '}', stepIdx: 11 },
];
