// Code tracer data for: Logging (System & Net)
// Interactive step-through execution trace

export const steps = [
  { id: 'package', label: 'package main', desc: 'Entry point package for the executable.', icon: '📦', output: null },
  { id: 'imports', label: 'import ("log", "log/slog", "os")', desc: 'log for traditional logging, log/slog (Go 1.21+) for structured leveled logging, os for stderr output.', icon: '📥', output: null },
  { id: 'funcmain', label: 'func main()', desc: 'Program starts. Logging is like a ship\'s logbook -- recording what happened and when.', icon: '🚪', output: null },
  { id: 'logprintln', label: 'log.Println("standard logger")', desc: 'Traditional log.Println adds a timestamp prefix automatically. Output goes to stderr by default.', icon: '📝', output: '2024/01/15 10:30:00 standard logger' },
  { id: 'sloginfo', label: 'slog.Info("hello", "key", "val", ...)', desc: 'Structured logging! Key-value pairs after the message become structured fields. Much easier to parse and search.', icon: '📊', output: 'INFO hello key=val age=25' },
  { id: 'slogwarn', label: 'slog.Warn("warning message")', desc: 'slog has levels: Debug, Info, Warn, Error. Each level can be filtered independently in production.', icon: '⚠️', output: 'WARN warning message' },
  { id: 'handler', label: 'handler := slog.NewJSONHandler(...)', desc: 'Creates a JSON handler that outputs structured logs as JSON. HandlerOptions sets minimum level to Debug.', icon: '⚙️', output: null },
  { id: 'logger', label: 'logger := slog.New(handler)', desc: 'Creates a new logger with the JSON handler. You can have multiple loggers with different handlers/formats.', icon: '🔧', output: null },
  { id: 'jsonlog', label: 'logger.Info("json logger", "count", 3)', desc: 'Outputs a JSON-formatted log line. In production, JSON logs are easily ingested by log aggregation tools.', icon: '💬', output: '{"level":"INFO","msg":"json logger","count":3}' },
  { id: 'exit', label: 'program exits', desc: 'Use log for simple scripts, slog for production services. Structured logging makes debugging and monitoring far easier.', icon: '✅', output: null },
];

export const codeLines = [
  { text: 'package main', stepIdx: 0 },
  { text: '', stepIdx: -1 },
  { text: 'import (', stepIdx: 1 },
  { text: '    "log"', stepIdx: 1 },
  { text: '    "log/slog"', stepIdx: 1 },
  { text: '    "os"', stepIdx: 1 },
  { text: ')', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'func main() {', stepIdx: 2 },
  { text: '    log.Println("standard logger")', stepIdx: 3 },
  { text: '    slog.Info("hello", "key", "val", "age", 25)', stepIdx: 4 },
  { text: '    slog.Warn("warning message")', stepIdx: 5 },
  { text: '', stepIdx: -1 },
  { text: '    handler := slog.NewJSONHandler(os.Stderr,', stepIdx: 6 },
  { text: '        &slog.HandlerOptions{Level: slog.LevelDebug})', stepIdx: 6 },
  { text: '    logger := slog.New(handler)', stepIdx: 7 },
  { text: '    logger.Info("json logger", "count", 3)', stepIdx: 8 },
  { text: '}', stepIdx: 9 },
];
