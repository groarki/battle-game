const rawUrl = process.env.EXPO_PUBLIC_SERVER_URL ?? 'http://127.0.0.1:4000';

export const SERVER_URL = rawUrl.replace(/\/+$/, '');
export const WS_URL = SERVER_URL.replace(/^http/, 'ws');

export const HTTP_TIMEOUT_MS = 5000;

export const RECONNECT_BASE_DELAY_MS = 1000;
export const RECONNECT_MAX_DELAY_MS = 30000;
