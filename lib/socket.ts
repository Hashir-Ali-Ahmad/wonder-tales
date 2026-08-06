"use client";

// socket.io-client is ~50 KB gzipped and only becomes needed when the
// user reaches a page that actually listens for realtime events. We
// lazy-import it — every `getSocket()` / `joinChildRoom()` / emit call
// awaits the dynamic import, then reuses the singleton. This keeps the
// initial JS payload of the kid + parent portals small, which is the
// biggest driver of TBT on Lighthouse Mobile emulation.

type SocketLike = {
  emit: (event: string, ...args: unknown[]) => unknown;
  on: (event: string, cb: (...args: unknown[]) => void) => unknown;
  off?: (event: string, cb?: (...args: unknown[]) => void) => unknown;
  connected?: boolean;
};

let socketPromise: Promise<SocketLike> | null = null;

/** Load socket.io-client on first use, then cache the singleton. */
async function ensureSocket(): Promise<SocketLike> {
  if (!socketPromise) {
    socketPromise = import("socket.io-client").then(({ io }) => io() as unknown as SocketLike);
  }
  return socketPromise;
}

export async function getSocket(): Promise<SocketLike> {
  return ensureSocket();
}

export async function emitChildActivity(
  parentId: string,
  childName: string,
  activity: string,
  detail?: string,
) {
  const s = await ensureSocket();
  s.emit("child-activity", {
    parentId,
    childName,
    activity,
    detail,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Kid client joins their own socket room. The server then routes any
 * `parent-settings-updated` events to that room as `settings-changed`,
 * which `useScreenSafety` listens for to refresh instantly.
 */
export async function joinChildRoom(childId: string) {
  const s = await ensureSocket();
  s.emit("join-child", childId);
}

/**
 * Parent client tells the server to broadcast a settings change to the
 * kid's open tabs. Call right after a successful PATCH to /api/child/screen-safety.
 */
export async function emitParentSettingsUpdated(childId: string) {
  const s = await ensureSocket();
  s.emit("parent-settings-updated", { childId });
}
