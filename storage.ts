// Keep the original idb-keyval store and key so previous installations upgrade in place.
import { promisifyRequest } from "idb-keyval";
let connection: IDBDatabase;
let revision = 0;
export async function loadProgress() {
  const request = indexedDB.open("keyval-store");
  request.onupgradeneeded = () => request.result.createObjectStore("keyval");
  connection = await promisifyRequest(request);
  const store = connection.transaction("keyval").objectStore("keyval");
  const [existing, version] = await Promise.all([
    promisifyRequest(store.get("quest")),
    promisifyRequest(store.get("questRevision")),
  ]);
  revision = version ?? 0;
  return existing;
}
export async function writeProgress(data: any) {
  const transaction = connection.transaction("keyval", "readwrite", {
    durability: "strict",
  });
  const store = transaction.objectStore("keyval");
  const check = store.get("questRevision");
  let conflict = false;
  check.onsuccess = () => {
    if ((check.result ?? 0) !== revision) {
      conflict = true;
      transaction.abort();
      return;
    }
    store.put(data, "quest");
    store.put(revision + 1, "questRevision");
  };
  try {
    await promisifyRequest(transaction);
    revision++;
  } catch (error) {
    if (conflict)
      throw new Error(
        "A newer save exists in another tab. Export this tab’s backup before reloading.",
      );
    throw error;
  }
}
