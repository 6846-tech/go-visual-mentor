/**
 * Content Registry — Lazy-loads category content files on demand.
 *
 * Content is NOT bundled in the main chunk. Each category file is loaded
 * only when the user views a topic in that category's Deep Dive tab.
 *
 * Usage:
 *   import { getContent } from './content';
 *   const content = await getContent('goroutines'); // returns content object or null
 */

// Map topic IDs to their category module loader
const CATEGORY_LOADERS = {
  'hello-world': () => import('./basics'),
  'values': () => import('./basics'),
  'variables': () => import('./basics'),
  'constants': () => import('./basics'),

  'for': () => import('./control-flow'),
  'if-else': () => import('./control-flow'),
  'switch': () => import('./control-flow'),

  'arrays': () => import('./data-structures'),
  'slices': () => import('./data-structures'),
  'maps': () => import('./data-structures'),
  'structs': () => import('./data-structures'),
  'struct-embedding': () => import('./data-structures'),
  'enums': () => import('./data-structures'),
  'generics': () => import('./data-structures'),

  'functions': () => import('./functions'),
  'multiple-return-values': () => import('./functions'),
  'variadic-functions': () => import('./functions'),
  'closures': () => import('./functions'),
  'recursion': () => import('./functions'),
  'range-over-built-in-types': () => import('./functions'),
  'range-over-iterators': () => import('./functions'),
  'methods': () => import('./functions'),
  'interfaces': () => import('./functions'),

  'pointers': () => import('./pointers-strings'),
  'strings-and-runes': () => import('./pointers-strings'),

  'goroutines': () => import('./concurrency'),
  'channels': () => import('./concurrency'),
  'channel-buffering': () => import('./concurrency'),
  'channel-synchronization': () => import('./concurrency'),
  'channel-directions': () => import('./concurrency'),
  'select': () => import('./concurrency'),
  'timeouts': () => import('./concurrency'),
  'non-blocking-channel-operations': () => import('./concurrency'),
  'closing-channels': () => import('./concurrency'),
  'range-over-channels': () => import('./concurrency'),
  'timers': () => import('./concurrency'),
  'tickers': () => import('./concurrency'),
  'worker-pools': () => import('./concurrency'),
  'waitgroups': () => import('./concurrency'),
  'rate-limiting': () => import('./concurrency'),
  'atomic-counters': () => import('./concurrency'),
  'mutexes': () => import('./concurrency'),
  'stateful-goroutines': () => import('./concurrency'),

  'errors': () => import('./error-handling'),
  'custom-errors': () => import('./error-handling'),
  'panic': () => import('./error-handling'),
  'defer': () => import('./error-handling'),
  'recover': () => import('./error-handling'),

  'string-functions': () => import('./strings-data'),
  'string-formatting': () => import('./strings-data'),
  'text-templates': () => import('./strings-data'),
  'regular-expressions': () => import('./strings-data'),
  'json': () => import('./strings-data'),
  'xml': () => import('./strings-data'),
  'sorting': () => import('./strings-data'),
  'sorting-by-functions': () => import('./strings-data'),

  'time': () => import('./time-numbers'),
  'epoch': () => import('./time-numbers'),
  'time-formatting-parsing': () => import('./time-numbers'),
  'random-numbers': () => import('./time-numbers'),
  'number-parsing': () => import('./time-numbers'),
  'url-parsing': () => import('./time-numbers'),
  'sha256-hashes': () => import('./time-numbers'),
  'base64-encoding': () => import('./time-numbers'),

  'reading-files': () => import('./file-io'),
  'writing-files': () => import('./file-io'),
  'line-filters': () => import('./file-io'),
  'file-paths': () => import('./file-io'),
  'directories': () => import('./file-io'),
  'temporary-files-and-directories': () => import('./file-io'),
  'embed-directive': () => import('./file-io'),

  'testing-and-benchmarking': () => import('./system-net'),
  'command-line-arguments': () => import('./system-net'),
  'command-line-flags': () => import('./system-net'),
  'command-line-subcommands': () => import('./system-net'),
  'environment-variables': () => import('./system-net'),
  'logging': () => import('./system-net'),
  'http-client': () => import('./system-net'),
  'http-server': () => import('./system-net'),
  'tcp-server': () => import('./system-net'),
  'context': () => import('./system-net'),
  'spawning-processes': () => import('./system-net'),
  'execing-processes': () => import('./system-net'),
  'signals': () => import('./system-net'),
  'exit': () => import('./system-net'),
};

// Cache loaded modules to avoid re-importing
const moduleCache = {};

/**
 * Get the deep dive content for a topic. Returns a Promise.
 * @param {string} topicId - kebab-case topic ID
 * @returns {Promise<object|null>} content object or null
 */
export async function getContent(topicId) {
  const loader = CATEGORY_LOADERS[topicId];
  if (!loader) return null;

  if (!moduleCache[topicId]) {
    const mod = await loader();
    // Cache all entries from this module (they share the same import)
    const data = mod.default || mod;
    Object.keys(data).forEach(key => {
      moduleCache[key] = data[key];
    });
  }

  return moduleCache[topicId] || null;
}
