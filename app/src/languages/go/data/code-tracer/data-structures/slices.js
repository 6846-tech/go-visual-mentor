// Code tracer data for: Slices (Data Structures)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'make-slice', label: 's := make([]string, 3)', desc: 'Creates a slice of 3 strings using make(). Unlike arrays, slices are dynamic -- they have a length (3) and an underlying capacity that can grow.', icon: '📐', output: null },
  { id: 'set-elements', label: 's[0], s[1], s[2] = ...', desc: 'Sets individual elements by index, just like arrays. Slices support the same indexing syntax.', icon: '✏️', output: null },
  { id: 'append', label: 's = append(s, "d")', desc: 'append() adds an element and returns a new slice. The key insight: append may allocate a new backing array if capacity is exceeded, so you must reassign the result.', icon: '➕', output: null },
  { id: 'print-s', label: 'fmt.Println(s)', desc: 'The slice now has 4 elements. Length grew from 3 to 4 after the append.', icon: '💬', output: '[a b c d]' },
  { id: 'copy-slice', label: 'copy(c, s)', desc: 'copy() creates a true independent copy. Changes to c will NOT affect s. This avoids the shared-backing-array trap that catches many Go beginners.', icon: '📋', output: null },
  { id: 'slice-op', label: 'l := s[2:4]', desc: 'Slice operator s[2:4] creates a "window" into s from index 2 up to (not including) 4. This is a view, not a copy -- l and s share the same backing array.', icon: '🔍', output: null },
  { id: 'print-l', label: 'fmt.Println(l)', desc: 'Prints the sub-slice containing elements at indices 2 and 3 of the original slice.', icon: '💬', output: '[c d]' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    s := make([]string, 3)', stepIdx: 3 },
  { text: '    s[0] = "a"', stepIdx: 4 },
  { text: '    s[1] = "b"', stepIdx: 4 },
  { text: '    s[2] = "c"', stepIdx: 4 },
  { text: '    s = append(s, "d")', stepIdx: 5 },
  { text: '    fmt.Println(s) // [a b c d]', stepIdx: 6 },
  { text: '', stepIdx: -1 },
  { text: '    c := make([]string, len(s))', stepIdx: 7 },
  { text: '    copy(c, s)', stepIdx: 7 },
  { text: '', stepIdx: -1 },
  { text: '    l := s[2:4]', stepIdx: 8 },
  { text: '    fmt.Println(l) // [c d]', stepIdx: 9 },
  { text: '}', stepIdx: 10 },
];
