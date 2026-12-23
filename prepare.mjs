import { mkdirSync, copyFileSync, cpSync } from "node:fs";
mkdirSync("public/py", { recursive: true });
for (const f of [
  "pyodide.js",
  "pyodide.asm.js",
  "pyodide.asm.wasm",
  "pyodide-lock.json",
  "python_stdlib.zip",
])
  copyFileSync("node_modules/pyodide/" + f, "public/py/" + f);
cpSync("node_modules/monaco-editor/min/vs", "public/vs", { recursive: true });
