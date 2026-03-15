// Code tracer data for: Environment Variables (System & Net)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Entry point package for the executable.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("fmt", "os", "strings")', desc: 'os for environment variable access, strings for splitting key=value pairs.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program starts. Environment variables are like settings written on the walls of the room your program runs in.', icon: '🚪', output: null },
  { id: 'setenv', label: 'os.Setenv("FOO", "1")', desc: 'Sets the environment variable FOO to "1" for this process. Child processes will inherit it.', icon: '✏️', output: null },
  { id: 'getfoo', label: 'fmt.Println("FOO:", os.Getenv("FOO"))', desc: 'Reads FOO back. os.Getenv returns the value as a string, or "" if not set.', icon: '💬', output: 'FOO: 1' },
  { id: 'getbar', label: 'fmt.Println("BAR:", os.Getenv("BAR"))', desc: 'BAR was never set, so Getenv returns an empty string. To distinguish "not set" from "set to empty", use os.LookupEnv.', icon: '💬', output: 'BAR: ' },
  { id: 'environ', label: 'for _, e := range os.Environ()', desc: 'os.Environ() returns ALL environment variables as a slice of "KEY=VALUE" strings. There can be hundreds.', icon: '🔄', output: null },
  { id: 'split', label: 'pair := strings.SplitN(e, "=", 2)', desc: 'Splits each "KEY=VALUE" string at the first "=" into a 2-element slice. SplitN with 2 handles values containing "=".', icon: '✂️', output: null },
  { id: 'printkey', label: 'fmt.Println(pair[0])', desc: 'Prints just the key name. In production you would filter for specific prefixes like APP_ or DB_.', icon: '💬', output: 'USER\nHOME\nPATH\n...' },
  { id: 'exit', label: 'program exits', desc: 'Environment variables are the standard way to configure 12-factor apps -- secrets, ports, database URLs, etc.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "os"', stepIdx: 1 },
  { text: '    "strings"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    os.Setenv("FOO", "1")', stepIdx: 3 },
  { text: '    fmt.Println("FOO:", os.Getenv("FOO"))', stepIdx: 4 },
  { text: '    fmt.Println("BAR:", os.Getenv("BAR"))', stepIdx: 5 },
  { text: '    for _, e := range os.Environ() {', stepIdx: 6 },
  { text: '        pair := strings.SplitN(e, "=", 2)', stepIdx: 7 },
  { text: '        fmt.Println(pair[0])', stepIdx: 8 },
  { text: '    }', stepIdx: 6 },
  { text: '}', stepIdx: 9 },
];
