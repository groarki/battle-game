import NetInfo from '@react-native-community/netinfo';
import { HTTP_TIMEOUT_MS, SERVER_URL } from '../config/network';
import { EnemyTemplate, isEnemyTemplate } from '../logic/characters';

export class OfflineError extends Error {
  constructor() {
    super('Brak połączenia z siecią');
  }
}

export class HttpError extends Error {
  constructor(public status: number) {
    super(`HTTP ${status}`);
  }
}

export class InvalidDataError extends Error {
  constructor() {
    super('Nieprawidłowe dane z serwera');
  }
}

export async function fetchMonster(timeoutMs = HTTP_TIMEOUT_MS): Promise<EnemyTemplate> {
  const net = await NetInfo.fetch();
  if (net.isConnected === false) throw new OfflineError();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${SERVER_URL}/return-monster`, { signal: controller.signal });
    if (!response.ok) throw new HttpError(response.status);
    const data: unknown = await response.json();
    if (!isEnemyTemplate(data)) throw new InvalidDataError();
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export function describeFetchError(error: unknown): string {
  if (error instanceof OfflineError) return 'brak sieci';
  if (error instanceof HttpError) {
    return error.status >= 500
      ? `błąd serwera (HTTP ${error.status})`
      : `błędne żądanie (HTTP ${error.status})`;
  }
  if (error instanceof InvalidDataError) return 'nieprawidłowe dane z serwera';
  if (error instanceof Error && error.name === 'AbortError') {
    return `serwer nie odpowiedział w ${HTTP_TIMEOUT_MS / 1000} s`;
  }
  return 'brak połączenia z serwerem';
}
