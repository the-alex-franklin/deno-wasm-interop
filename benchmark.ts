import init, { mat_mul } from "./pkg/matrix_mul.js";

const N = 512;

function randomMatrix(n: number): Float64Array {
  const m = new Float64Array(n * n);
  for (let i = 0; i < m.length; i++) m[i] = Math.random();
  return m;
}

function matMulJS(a: Float64Array, b: Float64Array, n: number): Float64Array {
  const c = new Float64Array(n * n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let sum = 0;
      for (let k = 0; k < n; k++) {
        sum += a[i * n + k] * b[k * n + j];
      }
      c[i * n + j] = sum;
    }
  }
  return c;
}

const wasmBytes = await Deno.readFile("./pkg/matrix_mul_bg.wasm");
await init({ module_or_path: wasmBytes });

const A = randomMatrix(N);
const B = randomMatrix(N);

// Warm up
matMulJS(A, B, N);
mat_mul(A, B, N);

const jsStart = performance.now();
matMulJS(A, B, N);
const jsTime = performance.now() - jsStart;

const wasmStart = performance.now();
mat_mul(A, B, N);
const wasmTime = performance.now() - wasmStart;

console.log(`JS:   ${jsTime.toFixed(2)}ms`);
console.log(`WASM: ${wasmTime.toFixed(2)}ms`);
console.log(`WASM is ${(jsTime / wasmTime).toFixed(2)}x as fast as JS for this operation`);
