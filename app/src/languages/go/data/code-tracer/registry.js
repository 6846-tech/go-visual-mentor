/**
 * Code Tracer Registry — Maps topic IDs to their step-through tracer data.
 *
 * Each entry returns { steps, codeLines } for the CodeTracer component.
 * Data is lazily imported to keep the initial bundle small.
 *
 * TO ADD A NEW TRACER:
 *   1. Create a file in the appropriate category folder (e.g., basics/hello-world.js)
 *   2. Export { steps, codeLines } from that file
 *   3. Add a lazy import entry here
 */

const tracerRegistry = {
  // ── Basics ──
  'hello-world': () => import('./basics/hello-world.js'),
  'values': () => import('./basics/values.js'),
  'variables': () => import('./basics/variables.js'),
  'constants': () => import('./basics/constants.js'),

  // ── Control Flow ──
  'for': () => import('./control-flow/for.js'),
  'if-else': () => import('./control-flow/if-else.js'),
  'switch': () => import('./control-flow/switch.js'),

  // ── Data Structures ──
  'arrays': () => import('./data-structures/arrays.js'),
  'slices': () => import('./data-structures/slices.js'),
  'maps': () => import('./data-structures/maps.js'),
  'structs': () => import('./data-structures/structs.js'),
  'struct-embedding': () => import('./data-structures/struct-embedding.js'),
  'enums': () => import('./data-structures/enums.js'),
  'generics': () => import('./data-structures/generics.js'),

  // ── Functions ──
  'functions': () => import('./functions/functions.js'),
  'multiple-return-values': () => import('./functions/multiple-return-values.js'),
  'variadic-functions': () => import('./functions/variadic-functions.js'),
  'closures': () => import('./functions/closures.js'),
  'recursion': () => import('./functions/recursion.js'),
  'range-over-built-in-types': () => import('./functions/range-over-built-in-types.js'),
  'range-over-iterators': () => import('./functions/range-over-iterators.js'),
  'methods': () => import('./functions/methods.js'),
  'interfaces': () => import('./functions/interfaces.js'),

  // ── Pointers & Strings ──
  'pointers': () => import('./pointers-strings/pointers.js'),
  'strings-and-runes': () => import('./pointers-strings/strings-and-runes.js'),

  // ── Concurrency ──
  'goroutines': () => import('./concurrency/goroutines.js'),
  'channels': () => import('./concurrency/channels.js'),
  'channel-buffering': () => import('./concurrency/channel-buffering.js'),
  'channel-synchronization': () => import('./concurrency/channel-synchronization.js'),
  'channel-directions': () => import('./concurrency/channel-directions.js'),
  'select': () => import('./concurrency/select.js'),
  'timeouts': () => import('./concurrency/timeouts.js'),
  'non-blocking-channel-operations': () => import('./concurrency/non-blocking-channel-operations.js'),
  'closing-channels': () => import('./concurrency/closing-channels.js'),
  'range-over-channels': () => import('./concurrency/range-over-channels.js'),
  'timers': () => import('./concurrency/timers.js'),
  'tickers': () => import('./concurrency/tickers.js'),
  'worker-pools': () => import('./concurrency/worker-pools.js'),
  'waitgroups': () => import('./concurrency/waitgroups.js'),
  'rate-limiting': () => import('./concurrency/rate-limiting.js'),
  'atomic-counters': () => import('./concurrency/atomic-counters.js'),
  'mutexes': () => import('./concurrency/mutexes.js'),
  'stateful-goroutines': () => import('./concurrency/stateful-goroutines.js'),

  // ── Error Handling ──
  'errors': () => import('./error-handling/errors.js'),
  'custom-errors': () => import('./error-handling/custom-errors.js'),
  'panic': () => import('./error-handling/panic.js'),
  'defer': () => import('./error-handling/defer.js'),
  'recover': () => import('./error-handling/recover.js'),

  // ── Strings & Data ──
  'string-functions': () => import('./strings-data/string-functions.js'),
  'string-formatting': () => import('./strings-data/string-formatting.js'),
  'text-templates': () => import('./strings-data/text-templates.js'),
  'regular-expressions': () => import('./strings-data/regular-expressions.js'),
  'json': () => import('./strings-data/json.js'),
  'xml': () => import('./strings-data/xml.js'),
  'sorting': () => import('./strings-data/sorting.js'),
  'sorting-by-functions': () => import('./strings-data/sorting-by-functions.js'),

  // ── Time & Numbers ──
  'time': () => import('./time-numbers/time.js'),
  'epoch': () => import('./time-numbers/epoch.js'),
  'time-formatting-parsing': () => import('./time-numbers/time-formatting-parsing.js'),
  'random-numbers': () => import('./time-numbers/random-numbers.js'),
  'number-parsing': () => import('./time-numbers/number-parsing.js'),
  'url-parsing': () => import('./time-numbers/url-parsing.js'),
  'sha256-hashes': () => import('./time-numbers/sha256-hashes.js'),
  'base64-encoding': () => import('./time-numbers/base64-encoding.js'),

  // ── File I/O ──
  'reading-files': () => import('./file-io/reading-files.js'),
  'writing-files': () => import('./file-io/writing-files.js'),
  'line-filters': () => import('./file-io/line-filters.js'),
  'file-paths': () => import('./file-io/file-paths.js'),
  'directories': () => import('./file-io/directories.js'),
  'temporary-files-and-directories': () => import('./file-io/temporary-files-and-directories.js'),
  'embed-directive': () => import('./file-io/embed-directive.js'),

  // ── System & Net ──
  'testing-and-benchmarking': () => import('./system-net/testing-and-benchmarking.js'),
  'command-line-arguments': () => import('./system-net/command-line-arguments.js'),
  'command-line-flags': () => import('./system-net/command-line-flags.js'),
  'command-line-subcommands': () => import('./system-net/command-line-subcommands.js'),
  'environment-variables': () => import('./system-net/environment-variables.js'),
  'logging': () => import('./system-net/logging.js'),
  'http-client': () => import('./system-net/http-client.js'),
  'http-server': () => import('./system-net/http-server.js'),
  'tcp-server': () => import('./system-net/tcp-server.js'),
  'context': () => import('./system-net/context.js'),
  'spawning-processes': () => import('./system-net/spawning-processes.js'),
  'execing-processes': () => import('./system-net/execing-processes.js'),
  'signals': () => import('./system-net/signals.js'),
  'exit': () => import('./system-net/exit.js'),
};

/**
 * Load tracer data for a given topic ID.
 * Returns { steps, codeLines } or null if no tracer exists.
 */
export async function getTracerData(topicId) {
  const loader = tracerRegistry[topicId];
  if (!loader) return null;
  try {
    const mod = await loader();
    return { steps: mod.steps, codeLines: mod.codeLines };
  } catch {
    return null;
  }
}

export default tracerRegistry;
