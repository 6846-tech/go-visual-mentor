// Code tracer data for: Struct Embedding (Data Structures)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'base-type', label: 'type base struct', desc: 'Defines a base struct with a single "num" field. This will serve as the embedded type -- think of it as the "parent" in composition.', icon: '📋', output: null },
  { id: 'base-method', label: 'func (b base) describe()', desc: 'Defines a method on the base type. Methods on embedded types get "promoted" to the outer struct automatically.', icon: '🔧', output: null },
  { id: 'container-type', label: 'type container struct', desc: 'Defines container with an embedded base (no field name, just the type). This is Go\'s composition over inheritance -- container "has a" base, and all of base\'s fields and methods are promoted.', icon: '📦', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'create-co', label: 'co := container{...}', desc: 'Creates a container. The embedded base must be initialized explicitly using the type name as the field name: base: base{num: 1}.', icon: '🔧', output: null },
  { id: 'promoted-field', label: 'co.num', desc: 'Accesses the "num" field directly on container. This works because base is embedded -- its fields are "promoted" to the outer struct. No need to write co.base.num.', icon: '💬', output: '1' },
  { id: 'promoted-method', label: 'co.describe()', desc: 'Calls describe() directly on container. The method is promoted from base -- container didn\'t define this method, it inherited it through embedding.', icon: '💬', output: 'base with num=1' },
  { id: 'explicit-access', label: 'co.base.num', desc: 'You can always access the embedded struct explicitly by its type name. This is useful when the outer struct has a field with the same name (shadowing).', icon: '💬', output: '1' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'type base struct {', stepIdx: 2 },
  { text: '    num int', stepIdx: 2 },
  { text: '}', stepIdx: 2 },
  { text: 'func (b base) describe() string {', stepIdx: 3 },
  { text: '    return fmt.Sprintf("base with num=%v", b.num)', stepIdx: 3 },
  { text: '}', stepIdx: 3 },
  { text: '', stepIdx: -1 },
  { text: 'type container struct {', stepIdx: 4 },
  { text: '    base       // embedding', stepIdx: 4 },
  { text: '    str string', stepIdx: 4 },
  { text: '}', stepIdx: 4 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 5 },
  { text: '    co := container{', stepIdx: 6 },
  { text: '        base: base{num: 1},', stepIdx: 6 },
  { text: '        str:  "name",', stepIdx: 6 },
  { text: '    }', stepIdx: 6 },
  { text: '    fmt.Println(co.num)        // promoted', stepIdx: 7 },
  { text: '    fmt.Println(co.describe()) // promoted', stepIdx: 8 },
  { text: '    fmt.Println(co.base.num)   // explicit', stepIdx: 9 },
  { text: '}', stepIdx: 10 },
];
