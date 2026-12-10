const normalizeUrl = (value?: string): string =>
    (value ?? "").trim().replace(/\/+$/, "");

export const getApiUrl = (): string => {
    const configured = normalizeUrl(import.meta.env.VITE_API_URL);
    if (import.meta.env.PROD) {
        if (!configured) {
            throw new Error("VITE_API_URL must be configured for production builds");
        }
        return configured;
    }
    return configured || "http://localhost:5001/api";
};

export const getSocketUrl = (): string => {
    const configuredSocketUrl = normalizeUrl(import.meta.env.VITE_SOCKET_URL);
    if (configuredSocketUrl) {
        return configuredSocketUrl;
    }
    if (import.meta.env.PROD) {
        return new URL(getApiUrl(), window.location.origin).origin;
    }
    const configuredApiUrl = normalizeUrl(import.meta.env.VITE_API_URL);
    if (configuredApiUrl) {
        return new URL(configuredApiUrl, window.location.origin).origin;
    }
    return "http://localhost:5001";
};

export const getGoogleClientId = (): string =>
    (import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "").trim();
