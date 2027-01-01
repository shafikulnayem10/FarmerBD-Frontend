const KEY = "farmerbd_return";

export function saveReturnPath(userId: string, path: string) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ userId, path }));
  } catch {
    return;
  }
}

export function takeReturnPath(userId: string): string | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    sessionStorage.removeItem(KEY);
    if (saved?.userId !== userId || typeof saved.path !== "string") return null;
    return saved.path.startsWith("/") && !saved.path.startsWith("//") ? saved.path : null;
  } catch {
    return null;
  }
}
