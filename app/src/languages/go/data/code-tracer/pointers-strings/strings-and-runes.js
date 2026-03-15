// Code tracer data for: Strings and Runes (Pointers & Strings)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("fmt", "unicode/utf8")', desc: 'Loads "fmt" for printing and "unicode/utf8" for working with Unicode characters. Go strings are UTF-8 encoded by default.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins. We will explore how Go handles strings as byte slices and runes as Unicode code points.', icon: '🚪', output: null },
  { id: 'assign-s', label: 's := "Hello, \u4e16\u754c"', desc: 'Creates a string containing ASCII characters ("Hello, ") and two Chinese characters. Each Chinese character takes 3 bytes in UTF-8 encoding.', icon: '🔤', output: null },
  { id: 'len-bytes', label: 'fmt.Println(len(s))', desc: 'len() counts BYTES, not characters. "Hello, " = 7 bytes + "\u4e16" = 3 bytes + "\u754c" = 3 bytes = 13 total. This is a common gotcha!', icon: '📏', output: '13' },
  { id: 'rune-count', label: 'utf8.RuneCountInString(s)', desc: 'RuneCountInString counts actual characters (runes). "Hello, \u4e16\u754c" has 9 characters. A rune is Go\'s term for a Unicode code point (int32).', icon: '📏', output: '9' },
  { id: 'range-loop', label: 'for i, r := range s', desc: 'range on a string iterates by RUNE, not byte. i = byte index, r = the rune (character) at that position. Notice the byte index jumps by 3 for multi-byte characters.', icon: '🔄', output: '0: H\n1: e\n2: l\n3: l\n4: o\n5: ,\n6:  \n7: \u4e16\n10: \u754c' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Key insight: strings are byte slices, runes are Unicode code points. Use len() for bytes, RuneCountInString for characters, and range for safe iteration.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "unicode/utf8"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    s := "Hello, \u4e16\u754c"', stepIdx: 3 },
  { text: '    fmt.Println(len(s))    // 13 bytes', stepIdx: 4 },
  { text: '    fmt.Println(', stepIdx: 5 },
  { text: '      utf8.RuneCountInString(s)) // 9 chars', stepIdx: 5 },
  { text: '', stepIdx: -1 },
  { text: '    for i, r := range s {', stepIdx: 6 },
  { text: '        fmt.Printf("%d: %c\\n", i, r)', stepIdx: 6 },
  { text: '    }', stepIdx: 6 },
  { text: '}', stepIdx: 7 },
];
