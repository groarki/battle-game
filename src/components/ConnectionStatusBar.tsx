import { StyleSheet, Text, View } from 'react-native';
import { ConnectionStatus } from '../hooks/useBattleSocket';
import { useSecondsUntil } from '../hooks/useSecondsUntil';

type Props = {
  status: ConnectionStatus;
};

function describe({ state, attempt }: ConnectionStatus, seconds: number | null): [string, string] {
  switch (state) {
    case 'connecting':
      return ['Łączenie z serwerem zdarzeń…', '#f1c40f'];
    case 'connected':
      return ['Połączono z serwerem zdarzeń', '#27ae60'];
    case 'reconnecting': {
      if (seconds === null) return [`Ponowne łączenie… (próba ${attempt})`, '#e67e22'];
      return [`Utracono połączenie — próba ${attempt} za ${seconds} s`, '#e67e22'];
    }
    case 'offline':
      return ['Brak sieci — zdarzenia wstrzymane, stan walki zachowany', '#c0392b'];
    case 'paused':
      return ['Aplikacja w tle — połączenie wstrzymane', '#7f8c8d'];
    case 'closed':
      return ['Walka zakończona — połączenie zamknięte', '#7f8c8d'];
    default:
      return ['', '#7f8c8d'];
  }
}

export default function ConnectionStatusBar({ status }: Props) {
  const seconds = useSecondsUntil(status.retryAt);

  if (status.state === 'idle') return null;
  const [text, color] = describe(status, seconds);

  return (
    <View style={styles.container}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  text: {
    fontSize: 13,
    color: '#424242',
  },
});
