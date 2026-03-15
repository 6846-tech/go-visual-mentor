// Code tracer data for: Non-Blocking Channel Operations (Concurrency)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here on the main goroutine.', icon: '🚪', output: null },
  { id: 'make-chan', label: 'messages := make(chan string)', desc: 'Creates an unbuffered channel. No goroutine is sending on it, so any receive would block forever -- unless we use a non-blocking select.', icon: '📡', output: null },
  { id: 'select-recv', label: 'select { case <-messages, default }', desc: 'select with a default case is NON-BLOCKING. If no channel case is ready, default executes immediately instead of waiting. Like checking your mailbox without waiting.', icon: '📞', output: null },
  { id: 'default-recv', label: 'default: "no message ready"', desc: 'No one is sending on messages, so the receive case is not ready. default fires immediately -- no blocking, no waiting.', icon: '💬', output: 'no message ready' },
  { id: 'msg-var', label: 'msg := "hi"', desc: 'Prepares a message to attempt sending. The channel is still unbuffered with no receiver.', icon: '📝', output: null },
  { id: 'select-send', label: 'select { case messages <- msg, default }', desc: 'Attempts a non-blocking SEND. Since messages is unbuffered and nobody is receiving, the send case cannot proceed.', icon: '📞', output: null },
  { id: 'default-send', label: 'default: "no receiver ready"', desc: 'No receiver is waiting on the channel, so the send would block. default fires instead -- the message is simply not sent.', icon: '💬', output: 'no receiver ready' },
  { id: 'exit', label: 'program exits', desc: 'main() returns. Non-blocking operations are key for polling patterns, try-send semantics, and avoiding deadlocks in complex channel logic.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    messages := make(chan string)', stepIdx: 3 },
  { text: '    select {', stepIdx: 4 },
  { text: '    case msg := <-messages:', stepIdx: 4 },
  { text: '        fmt.Println("received", msg)', stepIdx: 4 },
  { text: '    default:', stepIdx: 5 },
  { text: '        fmt.Println("no message ready")', stepIdx: 5 },
  { text: '    }', stepIdx: 4 },
  { text: '', stepIdx: -1 },
  { text: '    msg := "hi"', stepIdx: 6 },
  { text: '    select {', stepIdx: 7 },
  { text: '    case messages <- msg:', stepIdx: 7 },
  { text: '        fmt.Println("sent", msg)', stepIdx: 7 },
  { text: '    default:', stepIdx: 8 },
  { text: '        fmt.Println("no receiver ready")', stepIdx: 8 },
  { text: '    }', stepIdx: 7 },
  { text: '}', stepIdx: 9 },
];
