// Code tracer data for: Enums (Data Structures)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'type-def', label: 'type ServerState int', desc: 'Defines a named type based on int. Go has no enum keyword -- instead you create a custom type and use iota constants. This gives type safety: you can\'t accidentally mix ServerState with plain ints.', icon: '📋', output: null },
  { id: 'iota-consts', label: 'const ( StateIdle = iota ... )', desc: 'iota is Go\'s auto-incrementing constant generator. It starts at 0 and increments by 1 for each constant in the block. StateIdle=0, StateRunning=1, StateStopped=2.', icon: '🔢', output: null },
  { id: 'string-method', label: 'func (s ServerState) String() string', desc: 'Implements the fmt.Stringer interface. When fmt.Println receives a ServerState, it calls this String() method automatically instead of printing the raw integer.', icon: '🔧', output: null },
  { id: 'switch-body', label: 'switch s { case ... }', desc: 'The switch maps each enum value to its string name. The default case handles any values outside the defined constants -- defensive programming.', icon: '🔀', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'print-idle', label: 'fmt.Println(StateIdle)', desc: 'Prints StateIdle. Because ServerState has a String() method, fmt.Println prints "idle" instead of "0". The Stringer interface makes enums human-readable.', icon: '💬', output: 'idle' },
  { id: 'print-running', label: 'fmt.Println(StateRunning)', desc: 'Prints StateRunning. iota assigned this the value 1, but String() returns "running". This pattern is Go\'s idiomatic way to create readable enumerations.', icon: '💬', output: 'running' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'type ServerState int', stepIdx: 2 },
  { text: 'const (', stepIdx: 3 },
  { text: '    StateIdle    ServerState = iota // 0', stepIdx: 3 },
  { text: '    StateRunning                    // 1', stepIdx: 3 },
  { text: '    StateStopped                    // 2', stepIdx: 3 },
  { text: ')', stepIdx: 3 },
  { text: '', stepIdx: -1 },
  { text: 'func (s ServerState) String() string {', stepIdx: 4 },
  { text: '    switch s {', stepIdx: 5 },
  { text: '    case StateIdle:    return "idle"', stepIdx: 5 },
  { text: '    case StateRunning: return "running"', stepIdx: 5 },
  { text: '    case StateStopped: return "stopped"', stepIdx: 5 },
  { text: '    default:           return "unknown"', stepIdx: 5 },
  { text: '    }', stepIdx: 5 },
  { text: '}', stepIdx: 5 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 6 },
  { text: '    fmt.Println(StateIdle)    // idle', stepIdx: 7 },
  { text: '    fmt.Println(StateRunning) // running', stepIdx: 8 },
  { text: '}', stepIdx: 9 },
];
