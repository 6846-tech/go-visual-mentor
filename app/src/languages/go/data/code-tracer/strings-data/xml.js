// Code tracer data for: XML (Strings & Data)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares the main package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("encoding/xml", "fmt")', desc: 'Imports encoding/xml for XML marshaling and fmt for printing. The xml package works similarly to encoding/json but with angle-bracket syntax.', icon: '📥', output: null },
  { id: 'typedef', label: 'type Plant struct { ... }', desc: 'Defines a Plant struct with xml tags. XMLName controls the root element name. The "id,attr" tag makes Id an XML attribute instead of a child element. "name" becomes a child element.', icon: '📐', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Execution begins. We will marshal a Go struct into formatted XML output.', icon: '🚪', output: null },
  { id: 'create', label: 'coffee := Plant{Id: 27, Name: "Coffee"}', desc: 'Creates a Plant with Id=27 and Name="Coffee". XMLName is left as the zero value -- its tag still controls the element name.', icon: '📌', output: null },
  { id: 'marshal', label: 'xml.MarshalIndent(coffee, " ", "  ")', desc: 'MarshalIndent converts the struct to formatted XML. First arg " " is the prefix for each line, second "  " is the indent per level. Produces human-readable output unlike plain Marshal.', icon: '📤', output: null },
  { id: 'print', label: 'fmt.Println(string(out))', desc: 'Prints the XML. Note: Id becomes an attribute (id="27") on the plant element, while Name becomes a child element (<name>Coffee</name>). This is controlled by the struct tags.', icon: '💬', output: ' <plant id="27">\n   <name>Coffee</name>\n </plant>' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. XML tags give fine control: "name" for elements, "name,attr" for attributes, "name,omitempty" to skip zero values, and ",innerxml" for raw XML content.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "encoding/xml"', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'type Plant struct {', stepIdx: 2 },
  { text: '    XMLName xml.Name `xml:"plant"`', stepIdx: 2 },
  { text: '    Id      int      `xml:"id,attr"`', stepIdx: 2 },
  { text: '    Name    string   `xml:"name"`', stepIdx: 2 },
  { text: '}', stepIdx: 2 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 3 },
  { text: '    coffee := Plant{Id: 27, Name: "Coffee"}', stepIdx: 4 },
  { text: '    out, _ := xml.MarshalIndent(coffee, " ", "  ")', stepIdx: 5 },
  { text: '    fmt.Println(string(out))', stepIdx: 6 },
  { text: '}', stepIdx: 7 },
];
