// Code tracer data for: Random Numbers (Time & Numbers)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt" "math/rand/v2")', desc: 'Loads "fmt" for printing and "math/rand/v2" -- Go\'s updated pseudo-random number generator. The v2 package auto-seeds, so you get different numbers each run.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'intn', label: 'fmt.Println(rand.IntN(100))', desc: 'Generates a random integer in [0, 100) -- that is, 0 through 99 inclusive. IntN(n) is the v2 replacement for Intn(n). Uses the global auto-seeded source.', icon: '💬', output: '68' },
  { id: 'float', label: 'fmt.Println(rand.Float64())', desc: 'Generates a random float64 in [0.0, 1.0). Multiply by a range to scale: rand.Float64() * 100 gives [0, 100). Useful for probabilities and simulations.', icon: '💬', output: '0.8090228139659177' },
  { id: 'pcg', label: 's := rand.NewPCG(42, 1024)', desc: 'Creates a PCG (Permuted Congruential Generator) source with seeds 42 and 1024. PCG is fast, has good statistical properties, and is the default algorithm in v2. Fixed seeds produce REPRODUCIBLE sequences.', icon: '🎲', output: null },
  { id: 'newrand', label: 'r := rand.New(s)', desc: 'Creates a new Rand instance backed by the PCG source. This isolates the random sequence -- useful for tests where you need deterministic "random" values.', icon: '🎲', output: null },
  { id: 'seeded', label: 'fmt.Println(r.IntN(100))', desc: 'Generates a random int from the seeded source. With seeds (42, 1024), this always produces the same number. Reproducibility is key for testing and debugging.', icon: '💬', output: '40' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "math/rand/v2"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    fmt.Println(rand.IntN(100))', stepIdx: 3 },
  { text: '    fmt.Println(rand.Float64())', stepIdx: 4 },
  { text: '    s := rand.NewPCG(42, 1024)', stepIdx: 5 },
  { text: '    r := rand.New(s)', stepIdx: 6 },
  { text: '    fmt.Println(r.IntN(100))', stepIdx: 7 },
  { text: '}', stepIdx: 8 },
];
