// Code tracer data for: Command-Line Flags (System & Net)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Entry point package for the executable.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("flag", "fmt")', desc: 'flag package provides command-line flag parsing. Much more powerful than raw os.Args.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program starts. Imagine running: ./program --word=opt --numb=7 --fork extra1 extra2', icon: '🚪', output: null },
  { id: 'wordptr', label: 'wordPtr := flag.String("word", "foo", ...)', desc: 'Defines a string flag --word with default "foo". Returns a *string pointer -- the value is set after Parse().', icon: '🏷️', output: null },
  { id: 'numbptr', label: 'numbPtr := flag.Int("numb", 42, ...)', desc: 'Defines an int flag --numb with default 42. Each flag type has its own function: String, Int, Bool, etc.', icon: '🔢', output: null },
  { id: 'forkptr', label: 'forkPtr := flag.Bool("fork", false, ...)', desc: 'Defines a boolean flag --fork with default false. Bool flags can be --fork (true) or --fork=false.', icon: '🔀', output: null },
  { id: 'parse', label: 'flag.Parse()', desc: 'Parses os.Args[1:] according to the defined flags. This MUST be called before accessing flag values. Non-flag args become flag.Args().', icon: '⚙️', output: null },
  { id: 'printword', label: 'fmt.Println("word:", *wordPtr)', desc: 'Dereference the pointer to get the parsed value. --word=opt was provided, so it prints "opt".', icon: '💬', output: 'word: opt' },
  { id: 'printnumb', label: 'fmt.Println("numb:", *numbPtr)', desc: 'The --numb=7 flag was parsed, overriding the default of 42.', icon: '💬', output: 'numb: 7' },
  { id: 'printfork', label: 'fmt.Println("fork:", *forkPtr)', desc: 'The --fork flag was provided without =false, so it is true.', icon: '💬', output: 'fork: true' },
  { id: 'printtail', label: 'fmt.Println("tail:", flag.Args())', desc: 'flag.Args() returns the non-flag arguments that appear after all flags. These are "extra1" and "extra2".', icon: '💬', output: 'tail: [extra1 extra2]' },
  { id: 'exit', label: 'program exits', desc: 'Flags provide named, typed, documented CLI parameters with defaults -- much better than positional os.Args.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "flag"', stepIdx: 1 },
  { text: '    "fmt"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    wordPtr := flag.String("word", "foo", "a string")', stepIdx: 3 },
  { text: '    numbPtr := flag.Int("numb", 42, "an int")', stepIdx: 4 },
  { text: '    forkPtr := flag.Bool("fork", false, "a bool")', stepIdx: 5 },
  { text: '    flag.Parse()', stepIdx: 6 },
  { text: '    fmt.Println("word:", *wordPtr)', stepIdx: 7 },
  { text: '    fmt.Println("numb:", *numbPtr)', stepIdx: 8 },
  { text: '    fmt.Println("fork:", *forkPtr)', stepIdx: 9 },
  { text: '    fmt.Println("tail:", flag.Args())', stepIdx: 10 },
  { text: '}', stepIdx: 11 },
];
