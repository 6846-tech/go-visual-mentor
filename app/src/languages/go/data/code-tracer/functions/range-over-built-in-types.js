// Code tracer data for: Range over Built-in Types (Functions)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'make-slice', label: 'nums := []int{2, 3, 4}', desc: 'Creates an int slice with three elements. We\'ll iterate over it using range.', icon: '📝', output: null },
  { id: 'range-slice', label: 'for i, num := range nums', desc: 'range on a slice gives (index, value) for each element. i is the index, num is the value at that index.', icon: '🔁', output: null },
  { id: 'slice-i0', label: 'fmt.Println(0, 2)', desc: 'First iteration: index=0, value=2.', icon: '💬', output: '0 2' },
  { id: 'slice-i1', label: 'fmt.Println(1, 3)', desc: 'Second iteration: index=1, value=3.', icon: '💬', output: '1 3' },
  { id: 'slice-i2', label: 'fmt.Println(2, 4)', desc: 'Third iteration: index=2, value=4. Slice exhausted, loop ends.', icon: '💬', output: '2 4' },
  { id: 'make-map', label: 'm := map[string]string{"a": "apple"}', desc: 'Creates a map with one key-value pair. range on maps gives (key, value) pairs.', icon: '📝', output: null },
  { id: 'range-map', label: 'for k, v := range m', desc: 'range on a map yields (key, value). Map iteration order is NOT guaranteed in Go -- it\'s randomized intentionally.', icon: '🔁', output: null },
  { id: 'map-print', label: 'fmt.Println("a", "apple")', desc: 'Prints the key "a" and value "apple".', icon: '💬', output: 'a apple' },
  { id: 'range-string', label: 'for i, c := range "go"', desc: 'range on a string yields (byte index, rune). A rune is a Unicode code point. For ASCII characters, the index increments by 1.', icon: '🔁', output: null },
  { id: 'str-i0', label: 'fmt.Println(0, 103)', desc: 'First character: index=0, rune=103 (the Unicode code point for \'g\').', icon: '💬', output: '0 103' },
  { id: 'str-i1', label: 'fmt.Println(1, 111)', desc: 'Second character: index=1, rune=111 (the Unicode code point for \'o\'). String exhausted, loop ends.', icon: '💬', output: '1 111' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    nums := []int{2, 3, 4}', stepIdx: 3 },
  { text: '    for i, num := range nums {', stepIdx: 4 },
  { text: '        fmt.Println(i, num)', stepIdx: 5 },
  { text: '    }', stepIdx: 7 },
  { text: '    m := map[string]string{"a": "apple"}', stepIdx: 8 },
  { text: '    for k, v := range m {', stepIdx: 9 },
  { text: '        fmt.Println(k, v)', stepIdx: 10 },
  { text: '    }', stepIdx: 10 },
  { text: '    for i, c := range "go" {', stepIdx: 11 },
  { text: '        fmt.Println(i, c)', stepIdx: 12 },
  { text: '    }', stepIdx: 13 },
  { text: '}', stepIdx: 14 },
];
