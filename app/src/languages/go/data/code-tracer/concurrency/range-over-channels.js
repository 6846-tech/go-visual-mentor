// Code tracer data for: Range over Channels (Concurrency)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Declares this file belongs to the "main" package -- the entry point for executables.', icon: '📦', output: null },
  { id: 'import', label: 'import "fmt"', desc: 'Loads the "fmt" package for formatted I/O.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program execution begins here.', icon: '🚪', output: null },
  { id: 'make-queue', label: 'queue := make(chan string, 2)', desc: 'Creates a buffered channel with capacity 2. Think of it as a conveyor belt that can hold 2 plates. We buffer it so we can send without a receiver ready.', icon: '📡', output: null },
  { id: 'send-one', label: 'queue <- "one"', desc: 'Sends "one" into the channel. Slot 1 of the buffer is now filled. No blocking because there is room in the buffer.', icon: '📤', output: null },
  { id: 'send-two', label: 'queue <- "two"', desc: 'Sends "two" into the channel. Slot 2 is now filled. The buffer is full -- any further sends would block.', icon: '📤', output: null },
  { id: 'close-queue', label: 'close(queue)', desc: 'Closes the channel. This signals to receivers that no more values will be sent. The 2 buffered values are still available to receive. Closing is what makes range know when to stop.', icon: '🔒', output: null },
  { id: 'range-one', label: 'for elem := range queue (1st)', desc: 'range receives the first value "one" from the queue. range on a channel keeps receiving until the channel is closed AND drained.', icon: '🔄', output: 'one' },
  { id: 'range-two', label: 'for elem := range queue (2nd)', desc: 'range receives the second value "two" from the queue. After this, the channel is closed and empty, so the loop will exit.', icon: '🔄', output: 'two' },
  { id: 'range-done', label: 'range loop exits', desc: 'The channel is closed and all buffered values have been consumed. The range loop terminates cleanly -- no need to check ok values manually.', icon: '🏁', output: null },
  { id: 'exit', label: 'program exits', desc: 'main() returns. range over channels is the idiomatic way to drain a channel -- cleaner than a for/select loop with ok checks.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import "fmt"', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    queue := make(chan string, 2)', stepIdx: 3 },
  { text: '    queue <- "one"', stepIdx: 4 },
  { text: '    queue <- "two"', stepIdx: 5 },
  { text: '    close(queue)', stepIdx: 6 },
  { text: '', stepIdx: -1 },
  { text: '    for elem := range queue {', stepIdx: 7 },
  { text: '        fmt.Println(elem)', stepIdx: 7 },
  { text: '    }', stepIdx: 9 },
  { text: '}', stepIdx: 10 },
];
