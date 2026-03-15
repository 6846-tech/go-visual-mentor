export default {
  'reading-files': {
    explanation: `Go gives you a whole toolbox for reading files -- and picking the right tool is half the battle. Think of it like ordering coffee: sometimes you want the quick grab-and-go, sometimes you want to savor it one sip at a time.

## The Quick Grab: \`os.ReadFile\`

**\`os.ReadFile(name)\`** is your one-liner hero. It opens the file, slurps the entire contents into a \`[]byte\`, and closes it for you. Perfect for small files like config files, templates, or certificate bundles -- anything that fits comfortably in memory.

Under the hood, it's just a convenience wrapper around \`os.Open\` + \`io.ReadAll\` + deferred \`Close\`. Added in Go 1.16, it replaced the now-deprecated \`ioutil.ReadFile\`.

> If you see \`ioutil.ReadFile\` in a codebase, that's a tell that the code predates Go 1.16. Time for an upgrade!

## Sip by Sip: \`os.Open\` + \`bufio.Scanner\`

For larger files or when you need **line-by-line processing**, pair \`os.Open\` with \`bufio.Scanner\`. The pattern looks like this:

- Call \`os.Open\` -- it returns an \`*os.File\` and an error
- Check the error, then immediately \`defer file.Close()\`
- Wrap the file in \`bufio.NewScanner(file)\`
- Loop with \`scanner.Scan()\` / \`scanner.Text()\`

The scanner handles line endings (both \`\\n\` and \`\\r\\n\`) and strips them automatically. Super clean.

## Watch Out: The 64KB Line Limit

Here's a gotcha that bites people in production: \`bufio.Scanner\` has a **default buffer of 64KB per line**. Got a massive JSON log line or a CSV row wider than your monitor? You'll get a \`bufio.ErrTooLong\` error. Fix it with \`scanner.Buffer(buf, maxSize)\` before you start scanning.

## The Universal Reader: \`io.ReadAll\`

**\`io.ReadAll\`** reads from *any* \`io.Reader\` until EOF -- not just files. HTTP response bodies, gzip streams, network connections, you name it. Just remember: like \`os.ReadFile\`, it loads everything into memory. Don't point it at a 10GB stream unless you enjoy watching your server sweat.

## Precision Reads

- **\`io.ReadFull(reader, buf)\`** reads exactly \`len(buf)\` bytes or returns an error. Essential for parsing binary protocols where you need exactly N bytes for a header or frame.
- **\`io.LimitReader(r, n)\`** wraps a reader and caps it at n bytes -- great for enforcing size limits on untrusted input like HTTP request bodies.

## Random Access

The \`*os.File\` type supports **seeking** via \`Seek\`, letting you jump around in a file. Even cooler, \`file.ReadAt(buf, offset)\` lets you do concurrent random-access reads from multiple goroutines without messing up the file position. That's a big deal for things like reading file headers and indexes out of order.`,

    realWorld: [
      {
        title: 'Configuration file loading',
        description: 'Production services read configuration files at startup — YAML, JSON, or TOML files that define database connection strings, feature flags, and service endpoints. These files are typically small (under 1MB), so os.ReadFile is the standard approach. The bytes are then passed to json.Unmarshal, yaml.Unmarshal, or toml.Decode. Some services watch config files for changes using fsnotify and reload configuration without restarting the process.',
      },
      {
        title: 'Log file processing and analysis',
        description: 'Log analysis tools and compliance scanners process log files that can be gigabytes in size. These tools use os.Open with bufio.Scanner to process files line by line without loading the entire file into memory. Each line is parsed, filtered, and aggregated. A 10GB log file containing 100 million lines can be processed with only a few kilobytes of memory using this streaming approach, compared to requiring 10GB+ with os.ReadFile.',
      },
      {
        title: 'HTTP response body reading',
        description: 'When making HTTP requests with net/http, the response body is an io.ReadCloser. You must read and close it to prevent resource leaks. For API responses, io.ReadAll reads the body into bytes for JSON unmarshaling. For large downloads, you stream the body to a file using io.Copy(file, resp.Body) rather than buffering the entire content in memory. Setting a LimitReader on the body prevents denial-of-service from unexpectedly large responses.',
      },
    ],

    patterns: [
      {
        name: 'Read entire file with os.ReadFile',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    data, err := os.ReadFile("config.json")\n    if err != nil {\n        fmt.Println("Error reading file:", err)\n        return\n    }\n    fmt.Println("File contents:")\n    fmt.Println(string(data))\n    fmt.Printf("Read %d bytes\\n", len(data))\n}`,
        description: 'The simplest way to read a file. os.ReadFile handles opening, reading, and closing. Returns the entire content as []byte. Ideal for small files under a few megabytes. No need to defer Close since the function manages the file handle internally.',
      },
      {
        name: 'Line-by-line reading with bufio.Scanner',
        code: `package main\n\nimport (\n    "bufio"\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    file, err := os.Open("data.txt")\n    if err != nil {\n        fmt.Println("Error opening file:", err)\n        return\n    }\n    defer file.Close()\n\n    scanner := bufio.NewScanner(file)\n    lineNum := 0\n    for scanner.Scan() {\n        lineNum++\n        fmt.Printf("%d: %s\\n", lineNum, scanner.Text())\n    }\n    if err := scanner.Err(); err != nil {\n        fmt.Println("Error reading file:", err)\n    }\n}`,
        description: 'The idiomatic pattern for reading files line by line. os.Open returns a read-only file handle. defer file.Close() ensures cleanup. The scanner strips line endings automatically. Always check scanner.Err() after the loop to catch I/O errors that stopped the scan.',
      },
      {
        name: 'Scanner with increased buffer for long lines',
        code: `package main\n\nimport (\n    "bufio"\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    file, err := os.Open("large-lines.json")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    defer file.Close()\n\n    scanner := bufio.NewScanner(file)\n    // Increase max line size to 1MB\n    buf := make([]byte, 0, 64*1024)\n    scanner.Buffer(buf, 1024*1024)\n\n    for scanner.Scan() {\n        line := scanner.Text()\n        fmt.Printf("Line length: %d\\n", len(line))\n    }\n    if err := scanner.Err(); err != nil {\n        fmt.Println("Scanner error:", err)\n    }\n}`,
        description: 'The default scanner buffer is 64KB per line. For files with long lines (JSON logs, CSVs with many columns), call scanner.Buffer() before scanning. The first argument is the initial buffer, and the second is the maximum size the buffer can grow to.',
      },
      {
        name: 'Reading from any io.Reader with io.ReadAll',
        code: `package main\n\nimport (\n    "fmt"\n    "io"\n    "strings"\n)\n\nfunc main() {\n    // io.ReadAll works with any io.Reader\n    reader := strings.NewReader("hello from a reader")\n    data, err := io.ReadAll(reader)\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println(string(data))\n}`,
        description: 'io.ReadAll reads from any io.Reader until EOF. This works with files, HTTP response bodies, network connections, gzip readers, or any type implementing the io.Reader interface. Loads everything into memory, so use streaming for large inputs.',
      },
      {
        name: 'Reading specific bytes with io.ReadFull',
        code: `package main\n\nimport (\n    "fmt"\n    "io"\n    "os"\n)\n\nfunc main() {\n    file, err := os.Open("binary.dat")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    defer file.Close()\n\n    // Read exactly 4 bytes for a header\n    header := make([]byte, 4)\n    _, err = io.ReadFull(file, header)\n    if err != nil {\n        fmt.Println("Failed to read header:", err)\n        return\n    }\n    fmt.Printf("Header: %x\\n", header)\n}`,
        description: 'io.ReadFull guarantees that exactly len(buf) bytes are read. If the reader provides fewer bytes, it returns an error. Essential for parsing binary formats where fields have fixed sizes. Returns io.ErrUnexpectedEOF if the reader ends before the buffer is filled.',
      },
    ],

    bestPractices: [
      'Use os.ReadFile for small, known-size files like configuration, certificates, or templates. It handles open, read, and close in one call, reducing boilerplate and eliminating the risk of forgetting to close the file.',
      'Always defer file.Close() immediately after a successful os.Open call. Place it right after the error check, before any other code that might return early or panic. This ensures the file descriptor is released even if the function exits unexpectedly.',
      'Check scanner.Err() after the bufio.Scanner loop completes. The Scan() method returns false both at EOF (no error) and on I/O errors. Without checking Err(), you silently lose data if the read fails partway through the file.',
      'Use bufio.Scanner for line-oriented text processing and bufio.Reader for byte-level or delimiter-based reading. Scanner is simpler for line-by-line processing, while Reader gives you ReadBytes, ReadString, and Peek for more complex parsing.',
      'Set scanner.Buffer() before the scan loop when processing files that may have lines exceeding 64KB. Machine-generated files (JSON, XML, CSVs with large fields) commonly have long lines that trigger the default buffer limit.',
      'Use io.LimitReader to cap the amount of data read from untrusted sources. For HTTP request bodies, wrap the reader with io.LimitReader(r, maxBytes) to prevent memory exhaustion from malicious or malformed inputs.',
      'Prefer io.Copy or io.CopyBuffer for transferring data between a reader and writer (like downloading a file). These functions stream data in chunks without buffering the entire content in memory.',
      'Use os.Open for read-only access. It opens the file with O_RDONLY. If you need write access, use os.OpenFile with explicit flags (os.O_RDWR, os.O_CREATE, etc.). Using the right function communicates intent clearly.',
      'Handle the "file not found" case specifically using os.IsNotExist(err) or errors.Is(err, fs.ErrNotExist) when missing files are an expected condition (like optional config files) rather than a fatal error.',
      'For concurrent file reads, use file.ReadAt(buf, offset) instead of Seek+Read. ReadAt is safe for concurrent use from multiple goroutines because it does not depend on or modify the file position.',
    ],

    mistakes: [
      'Forgetting to close the file after os.Open — each open file consumes a file descriptor, and the OS limits how many a process can hold (typically 1024 by default on Linux). In a long-running server, leaked file descriptors accumulate and eventually cause "too many open files" errors that crash the service.',
      'Not checking scanner.Err() after the scan loop — if a disk error or permission change occurs mid-read, scanner.Scan() returns false and the error is stored internally. Without checking scanner.Err(), you silently process a partial file as if it were complete, leading to incorrect results.',
      'Using os.ReadFile on very large files — reading a 2GB log file with os.ReadFile requires 2GB+ of memory (the file content plus any copies made during processing). Use bufio.Scanner or io.Copy for large files to process data in a streaming fashion.',
      'Ignoring the bufio.Scanner 64KB default line limit — scanner.Scan() returns false and scanner.Err() returns bufio.ErrTooLong when a line exceeds the buffer size. This is easy to miss in testing with small files and only manifests in production with real data.',
      'Using ioutil.ReadFile or ioutil.ReadAll — these were deprecated in Go 1.16 in favor of os.ReadFile and io.ReadAll. While they still work, the ioutil package is frozen and using it signals outdated code. Update imports to the new locations.',
      'Reading an HTTP response body without closing it — resp.Body is an io.ReadCloser that holds a network connection. If you forget to close it (even if you do not read it), the underlying TCP connection is leaked. Always defer resp.Body.Close() immediately after the error check.',
      'Assuming os.ReadFile returns a string — it returns []byte. You must convert with string(data) for text processing. Conversely, do not convert large byte slices to strings unnecessarily, as this creates a copy. Work with []byte when possible.',
      'Not handling the empty file case — os.ReadFile on an empty file returns a nil slice and no error. Code that assumes data is always non-empty (like json.Unmarshal on nil/empty bytes) will panic or return confusing errors.',
      'Deferring file.Close() before checking the error from os.Open — if os.Open fails, file is nil and calling Close on nil panics. Always check the error first, then defer Close only on success.',
      'Reading the entire file to count lines or check for a pattern — for large files, streaming with bufio.Scanner and counting lines or searching with strings.Contains on each line uses constant memory. Loading the whole file to use strings.Count or bytes.Count wastes memory on files of unbounded size.',
    ],
  },

  'writing-files': {
    explanation: `Writing files in Go is like cooking -- you can microwave a quick meal or go full chef mode with precise temperature control. Go gives you both options and everything in between.

## The Quick Way: \`os.WriteFile\`

**\`os.WriteFile(name, data, perm)\`** is your microwave. One call, done. It creates (or truncates) a file and dumps your \`[]byte\` into it. The \`perm\` argument sets Unix permissions -- \`0644\` for normal files, \`0600\` for secrets you don't want others peeking at.

Great for saving configs, writing PID files, or generating small reports. No file handles to juggle.

## The Chef's Way: Buffered Writes

For larger or incremental writes, you'll want to open a file and write to it piece by piece. Here's where **\`bufio.Writer\`** becomes your best friend.

Without buffering, every single \`Write\` call triggers a system call -- and system calls are *expensive*. A tight loop writing thousands of tiny strings? That's like making a separate trip to the grocery store for each ingredient. Wrapping your file in \`bufio.NewWriter(file)\` batches writes into a 4KB buffer, turning thousands of tiny system calls into a few big ones.

> The cardinal rule: **always call \`Flush()\`** before closing the file, or the last chunk of data vanishes into thin air. This is one of the most common file-writing bugs in Go.

## The Defer Dance

The order of \`defer\` statements matters here -- they run in **LIFO** order:

- \`defer file.Close()\` -- deferred first, runs last
- \`defer writer.Flush()\` -- deferred second, runs first

This ensures the flush happens *before* the close. Swap them and you're writing to a closed file. Whoops.

## Fine-Grained Control: \`os.OpenFile\`

**\`os.OpenFile\`** lets you mix and match flags:

- \`os.O_WRONLY\` -- write-only
- \`os.O_CREATE\` -- create if it doesn't exist
- \`os.O_APPEND\` -- add to the end (perfect for logs)
- \`os.O_TRUNC\` -- nuke existing contents
- \`os.O_EXCL\` -- fail if file already exists (great for lock files)

Combine them with bitwise OR: \`os.O_WRONLY|os.O_CREATE|os.O_APPEND\` for append-mode logging.

## Durability: \`file.Sync()\`

The OS buffers writes in kernel page cache before actually hitting disk. If power goes out between your \`Write\` and the disk flush... poof. For critical data (transaction logs, financial records), call **\`file.Sync()\`** to force data all the way to physical storage. It's the Go equivalent of \`fsync(2)\`. It's slow, but when you need durability, you need it.

## Atomic Writes: The Temp-and-Rename Pattern

The production-grade move: write to a temporary file in the *same directory*, call \`Sync\`, then \`os.Rename\` to atomically swap it into place. Readers never see a half-written file, even if your process crashes mid-write. This is how the pros do it.`,

    realWorld: [
      {
        title: 'Structured log file rotation',
        description: 'Production services write structured logs (JSON lines format) to files that are rotated by size or time. A logging system opens a file with os.O_WRONLY|os.O_CREATE|os.O_APPEND, wraps it in a bufio.Writer, and flushes periodically or on a signal. When the file reaches a size limit, the logger closes the current file, renames it with a timestamp suffix, and opens a new one. Libraries like lumberjack automate this, but understanding the underlying file writing mechanics is essential for debugging log loss issues.',
      },
      {
        title: 'Report and export generation',
        description: 'Business applications generate CSV exports, PDF reports, or JSON data dumps. A CSV export iterates over database query results and writes each row using a bufio.Writer for performance. A 1-million-row export produces a 200MB CSV file efficiently because buffered writes batch thousands of small row writes into a few hundred large system calls. Without buffering, writing one million small strings individually would take 10-100x longer.',
      },
      {
        title: 'Atomic configuration updates',
        description: 'Systems that update configuration files (like Kubernetes writing Pod specs, or service mesh proxies updating route tables) must ensure the file is never partially written. The write-to-temp-then-rename pattern guarantees atomicity: write the new configuration to a temporary file, call Sync to ensure durability, then os.Rename to atomically replace the old file. If the process crashes during the write, the old configuration remains intact.',
      },
    ],

    patterns: [
      {
        name: 'Write entire file with os.WriteFile',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    data := []byte("Hello, Go file writing!\\n")\n    err := os.WriteFile("output.txt", data, 0644)\n    if err != nil {\n        fmt.Println("Error writing file:", err)\n        return\n    }\n    fmt.Println("File written successfully")\n}`,
        description: 'The simplest way to write a file. os.WriteFile creates or truncates the file and writes the byte slice. Permission 0644 means owner read/write, everyone else read-only. No need to open or close manually.',
      },
      {
        name: 'Buffered writing with os.Create and bufio.Writer',
        code: `package main\n\nimport (\n    "bufio"\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    file, err := os.Create("buffered.txt")\n    if err != nil {\n        fmt.Println("Error creating file:", err)\n        return\n    }\n    defer file.Close()\n\n    writer := bufio.NewWriter(file)\n    defer writer.Flush() // Critical: flush remaining buffer before close\n\n    for i := 0; i < 1000; i++ {\n        fmt.Fprintf(writer, "Line %d: data content here\\n", i)\n    }\n    fmt.Println("Buffered write complete")\n}`,
        description: 'bufio.Writer batches small writes into larger system calls. The defer order matters: file.Close() is deferred first (runs last), then writer.Flush() (runs first). If you forget Flush(), the last partial buffer is silently lost.',
      },
      {
        name: 'Append to an existing file',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n    "time"\n)\n\nfunc main() {\n    file, err := os.OpenFile("app.log",\n        os.O_WRONLY|os.O_CREATE|os.O_APPEND, 0644)\n    if err != nil {\n        fmt.Println("Error opening file:", err)\n        return\n    }\n    defer file.Close()\n\n    entry := fmt.Sprintf("[%s] Application event occurred\\n",\n        time.Now().Format(time.RFC3339))\n    _, err = file.WriteString(entry)\n    if err != nil {\n        fmt.Println("Error writing:", err)\n    }\n}`,
        description: 'os.OpenFile with O_APPEND ensures writes go to the end of the file. Combined with O_CREATE, the file is created if it does not exist. This is the standard pattern for log file writing. O_WRONLY opens write-only, which is more restrictive and appropriate when you do not need to read.',
      },
      {
        name: 'Atomic file write with temp-and-rename',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc atomicWriteFile(filename string, data []byte, perm os.FileMode) error {\n    tmpFile, err := os.CreateTemp("", "atomic-*")\n    if err != nil {\n        return fmt.Errorf("create temp: %w", err)\n    }\n    tmpName := tmpFile.Name()\n\n    // Clean up temp file on any error\n    defer func() {\n        if err != nil {\n            os.Remove(tmpName)\n        }\n    }()\n\n    if _, err = tmpFile.Write(data); err != nil {\n        tmpFile.Close()\n        return fmt.Errorf("write: %w", err)\n    }\n    if err = tmpFile.Sync(); err != nil {\n        tmpFile.Close()\n        return fmt.Errorf("sync: %w", err)\n    }\n    if err = tmpFile.Close(); err != nil {\n        return fmt.Errorf("close: %w", err)\n    }\n    if err = os.Rename(tmpName, filename); err != nil {\n        return fmt.Errorf("rename: %w", err)\n    }\n    return nil\n}\n\nfunc main() {\n    data := []byte("critical configuration data")\n    if err := atomicWriteFile("config.json", data, 0644); err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("Atomic write complete")\n}`,
        description: 'Write to a temporary file, Sync to disk, then Rename to atomically replace the target. Readers never see a partial write. The deferred cleanup removes the temp file if any step fails. This is the production standard for writing critical files.',
      },
      {
        name: 'Writing with fmt.Fprintf for formatted output',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\ntype Record struct {\n    Name  string\n    Age   int\n    Score float64\n}\n\nfunc main() {\n    file, err := os.Create("report.csv")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    defer file.Close()\n\n    records := []Record{\n        {"Alice", 30, 95.5},\n        {"Bob", 25, 88.0},\n        {"Carol", 35, 92.3},\n    }\n\n    fmt.Fprintln(file, "Name,Age,Score")\n    for _, r := range records {\n        fmt.Fprintf(file, "%s,%d,%.1f\\n", r.Name, r.Age, r.Score)\n    }\n    fmt.Println("CSV report written")\n}`,
        description: 'fmt.Fprintf writes formatted text to any io.Writer, including files. This is convenient for generating structured text output. For production CSV writing, use the encoding/csv package instead, which handles quoting and escaping properly.',
      },
    ],

    bestPractices: [
      'Always use bufio.Writer when performing many small writes. Each unbuffered write triggers a system call. Writing 100,000 lines individually without buffering can be 10-100x slower than writing through a 4KB buffer. The cost of a system call dominates the actual data transfer for small writes.',
      'Never forget to call Flush() on a bufio.Writer before closing the underlying file. Data remaining in the buffer after the last write is silently lost if not flushed. Use defer writer.Flush() immediately after creating the writer.',
      'Pay attention to defer order when using bufio.Writer. Defer file.Close() first, then defer writer.Flush(). Since defers execute in LIFO order, Flush runs before Close. Reversing this order would close the file before flushing, losing data.',
      'Use os.WriteFile for simple, one-shot writes of small data. It is cleaner and less error-prone than manually creating a file, writing to it, and closing it. Reserve os.Create/os.OpenFile for cases where you need streaming writes or specific flags.',
      'Set file permissions appropriately: 0644 for world-readable files, 0600 for sensitive files (private keys, tokens, credentials), 0755 for executable scripts. On shared systems, overly permissive file permissions are a security vulnerability.',
      'Use the write-to-temp-then-rename pattern for files that must not be partially written: configuration files, database snapshots, serialized state. This provides atomicity even if the process is killed mid-write.',
      'Call file.Sync() when durability is required (financial data, transaction logs). Without Sync, a power failure can lose data that your program believed was written. Sync forces the OS to flush its page cache to disk, adding latency but guaranteeing persistence.',
      'Check errors from Write and Close. file.Close() can return an error if the final flush to disk fails (especially on NFS or networked filesystems). Ignoring the Close error means you believe the write succeeded when it actually failed.',
      'Use os.O_EXCL with os.O_CREATE when creating lock files or files that must not already exist. This combination atomically fails if the file exists, preventing race conditions between checking existence and creating.',
      'For concurrent log writing from multiple goroutines, either use a mutex to serialize writes or use a single writer goroutine that receives log entries via a channel. Individual Write calls on os.File are atomic for sizes up to a system-dependent limit (typically 4KB on Linux PIPE_BUF), but larger writes can be interleaved.',
    ],

    mistakes: [
      'Forgetting to call Flush() on bufio.Writer — the last chunk of data sits in the buffer and is never written to the file. The program appears to succeed but the output file is truncated. This is one of the most common file writing bugs in Go.',
      'Deferring Close before Flush in the wrong order — if you defer writer.Flush() first and then defer file.Close(), the close runs first (LIFO) and the flush writes to a closed file, causing an error. Always defer file.Close() first so it runs last.',
      'Using os.Create when you want to append — os.Create truncates the file if it already exists. For appending, use os.OpenFile with O_APPEND flag. Using os.Create on a log file wipes all previous entries.',
      'Ignoring errors from file.Close() — on NFS mounts and some filesystems, Close can return an error when the final kernel buffer flush fails. Ignoring this error means your data may not have been persisted, yet your application reports success.',
      'Writing sensitive data with overly permissive permissions — creating a credentials file with 0644 allows any user on the system to read it. Use 0600 for secret files. Some security tools and compliance checks flag world-readable credential files.',
      'Not using Sync() for critical data — relying on Close() alone does not guarantee data reaches disk. The OS can lose buffered writes on power failure. For databases, transaction logs, and financial records, always call Sync() before Close().',
      'Writing files in place without atomicity — writing directly to a config file that another process is reading can expose partial content. A reader might see half-old, half-new data. Use the write-to-temp-then-rename pattern instead.',
      'Using fmt.Fprintf directly on os.File in tight loops — each Fprintf call on an unbuffered file triggers a system call. In a loop writing millions of lines, this is catastrophically slow. Wrap the file in bufio.Writer first.',
      'Hardcoding file paths with forward slashes — while Linux uses forward slashes, production code should use filepath.Join to construct paths that work correctly on all operating systems. Hardcoded slashes break on Windows.',
      'Not cleaning up temporary files on error — if you create a temporary file for an atomic write and the write or sync fails, the temp file remains on disk. Use a deferred cleanup function that removes the temp file if an error occurred.',
    ],
  },

  'line-filters': {
    explanation: `A line filter is the LEGO brick of Unix programming: a tiny program that reads from stdin, does something to each line, and writes to stdout. Snap a few together with pipes and you've got a data processing pipeline. Go is *excellent* at this.

## The Core Pattern

It's beautifully simple:

- Create a scanner with \`bufio.NewScanner(os.Stdin)\`
- Loop with \`scanner.Scan()\` / \`scanner.Text()\`
- Write results to \`os.Stdout\` with \`fmt.Println\`
- When stdin hits EOF (Ctrl+D or pipe closes), \`Scan()\` returns \`false\` and you're done

That's it. You've just built a composable Unix tool.

## Why This Pattern Rules

Your Go program becomes a pipeline citizen:

\`cat access.log | go run filter.go | sort | uniq -c | sort -rn\`

Your filter might extract fields, transform data, match patterns, or crunch stats. The golden rule? **Data flows through stdin/stdout. Errors go to stderr.** Break that rule and your filter breaks in pipelines.

## Performance: Buffer Your Output

Here's a pro tip that makes a *massive* difference. Every \`fmt.Println\` to \`os.Stdout\` triggers a system call. If your filter outputs millions of lines, that overhead is brutal.

The fix: wrap \`os.Stdout\` in a **\`bufio.Writer\`** to batch those writes. Just don't forget to \`Flush()\` before your program exits, or you'll lose the last chunk of output.

## The Stdin-or-File Convention

Many Unix tools follow a nice pattern: if filenames are passed as arguments, process those files; otherwise, read from stdin. You can do this easily with \`os.Args\` and \`os.Open\`, falling back to \`os.Stdin\` when no args are given. Your filter works both ways.

## Custom Splitting

By default, \`bufio.Scanner\` splits on lines, but you can change that:

- \`scanner.Split(bufio.ScanWords)\` -- process whitespace-delimited tokens
- \`scanner.Split(bufio.ScanBytes)\` -- process byte by byte
- Write your own split function for things like null-delimited records (handy for \`xargs -0\` pipelines)

> Line filters are one of those patterns where Go's simplicity really shines. No frameworks, no dependencies -- just stdin, stdout, and a \`for\` loop.`,

    realWorld: [
      {
        title: 'Log processing pipeline',
        description: 'Production log analysis often involves chaining filters: extract timestamps, filter by severity level, parse JSON fields, and aggregate counts. A Go line filter that parses JSON log lines and extracts specific fields runs at hundreds of megabytes per second, often faster than equivalent awk or Python scripts. DevOps teams build custom filters for their log formats and compose them with standard Unix tools.',
      },
      {
        title: 'Data transformation and ETL',
        description: 'ETL pipelines use line filters to transform data between formats: converting CSV to JSON lines, normalizing date formats, enriching records with lookup data, or filtering rows based on business rules. A Go filter that reads CSV from stdin, applies transformations, and writes JSON lines to stdout can process a 1GB file with minimal memory usage. The filter can be tested by piping sample data from echo or cat.',
      },
      {
        title: 'Stream processing in CI/CD',
        description: 'CI/CD pipelines use line filters to process build output in real-time: extract test names from go test output, filter compiler warnings, summarize code coverage reports, or generate deployment manifests. These filters read from the previous pipeline stage and write processed output for the next stage, enabling complex build logic from simple composable tools.',
      },
    ],

    patterns: [
      {
        name: 'Basic line filter: uppercase converter',
        code: `package main\n\nimport (\n    "bufio"\n    "fmt"\n    "os"\n    "strings"\n)\n\nfunc main() {\n    scanner := bufio.NewScanner(os.Stdin)\n    for scanner.Scan() {\n        fmt.Println(strings.ToUpper(scanner.Text()))\n    }\n    if err := scanner.Err(); err != nil {\n        fmt.Fprintln(os.Stderr, "reading stdin:", err)\n        os.Exit(1)\n    }\n}`,
        description: 'The simplest line filter pattern. Reads from stdin, transforms each line (uppercasing here), writes to stdout. Use: echo "hello world" | go run filter.go. Errors go to stderr so they do not corrupt the output stream.',
      },
      {
        name: 'Filtering lines matching a pattern',
        code: `package main\n\nimport (\n    "bufio"\n    "fmt"\n    "os"\n    "strings"\n)\n\nfunc main() {\n    if len(os.Args) < 2 {\n        fmt.Fprintln(os.Stderr, "usage: filter <pattern>")\n        os.Exit(1)\n    }\n    pattern := os.Args[1]\n\n    scanner := bufio.NewScanner(os.Stdin)\n    for scanner.Scan() {\n        line := scanner.Text()\n        if strings.Contains(line, pattern) {\n            fmt.Println(line)\n        }\n    }\n    if err := scanner.Err(); err != nil {\n        fmt.Fprintln(os.Stderr, "error:", err)\n        os.Exit(1)\n    }\n}`,
        description: 'A grep-like filter that outputs only lines containing the given pattern. Usage: cat server.log | go run filter.go "ERROR". Command-line arguments configure the filter behavior while data flows through stdin/stdout.',
      },
      {
        name: 'High-performance filter with buffered output',
        code: `package main\n\nimport (\n    "bufio"\n    "fmt"\n    "os"\n    "strings"\n)\n\nfunc main() {\n    scanner := bufio.NewScanner(os.Stdin)\n    // Increase input buffer for long lines\n    scanner.Buffer(make([]byte, 0, 64*1024), 1024*1024)\n\n    writer := bufio.NewWriter(os.Stdout)\n    defer writer.Flush()\n\n    for scanner.Scan() {\n        line := scanner.Text()\n        fields := strings.Fields(line)\n        if len(fields) >= 3 {\n            fmt.Fprintf(writer, "%s %s\\n", fields[0], fields[2])\n        }\n    }\n    if err := scanner.Err(); err != nil {\n        fmt.Fprintln(os.Stderr, "error:", err)\n        os.Exit(1)\n    }\n}`,
        description: 'A performance-optimized filter that buffers both input (with an increased line limit) and output. Extracts the first and third whitespace-delimited fields from each line. The buffered writer reduces system calls dramatically when processing millions of lines.',
      },
      {
        name: 'Line filter with stdin/file fallback',
        code: `package main\n\nimport (\n    "bufio"\n    "fmt"\n    "io"\n    "os"\n)\n\nfunc main() {\n    var reader io.Reader\n    if len(os.Args) > 1 {\n        file, err := os.Open(os.Args[1])\n        if err != nil {\n            fmt.Fprintln(os.Stderr, err)\n            os.Exit(1)\n        }\n        defer file.Close()\n        reader = file\n    } else {\n        reader = os.Stdin\n    }\n\n    scanner := bufio.NewScanner(reader)\n    lineCount := 0\n    for scanner.Scan() {\n        lineCount++\n    }\n    if err := scanner.Err(); err != nil {\n        fmt.Fprintln(os.Stderr, "error:", err)\n        os.Exit(1)\n    }\n    fmt.Printf("%d lines\\n", lineCount)\n}`,
        description: 'Follows the Unix convention: if a filename argument is given, read from that file; otherwise read from stdin. This makes the filter work both as cat file | filter and as filter file. Many standard Unix tools (grep, sed, awk) follow this pattern.',
      },
    ],

    bestPractices: [
      'Always write errors to stderr using fmt.Fprintln(os.Stderr, ...) rather than fmt.Println. Output to stdout is data that goes to the next program in the pipeline; errors mixed into stdout corrupt the data stream.',
      'Use bufio.Writer on os.Stdout for filters that produce heavy output. Each fmt.Println triggers a system call. For millions of output lines, buffered writing can be 5-20x faster. Always defer writer.Flush() to avoid losing the last buffer.',
      'Exit with a non-zero status code on errors using os.Exit(1). Pipeline consumers (like shell scripts with set -e) depend on exit codes to detect failures. A filter that encounters an error but exits with code 0 silently corrupts downstream processing.',
      'Follow the Unix convention: if command-line arguments specify filenames, process those; if no arguments, read from stdin. This makes your filter flexible enough to use in pipelines and standalone.',
      'Increase the scanner buffer for filters that process machine-generated data. JSON log lines, CSV rows with many columns, and XML fragments routinely exceed the 64KB default. Silently dropping long lines is worse than crashing with a clear error.',
      'Keep line filters focused on a single transformation. A filter that does too many things cannot be composed effectively. Instead of one filter that extracts, transforms, and aggregates, build three separate filters that chain together.',
      'Test line filters by piping static input and comparing output against expected results. Use echo or printf with pipe for simple tests, or cat a test fixture file. This makes filters easy to test without mocking.',
      'Use scanner.Split(bufio.ScanWords) when your input is word-oriented rather than line-oriented. Custom split functions can handle null-delimited input, fixed-width records, or other non-line formats.',
    ],

    mistakes: [
      'Writing errors to stdout instead of stderr — error messages mixed into the data stream are processed by the downstream program as data, producing incorrect results or crashes. Always use fmt.Fprintln(os.Stderr, ...) for diagnostics.',
      'Not flushing buffered stdout before exit — if you wrap os.Stdout in bufio.Writer and the program exits without flushing (including via os.Exit or log.Fatal), the last buffer of output is silently lost. Always defer writer.Flush().',
      'Forgetting to check scanner.Err() — if stdin encounters a read error (broken pipe, disk failure), the scan loop exits silently. Without checking Err(), the filter reports success on partial input.',
      'Not handling SIGPIPE correctly — when piped to a consumer that closes early (like head -10), writing to stdout produces SIGPIPE. Go programs exit on SIGPIPE by default, which is correct. But if you handle signals manually, make sure SIGPIPE still terminates the program to avoid spinning on writes to a closed pipe.',
      'Ignoring the scanner line length limit — a filter that works perfectly in testing with short lines silently truncates or skips lines in production when encountering a 200KB JSON log entry. Always consider whether the default 64KB limit is sufficient for your input data.',
      'Mixing fmt.Println and writer.Write on the same output — if you sometimes write to os.Stdout directly (via fmt.Println) and sometimes through a bufio.Writer wrapping os.Stdout, the output order becomes unpredictable because the writer has a buffer that is not flushed on each Println call. Choose one approach and use it consistently.',
      'Assuming input ends with a newline — the last line of a file may or may not have a trailing newline. bufio.Scanner handles this correctly (it returns the last line regardless), but manual line reading with ReadString may not. Stick with Scanner for robustness.',
      'Building a filter that cannot be composed — if your filter reads from a hardcoded file or writes to a hardcoded output file, it cannot be used in a pipeline. Stick to stdin/stdout for data flow and use command-line arguments only for configuration.',
    ],
  },

  'file-paths': {
    explanation: `File paths look simple until your code runs on Windows and everything explodes. The \`path/filepath\` package is Go's answer to the "works on my machine" problem -- it handles path separators, normalization, and OS quirks so you don't have to.

## The MVP: \`filepath.Join\`

**\`filepath.Join\`** is the function you'll use more than any other. It concatenates path elements with the correct OS separator and cleans up the mess:

- \`filepath.Join("home", "user", "docs", "file.txt")\` produces \`home/user/docs/file.txt\` on Unix, \`home\\user\\docs\\file.txt\` on Windows
- It resolves \`.\` and \`..\` automatically: \`filepath.Join("a", "..", "b")\` gives you just \`"b"\`

Never concatenate paths with \`+\` and \`"/"\`. Just... don't.

## Taking Paths Apart

Got a path and need to dissect it? Here's your toolkit:

- **\`filepath.Dir\`** -- the directory part (\`"/home/user/file.txt"\` returns \`"/home/user"\`)
- **\`filepath.Base\`** -- the filename (\`"file.txt"\`)
- **\`filepath.Ext\`** -- the extension with the dot (\`".txt"\`)
- **\`filepath.Split\`** -- returns both dir and file at once

> Heads up: \`filepath.Ext\` only returns the *last* extension. For \`"report.tar.gz"\`, you get \`".gz"\`, not \`".tar.gz"\`. If you need compound extensions, you'll have to parse manually.

## Cleaning and Normalizing

**\`filepath.Clean\`** tidies up paths by removing redundant slashes, resolving \`.\` and \`..\`, and stripping trailing slashes. It's purely lexical -- it never touches the filesystem. Most \`filepath\` functions call \`Clean\` internally.

## Absolute vs Relative

- **\`filepath.Abs(path)\`** converts a relative path to absolute by prepending the current working directory
- **\`filepath.Rel(base, target)\`** computes the relative path from base to target

These are lifesavers for displaying user-friendly relative paths or normalizing paths for comparison.

## Pattern Matching

- **\`filepath.Match(pattern, name)\`** does glob-style matching (\`*\`, \`?\`, \`[]\`) on a single path element
- **\`filepath.Glob(pattern)\`** finds all matching files on the actual filesystem

## OS Constants

\`filepath.Separator\` gives you the OS path separator (\`/\` or \`\\\`) and \`filepath.ListSeparator\` gives you the PATH list separator (\`:\` or \`;\`). You rarely need these directly since \`Join\` handles it, but they're handy when parsing raw OS path strings.`,

    realWorld: [
      {
        title: 'Cross-platform application data directories',
        description: 'Applications that store configuration and cache files must construct paths correctly for each OS. On Linux, config goes to ~/.config/appname, on macOS to ~/Library/Application Support/appname, and on Windows to %APPDATA%\\appname. Using filepath.Join with os.UserConfigDir() (Go 1.13+) constructs these paths correctly without hardcoding separators or OS-specific logic.',
      },
      {
        title: 'Build tool path resolution',
        description: 'Build systems and code generators must resolve relative import paths, find source files, and construct output paths. filepath.Rel computes relative paths for import statements, filepath.Abs converts user input to canonical paths, and filepath.Join constructs output file paths. Getting path handling wrong in a build tool leads to files being written to wrong locations or imports that fail on CI but work locally.',
      },
      {
        title: 'Web server static file serving',
        description: 'HTTP file servers must safely resolve URL paths to filesystem paths. A naive approach of joining the URL path directly to a root directory is vulnerable to path traversal attacks (../../etc/passwd). Production servers use filepath.Clean to normalize the path, then verify the result is still under the root directory with strings.HasPrefix. The net/http.FileServer handles this correctly, but custom implementations must be careful.',
      },
    ],

    patterns: [
      {
        name: 'Building paths with filepath.Join',
        code: `package main\n\nimport (\n    "fmt"\n    "path/filepath"\n)\n\nfunc main() {\n    // Join handles separators and cleans the result\n    config := filepath.Join("home", "user", ".config", "app.yaml")\n    fmt.Println(config) // home/user/.config/app.yaml (Unix)\n\n    // Join normalizes redundant separators and dots\n    cleaned := filepath.Join("a", ".", "b", "..", "c")\n    fmt.Println(cleaned) // a/c\n\n    // Join with absolute root\n    abs := filepath.Join("/var", "log", "app", "server.log")\n    fmt.Println(abs) // /var/log/app/server.log\n}`,
        description: 'filepath.Join is the primary function for constructing file paths. It inserts the correct separator for the OS and cleans the result by resolving . and .. elements. Always use Join instead of string concatenation with "/".',
      },
      {
        name: 'Decomposing paths with Dir, Base, Ext',
        code: `package main\n\nimport (\n    "fmt"\n    "path/filepath"\n    "strings"\n)\n\nfunc main() {\n    path := "/home/user/documents/report.tar.gz"\n\n    fmt.Println("Dir: ", filepath.Dir(path))   // /home/user/documents\n    fmt.Println("Base:", filepath.Base(path))   // report.tar.gz\n    fmt.Println("Ext: ", filepath.Ext(path))    // .gz\n\n    // Get filename without extension\n    base := filepath.Base(path)\n    name := strings.TrimSuffix(base, filepath.Ext(base))\n    fmt.Println("Name:", name) // report.tar\n\n    // Split returns dir and file\n    dir, file := filepath.Split(path)\n    fmt.Printf("Split: dir=%q file=%q\\n", dir, file)\n}`,
        description: 'Dir extracts the directory, Base extracts the filename, and Ext extracts the extension (last one only, with dot). Split returns both parts at once. These functions are purely lexical and do not access the filesystem.',
      },
      {
        name: 'Converting between absolute and relative paths',
        code: `package main\n\nimport (\n    "fmt"\n    "path/filepath"\n)\n\nfunc main() {\n    // Convert relative to absolute\n    abs, err := filepath.Abs("./config/app.yaml")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("Absolute:", abs)\n\n    // Compute relative path between two paths\n    rel, err := filepath.Rel("/home/user/project",\n        "/home/user/project/src/main.go")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("Relative:", rel) // src/main.go\n}`,
        description: 'filepath.Abs prepends the working directory to make a relative path absolute. filepath.Rel computes the relative path from a base to a target. Rel returns an error if the paths cannot be made relative (e.g., different drive letters on Windows).',
      },
      {
        name: 'Pattern matching and globbing',
        code: `package main\n\nimport (\n    "fmt"\n    "path/filepath"\n)\n\nfunc main() {\n    // Match a single path element\n    matched, _ := filepath.Match("*.go", "main.go")\n    fmt.Println("Matches *.go:", matched) // true\n\n    matched, _ = filepath.Match("test_*", "test_utils.go")\n    fmt.Println("Matches test_*:", matched) // true\n\n    // Glob finds matching files on disk\n    goFiles, err := filepath.Glob("*.go")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("Go files:", goFiles)\n}`,
        description: 'filepath.Match tests a name against a glob pattern (*, ?, []). filepath.Glob returns all filesystem paths matching a pattern. Match works on a single element; Glob searches the actual filesystem. Both support standard glob syntax.',
      },
      {
        name: 'Safe path resolution to prevent traversal attacks',
        code: `package main\n\nimport (\n    "fmt"\n    "path/filepath"\n    "strings"\n)\n\nfunc safePath(root, userPath string) (string, error) {\n    // Clean and resolve the full path\n    full := filepath.Join(root, filepath.Clean("/"+userPath))\n    full = filepath.Clean(full)\n\n    // Verify the result is under root\n    if !strings.HasPrefix(full, filepath.Clean(root)+string(filepath.Separator)) &&\n        full != filepath.Clean(root) {\n        return "", fmt.Errorf("path traversal attempt: %s", userPath)\n    }\n    return full, nil\n}\n\nfunc main() {\n    root := "/var/www/static"\n\n    safe, err := safePath(root, "images/logo.png")\n    fmt.Println(safe, err) // /var/www/static/images/logo.png <nil>\n\n    _, err = safePath(root, "../../etc/passwd")\n    fmt.Println(err) // path traversal attempt\n}`,
        description: 'When resolving user-supplied paths against a root directory, always clean the path and verify the result stays within the root. This prevents directory traversal attacks where ../.. escapes the intended directory. Essential for web servers and any system accepting file paths from users.',
      },
    ],

    bestPractices: [
      'Always use filepath.Join instead of string concatenation with "/" or "\\". Join inserts the correct separator for the current OS and normalizes the result. Code using hardcoded slashes breaks on Windows and may produce incorrect double-slash paths.',
      'Use filepath (not path) for filesystem paths. The path package is for URL paths and always uses forward slashes. The path/filepath package uses the OS-appropriate separator. Confusing the two causes subtle bugs on Windows.',
      'Validate user-supplied paths against a root directory to prevent path traversal attacks. Clean the path, join it with the root, and verify the result starts with the root. Never trust paths from HTTP requests, form inputs, or configuration files without validation.',
      'Use filepath.Abs to canonicalize paths before comparing them. Two paths that look different as strings ("./config" vs "/home/user/project/config") may refer to the same file. Absolute paths provide a consistent basis for comparison.',
      'Use filepath.Ext to extract file extensions for content-type detection, format switching, or file filtering. Remember it returns the last extension with the dot, so ".tar.gz" returns ".gz". For double extensions, you need additional parsing.',
      'Prefer filepath.WalkDir over constructing paths manually when you need to traverse a directory tree. WalkDir handles path joining internally and is more efficient than Walk (Go 1.16+).',
      'Use os.UserConfigDir, os.UserHomeDir, and os.UserCacheDir (Go 1.13+) instead of hardcoding OS-specific paths like ~/.config or %APPDATA%. These functions return the correct platform-specific directories.',
      'Remember that filepath.Clean, Dir, Base, and Ext are purely lexical operations — they do not access the filesystem. A cleaned path might not exist. Use os.Stat to verify existence when needed.',
    ],

    mistakes: [
      'Hardcoding "/" as a path separator — this works on Unix and macOS but fails on Windows where the separator is "\\". Always use filepath.Join or filepath.Separator. This is the most common cross-platform file path bug.',
      'Using the path package instead of path/filepath — the path package always uses forward slashes and is designed for URL paths, not filesystem paths. On Windows, path.Join produces paths with forward slashes that do not work with os.Open.',
      'Not validating user-supplied paths — accepting a path from an HTTP request or command-line argument and joining it directly to a root directory allows path traversal. An attacker sending "../../etc/passwd" can read arbitrary files on the system.',
      'Comparing paths as raw strings — "/home/user/../user/file" and "/home/user/file" are the same path but different strings. Use filepath.Clean or filepath.Abs before comparing paths. Even better, use os.SameFile with os.Stat results for definitive comparison.',
      'Assuming filepath.Ext returns the full multi-part extension — for "archive.tar.gz", Ext returns ".gz" not ".tar.gz". If you need to detect compound extensions, parse the filename manually or check for known compound extensions.',
      'Using filepath.Rel without checking the error — Rel returns an error if the target path cannot be made relative to the base (for example, paths on different Windows drive letters). Ignoring this error produces an empty or incorrect path.',
      'Calling filepath.Abs in init() or at package level — Abs uses the current working directory, which might change during program execution or differ between environments. Call Abs when you actually need the resolved path, or resolve paths once at startup and store the results.',
      'Building paths by concatenating filepath.Separator manually — filepath.Join("a", "b") is cleaner and more correct than "a" + string(filepath.Separator) + "b". Join also handles edge cases like empty elements and redundant separators.',
    ],
  },

  'directories': {
    explanation: `Directories are the filing cabinets of the filesystem, and Go gives you everything you need to create, list, walk, and tear them down. Whether you're building a deployment script or a static site generator, these are your bread-and-butter operations.

## Creating Directories

Two options, and you'll almost always want the second one:

- **\`os.Mkdir(name, perm)\`** -- creates a single directory. If the parent doesn't exist, it fails. Kinda strict.
- **\`os.MkdirAll(path, perm)\`** -- creates the full directory hierarchy, parents and all. Like \`mkdir -p\` in Unix. And it's **idempotent** -- call it twice, no error. This is the one you want.

Permission \`0755\` is standard for directories (owner gets full access, everyone else can read and traverse). Note that the system's umask may further restrict the actual permissions.

## Listing a Directory: \`os.ReadDir\`

**\`os.ReadDir(name)\`** returns a sorted slice of \`fs.DirEntry\` values. Each entry gives you \`Name()\` and \`IsDir()\` for free -- no stat call needed. Only call \`entry.Info()\` when you actually need the full details (size, mod time, permissions). This lazy approach is *way* faster for directories with thousands of files.

> \`os.ReadDir\` replaced the deprecated \`ioutil.ReadDir\` in Go 1.16. If you see \`ioutil\` anywhere, it's time for a refresh.

## Walking Directory Trees: \`filepath.WalkDir\`

**\`filepath.WalkDir\`** (Go 1.16+) is your recursive traversal workhorse. It visits every file and directory depth-first, calling your callback function for each one. It replaced \`filepath.Walk\` with a faster interface -- the callback gets an \`fs.DirEntry\` instead of \`fs.FileInfo\`, skipping unnecessary stat calls. For a directory with 100,000 files, that's 100,000 fewer system calls. Not bad!

The callback has some handy return values:

- Return \`nil\` -- keep going
- Return \`filepath.SkipDir\` -- skip this directory (don't descend into it)
- Return \`filepath.SkipAll\` (Go 1.20+) -- stop the entire walk

The callback's error parameter is non-nil when an entry can't be accessed (permission denied, broken symlink). You decide: keep walking or bail out.

## The Nuclear Option: \`os.RemoveAll\`

**\`os.RemoveAll(path)\`** recursively deletes a directory and everything inside it. Handle with care -- especially if the path comes from user input. Always validate that the target is where you think it is before pulling the trigger.

## Temp Directories

For scratch space, build outputs, and test fixtures, use \`os.MkdirTemp\` to create isolated temporary directories. More on that in the temporary files topic.`,

    realWorld: [
      {
        title: 'Build tool output organization',
        description: 'Build systems create output directories like dist/, build/linux-amd64/, or artifacts/v1.2.3/. MkdirAll creates the full directory hierarchy in one call, regardless of which parent directories already exist. After the build completes, the tool copies binaries, generates checksums, and creates archive files in these directories. The directory structure mirrors the release layout.',
      },
      {
        title: 'Static site generator',
        description: 'Static site generators like Hugo or custom Go tools walk a content/ directory using filepath.WalkDir to discover all Markdown files, process each file into HTML, and create a parallel directory structure in the output/ directory. WalkDir handles arbitrarily nested content hierarchies. Directories are skipped based on naming conventions (folders starting with _ or . are ignored). The output mirrors the input structure with MkdirAll creating each needed directory.',
      },
      {
        title: 'File synchronization and backup',
        description: 'Backup tools use filepath.WalkDir to scan a source directory tree, comparing each file against the destination to determine what needs copying. The tool creates missing directories in the destination with MkdirAll and copies only changed files. WalkDir provides the DirEntry for each file, and calling Info() gives modification times for comparison. This incremental approach avoids copying unchanged files, reducing backup time from hours to minutes.',
      },
    ],

    patterns: [
      {
        name: 'Creating directories with Mkdir and MkdirAll',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    // Create a single directory (parent must exist)\n    err := os.Mkdir("output", 0755)\n    if err != nil {\n        fmt.Println("Mkdir:", err)\n    }\n\n    // Create nested directories (creates parents as needed)\n    err = os.MkdirAll("output/reports/2024/q1", 0755)\n    if err != nil {\n        fmt.Println("MkdirAll:", err)\n        return\n    }\n    fmt.Println("Directory hierarchy created")\n\n    // MkdirAll is idempotent — no error if already exists\n    err = os.MkdirAll("output/reports/2024/q1", 0755)\n    fmt.Println("Second call error:", err) // <nil>\n}`,
        description: 'os.Mkdir creates one directory and fails if the parent does not exist. os.MkdirAll creates the full path including parents, like mkdir -p. MkdirAll is safe to call multiple times on the same path. Permission 0755 is the standard for directories (rwxr-xr-x).',
      },
      {
        name: 'Reading directory contents with os.ReadDir',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    entries, err := os.ReadDir(".")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n\n    for _, entry := range entries {\n        indicator := "  "\n        if entry.IsDir() {\n            indicator = "[D]"\n        }\n        // Only call Info() when you need size/time\n        info, err := entry.Info()\n        if err != nil {\n            fmt.Printf("%s %s (stat error)\\n", indicator, entry.Name())\n            continue\n        }\n        fmt.Printf("%s %-30s %8d bytes\\n",\n            indicator, entry.Name(), info.Size())\n    }\n}`,
        description: 'os.ReadDir returns sorted DirEntry values. Each entry provides Name() and IsDir() without a stat call. Call entry.Info() only when you need full details (size, modification time, permissions). This lazy approach is faster for large directories where you only need names.',
      },
      {
        name: 'Recursive directory traversal with filepath.WalkDir',
        code: `package main\n\nimport (\n    "fmt"\n    "io/fs"\n    "path/filepath"\n    "strings"\n)\n\nfunc main() {\n    root := "."\n    err := filepath.WalkDir(root, func(path string, d fs.DirEntry, err error) error {\n        if err != nil {\n            fmt.Printf("Error accessing %s: %v\\n", path, err)\n            return nil // Continue walking despite errors\n        }\n\n        // Skip hidden directories\n        if d.IsDir() && strings.HasPrefix(d.Name(), ".") && path != root {\n            return filepath.SkipDir\n        }\n\n        // Process only .go files\n        if !d.IsDir() && filepath.Ext(path) == ".go" {\n            fmt.Println(path)\n        }\n        return nil\n    })\n    if err != nil {\n        fmt.Println("Walk error:", err)\n    }\n}`,
        description: 'filepath.WalkDir (Go 1.16+) walks a directory tree depth-first. Return filepath.SkipDir to skip a directory. Return nil to continue. Return filepath.SkipAll (Go 1.20+) to stop the entire walk. The callback receives an fs.DirEntry, avoiding unnecessary stat calls. Always handle the error parameter in the callback to deal with permission denied or broken symlinks.',
      },
      {
        name: 'Building a file tree summary',
        code: `package main\n\nimport (\n    "fmt"\n    "io/fs"\n    "path/filepath"\n    "strings"\n)\n\nfunc main() {\n    root := "."\n    var totalFiles, totalDirs int\n    var totalSize int64\n\n    filepath.WalkDir(root, func(path string, d fs.DirEntry, err error) error {\n        if err != nil {\n            return nil\n        }\n        // Indent based on depth\n        depth := strings.Count(path, string(filepath.Separator))\n        indent := strings.Repeat("  ", depth)\n\n        if d.IsDir() {\n            totalDirs++\n            fmt.Printf("%s[%s/]\\n", indent, d.Name())\n        } else {\n            totalFiles++\n            if info, err := d.Info(); err == nil {\n                totalSize += info.Size()\n            }\n            fmt.Printf("%s%s\\n", indent, d.Name())\n        }\n        return nil\n    })\n\n    fmt.Printf("\\nTotal: %d files, %d directories, %d bytes\\n",\n        totalFiles, totalDirs, totalSize)\n}`,
        description: 'WalkDir is ideal for building summaries, indexes, or tree views of directory structures. This example calculates totals while printing an indented tree. The depth is computed from the number of separators in the path.',
      },
      {
        name: 'Removing directories safely',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n    "path/filepath"\n    "strings"\n)\n\nfunc safeRemoveAll(root, target string) error {\n    // Resolve and validate the target path\n    absRoot, err := filepath.Abs(root)\n    if err != nil {\n        return err\n    }\n    absTarget, err := filepath.Abs(target)\n    if err != nil {\n        return err\n    }\n    if !strings.HasPrefix(absTarget, absRoot+string(filepath.Separator)) {\n        return fmt.Errorf("refusing to remove %s: not under %s", target, root)\n    }\n    return os.RemoveAll(absTarget)\n}\n\nfunc main() {\n    err := safeRemoveAll("/tmp/myapp", "/tmp/myapp/cache")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("Removed safely")\n}`,
        description: 'os.RemoveAll is destructive. Always validate that the path being removed is within an expected root directory. This prevents accidental deletion of system files when paths are constructed from user input or environment variables.',
      },
    ],

    bestPractices: [
      'Use os.MkdirAll instead of os.Mkdir when the full parent path might not exist. MkdirAll is idempotent and safe to call concurrently from multiple goroutines. It simplifies setup code because you do not need to check whether each parent directory exists.',
      'Use filepath.WalkDir (Go 1.16+) instead of filepath.Walk. WalkDir provides fs.DirEntry instead of fs.FileInfo, avoiding an extra stat syscall per entry. On directories with thousands of files, this can be 2-3x faster.',
      'Handle errors in the WalkDir callback gracefully. Returning nil on error continues the walk (skipping the problematic entry). Returning the error stops the walk entirely. Choose based on whether partial results are acceptable.',
      'Use filepath.SkipDir to prune unwanted subtrees during walks. Skipping hidden directories (starting with .), vendor directories, node_modules, and .git significantly reduces walk time in large codebases.',
      'Call entry.Info() lazily in WalkDir callbacks — only when you actually need the file size, modification time, or permissions. The DirEntry provides Name(), IsDir(), and Type() without a stat call, which is sufficient for many use cases like finding files by name or extension.',
      'Use os.ReadDir for listing a single directory level. For recursive traversal, use filepath.WalkDir. Do not build recursive walkers manually with os.ReadDir unless you need custom traversal order or concurrency.',
      'Set directory permissions to 0755 (rwxr-xr-x) for general use or 0700 (rwx------) for private directories containing sensitive data. Without execute permission on a directory, its contents cannot be listed or accessed.',
      'Validate paths before calling os.RemoveAll. A bug that sets a removal path to "/" or the user home directory can be catastrophic. Always verify the path is within an expected root and is not empty.',
      'Use filepath.SkipAll (Go 1.20+) to terminate a walk early when you find what you are looking for. Without SkipAll, you either return an error (which conflates "found it" with "something broke") or set a flag and return filepath.SkipDir for every subsequent entry.',
    ],

    mistakes: [
      'Using os.Mkdir for nested paths — Mkdir creates only the final directory and fails if any parent does not exist. Use MkdirAll to create the full hierarchy. This is a frequent source of "no such file or directory" errors in deployment scripts.',
      'Using filepath.Walk instead of filepath.WalkDir — Walk calls os.Stat on every entry, which is unnecessary when you only need the name and type. WalkDir is more efficient and should be used for all new code (Go 1.16+).',
      'Ignoring the error parameter in WalkDir callbacks — the err parameter is non-nil when the entry could not be accessed (permission denied, dangling symlink). Ignoring it and accessing the DirEntry causes a nil pointer panic because d is nil when err is non-nil.',
      'Not returning filepath.SkipDir correctly — SkipDir must be returned when the callback is called with a directory entry. Returning SkipDir for a file entry has no effect. Also, returning SkipDir for the root directory stops the entire walk.',
      'Calling os.RemoveAll with user-supplied paths — without validation, an attacker or bug can cause deletion of arbitrary directories. Always validate that the target path is within an expected root. Even better, resolve both paths with filepath.Abs and check with strings.HasPrefix.',
      'Using ioutil.ReadDir instead of os.ReadDir — ioutil.ReadDir was deprecated in Go 1.16. It returns fs.FileInfo (calling stat on every entry), while os.ReadDir returns fs.DirEntry (no stat). The new function is faster and idiomatic.',
      'Not handling symlinks in directory walks — filepath.WalkDir does not follow symlinks by default, which is correct for most use cases (following symlinks can cause infinite loops). If you need to follow symlinks, resolve them explicitly with os.Readlink and filepath.EvalSymlinks, checking for cycles.',
      'Creating directories with overly permissive modes — using 0777 for directory permissions allows any user to write files in your directory. Use 0755 for shared directories and 0700 for private directories. The umask may further restrict permissions.',
      'Assuming os.ReadDir returns entries in a specific order — the documentation guarantees entries are sorted by name, but the sort is lexicographic (case-sensitive on Unix). Do not assume alphabetical case-insensitive order without explicitly sorting.',
    ],
  },

  'temporary-files-and-directories': {
    explanation: `Temp files are the scratch paper of programming -- you scribble on them, use them for a moment, and toss them in the recycling bin. Go gives you \`os.CreateTemp\` and \`os.MkdirTemp\` (both Go 1.16+) to create them safely, even when multiple goroutines are racing to do the same thing.

## Creating Temp Files

**\`os.CreateTemp(dir, pattern)\`** creates a new file and returns an open \`*os.File\`. Two things to know:

- If \`dir\` is empty, it uses the system default (\`/tmp\` on Unix, \`%TMP%\` on Windows)
- The \`pattern\` can contain a \`*\` that gets replaced with random characters. So \`"download-*.json"\` becomes something like \`"download-3472891054.json"\`. No \`*\`? The random bits get tacked on the end.

## Creating Temp Directories

**\`os.MkdirTemp(dir, pattern)\`** works the same way but creates a directory (permissions \`0700\` -- private to the owner). Returns the path as a string.

## The Critical Part: Cleanup

Here's the thing most people trip over: **Go does NOT auto-clean temp files.** If you don't clean up, those files stick around until someone (or a reboot) clears \`/tmp\`. The idiomatic cleanup pattern:

- \`defer os.Remove(file.Name())\` for files
- \`defer os.RemoveAll(dir)\` for directories

> On Windows, you can't delete an open file. So the defer order matters -- \`defer file.Close()\` should come *after* \`defer os.Remove(file.Name())\`, because defers run LIFO: close first, then remove. Get it backwards and you'll have mysterious failures on Windows.

## Crash Safety

If your program crashes, defers don't run and temp files pile up. Production systems usually have cron jobs or systemd timers that sweep old files from \`/tmp\`. But don't rely on that -- be a good citizen and clean up explicitly.

## Concurrency-Safe

Both \`os.CreateTemp\` and \`os.MkdirTemp\` use cryptographic randomness for names, so they're completely safe to call from multiple goroutines or even multiple processes simultaneously. No collisions, guaranteed.

## The Atomic Write Pattern

This is where temp files really shine in production: write your data to a temp file in the **same directory** as the target, call \`Sync\`, then \`os.Rename\` to atomically swap it into place. Same directory = same filesystem = atomic rename. Cross-filesystem renames fail with "invalid cross-device link," and that's a bad day.`,

    realWorld: [
      {
        title: 'Upload processing pipeline',
        description: 'Web services that accept file uploads write the incoming data to a temporary file first, then validate, process, and move it to permanent storage. This pattern prevents incomplete uploads from appearing in the final location and allows the server to enforce size limits by monitoring the temp file size during upload. The temp file is cleaned up after processing regardless of whether the upload succeeds or fails.',
      },
      {
        title: 'Test fixture isolation',
        description: 'Integration tests that need to read and write files create temporary directories with os.MkdirTemp in test setup. Each test gets its own isolated directory, preventing tests from interfering with each other through shared filesystem state. The cleanup happens in t.Cleanup() or a deferred os.RemoveAll. This pattern is essential for parallel test execution where multiple tests run simultaneously.',
      },
      {
        title: 'Build and compilation workspace',
        description: 'Build tools create temporary directories for intermediate compilation artifacts: compiled object files, generated code, linked binaries before final placement. The Go toolchain itself uses temporary directories extensively during compilation. If the build fails, the temp directory is cleaned up. If it succeeds, the final artifacts are moved (renamed) to the output directory. This ensures the output directory only ever contains complete, valid build results.',
      },
    ],

    patterns: [
      {
        name: 'Creating and cleaning up a temporary file',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    // Create temp file with a meaningful prefix\n    tmpFile, err := os.CreateTemp("", "report-*.csv")\n    if err != nil {\n        fmt.Println("Error creating temp file:", err)\n        return\n    }\n    // Clean up: close first, then remove\n    defer os.Remove(tmpFile.Name())\n    defer tmpFile.Close()\n\n    fmt.Println("Temp file:", tmpFile.Name())\n\n    // Write data to the temp file\n    _, err = tmpFile.WriteString("name,score\\nAlice,95\\nBob,87\\n")\n    if err != nil {\n        fmt.Println("Error writing:", err)\n        return\n    }\n\n    fmt.Println("Data written to temp file")\n}`,
        description: 'os.CreateTemp creates a file with a random name in the system temp directory (first arg empty) or a specified directory. The pattern "report-*.csv" produces names like "report-823749123.csv". Always defer both Close and Remove for proper cleanup.',
      },
      {
        name: 'Creating and cleaning up a temporary directory',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n    "path/filepath"\n)\n\nfunc main() {\n    // Create temp directory\n    tmpDir, err := os.MkdirTemp("", "workspace-*")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    defer os.RemoveAll(tmpDir) // Clean up entire directory tree\n\n    fmt.Println("Temp dir:", tmpDir)\n\n    // Create files inside the temp directory\n    dataFile := filepath.Join(tmpDir, "data.json")\n    err = os.WriteFile(dataFile, []byte("{}\n"), 0644)\n    if err != nil {\n        fmt.Println("Error writing:", err)\n        return\n    }\n\n    // Create subdirectories\n    subDir := filepath.Join(tmpDir, "cache")\n    os.MkdirAll(subDir, 0755)\n\n    fmt.Println("Workspace populated")\n}`,
        description: 'os.MkdirTemp creates a directory with permissions 0700. defer os.RemoveAll cleans up the entire directory tree including all files and subdirectories. Use filepath.Join to create paths inside the temp directory.',
      },
      {
        name: 'Temp file for atomic write',
        code: `package main\n\nimport (\n    "fmt"\n    "os"\n    "path/filepath"\n)\n\nfunc writeConfigAtomically(filename string, data []byte) error {\n    // Create temp file in the SAME directory as target\n    dir := filepath.Dir(filename)\n    tmpFile, err := os.CreateTemp(dir, ".tmp-config-*")\n    if err != nil {\n        return fmt.Errorf("create temp: %w", err)\n    }\n    tmpName := tmpFile.Name()\n\n    // Clean up temp on failure\n    success := false\n    defer func() {\n        if !success {\n            os.Remove(tmpName)\n        }\n    }()\n\n    // Write, sync, close\n    if _, err := tmpFile.Write(data); err != nil {\n        tmpFile.Close()\n        return fmt.Errorf("write: %w", err)\n    }\n    if err := tmpFile.Sync(); err != nil {\n        tmpFile.Close()\n        return fmt.Errorf("sync: %w", err)\n    }\n    if err := tmpFile.Close(); err != nil {\n        return fmt.Errorf("close: %w", err)\n    }\n\n    // Atomic rename\n    if err := os.Rename(tmpName, filename); err != nil {\n        return fmt.Errorf("rename: %w", err)\n    }\n    success = true\n    return nil\n}\n\nfunc main() {\n    data := []byte("server:\\n  port: 8080\\n  host: 0.0.0.0\\n")\n    if err := writeConfigAtomically("config.yaml", data); err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Println("Config updated atomically")\n}`,
        description: 'The temp file must be in the same directory as the target so os.Rename is atomic (same filesystem). The success flag prevents cleanup of the temp file after a successful rename. This pattern guarantees readers never see partial writes.',
      },
      {
        name: 'Temp directory in tests with t.Cleanup',
        code: `package mypackage\n\nimport (\n    "os"\n    "path/filepath"\n    "testing"\n)\n\nfunc TestFileProcessing(t *testing.T) {\n    // t.TempDir() creates a temp dir and registers cleanup automatically\n    tmpDir := t.TempDir()\n\n    // Create test input file\n    inputPath := filepath.Join(tmpDir, "input.txt")\n    err := os.WriteFile(inputPath, []byte("test data"), 0644)\n    if err != nil {\n        t.Fatal(err)\n    }\n\n    outputPath := filepath.Join(tmpDir, "output.txt")\n    // Call the function under test\n    // err = processFile(inputPath, outputPath)\n\n    // Verify output\n    data, err := os.ReadFile(outputPath)\n    if err != nil {\n        t.Fatal(err)\n    }\n    t.Logf("Output: %s", data)\n    // Cleanup is automatic when test finishes\n}`,
        description: 'In tests, use t.TempDir() (Go 1.15+) instead of os.MkdirTemp. It automatically creates a unique temp directory and registers cleanup when the test finishes. This is cleaner and prevents temp directory leaks from forgotten cleanup in test code.',
      },
    ],

    bestPractices: [
      'Always defer cleanup immediately after creating a temp file or directory. Place defer os.Remove(file.Name()) or defer os.RemoveAll(dir) right after the error check. This ensures cleanup happens even if the function returns early due to a later error.',
      'Use t.TempDir() in tests instead of os.MkdirTemp. It automatically registers cleanup when the test finishes and provides a unique directory per test. This eliminates an entire category of test cleanup bugs.',
      'Create temp files in the same directory as the final destination when using the atomic write pattern. os.Rename across filesystem boundaries fails with an error (it requires a copy instead). Keeping temp and target on the same filesystem ensures rename is atomic.',
      'Use meaningful prefixes in temp file patterns for debugging. "upload-*.dat" is more useful than "tmp-*" when you find unexpected temp files on disk. The prefix helps identify which part of the system created them.',
      'Close temp files before removing them on Windows. Windows does not allow deleting open files. The cross-platform safe pattern is defer os.Remove(name) then defer file.Close() — close runs first (LIFO), then remove.',
      'Set restrictive permissions on temp directories (0700). os.MkdirTemp does this by default. Do not change permissions to 0755 or 0777 unless other users genuinely need access — temp files often contain sensitive intermediate data.',
      'Do not rely on the OS to clean up temp files. While /tmp is typically cleaned on reboot, long-running servers may run for months between reboots. Accumulated temp files from crashes or bugs can fill up the temp partition. Always clean up explicitly.',
      'Use the pattern parameter effectively: "prefix-*-suffix" places the random string in the middle, allowing both meaningful prefixes and correct file extensions. For example, "image-*.png" ensures temp files have the .png extension for tools that check extensions.',
    ],

    mistakes: [
      'Forgetting to clean up temp files — every temp file or directory that is not removed persists until the system is rebooted or an admin cleans /tmp. In long-running services, this gradually fills the disk. Always defer cleanup immediately after creation.',
      'Removing a temp file before closing it — on Windows, this fails because open files cannot be deleted. Even on Unix, it is a code smell because the file handle becomes invalid. Always close first, then remove.',
      'Using a fixed temp filename instead of os.CreateTemp — naming a temp file "temp.txt" causes races when multiple instances of the program run concurrently. os.CreateTemp uses random names to guarantee uniqueness across all processes and goroutines.',
      'Creating temp files in the wrong directory for atomic renames — if the temp file is in /tmp but the target is on /data, os.Rename fails with "invalid cross-device link". Create the temp file in filepath.Dir(targetPath) so both are on the same filesystem.',
      'Not handling cleanup on error paths — if you create a temp file, then a later operation fails and you return the error without cleaning up, the temp file remains. Use a deferred cleanup function with a success flag, or defer the remove unconditionally.',
      'Using os.TempDir() and assuming it has enough space — the system temp directory might be on a small tmpfs partition (common in Docker containers where /tmp is limited to a few hundred MB). For large temp files, use a directory on the main filesystem.',
      'Passing an empty pattern to os.CreateTemp — while this works (it creates a file with just a random number as the name), it makes debugging much harder when you find mysterious temp files. Always provide a descriptive prefix.',
      'Not using t.TempDir() in tests — manually calling os.MkdirTemp in tests and deferring os.RemoveAll works but is more verbose and error-prone. t.TempDir() is simpler, automatic, and the idiomatic approach since Go 1.15.',
    ],
  },

  'embed-directive': {
    explanation: `Imagine shipping your entire web app -- HTML, CSS, JavaScript, SQL migrations, config defaults -- as a *single binary*. No Docker volumes, no "file not found" errors at 3am. That's what \`//go:embed\` gives you, and it's one of Go's most delightful features (since Go 1.16).

## How It Works

The \`//go:embed\` directive is a **compiler directive** (not just a comment!) that bakes files into your binary at compile time. It must sit directly above a package-level \`var\` declaration and supports three target types:

- **\`string\`** -- for a single text file
- **\`[]byte\`** -- for a single binary file (images, etc.)
- **\`embed.FS\`** -- for multiple files or entire directories

At runtime, the data lives in the binary's read-only segment. Zero file I/O. Zero external dependencies.

## Single Files: Dead Simple

\`\`\`
//go:embed version.txt
var version string

//go:embed logo.png
var logo []byte
\`\`\`

That's it. \`version\` contains the file text, \`logo\` contains the raw bytes. Done.

## Multiple Files: \`embed.FS\`

For directories and glob patterns, \`embed.FS\` is your friend:

\`\`\`
//go:embed templates/*
var templateFS embed.FS

//go:embed static
var staticFS embed.FS
\`\`\`

The magic is that **\`embed.FS\` implements \`fs.FS\`**, which means it plugs directly into the standard library: \`template.ParseFS\`, \`fs.WalkDir\`, \`http.FileServer(http.FS(...))\`, and more. Everything just works.

## Pattern Rules

- Specific files: \`//go:embed config.yaml\`
- Globs: \`//go:embed *.sql\`
- Directories: \`//go:embed static\` (recursively includes everything)
- Files starting with \`.\` or \`_\` are **excluded by default**. Use the \`all:\` prefix to include them: \`//go:embed all:static\`
- \`**\` is *not* supported (just use the directory name for recursive embedding)

> You can stack multiple \`//go:embed\` directives on the same variable to combine patterns from different paths. Pretty neat.

## Important Constraints

A few rules to keep in mind:

- The directive **only works at package level** -- no embedding inside functions
- Paths must be **relative and within the package directory** -- no \`..\` escapes
- The embedded filesystem is **read-only** -- you can't modify embedded files at runtime
- Paths inside \`embed.FS\` always use **forward slashes**, even on Windows

## The Blank Import Gotcha

When using \`//go:embed\` with \`string\` or \`[]byte\`, you need \`import _ "embed"\`. Without it, the compiler silently ignores the directive and you get empty values at runtime. When using \`embed.FS\`, the import is used directly so no blank import is needed.`,

    realWorld: [
      {
        title: 'Single-binary web application',
        description: 'Production web applications embed their entire frontend (HTML, CSS, JavaScript, images) into the Go binary using embed.FS with http.FileServer. The deployment is a single binary that serves its own static assets — no separate nginx, no file copying, no "assets not found" errors. This is common in internal tools, admin dashboards, and microservices with a web UI. In development, you can conditionally use os.DirFS to serve from disk for hot-reloading.',
      },
      {
        title: 'Database migration management',
        description: 'Database migration tools embed SQL migration files (migrations/*.sql) into the binary. At startup, the application reads the embedded migration files, determines which have not been applied, and runs them against the database. This eliminates the need to ship migration files alongside the binary and prevents version mismatches where the binary expects migrations that are not present on the deployment target.',
      },
      {
        title: 'Default configuration and templates',
        description: 'CLI tools and services embed default configuration files, email templates, report templates, and help text. The application uses the embedded defaults when no external file is provided, and loads from disk when the user supplies a custom path. This provides sensible defaults without requiring a separate installation step to copy template files to the right location.',
      },
    ],

    patterns: [
      {
        name: 'Embedding a single file as string or []byte',
        code: `package main\n\nimport (\n    _ "embed"\n    "fmt"\n)\n\n//go:embed version.txt\nvar version string\n\n//go:embed logo.png\nvar logo []byte\n\nfunc main() {\n    fmt.Printf("Version: %s\\n", version)\n    fmt.Printf("Logo size: %d bytes\\n", len(logo))\n}`,
        description: 'The simplest embed usage. A string variable gets the file contents as text (without trailing newline handling — it preserves the file exactly). A []byte variable gets the raw bytes. The import of _ "embed" is required when using //go:embed with string or []byte (but not when using embed.FS).',
      },
      {
        name: 'Embedding a directory with embed.FS',
        code: `package main\n\nimport (\n    "embed"\n    "fmt"\n    "io/fs"\n)\n\n//go:embed templates\nvar templateFS embed.FS\n\nfunc main() {\n    // List embedded files\n    fs.WalkDir(templateFS, ".", func(path string, d fs.DirEntry, err error) error {\n        if err != nil {\n            return err\n        }\n        if !d.IsDir() {\n            fmt.Println("Embedded:", path)\n        }\n        return nil\n    })\n\n    // Read a specific file\n    data, err := templateFS.ReadFile("templates/index.html")\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n    fmt.Printf("Template size: %d bytes\\n", len(data))\n}`,
        description: 'embed.FS holds an entire directory tree. It implements fs.FS, so you can use fs.WalkDir to enumerate files. ReadFile reads individual files by path. Paths always use forward slashes, even on Windows. The directory name is part of the path ("templates/index.html", not "index.html").',
      },
      {
        name: 'Serving embedded static files with http.FileServer',
        code: `package main\n\nimport (\n    "embed"\n    "io/fs"\n    "log"\n    "net/http"\n)\n\n//go:embed static\nvar staticFS embed.FS\n\nfunc main() {\n    // Sub to strip the "static" prefix from paths\n    subFS, err := fs.Sub(staticFS, "static")\n    if err != nil {\n        log.Fatal(err)\n    }\n\n    // Serve embedded files at /static/\n    http.Handle("/static/",\n        http.StripPrefix("/static/",\n            http.FileServer(http.FS(subFS))))\n\n    http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {\n        w.Write([]byte("Welcome! Static assets at /static/"))\n    })\n\n    log.Println("Server starting on :8080")\n    log.Fatal(http.ListenAndServe(":8080", nil))\n}`,
        description: 'http.FS adapts an fs.FS to http.FileSystem, enabling http.FileServer to serve embedded files. fs.Sub strips a directory prefix so embedded paths match URL paths. A request to /static/style.css serves the file embedded from static/style.css.',
      },
      {
        name: 'Embedded templates with html/template',
        code: `package main\n\nimport (\n    "embed"\n    "html/template"\n    "log"\n    "net/http"\n)\n\n//go:embed templates/*.html\nvar templateFS embed.FS\n\nvar templates = template.Must(\n    template.ParseFS(templateFS, "templates/*.html"))\n\nfunc main() {\n    http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {\n        data := struct {\n            Title string\n            Items []string\n        }{\n            Title: "My App",\n            Items: []string{"Alpha", "Beta", "Gamma"},\n        }\n        err := templates.ExecuteTemplate(w, "index.html", data)\n        if err != nil {\n            http.Error(w, err.Error(), 500)\n        }\n    })\n\n    log.Println("Server starting on :8080")\n    log.Fatal(http.ListenAndServe(":8080", nil))\n}`,
        description: 'template.ParseFS parses HTML templates directly from an embed.FS. Templates are compiled into the binary and parsed at startup. This is the standard pattern for server-side rendered Go web applications. The template.Must wrapper panics if parsing fails, catching template syntax errors at startup rather than at request time.',
      },
      {
        name: 'Embedding SQL migrations',
        code: `package main\n\nimport (\n    "embed"\n    "fmt"\n    "io/fs"\n    "sort"\n    "strings"\n)\n\n//go:embed migrations/*.sql\nvar migrationsFS embed.FS\n\nfunc getMigrations() ([]string, error) {\n    entries, err := fs.ReadDir(migrationsFS, "migrations")\n    if err != nil {\n        return nil, err\n    }\n\n    var names []string\n    for _, e := range entries {\n        if strings.HasSuffix(e.Name(), ".sql") {\n            names = append(names, e.Name())\n        }\n    }\n    sort.Strings(names)\n    return names, nil\n}\n\nfunc main() {\n    migrations, err := getMigrations()\n    if err != nil {\n        fmt.Println("Error:", err)\n        return\n    }\n\n    for _, name := range migrations {\n        data, err := migrationsFS.ReadFile("migrations/" + name)\n        if err != nil {\n            fmt.Printf("Error reading %s: %v\\n", name, err)\n            continue\n        }\n        fmt.Printf("Migration %s (%d bytes)\\n", name, len(data))\n        // Execute: db.Exec(string(data))\n    }\n}`,
        description: 'SQL migration files embedded in the binary are always in sync with the code. The migration runner lists files with fs.ReadDir, sorts them (naming convention like 001_create_users.sql ensures order), and executes each against the database. No file path configuration or deployment coordination needed.',
      },
    ],

    bestPractices: [
      'Use embed.FS for multiple files and directories, string for single text files, and []byte for single binary files. Do not use embed.FS for a single file when string or []byte is simpler and provides direct access to the content.',
      'Use fs.Sub to strip directory prefixes when serving embedded files over HTTP. Without Sub, the URL path must include the embedded directory name (e.g., /templates/index.html instead of /index.html), which leaks internal directory structure into the public URL.',
      'Import _ "embed" when using //go:embed with string or []byte variables. The embed package must be imported for the directive to work, but since you do not reference embed.FS, the blank import is required. When using embed.FS, the import is used directly and the blank import is not needed.',
      'Use template.ParseFS at startup (in init or main) and store the parsed templates. Parsing templates on every request is wasteful. template.Must wraps ParseFS and panics on error, catching template bugs at startup.',
      'Name embedded migration files with numeric prefixes (001_, 002_) to ensure deterministic ordering. fs.ReadDir returns entries sorted by name, and numeric prefixes guarantee the correct migration sequence.',
      'Consider binary size impact when embedding large assets. Every embedded file increases the binary size by its full file size. A binary embedding 50MB of assets becomes a 50MB+ binary. For very large assets, consider serving them from a CDN or object storage instead.',
      'Use the "all:" prefix in embed patterns when you need to include files starting with . or _. By default, these files are excluded. //go:embed all:static includes .htaccess, .gitkeep, and _redirects files.',
      'Test embedded content in unit tests by reading from the embed.FS and verifying expected files are present. This catches situations where files are accidentally excluded by gitignore or build tooling.',
      'For development/production flexibility, use a build tag or flag to switch between embed.FS (production, single binary) and os.DirFS (development, live reload from disk). This gives you fast iteration in development and self-contained deployment in production.',
    ],

    mistakes: [
      'Placing //go:embed inside a function — the directive must appear at package level, directly above a var declaration. Embedding into local variables is not supported by the compiler and produces a build error.',
      'Using .. paths in //go:embed — the directive cannot reference files outside the package directory. //go:embed ../shared/config.yaml fails at compile time. If you need files from another directory, restructure your package layout or copy the files.',
      'Forgetting the _ "embed" import for string/[]byte embeds — the compiler silently ignores the //go:embed directive without the embed package import, resulting in zero-value variables (empty string, nil slice) at runtime with no compile error.',
      'Not using fs.Sub when serving with http.FileServer — without Sub, a file at static/style.css is served at /static/style.css (including the embed directory name in the URL). This is usually not the desired URL structure.',
      'Expecting embed.FS to be writable — embed.FS is read-only. There is no way to modify embedded files at runtime. If you need to modify the data, read it into memory and work with the copy.',
      'Embedding unnecessarily large files — embedding a 100MB dataset or video file makes the binary 100MB larger and slows build times. Embed only files that need to travel with the binary (templates, migrations, small assets). Large files should be downloaded at runtime or stored externally.',
      'Not handling the directory prefix in embed.FS paths — when you embed a directory with //go:embed static, files are accessed as "static/file.txt" not "file.txt". This is a common source of "file not found" errors when reading from embed.FS.',
      'Using //go:embed with a variable that has an initializer — you cannot combine //go:embed with var x = value. The variable must be declared without initialization: var x string, not var x string = "default". The embed directive provides the value.',
      'Assuming //go:embed patterns support ** — unlike many glob implementations, Go embed patterns do not support ** for recursive matching. Use a directory name (//go:embed static) to recursively include all files in that directory instead.',
    ],
  },
};
