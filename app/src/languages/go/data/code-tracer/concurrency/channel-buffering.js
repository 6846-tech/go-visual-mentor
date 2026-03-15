// Code tracer data for: Channel Buffering (Concurrency)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here on the main goroutine.', icon: '🚪', output: null },
  { id: 'make-buffered', label: 'messages := make(chan string, 2)', desc: 'Creates a BUFFERED channel with capacity 2. Unlike unbuffered channels, sends won\'t block until the buffer is full -- like a mailbox with 2 slots.', icon: '📬', output: null },
  { id: 'send1', label: 'messages <- "buffered"', desc: 'Sends "buffered" into slot 1. No goroutine needed to receive -- the buffer holds it. Buffer: ["buffered", _]. (1/2 full)', icon: '📤', output: null },
  { id: 'send2', label: 'messages <- "channel"', desc: 'Sends "channel" into slot 2. Buffer: ["buffered", "channel"]. (2/2 full). A third send would BLOCK because the buffer is full.', icon: '📤', output: null },
  { id: 'recv1', label: 'fmt.Println(<-messages)', desc: 'Receives from the channel -- gets "buffered" (FIFO order). Buffer: ["channel", _]. (1/2 full)', icon: '💬', output: 'buffered' },
  { id: 'recv2', label: 'fmt.Println(<-messages)', desc: 'Receives again -- gets "channel". Buffer: [_, _]. (0/2 full, empty). Another receive would BLOCK.', icon: '💬', output: 'channel' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Buffered channels decouple send/receive timing -- senders don\'t need receivers immediately, up to the buffer size.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    messages := make(chan string, 2)', stepIdx: 3 },
  { text: '    messages <- "buffered"', stepIdx: 4 },
  { text: '    messages <- "channel"', stepIdx: 5 },
  { text: '    fmt.Println(<-messages) // buffered', stepIdx: 6 },
  { text: '    fmt.Println(<-messages) // channel', stepIdx: 7 },
  { text: '}', stepIdx: 8 },
];
