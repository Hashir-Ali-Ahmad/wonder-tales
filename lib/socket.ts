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
