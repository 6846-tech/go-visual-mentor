// Code tracer data for: Number Parsing (Time & Numbers)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt" "strconv")', desc: 'Loads "fmt" for printing and "strconv" -- Go\'s string-to-number conversion package. The name is short for "string conversion".', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'parsefloat', label: 'f, _ := strconv.ParseFloat("1.234", 64)', desc: 'Parses the string "1.234" into a float64. The second arg (64) is the bit size -- 64 for float64, 32 for float32. The _ discards the error (in production, always check it!).', icon: '🔢', output: null },
  { id: 'print-f', label: 'fmt.Println(f)', desc: 'Prints the parsed float value 1.234. The string has been converted to an actual numeric value you can do math with.', icon: '💬', output: '1.234' },
  { id: 'parseint', label: 'i, _ := strconv.ParseInt("123", 0, 64)', desc: 'Parses "123" as an integer. Base 0 means auto-detect: "0x" prefix = hex, "0" prefix = octal, otherwise decimal. The 64 is bit size (int64).', icon: '🔢', output: null },
  { id: 'print-i', label: 'fmt.Println(i)', desc: 'Prints 123. ParseInt returns int64 regardless of the target bit size -- you\'d cast to int32/int16 if needed.', icon: '💬', output: '123' },
  { id: 'atoi', label: 'd, _ := strconv.Atoi("456")', desc: 'Atoi is shorthand for ParseInt(s, 10, 0) -- it parses a base-10 string to Go\'s int type. The name comes from C\'s atoi() function ("ASCII to integer").', icon: '🔢', output: null },
  { id: 'print-d', label: 'fmt.Println(d)', desc: 'Prints 456. Atoi returns a plain int (not int64), which is the most common integer type in Go code.', icon: '💬', output: '456' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "strconv"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    f, _ := strconv.ParseFloat("1.234", 64)', stepIdx: 3 },
  { text: '    fmt.Println(f)', stepIdx: 4 },
  { text: '    i, _ := strconv.ParseInt("123", 0, 64)', stepIdx: 5 },
  { text: '    fmt.Println(i)', stepIdx: 6 },
  { text: '    d, _ := strconv.Atoi("456")', stepIdx: 7 },
  { text: '    fmt.Println(d)', stepIdx: 8 },
  { text: '}', stepIdx: 9 },
];
