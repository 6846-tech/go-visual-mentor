// Code tracer data for: CLI Subcommands (System & Net)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Entry point package for the executable.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("flag", "fmt", "os")', desc: 'flag for subcommand parsing, os for accessing raw args to determine which subcommand was used.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program starts. Imagine running: ./program foo --enable', icon: '🚪', output: null },
  { id: 'foocmd', label: 'fooCmd := flag.NewFlagSet("foo", ...)', desc: 'Creates a separate FlagSet for the "foo" subcommand. Each subcommand gets its own isolated set of flags.', icon: '🔧', output: null },
  { id: 'fooflag', label: 'fooEnable := fooCmd.Bool("enable", ...)', desc: 'Registers --enable as a boolean flag specific to the "foo" subcommand. Other subcommands cannot see this flag.', icon: '🏷️', output: null },
  { id: 'barcmd', label: 'barCmd := flag.NewFlagSet("bar", ...)', desc: 'Creates a separate FlagSet for "bar". Like a multi-tool -- each tool (subcommand) has its own switches.', icon: '🔧', output: null },
  { id: 'barflag', label: 'barLevel := barCmd.Int("level", ...)', desc: 'Registers --level as an int flag specific to "bar". Completely independent from foo\'s flags.', icon: '🏷️', output: null },
  { id: 'switch', label: 'switch os.Args[1]', desc: 'Checks the first user argument to determine which subcommand was invoked. os.Args[1] is "foo" in our example.', icon: '🔀', output: null },
  { id: 'casefoo', label: 'case "foo":', desc: 'Matches! The user ran "./program foo --enable", so we enter the foo branch.', icon: '🎯', output: null },
  { id: 'fooparse', label: 'fooCmd.Parse(os.Args[2:])', desc: 'Parses only the args AFTER the subcommand name. os.Args[2:] is ["--enable"], which sets enable to true.', icon: '⚙️', output: null },
  { id: 'fooprint', label: 'fmt.Println("enable:", *fooEnable)', desc: 'Prints the parsed flag value. --enable was provided, so it is true.', icon: '💬', output: 'enable: true' },
  { id: 'exit', label: 'program exits', desc: 'Subcommands let you build CLI tools like git (commit, push, pull) where each command has its own flags.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "flag"', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: '    "os"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    fooCmd := flag.NewFlagSet("foo", flag.ExitOnError)', stepIdx: 3 },
  { text: '    fooEnable := fooCmd.Bool("enable", false, "enable")', stepIdx: 4 },
  { text: '', stepIdx: -1 },
  { text: '    barCmd := flag.NewFlagSet("bar", flag.ExitOnError)', stepIdx: 5 },
  { text: '    barLevel := barCmd.Int("level", 0, "level")', stepIdx: 6 },
  { text: '', stepIdx: -1 },
  { text: '    switch os.Args[1] {', stepIdx: 7 },
  { text: '    case "foo":', stepIdx: 8 },
  { text: '        fooCmd.Parse(os.Args[2:])', stepIdx: 9 },
  { text: '        fmt.Println("enable:", *fooEnable)', stepIdx: 10 },
  { text: '    case "bar":', stepIdx: 7 },
  { text: '        barCmd.Parse(os.Args[2:])', stepIdx: 7 },
  { text: '        fmt.Println("level:", *barLevel)', stepIdx: 7 },
  { text: '    }', stepIdx: 7 },
  { text: '}', stepIdx: 11 },
];
