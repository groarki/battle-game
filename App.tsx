import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Battle from './src/components/Battle';
import { GameState, createNewGame } from './src/logic/gameState';
import { loadEnemy } from './src/network/loadEnemy';
import { loadGame } from './src/storage/gameStorage';

export default function App() {
  const [initialGame, setInitialGame] = useState<GameState | null>(null);

  const startNewGame = useCallback(async (gameId: number) => {
    setInitialGame(null);
    const enemy = await loadEnemy();
    setInitialGame(createNewGame(enemy, gameId));
  }, []);

  useEffect(() => {
    loadGame().then((saved) => {
      if (saved) setInitialGame(saved);
      else startNewGame(0);
    });
  }, [startNewGame]);

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
          {initialGame ? (
            <Battle
              key={initialGame.gameId}
              initial={initialGame}
              onRestart={() => startNewGame(initialGame.gameId + 1)}
            />
          ) : (
            <View style={styles.loading}>
              <ActivityIndicator size="large" />
              <Text style={styles.loadingText}>Pobieranie przeciwnika z serwera…</Text>
            </View>
          )}
        </SafeAreaView>
        <StatusBar style="auto" />
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    color: '#555',
  },
});
