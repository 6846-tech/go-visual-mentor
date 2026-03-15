// Code tracer data for: Structs (Data Structures)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'type-def', label: 'type person struct', desc: 'Defines a new struct type "person" with two fields. Structs are Go\'s way of grouping data -- like a blueprint or form template with labeled fields.', icon: '📋', output: null },
  { id: 'func-newperson', label: 'func newPerson(name string) *person', desc: 'A constructor function that returns a pointer to a person. Go has no classes or constructors, so the convention is a "newTypeName" function.', icon: '🏭', output: null },
  { id: 'newperson-body', label: 'p := person{name: name}; p.age = 42', desc: 'Creates a person with the given name (age defaults to 0), then sets age to 42. Returns &p -- Go safely lets you return pointers to local variables because they escape to the heap.', icon: '🔧', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'positional', label: 'person{"Bob", 20}', desc: 'Creates a struct using positional fields. Order must match the struct definition. This style is fragile if fields are added later.', icon: '💬', output: '{Bob 20}' },
  { id: 'named', label: 'person{name: "Alice", age: 30}', desc: 'Creates a struct using named fields. This is the preferred style -- it\'s explicit and won\'t break if fields are reordered.', icon: '💬', output: '{Alice 30}' },
  { id: 'constructor', label: 'newPerson("Jon")', desc: 'Calls the constructor function. It returns a pointer (*person), so fmt.Println shows the & prefix indicating it\'s a pointer value.', icon: '💬', output: '&{Jon 42}' },
  { id: 'field-access', label: 's.name', desc: 'Dot notation accesses struct fields directly. s is a value type, so s.name reads the name field from the local copy.', icon: '💬', output: 'Sean' },
  { id: 'pointer-access', label: 'sp.age', desc: 'Go automatically dereferences pointers for field access. sp.age is syntactic sugar for (*sp).age -- no explicit dereferencing needed.', icon: '💬', output: '50' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'type person struct {', stepIdx: 2 },
  { text: '    name string', stepIdx: 2 },
  { text: '    age  int', stepIdx: 2 },
  { text: '}', stepIdx: 2 },
  { text: '', stepIdx: -1 },
  { text: 'func newPerson(name string) *person {', stepIdx: 3 },
  { text: '    p := person{name: name}', stepIdx: 4 },
  { text: '    p.age = 42', stepIdx: 4 },
  { text: '    return &p', stepIdx: 4 },
  { text: '}', stepIdx: 4 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 5 },
  { text: '    fmt.Println(person{"Bob", 20})', stepIdx: 6 },
  { text: '    fmt.Println(person{name: "Alice", age: 30})', stepIdx: 7 },
  { text: '    fmt.Println(newPerson("Jon"))', stepIdx: 8 },
  { text: '    s := person{name: "Sean", age: 50}', stepIdx: 9 },
  { text: '    fmt.Println(s.name)', stepIdx: 9 },
  { text: '    sp := &s', stepIdx: 10 },
  { text: '    fmt.Println(sp.age)', stepIdx: 10 },
  { text: '}', stepIdx: 11 },
];
