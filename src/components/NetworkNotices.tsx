import { useState } from 'react';
import { ConnectionStatus } from '../hooks/useBattleSocket';
import { useSecondsUntil } from '../hooks/useSecondsUntil';
import { EnemySource } from '../network/loadEnemy';
import NoticeModal from './NoticeModal';

type Props = {
  connection: ConnectionStatus;
  enemySource: EnemySource;
  enemyError: string | null;
  isNewGame: boolean;
};

export default function NetworkNotices({ connection, enemySource, enemyError, isNewGame }: Props) {
  const [sourceAcknowledged, setSourceAcknowledged] = useState(!isNewGame || enemySource === 'server');
  const [networkDismissed, setNetworkDismissed] = useState(false);
  const [prevState, setPrevState] = useState(connection.state);
  const seconds = useSecondsUntil(connection.retryAt);

  if (connection.state !== prevState) {
    setPrevState(connection.state);
    if (connection.state === 'connected') setNetworkDismissed(false);
  }

  if (!sourceAcknowledged) {
    return (
      <NoticeModal
        visible
        tone="warning"
        title="Serwer niedostępny"
        message={
          enemySource === 'cache'
            ? 'Nie udało się pobrać przeciwnika z serwera, dlatego utworzono go z danych zapisanych w pamięci urządzenia.'
            : 'Nie udało się pobrać przeciwnika z serwera, a w pamięci urządzenia nie ma jeszcze zapisanych przeciwników — użyto domyślnego.'
        }
        detail={enemyError ? `Powód: ${enemyError}` : undefined}
        buttonLabel="Rozumiem"
        onClose={() => setSourceAcknowledged(true)}
      />
    );
  }

  const { state, attempt } = connection;
  const offline = state === 'offline';
  const visible = (offline || state === 'reconnecting') && !networkDismissed;

  return (
    <NoticeModal
      visible={visible}
      tone={offline ? 'danger' : 'warning'}
      title={offline ? 'Brak sieci' : 'Utracono połączenie z serwerem'}
      message={
        offline
          ? 'Urządzenie straciło połączenie z siecią. Zdarzenia z serwera są wstrzymane, a stan walki jest bezpiecznie zapisany. Połączymy się ponownie, gdy sieć wróci.'
          : 'Połączenie z serwerem zdarzeń zostało przerwane. Stan walki jest bezpiecznie zapisany — próbujemy połączyć się ponownie.'
      }
      detail={
        offline
          ? 'Oczekiwanie na sieć…'
          : seconds !== null
            ? `Próba ${attempt} za ${seconds} s`
            : `Łączenie… (próba ${attempt})`
      }
      busy
      buttonLabel={offline ? 'Graj dalej offline' : 'Graj dalej bez połączenia'}
      onClose={() => setNetworkDismissed(true)}
    />
  );
}
