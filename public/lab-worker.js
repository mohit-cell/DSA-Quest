let ready;
onmessage = async ({ data }) => {
  try {
    if (!ready) {
      importScripts("/py/pyodide.js");
      ready = loadPyodide({ indexURL: "/py/" });
    }
    const py = await ready;
    postMessage({ start: true });
    const g = py.toPy({ payload: JSON.stringify(data.request) });
    try {
      postMessage(JSON.parse(py.runPython(data.script, { globals: g })));
    } finally {
      g.destroy();
    }
  } catch (e) {
    postMessage({ error: String(e) });
  }
};
