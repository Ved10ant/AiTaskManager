import assert from "node:assert/strict";
import { createServer, IncomingMessage, ServerResponse } from "node:http";
import { Socket } from "node:net";
import { after, before, test } from "node:test";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { Server } from "socket.io";
import { createCorsOptions, isAllowedOrigin, parseAllowedOrigins } from "../config/cors.js";
import authRoutes from "../routes/authRoutes.js";
import { errorHandler, notFound } from "../middlewares/errorMiddleware.js";

test("parseAllowedOrigins normalizes comma-separated origins", () => {
  const origins = parseAllowedOrigins(
    " https://ai-task-manager-tau-nine.vercel.app/ , http://localhost:5173/ , , invalid-url "
  );
  assert.deepEqual(origins, [
    "https://ai-task-manager-tau-nine.vercel.app",
    "http://localhost:5173",
  ]);
});

test("isAllowedOrigin allows FRONTEND_URL, localhost, and *.vercel.app origins", () => {
  const configured = ["https://custom.example.com"];

  assert.equal(isAllowedOrigin(undefined, configured), true);
  assert.equal(isAllowedOrigin("https://custom.example.com", configured), true);
  assert.equal(isAllowedOrigin("http://localhost:5173", configured), true);
  assert.equal(isAllowedOrigin("http://127.0.0.1:4173", configured), true);
  assert.equal(isAllowedOrigin("https://ai-task-manager-tawny.vercel.app", configured), true);
  assert.equal(isAllowedOrigin("https://ai-task-manager-tau-nine.vercel.app", configured), true);
  assert.equal(isAllowedOrigin("https://ai-task-manager-git-main-ved10ant.vercel.app", configured), true);

  assert.equal(isAllowedOrigin("https://vercel.app", configured), false);
  assert.equal(isAllowedOrigin("https://evil-vercel.app", configured), false);
  assert.equal(isAllowedOrigin("https://foo.vercel.app.evil.com", configured), false);
  assert.equal(isAllowedOrigin("http://foo.vercel.app", configured), false);
  assert.equal(isAllowedOrigin("https://evil.example.com", configured), false);
});

const dispatchRequest = (server, { method = "GET", url = "/", headers = {}, body } = {}) =>
  new Promise((resolve) => {
    const socket = new Socket();
    const req = new IncomingMessage(socket);
    req.method = method;
    req.url = url;
    req.headers = Object.fromEntries(
      Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value])
    );

    const payload = body === undefined ? null : Buffer.from(JSON.stringify(body));
    if (payload) {
      req.headers["content-length"] = String(payload.length);
    }

    const res = new ServerResponse(req);
    const chunks = [];
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    res.write = (chunk, encoding, cb) => {
      if (chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      }
      return origWrite(chunk, encoding, cb);
    };

    res.end = (chunk, encoding, cb) => {
      if (chunk && typeof chunk !== "function") {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      }
      const rawBody = Buffer.concat(chunks).toString("utf8");
      const result = {
        status: res.statusCode,
        headers: res.getHeaders(),
        body: rawBody,
      };
      origEnd(chunk, encoding, cb);
      resolve(result);
    };

    server.emit("request", req, res);

    queueMicrotask(() => {
      if (payload) {
        req.push(payload);
      }
      req.push(null);
    });
  });

let httpServer;
let io;

before(() => {
  const app = express();
  httpServer = createServer(app);
  const corsOptions = createCorsOptions(
    parseAllowedOrigins("https://ai-task-manager-tau-nine.vercel.app")
  );
  io = new Server(httpServer, { cors: corsOptions });

  app.use(cors(corsOptions));
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(express.json({ limit: "1mb" }));
  app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", database: "connected" });
  });
  app.use("/api/auth", authRoutes);
  app.use(notFound);
  app.use(errorHandler);
});

after(async () => {
  await new Promise((resolve) => io.close(resolve));
});

test("Express 5 OPTIONS preflight succeeds with 204 for Vercel and localhost origins", async () => {
  for (const origin of [
    "https://ai-task-manager-tawny.vercel.app",
    "https://ai-task-manager-tau-nine.vercel.app",
    "https://preview-123.vercel.app",
    "http://localhost:5173",
  ]) {
    const res = await dispatchRequest(httpServer, {
      method: "OPTIONS",
      url: "/api/auth/google",
      headers: {
        Origin: origin,
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "Content-Type,Authorization",
      },
    });
    assert.equal(res.status, 204, `Expected 204 for ${origin}, got ${res.status}`);
    assert.equal(res.headers["access-control-allow-origin"], origin);
    assert.equal(res.headers["access-control-allow-credentials"], "true");
  }
});

test("Express 5 rejects disallowed origin with 403 rather than 500", async () => {
  const res = await dispatchRequest(httpServer, {
    method: "OPTIONS",
    url: "/api/auth/google",
    headers: {
      Origin: "https://evil.example.com",
      "Access-Control-Request-Method": "POST",
    },
  });
  assert.equal(res.status, 403);
});

test("POST /api/auth/google, POST /api/auth/login, and GET /health return CORS headers for Vercel", async () => {
  const origin = "https://ai-task-manager-tawny.vercel.app";

  const healthRes = await dispatchRequest(httpServer, {
    method: "GET",
    url: "/health",
    headers: { Origin: origin },
  });
  assert.equal(healthRes.status, 200);
  assert.equal(healthRes.headers["access-control-allow-origin"], origin);
  assert.equal(healthRes.headers["access-control-allow-credentials"], "true");
  assert.deepEqual(JSON.parse(healthRes.body), { status: "ok", database: "connected" });

  const loginRes = await dispatchRequest(httpServer, {
    method: "POST",
    url: "/api/auth/login",
    headers: {
      Origin: origin,
      "Content-Type": "application/json",
    },
    body: {},
  });
  assert.equal(loginRes.status, 400);
  assert.equal(loginRes.headers["access-control-allow-origin"], origin);

  const googleRes = await dispatchRequest(httpServer, {
    method: "POST",
    url: "/api/auth/google",
    headers: {
      Origin: origin,
      "Content-Type": "application/json",
    },
    body: {},
  });
  assert.notEqual(googleRes.status, 404);
  assert.notEqual(googleRes.status, 403);
  assert.equal(googleRes.headers["access-control-allow-origin"], origin);
});

test("Socket.io polling handshake sets CORS headers for allowed Vercel origin", async () => {
  const origin = "https://ai-task-manager-tawny.vercel.app";
  const res = await dispatchRequest(httpServer, {
    method: "GET",
    url: "/socket.io/?EIO=4&transport=polling",
    headers: { Origin: origin },
  });
  assert.equal(res.status, 200);
  assert.equal(res.headers["access-control-allow-origin"], origin);
  assert.equal(res.headers["access-control-allow-credentials"], "true");

  const blockedRes = await dispatchRequest(httpServer, {
    method: "GET",
    url: "/socket.io/?EIO=4&transport=polling",
    headers: { Origin: "https://evil.example.com" },
  });
  assert.equal(blockedRes.headers["access-control-allow-origin"], undefined);
});
