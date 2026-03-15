// Code tracer data for: Pointers (Pointers & Strings)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for printing values and pointer addresses.', icon: '📥', output: null },
  { id: 'zeroval', label: 'func zeroval(ival int)', desc: 'Defines zeroval -- receives a COPY of the int argument. Changes inside this function do NOT affect the original variable.', icon: '📋', output: null },
  { id: 'zeroptr', label: 'func zeroptr(iptr *int)', desc: 'Defines zeroptr -- receives a POINTER to an int. The *int type means "address of an int". Changes via this pointer modify the original variable.', icon: '🔗', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins. We will see the difference between passing by value vs by pointer.', icon: '🚪', output: null },
  { id: 'declare-i', label: 'i := 1', desc: 'Declares variable i with value 1. Go allocates memory for this int and stores 1 there.', icon: '📝', output: null },
  { id: 'print-initial', label: 'fmt.Println("initial:", i)', desc: 'Prints the initial value of i, which is 1.', icon: '💬', output: 'initial: 1' },
  { id: 'call-zeroval', label: 'zeroval(i)', desc: 'Calls zeroval with a COPY of i. Inside zeroval, ival becomes 0, but that is a separate copy. The original i is unchanged -- like emailing someone a copy of a document.', icon: '📤', output: null },
  { id: 'print-zeroval', label: 'fmt.Println("zeroval:", i)', desc: 'Prints i after zeroval. Still 1! zeroval only modified its own copy, not our original variable.', icon: '💬', output: 'zeroval: 1' },
  { id: 'call-zeroptr', label: 'zeroptr(&i)', desc: 'Calls zeroptr with the ADDRESS of i (using &). Now the function can reach into main\'s memory and change the original value -- like sharing a Google Doc link.', icon: '🔗', output: null },
  { id: 'print-zeroptr', label: 'fmt.Println("zeroptr:", i)', desc: 'Prints i after zeroptr. Now it is 0! The pointer let zeroptr modify our original variable through its memory address.', icon: '💬', output: 'zeroptr: 0' },
  { id: 'print-pointer', label: 'fmt.Println("pointer:", &i)', desc: 'Prints the memory address of i using &. This is what was passed to zeroptr -- a hex address like 0xc000012028.', icon: '💬', output: 'pointer: 0xc000012028' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Key takeaway: & gets a variable\'s address, * dereferences a pointer. Pointers let functions modify the original value, not a copy.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func zeroval(ival int) {', stepIdx: 2 },
  { text: '    ival = 0', stepIdx: 2 },
  { text: '}', stepIdx: 2 },
  { text: 'func zeroptr(iptr *int) {', stepIdx: 3 },
  { text: '    *iptr = 0', stepIdx: 3 },
  { text: '}', stepIdx: 3 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 4 },
  { text: '    i := 1', stepIdx: 5 },
  { text: '    fmt.Println("initial:", i)', stepIdx: 6 },
  { text: '    zeroval(i)', stepIdx: 7 },
  { text: '    fmt.Println("zeroval:", i)  // still 1', stepIdx: 8 },
  { text: '    zeroptr(&i)', stepIdx: 9 },
  { text: '    fmt.Println("zeroptr:", i)  // now 0', stepIdx: 10 },
  { text: '    fmt.Println("pointer:", &i)', stepIdx: 11 },
  { text: '}', stepIdx: 12 },
];
