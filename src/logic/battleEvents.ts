import { ENEMY_NAMES } from './characters';
import { GameState } from './gameState';

export type BattleEvent = { type: 'strength' | 'stamina'; delta: number };

export function isBattleEvent(data: unknown): data is BattleEvent {
  if (typeof data !== 'object' || data === null) return false;
  const e = data as Partial<BattleEvent>;
  return (
    (e.type === 'strength' || e.type === 'stamina') &&
    typeof e.delta === 'number' &&
    Number.isInteger(e.delta) &&
    e.delta > 0
  );
}

export function describeEvent(game: GameState, event: BattleEvent): string {
  const name = ENEMY_NAMES[game.enemyType];
  return event.type === 'strength'
    ? `⚡ ${name} nagle rośnie w siłę (+${event.delta})`
    : `⚡ ${name} odzyskuje wytrzymałość (+${event.delta})`;
}

export function applyBattleEvent(game: GameState, event: BattleEvent): GameState {
  if (game.phase === 'gameOver' || game.round === 0) return game;
  const log = [describeEvent(game, event), ...game.log];
  if (event.type === 'strength') {
    return { ...game, enemyStrength: game.enemyStrength + event.delta, log };
  }
  return {
    ...game,
    enemyStamina: game.enemyStamina + event.delta,
    enemyMaxStamina: game.enemyMaxStamina + event.delta,
    log,
  };
}
