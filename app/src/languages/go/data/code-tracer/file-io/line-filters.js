// Code tracer data for: Line Filters (File I/O)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("bufio", "fmt", "os", "strings")', desc: 'Loads "bufio" for line-by-line scanning, "fmt"/"os" for I/O, and "strings" for text manipulation.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins. This program reads stdin line by line, converts each to uppercase, and writes to stdout -- a classic Unix filter pattern.', icon: '🚪', output: null },
  { id: 'scanner', label: 'scanner := bufio.NewScanner(os.Stdin)', desc: 'Creates a scanner that reads os.Stdin line by line. Each call to Scan() advances to the next line and strips the newline character.', icon: '📡', output: null },
  { id: 'scan-loop', label: 'for scanner.Scan()', desc: 'Loops while there are lines to read. scanner.Scan() returns false at EOF or on error. This is the idiomatic way to process input line by line in Go.', icon: '🔄', output: null },
  { id: 'toupper', label: 'ucl := strings.ToUpper(scanner.Text())', desc: 'scanner.Text() returns the current line as a string (without the newline). strings.ToUpper converts it to uppercase. Simulating input: "hello", "go".', icon: '🔠', output: null },
  { id: 'println-line', label: 'fmt.Println(ucl)', desc: 'Prints the uppercased line to stdout. For input "hello", outputs "HELLO". This is the filter transformation step.', icon: '💬', output: 'HELLO\nGO' },
  { id: 'check-err', label: 'if err := scanner.Err(); err != nil', desc: 'After the loop, checks for any scanning errors (not EOF -- EOF is normal). Errors could include I/O failures or lines exceeding the buffer size.', icon: '⚠️', output: null },
  { id: 'err-handler', label: 'fmt.Fprintln(os.Stderr, "error:", err)', desc: 'If an error occurred, prints it to stderr (not stdout) so it does not mix with the filtered output. Then exits with code 1 to signal failure.', icon: '🚨', output: null },
  { id: 'exit', label: 'program exits', desc: 'No errors, program exits cleanly. Key takeaway: bufio.Scanner + os.Stdin makes Go programs composable in Unix pipelines like "cat file | go run filter.go".', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "bufio"', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "os"', stepIdx: 1 },
  { text: '    "strings"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    scanner := bufio.NewScanner(os.Stdin)', stepIdx: 3 },
  { text: '    for scanner.Scan() {', stepIdx: 4 },
  { text: '        ucl := strings.ToUpper(scanner.Text())', stepIdx: 5 },
  { text: '        fmt.Println(ucl)', stepIdx: 6 },
  { text: '    }', stepIdx: 4 },
  { text: '    if err := scanner.Err(); err != nil {', stepIdx: 7 },
  { text: '        fmt.Fprintln(os.Stderr, "error:", err)', stepIdx: 8 },
  { text: '        os.Exit(1)', stepIdx: 8 },
  { text: '    }', stepIdx: 7 },
  { text: '}', stepIdx: 9 },
];
