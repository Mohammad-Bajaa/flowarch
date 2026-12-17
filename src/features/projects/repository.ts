import {
  parseProject,
  serializeProject,
  type Project,
} from "../../domain/project";

const DB_NAME = "flowarch";
let database: Promise<IDBDatabase> | undefined;
function openDatabase(): Promise<IDBDatabase> {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("projects", { keyPath: "id" });
      request.result.createObjectStore("settings");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      database = undefined;
      reject(request.error);
    };
  });
  return database;
}
function complete(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () =>
      reject(transaction.error ?? new Error("Storage transaction aborted"));
  });
}
function result<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export async function saveProject(project: Project): Promise<void> {
  const json = serializeProject(project);
  const db = await openDatabase();
  const transaction = db.transaction(["projects", "settings"], "readwrite");
  const done = complete(transaction);
  transaction.objectStore("projects").put({ id: project.id, json });
  transaction.objectStore("settings").put(project.id, "lastProject");
  await done;
}
export async function listProjects(): Promise<Project[]> {
  const db = await openDatabase();
  const rows = (await result(
    db.transaction("projects").objectStore("projects").getAll(),
  )) as { id: string; json: string }[];
  return rows
    .map((row) => parseProject(row.json))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
export async function restoreProject(): Promise<Project | undefined> {
  const db = await openDatabase();
  const last = (await result(
    db.transaction("settings").objectStore("settings").get("lastProject"),
  )) as string | undefined;
  if (!last) return undefined;
  const row = (await result(
    db.transaction("projects").objectStore("projects").get(last),
  )) as { json: string } | undefined;
  return row ? parseProject(row.json) : undefined;
}
