// Code tracer data for: Time Formatting / Parsing (Time & Numbers)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt" "time")', desc: 'Loads "fmt" for printing and "time" for formatting/parsing operations.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'now', label: 'now := time.Now()', desc: 'Captures the current time. We\'ll format this same instant in multiple layouts.', icon: '⏱️', output: null },
  { id: 'rfc3339', label: 'fmt.Println(now.Format(time.RFC3339))', desc: 'Formats using the RFC3339 standard (ISO 8601). Go provides named constants for common formats. The key insight: Go uses a REFERENCE TIME as the layout template, not %Y/%m/%d codes.', icon: '💬', output: '2024-03-15T10:30:00Z' },
  { id: 'ampm', label: 'fmt.Println(now.Format("3:04PM"))', desc: 'Formats with 12-hour time and AM/PM. In Go\'s reference time: 3 = hour (12h), 04 = minute, PM = period. Each number in the layout is a SPECIFIC value from the reference date.', icon: '💬', output: '10:30AM' },
  { id: 'full', label: 'fmt.Println(now.Format("Mon Jan _2 15:04:05 2006"))', desc: 'Full human-readable format. The reference time is: Mon Jan 2 15:04:05 MST 2006. The magic numbers: 1=month, 2=day, 3=hour(12h), 4=min, 5=sec, 6=year, 7=timezone offset.', icon: '💬', output: 'Fri Mar 15 10:30:00 2024' },
  { id: 'parse', label: 't, _ := time.Parse("2006-01-02", "2024-03-15")', desc: 'Parses a string INTO a time.Time. The first arg is the layout (using reference time numbers), the second is the actual value. The layout tells Go where each component lives.', icon: '🔄', output: null },
  { id: 'print-parsed', label: 'fmt.Println(t)', desc: 'Prints the parsed time. Since we only gave year-month-day, the time portion defaults to 00:00:00 UTC.', icon: '💬', output: '2024-03-15 00:00:00 +0000 UTC' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "time"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    now := time.Now()', stepIdx: 3 },
  { text: '    fmt.Println(now.Format(time.RFC3339))', stepIdx: 4 },
  { text: '    fmt.Println(now.Format("3:04PM"))', stepIdx: 5 },
  { text: '    fmt.Println(now.Format("Mon Jan _2 15:04:05 2006"))', stepIdx: 6 },
  { text: '    t, _ := time.Parse("2006-01-02", "2024-03-15")', stepIdx: 7 },
  { text: '    fmt.Println(t)', stepIdx: 8 },
  { text: '}', stepIdx: 9 },
];
