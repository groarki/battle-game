import NetInfo from '@react-native-community/netinfo';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { RECONNECT_BASE_DELAY_MS, RECONNECT_MAX_DELAY_MS, WS_URL } from '../config/network';
import { BattleEvent, isBattleEvent } from '../logic/battleEvents';

export type ConnectionState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'offline'
  | 'paused'
  | 'closed';

export type ConnectionStatus = {
  state: ConnectionState;
  attempt: number;
  retryAt: number | null;
};

export function useBattleSocket(
  enabled: boolean,
  onEvent: (event: BattleEvent) => void,
): ConnectionStatus {
  const [status, setStatus] = useState<ConnectionStatus>({ state: 'idle', attempt: 0, retryAt: null });

  const enabledRef = useRef(enabled);
  const onEventRef = useRef(onEvent);
  const wsRef = useRef<WebSocket | null>(null);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attemptRef = useRef(0);
  const onlineRef = useRef(true);
  const foregroundRef = useRef(AppState.currentState !== 'background');
  const syncRef = useRef<() => void>(() => {});

  useEffect(() => {
    onEventRef.current = onEvent;
  });

  useEffect(() => {
    let disposed = false;

    const setState = (state: ConnectionState, retryAt: number | null = null) =>
      setStatus({ state, attempt: attemptRef.current, retryAt });

    const clearRetry = () => {
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    };

    const closeSocket = (reason: string) => {
      const ws = wsRef.current;
      wsRef.current = null;
      ws?.close(1000, reason);
    };

    const scheduleReconnect = () => {
      attemptRef.current += 1;
      const delay = Math.min(
        RECONNECT_BASE_DELAY_MS * 2 ** (attemptRef.current - 1),
        RECONNECT_MAX_DELAY_MS,
      );
      setState('reconnecting', Date.now() + delay);
      retryTimerRef.current = setTimeout(() => {
        retryTimerRef.current = null;
        sync();
      }, delay);
    };

    const connect = () => {
      setState(attemptRef.current > 0 ? 'reconnecting' : 'connecting');
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        if (wsRef.current !== ws) return;
        attemptRef.current = 0;
        setState('connected');
      };
      ws.onmessage = (message) => {
        if (wsRef.current !== ws) return;
        try {
          const data: unknown = JSON.parse(String(message.data));
          if (isBattleEvent(data)) onEventRef.current(data);
        } catch {}
      };
      ws.onclose = () => {
        if (wsRef.current !== ws || disposed) return;
        wsRef.current = null;
        scheduleReconnect();
      };
    };

    const sync = () => {
      if (disposed) return;
      if (!enabledRef.current) {
        clearRetry();
        closeSocket('Koniec walki');
        attemptRef.current = 0;
        setStatus((s) => ({ state: s.state === 'idle' ? 'idle' : 'closed', attempt: 0, retryAt: null }));
        return;
      }
      if (!foregroundRef.current) {
        clearRetry();
        closeSocket('Aplikacja w tle');
        attemptRef.current = 0;
        setState('paused');
        return;
      }
      if (!onlineRef.current) {
        clearRetry();
        closeSocket('Brak sieci');
        attemptRef.current = 0;
        setState('offline');
        return;
      }
      if (wsRef.current || retryTimerRef.current) return;
      connect();
    };
    syncRef.current = sync;

    const appStateSub = AppState.addEventListener('change', (state) => {
      const foreground = state !== 'background';
      if (foreground === foregroundRef.current) return;
      foregroundRef.current = foreground;
      sync();
    });

    const unsubscribeNetInfo = NetInfo.addEventListener((net) => {
      const online = net.isConnected !== false;
      if (online === onlineRef.current) return;
      onlineRef.current = online;
      sync();
    });

    sync();

    return () => {
      disposed = true;
      appStateSub.remove();
      unsubscribeNetInfo();
      clearRetry();
      closeSocket('Ekran walki zamknięty');
    };
  }, []);

  useEffect(() => {
    enabledRef.current = enabled;
    syncRef.current();
  }, [enabled]);

  return status;
}
