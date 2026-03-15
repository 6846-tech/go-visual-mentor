// Code tracer data for: Maps (Data Structures)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'make-map', label: 'm := make(map[string]int)', desc: 'Creates an empty map with string keys and int values using make(). Maps are Go\'s built-in hash table -- lookups, inserts, and deletes are all O(1) average.', icon: '🗺️', output: null },
  { id: 'set-k1', label: 'm["k1"] = 7', desc: 'Inserts key "k1" with value 7. If the key already existed, this would overwrite the old value silently.', icon: '✏️', output: null },
  { id: 'set-k2', label: 'm["k2"] = 13', desc: 'Inserts key "k2" with value 13. The map now has 2 entries.', icon: '✏️', output: null },
  { id: 'print-m', label: 'fmt.Println(m)', desc: 'Prints the full map. Note: map iteration order is intentionally randomized in Go, so key order may vary between runs.', icon: '💬', output: 'map[k1:7 k2:13]' },
  { id: 'comma-ok', label: 'v, ok := m["k1"]', desc: 'The "comma ok" idiom: returns both the value AND a boolean indicating if the key exists. This distinguishes "key not found" from "key exists with zero value".', icon: '🔍', output: null },
  { id: 'print-vok', label: 'fmt.Println(v, ok)', desc: 'v is 7 (the value) and ok is true (key was found). If we looked up a missing key, v would be 0 and ok would be false.', icon: '💬', output: '7 true' },
  { id: 'delete', label: 'delete(m, "k2")', desc: 'Removes key "k2" from the map. delete() is a no-op if the key doesn\'t exist -- no error, no panic.', icon: '🗑️', output: null },
  { id: 'print-len', label: 'fmt.Println(len(m))', desc: 'len() returns the number of key-value pairs. After deleting "k2", only "k1" remains.', icon: '💬', output: '1' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    m := make(map[string]int)', stepIdx: 3 },
  { text: '    m["k1"] = 7', stepIdx: 4 },
  { text: '    m["k2"] = 13', stepIdx: 5 },
  { text: '    fmt.Println(m)', stepIdx: 6 },
  { text: '', stepIdx: -1 },
  { text: '    v, ok := m["k1"]', stepIdx: 7 },
  { text: '    fmt.Println(v, ok) // 7 true', stepIdx: 8 },
  { text: '', stepIdx: -1 },
  { text: '    delete(m, "k2")', stepIdx: 9 },
  { text: '    fmt.Println(len(m)) // 1', stepIdx: 10 },
  { text: '}', stepIdx: 11 },
];
