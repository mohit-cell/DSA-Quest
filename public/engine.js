onmessage = async ({ data }) => {
  try {
    importScripts("/py/pyodide.js");
    let py = await loadPyodide({ indexURL: "/py/" });
    let source = await (await fetch("/judge.py")).text();
    postMessage({ start: true });
    py.globals.set("payload", JSON.stringify(data));
    postMessage(JSON.parse(py.runPython(source)));
  } catch (e) {
    postMessage({ status: "Runtime Error", output: String(e) });
  }
};
