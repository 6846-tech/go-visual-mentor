// Code tracer data for: Epoch (Time & Numbers)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt" "time")', desc: 'Loads "fmt" for printing and "time" for epoch/timestamp operations.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'now', label: 'now := time.Now()', desc: 'Captures the current moment. We\'ll extract various epoch representations from this single instant.', icon: '⏱️', output: null },
  { id: 'unix', label: 'fmt.Println(now.Unix())', desc: 'Returns seconds since Jan 1, 1970 00:00:00 UTC (the Unix epoch). This is the most common timestamp format -- a single integer any system can understand.', icon: '💬', output: '1710495000' },
  { id: 'milli', label: 'fmt.Println(now.UnixMilli())', desc: 'Returns milliseconds since epoch. 1000x more precise than Unix(). JavaScript\'s Date.now() uses this same format.', icon: '💬', output: '1710495000123' },
  { id: 'nano', label: 'fmt.Println(now.UnixNano())', desc: 'Returns nanoseconds since epoch. 1,000,000x more precise than Unix(). Useful for high-precision benchmarking and unique IDs.', icon: '💬', output: '1710495000123456000' },
  { id: 'from-epoch', label: 'fmt.Println(time.Unix(now.Unix(), 0))', desc: 'Converts an epoch timestamp BACK to a time.Time. The second arg is additional nanoseconds. This round-trips: time -> epoch int -> time.', icon: '💬', output: '2024-03-15 10:30:00 +0000 UTC' },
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
  { text: '    fmt.Println(now.Unix())      // seconds', stepIdx: 4 },
  { text: '    fmt.Println(now.UnixMilli()) // milliseconds', stepIdx: 5 },
  { text: '    fmt.Println(now.UnixNano())  // nanoseconds', stepIdx: 6 },
  { text: '    fmt.Println(time.Unix(now.Unix(), 0))', stepIdx: 7 },
  { text: '}', stepIdx: 8 },
];
