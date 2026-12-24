import { StyleSheet, Text, View } from 'react-native';
import { EnemySource } from '../network/loadEnemy';

type Props = {
  source: EnemySource;
  error: string | null;
};

export default function EnemySourceBanner({ source, error }: Props) {
  if (source === 'server') return null;

  const origin =
    source === 'cache'
      ? 'Przeciwnik utworzony z danych zapisanych w pamięci urządzenia.'
      : 'Brak danych w pamięci urządzenia — użyto domyślnego przeciwnika.';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>⚠ Serwer niedostępny{error ? `: ${error}` : ''}</Text>
      <Text style={styles.text}>{origin}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 12,
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#fff4e5',
    borderWidth: 1,
    borderColor: '#e67e22',
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#a04000',
    textAlign: 'center',
  },
  text: {
    fontSize: 13,
    color: '#a04000',
    textAlign: 'center',
  },
});
