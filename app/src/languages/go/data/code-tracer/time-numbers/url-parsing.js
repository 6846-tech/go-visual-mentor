// Code tracer data for: URL Parsing (Time & Numbers)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import ("fmt" "net/url")', desc: 'Loads "fmt" for printing and "net/url" for parsing and constructing URLs according to RFC 3986.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'rawurl', label: 's := "postgres://user:pass@host.com:5432/path?k=v#f"', desc: 'A full URL string with every component: scheme (postgres), userinfo (user:pass), host (host.com:5432), path (/path), query (k=v), and fragment (f).', icon: '🔗', output: null },
  { id: 'parse', label: 'u, _ := url.Parse(s)', desc: 'Parses the raw string into a *url.URL struct. Each component is extracted into its own field. The _ discards the error (check it in production!).', icon: '🔍', output: null },
  { id: 'scheme', label: 'fmt.Println(u.Scheme)', desc: 'The protocol/scheme -- "postgres" here. Could be http, https, ftp, etc. This tells the client HOW to connect.', icon: '💬', output: 'postgres' },
  { id: 'host', label: 'fmt.Println(u.Host)', desc: 'The host includes both hostname and port: "host.com:5432". Use u.Hostname() for just "host.com" or u.Port() for just "5432".', icon: '💬', output: 'host.com:5432' },
  { id: 'path', label: 'fmt.Println(u.Path)', desc: 'The path component: "/path". This identifies the specific resource on the host. Leading slash is included.', icon: '💬', output: '/path' },
  { id: 'query', label: 'fmt.Println(u.RawQuery)', desc: 'The raw query string: "k=v". Use u.Query() to get a parsed map[string][]string for easy key-value access.', icon: '💬', output: 'k=v' },
  { id: 'fragment', label: 'fmt.Println(u.Fragment)', desc: 'The fragment: "f". Fragments identify a sub-section of the resource (like an anchor in HTML). They\'re never sent to the server.', icon: '💬', output: 'f' },
  { id: 'exit', label: 'program exits', desc: 'main() returns, Go runtime exits with status 0.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "net/url"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    s := "postgres://user:pass@host.com:5432/path?k=v#f"', stepIdx: 3 },
  { text: '    u, _ := url.Parse(s)', stepIdx: 4 },
  { text: '    fmt.Println(u.Scheme)   // postgres', stepIdx: 5 },
  { text: '    fmt.Println(u.Host)     // host.com:5432', stepIdx: 6 },
  { text: '    fmt.Println(u.Path)     // /path', stepIdx: 7 },
  { text: '    fmt.Println(u.RawQuery) // k=v', stepIdx: 8 },
  { text: '    fmt.Println(u.Fragment) // f', stepIdx: 9 },
  { text: '}', stepIdx: 10 },
];
