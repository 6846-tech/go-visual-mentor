// Code tracer data for: Spawning Processes (System & Net)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Entry point package for the executable.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("fmt", "os/exec")', desc: 'os/exec provides functions to run external commands. Like hiring a contractor to do a specific job.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program starts. We will spawn two external processes and collect their output.', icon: '🚪', output: null },
  { id: 'datecmd', label: 'dateCmd := exec.Command("date")', desc: 'Creates a command to run "date" but does NOT execute it yet. exec.Command prepares the command with arguments.', icon: '🔧', output: null },
  { id: 'dateout', label: 'dateOut, _ := dateCmd.Output()', desc: 'Output() runs the command, waits for it to finish, and captures all stdout as a byte slice. This blocks until the process exits.', icon: '📤', output: null },
  { id: 'printdate', label: 'fmt.Println("> date")', desc: 'Prints a label showing which command produced the following output.', icon: '💬', output: '> date' },
  { id: 'printdateout', label: 'fmt.Println(string(dateOut))', desc: 'Converts the byte slice output to a string and prints it. Shows the current date and time from the system.', icon: '💬', output: 'Mon Jan 15 10:30:00 UTC 2024' },
  { id: 'lscmd', label: 'lsCmd := exec.Command("bash", "-c", "ls -a -l -h")', desc: 'For complex commands with pipes or flags, run them through bash -c. The entire command string is passed as one argument.', icon: '🔧', output: null },
  { id: 'lsout', label: 'lsOut, _ := lsCmd.Output()', desc: 'Runs "bash -c ls -a -l -h", blocks until complete, captures stdout. The spawned process runs independently of our Go program.', icon: '📤', output: null },
  { id: 'printls', label: 'fmt.Println("> ls")', desc: 'Labels the ls output.', icon: '💬', output: '> ls' },
  { id: 'printlsout', label: 'fmt.Println(string(lsOut))', desc: 'Prints the directory listing. Unlike exec (which replaces our process), spawning keeps our Go program alive.', icon: '💬', output: 'total 8\ndrwxr-xr-x  2 user group  64 Jan 15 10:30 .\n...' },
  { id: 'exit', label: 'program exits', desc: 'Spawning runs external commands as child processes. Use Run() for fire-and-forget, Output() to capture stdout, CombinedOutput() for stdout+stderr.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "os/exec"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    dateCmd := exec.Command("date")', stepIdx: 3 },
  { text: '    dateOut, _ := dateCmd.Output()', stepIdx: 4 },
  { text: '    fmt.Println("> date")', stepIdx: 5 },
  { text: '    fmt.Println(string(dateOut))', stepIdx: 6 },
  { text: '', stepIdx: -1 },
  { text: '    lsCmd := exec.Command("bash", "-c", "ls -a -l -h")', stepIdx: 7 },
  { text: '    lsOut, _ := lsCmd.Output()', stepIdx: 8 },
  { text: '    fmt.Println("> ls")', stepIdx: 9 },
  { text: '    fmt.Println(string(lsOut))', stepIdx: 10 },
  { text: '}', stepIdx: 11 },
];
