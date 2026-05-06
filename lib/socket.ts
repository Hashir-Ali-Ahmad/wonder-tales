"use client";

import { io, Socket } from "socket.io-client";

let socket: Socket;

export const getSocket = () => {
  if (!socket) {
    socket = io();
  }
  return socket;
};

export const emitChildActivity = (
  parentId: string,
  childName: string,
  activity: string,
  detail?: string
) => {
  const s = getSocket();
  s.emit("child-activity", {
    parentId,
    childName,
    activity,
    detail,
    timestamp: new Date().toISOString(),
  });
};

/**
 * Kid client joins their own socket room. The server then routes any
 * `parent-settings-updated` events to that room as `settings-changed`,
 * which `useScreenSafety` listens for to refresh instantly.
 */
export const joinChildRoom = (childId: string) => {
  const s = getSocket();
  s.emit("join-child", childId);
};

/**
 * Parent client tells the server to broadcast a settings change to the
 * kid's open tabs. Call right after a successful PATCH to /api/child/screen-safety.
 */
export const emitParentSettingsUpdated = (childId: string) => {
  const s = getSocket();
  s.emit("parent-settings-updated", { childId });
};
