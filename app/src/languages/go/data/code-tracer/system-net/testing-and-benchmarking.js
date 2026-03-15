// Code tracer data for: Testing & Benchmarking (System & Net)
// Interactive step-through execution trace

export const steps = [
  { id: 'comment', label: '// intutils_test.go', desc: 'Test files in Go must end with _test.go. The Go test tool automatically discovers and runs them.', icon: '📄', output: null },
  { id: 'package', label: 'package main', desc: 'Test files belong to the same package as the code they test, giving them access to unexported identifiers.', icon: '📦', output: null },
  { id: 'import', label: 'import "testing"', desc: 'The "testing" package provides the testing infrastructure -- T for tests, B for benchmarks.', icon: '📥', output: null },
  { id: 'intmin', label: 'func IntMin(a, b int) int', desc: 'The function under test. Returns the smaller of two integers using a simple comparison.', icon: '🔧', output: null },
  { id: 'testfunc', label: 'func TestIntMinBasic(t *testing.T)', desc: 'Test functions MUST start with "Test" and take *testing.T. The test runner finds them by this naming convention.', icon: '🧪', output: null },
  { id: 'callmin', label: 'ans := IntMin(2, -2)', desc: 'Calls IntMin with test inputs. We expect -2 to be returned since it is the smaller value.', icon: '📞', output: null },
  { id: 'check', label: 'if ans != -2 { t.Errorf(...) }', desc: 'Checks the result. t.Errorf marks the test as failed but continues execution (unlike t.Fatalf which stops).', icon: '✔️', output: null },
  { id: 'benchfunc', label: 'func BenchmarkIntMin(b *testing.B)', desc: 'Benchmark functions start with "Benchmark" and take *testing.B. Run with: go test -bench=.', icon: '⏱️', output: null },
  { id: 'benchloop', label: 'for i := 0; i < b.N; i++', desc: 'b.N is automatically adjusted by the test framework. It increases until the benchmark runs long enough for stable timing.', icon: '🔄', output: null },
  { id: 'benchcall', label: 'IntMin(1, 2)', desc: 'The function is called b.N times. The framework measures total time and reports ns/op (nanoseconds per operation).', icon: '📊', output: null },
  { id: 'exit', label: 'tests complete', desc: 'go test reports PASS/FAIL. Benchmarks report iterations and ns/op. Use -v for verbose output.', icon: '✅', output: null },
];

export const codeLines = [
  { text: '// intutils_test.go', stepIdx: 0 },
  { text: 'package main', stepIdx: 1 },
  { text: '', stepIdx: -1 },
  { text: 'import "testing"', stepIdx: 2 },
  { text: '', stepIdx: -1 },
  { text: 'func IntMin(a, b int) int {', stepIdx: 3 },
  { text: '    if a < b { return a }', stepIdx: 3 },
  { text: '    return b', stepIdx: 3 },
  { text: '}', stepIdx: 3 },
  { text: '', stepIdx: -1 },
  { text: 'func TestIntMinBasic(t *testing.T) {', stepIdx: 4 },
  { text: '    ans := IntMin(2, -2)', stepIdx: 5 },
  { text: '    if ans != -2 {', stepIdx: 6 },
  { text: '        t.Errorf("IntMin(2,-2) = %d; want -2", ans)', stepIdx: 6 },
  { text: '    }', stepIdx: 6 },
  { text: '}', stepIdx: 4 },
  { text: '', stepIdx: -1 },
  { text: 'func BenchmarkIntMin(b *testing.B) {', stepIdx: 7 },
  { text: '    for i := 0; i < b.N; i++ {', stepIdx: 8 },
  { text: '        IntMin(1, 2)', stepIdx: 9 },
  { text: '    }', stepIdx: 8 },
  { text: '}', stepIdx: 7 },
];
