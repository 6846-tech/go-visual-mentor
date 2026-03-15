// Code tracer data for: SHA256 Hashes (Time & Numbers)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("crypto/sha256" "fmt")', desc: 'Loads "crypto/sha256" for computing SHA-256 hashes and "fmt" for printing. SHA-256 produces a 256-bit (32-byte) hash.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'input', label: 's := "sha256 this string"', desc: 'The input data to hash. SHA-256 accepts any byte sequence and always produces a fixed 32-byte output, regardless of input length.', icon: '📝', output: null },
  { id: 'new-hash', label: 'h := sha256.New()', desc: 'Creates a new SHA-256 hash.Hash. This implements the io.Writer interface -- you can write data to it incrementally, which is useful for hashing large files in chunks.', icon: '🔧', output: null },
  { id: 'write', label: 'h.Write([]byte(s))', desc: 'Feeds the string (as bytes) into the hasher. You can call Write multiple times to hash data in chunks -- the result is the same as hashing the entire input at once.', icon: '✏️', output: null },
  { id: 'sum', label: 'bs := h.Sum(nil)', desc: 'Finalizes the hash and returns the 32-byte checksum. The nil argument means "don\'t prepend to any existing slice". The result is a []byte of length 32.', icon: '🔐', output: null },
  { id: 'print-s', label: 'fmt.Println(s)', desc: 'Prints the original input string for reference.', icon: '💬', output: 'sha256 this string' },
  { id: 'print-hash', label: 'fmt.Printf("%x\\n", bs)', desc: 'Prints the hash as a hexadecimal string using %x. Each byte becomes 2 hex chars, so 32 bytes = 64 hex characters. Even changing one character of input would produce a completely different hash.', icon: '💬', output: '1af1dfa857bf1d8814fe1af8983c18080019922e557f15a8a...' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "crypto/sha256"', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    s := "sha256 this string"', stepIdx: 3 },
  { text: '    h := sha256.New()', stepIdx: 4 },
  { text: '    h.Write([]byte(s))', stepIdx: 5 },
  { text: '    bs := h.Sum(nil)', stepIdx: 6 },
  { text: '    fmt.Println(s)', stepIdx: 7 },
  { text: '    fmt.Printf("%x\\n", bs)', stepIdx: 8 },
  { text: '}', stepIdx: 9 },
];
