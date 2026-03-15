// Code tracer data for: Methods (Functions)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'def-rect', label: 'type rect struct', desc: 'Defines a rect struct with width and height fields. Both are int and share a type declaration.', icon: '🔧', output: null },
  { id: 'def-area', label: 'func (r *rect) area() int', desc: 'A method with a POINTER receiver (*rect). The receiver r is a pointer to the rect, so it could modify the original struct. Returns width * height.', icon: '🔧', output: null },
  { id: 'def-perim', label: 'func (r rect) perim() int', desc: 'A method with a VALUE receiver (rect). The receiver r is a COPY of the rect. Changes to r inside this method would not affect the original.', icon: '🔧', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'create-rect', label: 'r := rect{width: 10, height: 5}', desc: 'Creates a rect value with width=10, height=5 using struct literal syntax with named fields.', icon: '📝', output: null },
  { id: 'call-area', label: 'fmt.Println("area: ", r.area())', desc: 'Calls r.area(). Even though area has a pointer receiver (*rect), Go automatically takes the address of r (&r). area returns 10 * 5 = 50.', icon: '💬', output: 'area:  50' },
  { id: 'call-perim', label: 'fmt.Println("perim:", r.perim())', desc: 'Calls r.perim(). perim has a value receiver, so r is copied into the method. Returns 2*10 + 2*5 = 30.', icon: '💬', output: 'perim: 30' },
  { id: 'create-ptr', label: 'rp := &r', desc: 'Creates a pointer to r. rp is of type *rect and points to the same underlying struct.', icon: '📝', output: null },
  { id: 'call-ptr-area', label: 'fmt.Println("area: ", rp.area())', desc: 'Calls rp.area(). rp is already a pointer, matching the *rect receiver perfectly. Returns 10 * 5 = 50. Go auto-converts between value and pointer receivers.', icon: '💬', output: 'area:  50' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'type rect struct {', stepIdx: 2 },
  { text: '    width, height int', stepIdx: 2 },
  { text: '}', stepIdx: 2 },
  { text: '', stepIdx: -1 },
  { text: 'func (r *rect) area() int {', stepIdx: 3 },
  { text: '    return r.width * r.height', stepIdx: 3 },
  { text: '}', stepIdx: 3 },
  { text: 'func (r rect) perim() int {', stepIdx: 4 },
  { text: '    return 2*r.width + 2*r.height', stepIdx: 4 },
  { text: '}', stepIdx: 4 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 5 },
  { text: '    r := rect{width: 10, height: 5}', stepIdx: 6 },
  { text: '    fmt.Println("area: ", r.area())', stepIdx: 7 },
  { text: '    fmt.Println("perim:", r.perim())', stepIdx: 8 },
  { text: '    rp := &r', stepIdx: 9 },
  { text: '    fmt.Println("area: ", rp.area())', stepIdx: 10 },
  { text: '}', stepIdx: 11 },
];
