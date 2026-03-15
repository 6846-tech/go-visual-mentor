/**
 * Visualization Registry — Maps topic interactive IDs to React components.
 *
 * HOW THIS WORKS:
 *   Each topic in topics.js has an `interactive` field (e.g., "goroutine", "slice").
 *   This registry maps those keys to lazy-loaded React components.
 *
 * HOW TO ADD A NEW VISUALIZATION:
 *   1. Create a new file in the appropriate category folder (e.g., concurrency/GoroutineViz.jsx)
 *   2. Export a default component that accepts { color } as props
 *   3. Add a lazy import and registry entry below
 *   4. The component will automatically be loaded when the user selects that topic
 *
 * COMPONENT CONTRACT:
 *   Every visualization component receives:
 *     - color: string (the category accent color, e.g., "#9B59B6")
 *   And should:
 *     - Be self-contained with its own state
 *     - Clean up timers/intervals in useEffect returns
 *     - Use design tokens from @/styles/tokens for consistent styling
 *     - Be interactive (clickable, animated, or explorable — never static)
 *
 * CODE SPLITTING:
 *   All components are lazy-loaded via React.lazy(). Each visualization is
 *   only fetched when the user navigates to that topic. The parent component
 *   (TopicView) wraps the render in <Suspense> with a loading fallback.
 */

import { lazy } from 'react';

// ─── Basics ───────────────────────────────────────────────────────
const HelloWorldViz = lazy(() => import('./basics/HelloWorldViz'));
const ValuesViz = lazy(() => import('./basics/ValuesViz'));
const VariablesViz = lazy(() => import('./basics/VariablesViz'));
const ConstantsViz = lazy(() => import('./basics/ConstantsViz'));

// ─── Control Flow ─────────────────────────────────────────────────
const ForLoopViz = lazy(() => import('./control-flow/ForLoopViz'));
const IfElseViz = lazy(() => import('./control-flow/IfElseViz'));
const SwitchViz = lazy(() => import('./control-flow/SwitchViz'));

// ─── Data Structures ──────────────────────────────────────────────
const SliceViz = lazy(() => import('./data-structures/SliceViz'));
const MapViz = lazy(() => import('./data-structures/MapViz'));
const StructViz = lazy(() => import('./data-structures/StructViz'));
const ArrayViz = lazy(() => import('./data-structures/ArrayViz'));
const StructEmbeddingViz = lazy(() => import('./data-structures/StructEmbeddingViz'));
const EnumViz = lazy(() => import('./data-structures/EnumViz'));
const GenericsViz = lazy(() => import('./data-structures/GenericsViz'));

// ─── Functions ────────────────────────────────────────────────────
const ClosureViz = lazy(() => import('./functions/ClosureViz'));
const RecursionViz = lazy(() => import('./functions/RecursionViz'));
const InterfaceViz = lazy(() => import('./functions/InterfaceViz'));
const MethodsViz = lazy(() => import('./functions/MethodsViz'));
const FunctionViz = lazy(() => import('./functions/FunctionViz'));
const MultiReturnViz = lazy(() => import('./functions/MultiReturnViz'));
const VariadicViz = lazy(() => import('./functions/VariadicViz'));
const RangeViz = lazy(() => import('./functions/RangeViz'));
const IteratorViz = lazy(() => import('./functions/IteratorViz'));

// ─── Pointers & Strings ──────────────────────────────────────────
const PointerViz = lazy(() => import('./pointers-strings/PointerViz'));
const RunesViz = lazy(() => import('./pointers-strings/RunesViz'));

