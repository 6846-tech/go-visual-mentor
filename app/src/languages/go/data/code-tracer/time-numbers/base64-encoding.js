// Code tracer data for: Base64 Encoding (Time & Numbers)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import (b64 "encoding/base64" "fmt")', desc: 'Loads "encoding/base64" with the alias "b64" for brevity, and "fmt" for printing. Go allows import aliases to shorten long package names.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'data', label: 'data := "abc123!?$*&()\'\\-=@~"', desc: 'A string with special characters that might cause problems in URLs, emails, or other text-based protocols. Base64 encoding makes it safe to transmit.', icon: '📝', output: null },
  { id: 'encode', label: 'sEnc := b64.StdEncoding.EncodeToString([]byte(data))', desc: 'Encodes the string to standard Base64. Every 3 bytes of input become 4 ASCII characters (A-Z, a-z, 0-9, +, /). Padding "=" is added if input length isn\'t a multiple of 3.', icon: '🔒', output: null },
  { id: 'print-enc', label: 'fmt.Println(sEnc)', desc: 'Prints the Base64-encoded string. Notice it\'s longer than the original -- that\'s the tradeoff: text-safety costs ~33% size increase.', icon: '💬', output: 'YWJjMTIzIT8kKiYoKSctPUB+' },
  { id: 'decode', label: 'sDec, _ := b64.StdEncoding.DecodeString(sEnc)', desc: 'Decodes the Base64 string back to the original bytes. Returns []byte and an error (which we discard here). Decoding reverses the encoding exactly.', icon: '🔓', output: null },
  { id: 'print-dec', label: 'fmt.Println(string(sDec))', desc: 'Converts the decoded bytes back to a string and prints it. The round-trip is lossless: encode then decode gives you the exact original data.', icon: '💬', output: 'abc123!?$*&()\'\\-=@~' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    b64 "encoding/base64"', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    data := "abc123!?$*&()\'\\-=@~"', stepIdx: 3 },
  { text: '    sEnc := b64.StdEncoding.EncodeToString([]byte(data))', stepIdx: 4 },
  { text: '    fmt.Println(sEnc)', stepIdx: 5 },
  { text: '    sDec, _ := b64.StdEncoding.DecodeString(sEnc)', stepIdx: 6 },
  { text: '    fmt.Println(string(sDec))', stepIdx: 7 },
  { text: '}', stepIdx: 8 },
];
