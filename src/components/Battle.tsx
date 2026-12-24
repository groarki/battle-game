import { useCallback, useEffect, useState } from 'react';
import { Button, Platform, StyleSheet, Text, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useAppActive } from '../hooks/useAppActive';
import { useBattleSocket } from '../hooks/useBattleSocket';
import { useBattleSounds } from '../hooks/useBattleSounds';
import { useMoveGestures } from '../hooks/useMoveGestures';
import { BattleEvent, applyBattleEvent } from '../logic/battleEvents';
import { ENEMY_NAMES, HERO, applyDamage } from '../logic/characters';
import { GameState } from '../logic/gameState';
import { MOVE_INFO, Move, resolveExchange } from '../logic/moves';
import { randomEnemyMove, rollDamage } from '../logic/random';
import { saveGame } from '../storage/gameStorage';
import BattleLog from './BattleLog';
import ConnectionStatusBar from './ConnectionStatusBar';
import Enemy from './Enemy';
import EnemySourceBanner from './EnemySourceBanner';
import GestureHints from './GestureHints';
import NetworkNotices from './NetworkNotices';
import Player from './Player';
import ResultBanner from './ResultBanner';

type Props = {
  initial: GameState;
  onRestart: () => void;
};

export default function Battle({ initial, onRestart }: Props) {
  const [game, setGame] = useState(initial);
  const {
    enemyType,
    enemyStrength,
    enemyMaxStamina,
    enemyStamina,
    enemySource,
    enemyError,
    enemyPose,
    heroStamina,
    phase,
    round,
    playerMove,
    log,
    outcome,
  } = game;
  const appActive = useAppActive();
  const { playEnemyAppear, playSword, playMonsterHurt, playHeroHurt } = useBattleSounds();
  const [highlight, setHighlight] = useState<BattleEvent['type'] | null>(null);

  const enemyName = ENEMY_NAMES[enemyType];

  const update = (changes: Partial<GameState>) => setGame((g) => ({ ...g, ...changes }));

  useEffect(() => {
    saveGame(game);
  }, [game]);

  const handleServerEvent = useCallback((event: BattleEvent) => {
    setGame((g) => applyBattleEvent(g, event));
    setHighlight(event.type);
  }, []);
  const connection = useBattleSocket(round > 0 && phase !== 'gameOver', handleServerEvent);

  useEffect(() => {
    if (!highlight) return;
    const timer = setTimeout(() => setHighlight(null), 1500);
    return () => clearTimeout(timer);
  }, [highlight]);

  function startRound() {
    if (round === 0) playEnemyAppear(enemyType);
    update({ round: round + 1, playerMove: null, enemyPose: 'idle', phase: 'playerTurn' });
  }

  function handlePlayerMove(move: Move) {
    if (phase !== 'playerTurn') return;
    if (move !== 'block') playSword();
    update({ playerMove: move, enemyPose: 'idle', phase: 'enemyTurn' });
  }

  useEffect(() => {
    if (phase !== 'enemyTurn' || !playerMove || !appActive) return;

    const timer = setTimeout(() => {
      const enemyMove = randomEnemyMove();
      const result = resolveExchange(playerMove, enemyMove);
      const playerWon = result === 'player';
      const attacker = playerWon ? HERO : { name: enemyName, strength: enemyStrength };
      const hitPoints = rollDamage(attacker.strength);

      if (result === 'player') playMonsterHurt();
      else if (result === 'enemy') playHeroHurt();

      setGame((g) => {
        if (g.phase !== 'enemyTurn') return g;
        const prefix = `Runda ${g.round}: ${MOVE_INFO[playerMove].name} vs ${MOVE_INFO[enemyMove].name}`;

        if (result === 'draw') {
          return {
            ...g,
            enemyPose: enemyMove,
            log: [`${prefix} — remis, wykonaj kolejny ruch`, ...g.log],
            phase: 'playerTurn',
          };
        }

        const hit = applyDamage(playerWon ? g.enemyStamina : g.heroStamina, hitPoints);
        const ending = hit.dead ? 'koniec walki!' : 'zaczyna się nowa runda';

        return {
          ...g,
          ...(playerWon
            ? { enemyStamina: hit.stamina, enemyPose: 'hurt' as const }
            : { heroStamina: hit.stamina, enemyPose: enemyMove }),
          log: [`${prefix} — ${attacker.name} zadał ${hitPoints} obrażeń, ${ending}`, ...g.log],
          phase: hit.dead ? 'gameOver' : 'waiting',
          outcome: hit.dead ? (playerWon ? 'victory' : 'defeat') : null,
        };
      });
    }, 500);

    return () => clearTimeout(timer);
  }, [phase, playerMove, enemyName, enemyStrength, appActive, playMonsterHurt, playHeroHurt]);

  const gesture = useMoveGestures(handlePlayerMove, phase === 'playerTurn');

  return (
    <View style={styles.container}>
      <EnemySourceBanner source={enemySource} error={enemyError} />
      <ConnectionStatusBar status={connection} />

      <Enemy
        type={enemyType}
        strength={enemyStrength}
        maxStamina={enemyMaxStamina}
        stamina={enemyStamina}
        pose={enemyPose}
        hidden={round === 0}
        highlight={highlight}
      />

      <BattleLog latest={log[0]} />

      {outcome ? (
        <ResultBanner outcome={outcome} onRestart={onRestart} />
      ) : (
        <GestureDetector gesture={gesture}>
          <View style={[styles.area, phase === 'playerTurn' && styles.areaActive]}>
            {phase === 'waiting' ? (
              <View style={styles.roundButton}>
                <Button
                  title={round === 0 ? 'Rozpocznij walkę' : 'Nowa runda'}
                  color={Platform.OS === 'ios' ? '#ffffff' : '#1a2f6b'}
                  onPress={startRound}
                />
              </View>
            ) : (
              <Text style={styles.areaText}>
                {phase === 'playerTurn'
                  ? `Runda ${round} — wykonaj ruch`
                  : `${enemyName} się zastanawia…`}
              </Text>
            )}
          </View>
        </GestureDetector>
      )}
      
      <Player stats={HERO} stamina={heroStamina}  />

      <GestureHints activeMove={playerMove} />

      <NetworkNotices
        connection={connection}
        enemySource={enemySource}
        enemyError={enemyError}
        isNewGame={initial.round === 0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 10,
  },
  area: {
    flex: 1,
    minHeight: 80,
    marginHorizontal: 8,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#bbb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  areaActive: {
    borderColor: '#d9822b',
    backgroundColor: '#fff8ef',
  },
  roundButton: {
    backgroundColor: '#1a2f6b',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 28,
  },
  areaText: {
    fontSize: 16,
    color: '#555',
  },
});
