// Keep the original storage prefix so returning users retain scores and preferences.
export function load<T>(key: string, fallback: T): T {
  try {
    return (
      JSON.parse(localStorage.getItem("tempo." + key) ?? "null") ?? fallback
    );
  } catch {
    return fallback;
  }
}
export function save(key: string, v: unknown) {
  try {
    localStorage.setItem("tempo." + key, JSON.stringify(v));
  } catch {
    // Practice still works if the browser blocks storage.
  }
}
