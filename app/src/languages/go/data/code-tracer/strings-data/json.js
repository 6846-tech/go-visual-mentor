// Code tracer data for: JSON (Strings & Data)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares the main package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("encoding/json", "fmt")', desc: 'Imports encoding/json for Marshal/Unmarshal and fmt for printing. The json package handles conversion between Go types and JSON text.', icon: '📥', output: null },
  { id: 'typedef', label: 'type response struct { ... }', desc: 'Defines a struct with json tags. The backtick tags (json:"page") control the JSON field names -- Go uses PascalCase but JSON conventions use lowercase.', icon: '📐', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Execution begins. We will marshal (Go to JSON) and unmarshal (JSON to Go) -- translating between Go structs and a universal data format.', icon: '🚪', output: null },
  { id: 'create-res', label: 'res := response{Page: 1, Fruits: [...]]}', desc: 'Creates a response struct with Page=1 and two fruits. This Go data will be converted to JSON.', icon: '📌', output: null },
  { id: 'marshal', label: 'b, _ := json.Marshal(res)', desc: 'Marshal converts the Go struct to a JSON byte slice. It reads the json tags to determine field names. The underscore ignores the error (check it in production).', icon: '📤', output: null },
  { id: 'print-json', label: 'fmt.Println(string(b))', desc: 'Converts the byte slice to a string and prints it. The JSON output uses the tag names ("page", "fruits") not the Go field names.', icon: '💬', output: '{"page":1,"fruits":["apple","peach"]}' },
  { id: 'unmarshal', label: 'json.Unmarshal(b, &r)', desc: 'Unmarshal parses JSON bytes back into a Go struct. The & passes a pointer so Unmarshal can fill in the fields. It matches JSON keys to struct tags.', icon: '📥', output: null },
  { id: 'print-fruits', label: 'fmt.Println(r.Fruits)', desc: 'Prints the Fruits slice from the unmarshaled struct. The round-trip is complete: Go struct -> JSON bytes -> Go struct, with data preserved.', icon: '💬', output: '[apple peach]' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. JSON is the standard data exchange format. Key rule: exported fields (uppercase) with json tags are included; unexported fields are invisible to the json package.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "encoding/json"', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'type response struct {', stepIdx: 2 },
  { text: '    Page   int      `json:"page"`', stepIdx: 2 },
  { text: '    Fruits []string `json:"fruits"`', stepIdx: 2 },
  { text: '}', stepIdx: 2 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 3 },
  { text: '    res := response{Page: 1,', stepIdx: 4 },
  { text: '        Fruits: []string{"apple", "peach"}}', stepIdx: 4 },
  { text: '    b, _ := json.Marshal(res)', stepIdx: 5 },
  { text: '    fmt.Println(string(b))', stepIdx: 6 },
  { text: '', stepIdx: -1 },
  { text: '    var r response', stepIdx: 7 },
  { text: '    json.Unmarshal(b, &r)', stepIdx: 7 },
  { text: '    fmt.Println(r.Fruits)', stepIdx: 8 },
  { text: '}', stepIdx: 9 },
];
