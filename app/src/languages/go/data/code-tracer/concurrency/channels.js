// Code tracer data for: Channels (Concurrency)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here on the main goroutine.', icon: '🚪', output: null },
  { id: 'make-chan', label: 'messages := make(chan string)', desc: 'Creates an UNBUFFERED channel of strings. Unbuffered means sends block until a receiver is ready, and vice versa -- it forces synchronization.', icon: '📡', output: null },
  { id: 'goroutine-send', label: 'go func() { messages <- "ping" }()', desc: 'Launches a goroutine that sends "ping" into the channel. Since the channel is unbuffered, this goroutine will BLOCK on the send until main is ready to receive.', icon: '🚀', output: null },
  { id: 'receive', label: 'msg := <-messages', desc: 'Main receives from the channel. This BLOCKS until the goroutine sends. Once both sides are ready, the value transfers instantly -- like a hand-off.', icon: '📥', output: null },
  { id: 'print', label: 'fmt.Println(msg)', desc: 'Prints the received value "ping". The channel ensured the goroutine\'s send happened before this receive -- no race condition.', icon: '💬', output: 'ping' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. The goroutine already completed its send, so nothing is lost.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    messages := make(chan string)', stepIdx: 3 },
  { text: '', stepIdx: -1 },
  { text: '    go func() { messages <- "ping" }()', stepIdx: 4 },
  { text: '', stepIdx: -1 },
  { text: '    msg := <-messages', stepIdx: 5 },
  { text: '    fmt.Println(msg) // "ping"', stepIdx: 6 },
  { text: '}', stepIdx: 7 },
];
