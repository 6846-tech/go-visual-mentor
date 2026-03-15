// Code tracer data for: Regular Expressions (Strings & Data)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares the main package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("fmt", "regexp")', desc: 'Imports fmt for output and regexp for regular expression pattern matching. Go uses the RE2 engine -- guaranteed linear time, no backtracking.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Execution begins. We will explore regex -- powerful pattern matching for finding and transforming text.', icon: '🚪', output: null },
  { id: 'matchstring', label: 'regexp.MatchString("p([a-z]+)ch", "peach")', desc: 'Quick one-off match test. The pattern p([a-z]+)ch matches "p", then one or more lowercase letters (captured in a group), then "ch". "peach" matches because "ea" fills the group.', icon: '🔍', output: 'true' },
  { id: 'compile', label: 'r, _ := regexp.Compile("p([a-z]+)ch")', desc: 'Compiles the pattern into a reusable Regexp object. Compile once, use many times -- much faster than calling MatchString repeatedly. The error is ignored here but should be checked in production.', icon: '⚙️', output: null },
  { id: 'r-match', label: 'r.MatchString("peach")', desc: 'Tests the compiled pattern against "peach". Same result as before but using the pre-compiled regexp -- more efficient for repeated use.', icon: '🔍', output: 'true' },
  { id: 'findstring', label: 'r.FindString("peach punch")', desc: 'Finds the first substring that matches the pattern. Scans left to right: "peach" matches first (p-ea-ch), so it returns "peach". "punch" also matches but is not the first.', icon: '🎯', output: 'peach' },
  { id: 'replaceall', label: 'r.ReplaceAllString("a peach", "<fruit>")', desc: 'Replaces every match with the replacement string. "peach" matches the pattern, so it becomes "<fruit>". Non-matching text ("a ") is preserved.', icon: '✏️', output: 'a <fruit>' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Key pattern: use MustCompile for known-good patterns at package level, Compile for user input. Always prefer compiled regexps over MatchString in loops.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "regexp"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    match, _ := regexp.MatchString("p([a-z]+)ch", "peach")', stepIdx: 3 },
  { text: '    fmt.Println(match) // true', stepIdx: 3 },
  { text: '', stepIdx: -1 },
  { text: '    r, _ := regexp.Compile("p([a-z]+)ch")', stepIdx: 4 },
  { text: '    fmt.Println(r.MatchString("peach"))   // true', stepIdx: 5 },
  { text: '    fmt.Println(r.FindString("peach punch")) // peach', stepIdx: 6 },
  { text: '    fmt.Println(r.ReplaceAllString(', stepIdx: 7 },
  { text: '        "a peach", "<fruit>")) // a <fruit>', stepIdx: 7 },
  { text: '}', stepIdx: 8 },
];
