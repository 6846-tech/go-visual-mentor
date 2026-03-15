// Code tracer data for: Text Templates (Strings & Data)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares the main package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("os", "text/template")', desc: 'Imports os for stdout access and text/template for the templating engine. Templates let you generate text from data.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Execution begins. We will explore Go templates -- Mad Libs for code output with {{.}} placeholders.', icon: '🚪', output: null },
  { id: 'parse-t1', label: 'template.Must(template.New("t1").Parse(...))', desc: 'Creates and parses a template named "t1". The {{.}} is a placeholder for the entire data value passed in. Must() panics if parsing fails -- safe for known-good templates.', icon: '📝', output: null },
  { id: 'exec-t1', label: 't1.Execute(os.Stdout, "some text")', desc: 'Executes the template, replacing {{.}} with "some text" and writing the result to stdout. The dot (.) refers to whatever data you pass in.', icon: '▶️', output: 'Value is some text' },
  { id: 'parse-t2', label: 'template.Must(template.New("t2").Parse(...))', desc: 'Creates template "t2" with {{.Name}} -- this accesses the Name field of the data. Templates can reach into struct fields using dot notation.', icon: '📝', output: null },
  { id: 'exec-t2', label: 't2.Execute(os.Stdout, struct{Name string}{"Jane"})', desc: 'Passes an anonymous struct with Name="Jane". The template extracts .Name and renders "Jane" into the output.', icon: '▶️', output: 'Name: Jane' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Go templates are powerful -- they support {{range}}, {{if/else}}, pipelines, and custom functions for complex text generation.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "os"', stepIdx: 1 },
  { text: '    "text/template"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    t1 := template.Must(', stepIdx: 3 },
  { text: '        template.New("t1").Parse(', stepIdx: 3 },
  { text: '            "Value is {{.}}\\n"))', stepIdx: 3 },
  { text: '    t1.Execute(os.Stdout, "some text")', stepIdx: 4 },
  { text: '', stepIdx: -1 },
  { text: '    t2 := template.Must(', stepIdx: 5 },
  { text: '        template.New("t2").Parse(', stepIdx: 5 },
  { text: '            "Name: {{.Name}}\\n"))', stepIdx: 5 },
  { text: '    t2.Execute(os.Stdout,', stepIdx: 6 },
  { text: '        struct{ Name string }{"Jane"})', stepIdx: 6 },
  { text: '}', stepIdx: 7 },
];
