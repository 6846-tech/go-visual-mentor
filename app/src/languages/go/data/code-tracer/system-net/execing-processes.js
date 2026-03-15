// Code tracer data for: Exec'ing Processes (System & Net)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Entry point package for the executable.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("os", "os/exec", "syscall")', desc: 'os/exec to find the binary path, syscall for the low-level exec call, os for environment variables.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program starts. Unlike spawning, exec REPLACES our Go process entirely -- like shape-shifting into another program.', icon: '🚪', output: null },
  { id: 'lookpath', label: 'binary, _ := exec.LookPath("ls")', desc: 'Finds the full path to the "ls" binary by searching $PATH. Returns something like "/bin/ls". Required by syscall.Exec.', icon: '🔍', output: null },
  { id: 'args', label: 'args := []string{"ls", "-a", "-l", "-h"}', desc: 'Args slice where args[0] is conventionally the program name itself. This is a Unix convention, not the Go program name.', icon: '📋', output: null },
  { id: 'env', label: 'env := os.Environ()', desc: 'Gets the current environment variables to pass to the new process. The exec\'d process inherits our environment.', icon: '🌍', output: null },
  { id: 'exec', label: 'syscall.Exec(binary, args, env)', desc: 'THE POINT OF NO RETURN. Our Go process is completely replaced by "ls". No Go code after this line ever runs. The PID stays the same but the program is now "ls".', icon: '🔄', output: 'total 8\ndrwxr-xr-x  2 user group  64 Jan 15 10:30 .\ndrwxr-xr-x  5 user group 160 Jan 15 10:30 ..\n-rw-r--r--  1 user group 1.2K Jan 15 10:30 main.go' },
  { id: 'exit', label: 'Go process no longer exists', desc: 'After syscall.Exec, our Go program is gone. The ls process exits on its own. Used for wrappers that set up environment then hand off to another program.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "os"', stepIdx: 1 },
  { text: '    "os/exec"', stepIdx: 1 },
  { text: '    "syscall"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    binary, _ := exec.LookPath("ls")', stepIdx: 3 },
  { text: '    args := []string{"ls", "-a", "-l", "-h"}', stepIdx: 4 },
  { text: '    env := os.Environ()', stepIdx: 5 },
  { text: '    syscall.Exec(binary, args, env)', stepIdx: 6 },
  { text: '}', stepIdx: 7 },
];
