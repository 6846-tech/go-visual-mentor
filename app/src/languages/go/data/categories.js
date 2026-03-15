/**
 * Go Language — Category Definitions
 *
 * Each category groups related Go topics for sidebar navigation.
 * The `ids` array references keys in the topics data files.
 *
 * TO ADD A NEW CATEGORY:
 *   1. Add entry here with unique ids
 *   2. Create topic entries in the relevant topics/*.js file
 *   3. Create visualization components in visualizations/<category>/
 *   4. Register visualizations in visualizations/registry.js
 */

const CATEGORIES = [
  {
    name: 'Basics',
    icon: '◆',
    color: '#00ADD8',
    section: 'fundamentals',
    ids: ['hello-world', 'values', 'variables', 'constants'],
  },
  {
    name: 'Control Flow',
    icon: '◇',
    color: '#B82D58',
    section: 'fundamentals',
    ids: ['for', 'if-else', 'switch'],
  },
  {
    name: 'Data Structures',
    icon: '▣',
    color: '#4EA88A',
    section: 'fundamentals',
    ids: ['arrays', 'slices', 'maps', 'structs', 'struct-embedding', 'enums', 'generics'],
  },
  {
    name: 'Functions',
    icon: '⬡',
    color: '#D4902A',
    section: 'fundamentals',
    ids: [
      'functions', 'multiple-return-values', 'variadic-functions', 'closures',
      'recursion', 'range-over-built-in-types', 'range-over-iterators',
      'methods', 'interfaces',
    ],
  },
  {
    name: 'Pointers & Strings',
    icon: '◈',
    color: '#C46D1E',
    section: 'fundamentals',
    ids: ['pointers', 'strings-and-runes'],
  },
  {
    name: 'Concurrency',
    icon: '⚡',
    color: '#8550A3',
    section: 'advanced',
    ids: [
      'goroutines', 'channels', 'channel-buffering', 'channel-synchronization',
      'channel-directions', 'select', 'timeouts', 'non-blocking-channel-operations',
      'closing-channels', 'range-over-channels', 'timers', 'tickers',
      'worker-pools', 'waitgroups', 'rate-limiting', 'atomic-counters',
      'mutexes', 'stateful-goroutines',
    ],
  },
  {
    name: 'Error Handling',
    icon: '⚠',
    color: '#C94235',
    section: 'advanced',
    ids: ['errors', 'custom-errors', 'panic', 'defer', 'recover'],
  },
  {
    name: 'Strings & Data',
    icon: '◉',
    color: '#2D82B7',
    section: 'advanced',
    ids: [
      'string-functions', 'string-formatting', 'text-templates',
      'regular-expressions', 'json', 'xml', 'sorting', 'sorting-by-functions',
    ],
  },
  {
    name: 'Time & Numbers',
    icon: '◎',
    color: '#179E85',
    section: 'advanced',
    ids: [
      'time', 'epoch', 'time-formatting-parsing', 'random-numbers',
      'number-parsing', 'url-parsing', 'sha256-hashes', 'base64-encoding',
    ],
  },
  {
    name: 'File I/O',
    icon: '◻',
    color: '#C73A7D',
    section: 'advanced',
    ids: [
      'reading-files', 'writing-files', 'line-filters', 'file-paths',
      'directories', 'temporary-files-and-directories', 'embed-directive',
    ],
  },
  {
    name: 'System & Net',
    icon: '◈',
    color: '#5B4EC4',
    section: 'advanced',
    ids: [
      'testing-and-benchmarking', 'command-line-arguments', 'command-line-flags',
      'command-line-subcommands', 'environment-variables', 'logging',
      'http-client', 'http-server', 'tcp-server', 'context',
      'spawning-processes', 'execing-processes', 'signals', 'exit',
    ],
  },
];

export default CATEGORIES;
