const normalizeOrigin = (origin) => {
  if (typeof origin !== "string") return null;
  const trimmed = origin.trim().replace(/\/+$/, "");
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
};

export const parseAllowedOrigins = (frontendUrl = "") =>
  String(frontendUrl)
    .split(",")
    .map((entry) => normalizeOrigin(entry))
    .filter(Boolean);

export const isAllowedOrigin = (origin, allowedOrigins = []) => {
  if (!origin) return true;

  const normalized = normalizeOrigin(origin);
  if (!normalized) return false;

  if (allowedOrigins.includes(normalized)) {
    return true;
  }

  const parsed = new URL(normalized);
  if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
    return true;
  }

  if (
    parsed.protocol === "https:" &&
    parsed.hostname.endsWith(".vercel.app") &&
    parsed.hostname.length > ".vercel.app".length
  ) {
    return true;
  }

  return false;
};

export const createCorsOptions = (allowedOrigins = []) => ({
  origin(origin, callback) {
    if (isAllowedOrigin(origin, allowedOrigins)) {
      return callback(null, true);
    }
    const error = new Error(`Origin ${origin} is not allowed by CORS`);
    error.statusCode = 403;
    return callback(error);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204,
});
