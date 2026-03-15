// Code tracer data for: Channel Directions (Concurrency)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'func-ping', label: 'func ping(pings chan<- string, msg string)', desc: 'Defines ping with a SEND-ONLY channel parameter (chan<-). The compiler prevents any receive from pings inside this function -- like a one-way street sign.', icon: '🔧', output: null },
  { id: 'func-pong', label: 'func pong(pings <-chan string, pongs chan<- string)', desc: 'Defines pong with a RECEIVE-ONLY pings (<-chan) and SEND-ONLY pongs (chan<-). This function bridges two channels: reads from one, writes to the other.', icon: '🔧', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'make-pings', label: 'pings := make(chan string, 1)', desc: 'Creates a bidirectional buffered channel. When passed to ping(), Go automatically narrows it to send-only. The type system enforces direction.', icon: '📡', output: null },
  { id: 'make-pongs', label: 'pongs := make(chan string, 1)', desc: 'Creates another bidirectional buffered channel. Will be narrowed to send-only when passed to pong().', icon: '📡', output: null },
  { id: 'call-ping', label: 'ping(pings, "passed message")', desc: 'Calls ping, which sends "passed message" into pings. The chan<- constraint guarantees ping can ONLY send, never accidentally receive.', icon: '📤', output: null },
  { id: 'call-pong', label: 'pong(pings, pongs)', desc: 'Calls pong, which receives "passed message" from pings and forwards it to pongs. The direction constraints make the data flow crystal clear.', icon: '🔄', output: null },
  { id: 'print', label: 'fmt.Println(<-pongs)', desc: 'Receives from pongs and prints the message. The value traveled: ping -> pings channel -> pong -> pongs channel -> main.', icon: '💬', output: 'passed message' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Channel directions are a compile-time safety feature -- they add zero runtime cost but prevent bugs.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func ping(pings chan<- string, msg string) {', stepIdx: 2 },
  { text: '    pings <- msg', stepIdx: 7 },
  { text: '}', stepIdx: 7 },
  { text: 'func pong(pings <-chan string, pongs chan<- string) {', stepIdx: 3 },
  { text: '    msg := <-pings', stepIdx: 8 },
  { text: '    pongs <- msg', stepIdx: 8 },
  { text: '}', stepIdx: 8 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 4 },
  { text: '    pings := make(chan string, 1)', stepIdx: 5 },
  { text: '    pongs := make(chan string, 1)', stepIdx: 6 },
  { text: '    ping(pings, "passed message")', stepIdx: 7 },
  { text: '    pong(pings, pongs)', stepIdx: 8 },
  { text: '    fmt.Println(<-pongs)', stepIdx: 9 },
  { text: '}', stepIdx: 10 },
];
