// Code tracer data for: Embed Directive (File I/O)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("embed", "fmt")', desc: 'Loads "embed" for compile-time file embedding and "fmt" for printing. The embed package enables the //go:embed directive.', icon: '📥', output: null },
  { id: 'embed-string', label: '//go:embed hello.txt → var s string', desc: 'The //go:embed directive tells the compiler to read "hello.txt" at BUILD TIME and store its contents in variable s as a string. The file is baked into the binary.', icon: '📎', output: null },
  { id: 'embed-bytes', label: '//go:embed hello.txt → var b []byte', desc: 'Same file embedded as a []byte instead of a string. Use []byte when you need to process raw binary data rather than text.', icon: '📎', output: null },
  { id: 'embed-fs', label: '//go:embed hello.txt → var f embed.FS', desc: 'Embeds into an embed.FS (filesystem). This is the most flexible form -- it supports embedding entire directories and glob patterns like "templates/*.html".', icon: '📎', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins. All three variables already contain the file contents -- no runtime file I/O happens.', icon: '🚪', output: null },
  { id: 'print-string', label: 'fmt.Println(s)', desc: 'Prints the embedded string directly. Assuming hello.txt contains "hello, world!", this prints that content. No file open, no error handling needed.', icon: '💬', output: 'hello, world!' },
  { id: 'print-bytes', label: 'fmt.Println(string(b))', desc: 'Converts the embedded []byte to string and prints it. Same content, different underlying type. Both s and b hold identical data.', icon: '💬', output: 'hello, world!' },
  { id: 'readfile-fs', label: 'data, _ := f.ReadFile("hello.txt")', desc: 'Reads from the embedded filesystem using the original filename. embed.FS implements fs.FS, so it works with any function expecting that interface.', icon: '📖', output: null },
  { id: 'print-fs', label: 'fmt.Println(string(data))', desc: 'Prints the data read from the embedded filesystem. All three approaches produce the same output from the same embedded file.', icon: '💬', output: 'hello, world!' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Key takeaway: //go:embed bakes files into your binary at compile time -- no external files needed at runtime. Perfect for templates, configs, and static assets.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "embed"', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: '//go:embed hello.txt', stepIdx: 2 },
  { text: 'var s string', stepIdx: 2 },
  { text: '', stepIdx: -1 },
  { text: '//go:embed hello.txt', stepIdx: 3 },
  { text: 'var b []byte', stepIdx: 3 },
  { text: '', stepIdx: -1 },
  { text: '//go:embed hello.txt', stepIdx: 4 },
  { text: 'var f embed.FS', stepIdx: 4 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 5 },
  { text: '    fmt.Println(s)', stepIdx: 6 },
  { text: '    fmt.Println(string(b))', stepIdx: 7 },
  { text: '    data, _ := f.ReadFile("hello.txt")', stepIdx: 8 },
  { text: '    fmt.Println(string(data))', stepIdx: 9 },
  { text: '}', stepIdx: 10 },
];