// ─── Concurrency ──────────────────────────────────────────────────
const GoroutineViz = lazy(() => import('./concurrency/GoroutineViz'));
const ChannelViz = lazy(() => import('./concurrency/ChannelViz'));
const BufferedChannelViz = lazy(() => import('./concurrency/BufferedChannelViz'));
const SelectViz = lazy(() => import('./concurrency/SelectViz'));
const WorkerPoolViz = lazy(() => import('./concurrency/WorkerPoolViz'));
const ChannelSyncViz = lazy(() => import('./concurrency/ChannelSyncViz'));
const WaitGroupViz = lazy(() => import('./concurrency/WaitGroupViz'));
const MutexViz = lazy(() => import('./concurrency/MutexViz'));
const ChannelDirectionViz = lazy(() => import('./concurrency/ChannelDirectionViz'));
const TimeoutViz = lazy(() => import('./concurrency/TimeoutViz'));
const NonBlockingViz = lazy(() => import('./concurrency/NonBlockingViz'));
const ClosingChannelViz = lazy(() => import('./concurrency/ClosingChannelViz'));
const RangeChannelViz = lazy(() => import('./concurrency/RangeChannelViz'));
const TimerViz = lazy(() => import('./concurrency/TimerViz'));
const TickerViz = lazy(() => import('./concurrency/TickerViz'));
const RateLimitingViz = lazy(() => import('./concurrency/RateLimitingViz'));
const AtomicViz = lazy(() => import('./concurrency/AtomicViz'));
const StatefulGoroutineViz = lazy(() => import('./concurrency/StatefulGoroutineViz'));

// ─── Error Handling ───────────────────────────────────────────────
const DeferViz = lazy(() => import('./error-handling/DeferViz'));
const ErrorViz = lazy(() => import('./error-handling/ErrorViz'));
const CustomErrorViz = lazy(() => import('./error-handling/CustomErrorViz'));
const PanicViz = lazy(() => import('./error-handling/PanicViz'));
const RecoverViz = lazy(() => import('./error-handling/RecoverViz'));

// ─── Strings & Data ──────────────────────────────────────────────
const StringFuncsViz = lazy(() => import('./strings-data/StringFuncsViz'));
const StringFormatViz = lazy(() => import('./strings-data/StringFormatViz'));
const TemplateViz = lazy(() => import('./strings-data/TemplateViz'));
const RegexViz = lazy(() => import('./strings-data/RegexViz'));
const JsonViz = lazy(() => import('./strings-data/JsonViz'));
const XmlViz = lazy(() => import('./strings-data/XmlViz'));
const SortingViz = lazy(() => import('./strings-data/SortingViz'));
const SortingFuncViz = lazy(() => import('./strings-data/SortingFuncViz'));

// ─── Time & Numbers ──────────────────────────────────────────────
const TimeBasicViz = lazy(() => import('./time-numbers/TimeBasicViz'));
const EpochViz = lazy(() => import('./time-numbers/EpochViz'));
const TimeFormatViz = lazy(() => import('./time-numbers/TimeFormatViz'));
const RandomViz = lazy(() => import('./time-numbers/RandomViz'));
const NumParseViz = lazy(() => import('./time-numbers/NumParseViz'));
const UrlParseViz = lazy(() => import('./time-numbers/UrlParseViz'));
const Sha256Viz = lazy(() => import('./time-numbers/Sha256Viz'));
const Base64Viz = lazy(() => import('./time-numbers/Base64Viz'));

// ─── File I/O ─────────────────────────────────────────────────────
const ReadFileViz = lazy(() => import('./file-io/ReadFileViz'));
const WriteFileViz = lazy(() => import('./file-io/WriteFileViz'));
const LineFilterViz = lazy(() => import('./file-io/LineFilterViz'));
const FilePathViz = lazy(() => import('./file-io/FilePathViz'));
const DirectoryViz = lazy(() => import('./file-io/DirectoryViz'));
const TempFileViz = lazy(() => import('./file-io/TempFileViz'));
const EmbedViz = lazy(() => import('./file-io/EmbedViz'));

// ─── System & Net ─────────────────────────────────────────────────
const ContextViz = lazy(() => import('./system-net/ContextViz'));
const TestingViz = lazy(() => import('./system-net/TestingViz'));
const CliArgsViz = lazy(() => import('./system-net/CliArgsViz'));
const CliFlagsViz = lazy(() => import('./system-net/CliFlagsViz'));
const CliSubcmdViz = lazy(() => import('./system-net/CliSubcmdViz'));
const EnvVarsViz = lazy(() => import('./system-net/EnvVarsViz'));
const LoggingViz = lazy(() => import('./system-net/LoggingViz'));
const HttpClientViz = lazy(() => import('./system-net/HttpClientViz'));
const HttpServerViz = lazy(() => import('./system-net/HttpServerViz'));
const TcpServerViz = lazy(() => import('./system-net/TcpServerViz'));
const SpawnViz = lazy(() => import('./system-net/SpawnViz'));
const ExecProcessViz = lazy(() => import('./system-net/ExecProcessViz'));
const SignalsViz = lazy(() => import('./system-net/SignalsViz'));
const ExitViz = lazy(() => import('./system-net/ExitViz'));

