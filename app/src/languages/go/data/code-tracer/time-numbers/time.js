// Code tracer data for: Time (Time & Numbers)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt" "time")', desc: 'Loads "fmt" for printing and "time" for working with dates, durations, and clocks.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'now', label: 'now := time.Now()', desc: 'Captures the current moment as a time.Time value. This is a snapshot -- it won\'t update as the clock ticks.', icon: '⏱️', output: null },
  { id: 'print-now', label: 'fmt.Println(now)', desc: 'Prints the current time with full precision: date, time, timezone, and monotonic clock reading.', icon: '💬', output: '2024-03-15 10:30:00.123456 +0000 UTC m=+0.000000001' },
  { id: 'then', label: 'then := time.Date(2009, 11, 17, 20, 34, 58, 0, time.UTC)', desc: 'Creates a specific moment: Nov 17, 2009 at 8:34:58 PM UTC. time.Date() lets you construct any point in time from its components.', icon: '📅', output: null },
  { id: 'before', label: 'fmt.Println(then.Before(now))', desc: 'Checks if "then" is before "now". Since 2009 is before 2024, this returns true. Before/After methods enable time comparison.', icon: '💬', output: 'true' },
  { id: 'after', label: 'fmt.Println(then.After(now))', desc: 'Checks if "then" is after "now". Since 2009 is NOT after 2024, this returns false.', icon: '💬', output: 'false' },
  { id: 'diff', label: 'diff := now.Sub(then)', desc: 'Subtracts "then" from "now" to get a time.Duration. Durations represent elapsed time in nanoseconds but display in human-readable units.', icon: '🔢', output: null },
  { id: 'hours', label: 'fmt.Println(diff.Hours())', desc: 'Converts the duration to floating-point hours. This is roughly the number of hours between Nov 2009 and now.', icon: '💬', output: '125952.41' },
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
  { text: '    fmt.Println(now)', stepIdx: 4 },
  { text: '    then := time.Date(2009, 11, 17, 20, 34, 58, 0, time.UTC)', stepIdx: 5 },
  { text: '    fmt.Println(then.Before(now))', stepIdx: 6 },
  { text: '    fmt.Println(then.After(now))', stepIdx: 7 },
  { text: '    diff := now.Sub(then)', stepIdx: 8 },
  { text: '    fmt.Println(diff.Hours())', stepIdx: 9 },
  { text: '}', stepIdx: 10 },
];
