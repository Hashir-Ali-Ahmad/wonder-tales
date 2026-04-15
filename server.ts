import { createServer } from "http";
import { parse } from "url";
import { loadEnvConfig } from "@next/env";
import next from "next";
import { Server } from "socket.io";
import { validateEnv } from "./lib/env";

// Load .env / .env.local / .env.development before anything else reads process.env.
// Next.js loads these automatically inside its runtime, but our custom server
// boots before app.prepare(), so we load them explicitly here.
loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");

// Fail fast if any required env var is missing.
validateEnv();

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

// when using middleware `hostname` and `port` must be provided below
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  const allowedOrigins = dev
    ? [`http://${hostname}:${port}`, `http://localhost:${port}`]
    : [process.env.NEXTAUTH_URL || `http://localhost:${port}`];

  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    // Parent joins their specific room
    socket.on("join-parent", (parentId) => {
      socket.join(parentId);
      console.log(`Parent ${parentId} joined room`);
    });

    // Child activity updates
    socket.on("child-activity", (data) => {
      // data: { parentId, childName, activity, score }
      if (data.parentId) {
        io.to(data.parentId).emit("activity-update", data);
      }
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected");
    });
  });

  httpServer
    .once("error", (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});
