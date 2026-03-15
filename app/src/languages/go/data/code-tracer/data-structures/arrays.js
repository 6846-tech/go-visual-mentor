// Code tracer data for: Arrays (Data Structures)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'declare', label: 'var a [5]int', desc: 'Declares a fixed-size array of 5 integers. All elements are zero-valued automatically -- Go never leaves memory uninitialized.', icon: '📐', output: null },
  { id: 'assign', label: 'a[4] = 100', desc: 'Sets the 5th element (index 4) to 100. Arrays are zero-indexed, so valid indices are 0 through 4.', icon: '✏️', output: null },
  { id: 'print-a', label: 'fmt.Println(a)', desc: 'Prints the entire array. The first four elements are still their zero values, only index 4 was changed.', icon: '💬', output: '[0 0 0 0 100]' },
  { id: 'print-len', label: 'fmt.Println(len(a))', desc: 'len() returns the array length. Unlike slices, an array\'s length is part of its type and can never change.', icon: '📏', output: '5' },
  { id: 'literal', label: 'b := [5]int{1, 2, 3, 4, 5}', desc: 'Declares and initializes an array in one line using an array literal. All 5 values are set at once.', icon: '📝', output: null },
  { id: 'print-b', label: 'fmt.Println(b)', desc: 'Prints the literal-initialized array with all values populated.', icon: '💬', output: '[1 2 3 4 5]' },
  { id: 'twod-declare', label: 'var twoD [2][3]int', desc: 'Declares a 2D array: 2 rows, 3 columns. This is an array of arrays -- each element is itself a [3]int.', icon: '🔢', output: null },
  { id: 'twod-fill', label: 'nested for loops', desc: 'Fills the 2D array using nested loops. twoD[i][j] = i + j creates a pattern where each value is the sum of its row and column index.', icon: '🔄', output: null },
  { id: 'print-twod', label: 'fmt.Println(twoD)', desc: 'Prints the complete 2D array. Row 0: [0 1 2], Row 1: [1 2 3].', icon: '💬', output: '[[0 1 2] [1 2 3]]' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    var a [5]int', stepIdx: 3 },
  { text: '    a[4] = 100', stepIdx: 4 },
  { text: '    fmt.Println(a)      // [0 0 0 0 100]', stepIdx: 5 },
  { text: '    fmt.Println(len(a)) // 5', stepIdx: 6 },
  { text: '', stepIdx: -1 },
  { text: '    b := [5]int{1, 2, 3, 4, 5}', stepIdx: 7 },
  { text: '    fmt.Println(b)', stepIdx: 8 },
  { text: '', stepIdx: -1 },
  { text: '    var twoD [2][3]int', stepIdx: 9 },
  { text: '    for i := 0; i < 2; i++ {', stepIdx: 10 },
  { text: '        for j := 0; j < 3; j++ {', stepIdx: 10 },
  { text: '            twoD[i][j] = i + j', stepIdx: 10 },
  { text: '        }', stepIdx: 10 },
  { text: '    }', stepIdx: 10 },
  { text: '    fmt.Println(twoD)', stepIdx: 11 },
  { text: '}', stepIdx: 12 },
];
