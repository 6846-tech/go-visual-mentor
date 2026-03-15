// Code tracer data for: String Functions (Strings & Data)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares the main package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("fmt", s "strings")', desc: 'Imports fmt for printing and the strings package aliased as "s" for convenience. Aliasing saves typing when a package is used frequently.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Execution begins. We will explore the strings package -- a Swiss Army knife for text manipulation.', icon: '🚪', output: null },
  { id: 'contains', label: 's.Contains("test", "es")', desc: 'Checks if "test" contains the substring "es". Scans left to right and returns true on first match.', icon: '🔍', output: 'true' },
  { id: 'count', label: 's.Count("test", "t")', desc: 'Counts non-overlapping occurrences of "t" in "test". Finds one at index 0 and one at index 3.', icon: '🔢', output: '2' },
  { id: 'hasprefix', label: 's.HasPrefix("test", "te")', desc: 'Checks if "test" starts with "te". More efficient than Contains when you only care about the beginning.', icon: '🏷️', output: 'true' },
  { id: 'index', label: 's.Index("test", "e")', desc: 'Returns the byte index of the first occurrence of "e" in "test". Zero-based, so "e" is at position 1.', icon: '📍', output: '1' },
  { id: 'join', label: 's.Join([]string{"a","b"}, "-")', desc: 'Joins a slice of strings with "-" as the separator. The inverse of Split. Efficient for building strings from parts.', icon: '🔗', output: 'a-b' },
  { id: 'repeat', label: 's.Repeat("a", 5)', desc: 'Repeats the string "a" five times. Useful for generating padding, separators, or visual patterns.', icon: '🔁', output: 'aaaaa' },
  { id: 'replace', label: 's.Replace("foo","o","0",-1)', desc: 'Replaces all occurrences of "o" with "0". The -1 means replace all; a positive number limits replacements.', icon: '✏️', output: 'f00' },
  { id: 'split', label: 's.Split("a-b-c", "-")', desc: 'Splits the string at every "-" delimiter, returning a slice of substrings. The inverse of Join.', icon: '✂️', output: '[a b c]' },
  { id: 'tolower', label: 's.ToLower("TEST")', desc: 'Converts all characters to lowercase. Uses Unicode-aware lowering, not just ASCII.', icon: '⬇️', output: 'test' },
  { id: 'toupper', label: 's.ToUpper("test")', desc: 'Converts all characters to uppercase. Paired with ToLower, these cover basic case transformations.', icon: '⬆️', output: 'TEST' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. The strings package provides a comprehensive toolkit -- prefer it over manual loops for text manipulation.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    s "strings"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    fmt.Println(s.Contains("test", "es"))  // true', stepIdx: 3 },
  { text: '    fmt.Println(s.Count("test", "t"))       // 2', stepIdx: 4 },
  { text: '    fmt.Println(s.HasPrefix("test", "te"))  // true', stepIdx: 5 },
  { text: '    fmt.Println(s.Index("test", "e"))       // 1', stepIdx: 6 },
  { text: '    fmt.Println(s.Join([]string{"a","b"}, "-")) // a-b', stepIdx: 7 },
  { text: '    fmt.Println(s.Repeat("a", 5))           // aaaaa', stepIdx: 8 },
  { text: '    fmt.Println(s.Replace("foo","o","0",-1))// f00', stepIdx: 9 },
  { text: '    fmt.Println(s.Split("a-b-c", "-"))      // [a b c]', stepIdx: 10 },
  { text: '    fmt.Println(s.ToLower("TEST"))          // test', stepIdx: 11 },
  { text: '    fmt.Println(s.ToUpper("test"))          // TEST', stepIdx: 12 },
  { text: '}', stepIdx: 13 },
];