// ─── Registry map: interactive key → lazy component ─────────────
const VISUALIZATION_REGISTRY = {
  // Basics
  flow: HelloWorldViz,
  values: ValuesViz,
  variables: VariablesViz,
  constants: ConstantsViz,

  // Control Flow
  forLoop: ForLoopViz,
  ifElse: IfElseViz,
  switch: SwitchViz,

  // Data Structures
  slice: SliceViz,
  map: MapViz,
  struct: StructViz,
  array: ArrayViz,
  embedding: StructEmbeddingViz,
  enum: EnumViz,
  generics: GenericsViz,

  // Functions
  closure: ClosureViz,
  recursion: RecursionViz,
  interface: InterfaceViz,
  methods: MethodsViz,
  function: FunctionViz,
  multiReturn: MultiReturnViz,
  variadic: VariadicViz,
  range: RangeViz,
  iterator: IteratorViz,

  // Pointers & Strings
  pointer: PointerViz,
  runes: RunesViz,

  // Concurrency
  goroutine: GoroutineViz,
  channel: ChannelViz,
  bufferedChannel: BufferedChannelViz,
  selectStmt: SelectViz,
  workerPool: WorkerPoolViz,
  channelSync: ChannelSyncViz,
  waitgroup: WaitGroupViz,
  mutex: MutexViz,
  channelDirection: ChannelDirectionViz,
  timeout: TimeoutViz,
  nonBlocking: NonBlockingViz,
  closingChannel: ClosingChannelViz,
  rangeChannel: RangeChannelViz,
  timer: TimerViz,
  ticker: TickerViz,
  rateLimiting: RateLimitingViz,
  atomic: AtomicViz,
  statefulGoroutine: StatefulGoroutineViz,

  // Error Handling
  deferStmt: DeferViz,
  errors: ErrorViz,
  customError: CustomErrorViz,
  panic: PanicViz,
  recover: RecoverViz,

  // Strings & Data
  stringFuncs: StringFuncsViz,
  stringFormat: StringFormatViz,
  template: TemplateViz,
  regex: RegexViz,
  json: JsonViz,
  xml: XmlViz,
  sorting: SortingViz,
  sortingFunc: SortingFuncViz,

  // Time & Numbers
  timeBasic: TimeBasicViz,
  epoch: EpochViz,
  timeFormat: TimeFormatViz,
  random: RandomViz,
  numParse: NumParseViz,
  urlParse: UrlParseViz,
  sha256: Sha256Viz,
  base64: Base64Viz,

  // File I/O
  readFile: ReadFileViz,
  writeFile: WriteFileViz,
  lineFilter: LineFilterViz,
  filePath: FilePathViz,
  directory: DirectoryViz,
  tempFile: TempFileViz,
  embed: EmbedViz,

  // System & Net
  context: ContextViz,
  testing: TestingViz,
  cliArgs: CliArgsViz,
  cliFlags: CliFlagsViz,
  cliSubcmd: CliSubcmdViz,
  envVars: EnvVarsViz,
  logging: LoggingViz,
  httpClient: HttpClientViz,
  httpServer: HttpServerViz,
  tcpServer: TcpServerViz,
  spawn: SpawnViz,
  execProcess: ExecProcessViz,
  signals: SignalsViz,
  exit: ExitViz,
};

/**
 * Get the visualization component for a topic's interactive key.
 * Returns null if no visualization is registered yet.
 */
export function getVisualization(interactiveKey) {
  return VISUALIZATION_REGISTRY[interactiveKey] || null;
}

export default VISUALIZATION_REGISTRY;
