import { EnemyPose } from '../components/enemyImages';
import { Outcome } from '../components/ResultBanner';
import { LoadedEnemy, EnemySource } from '../network/loadEnemy';
import { EnemyType, HERO } from './characters';
import { Move } from './moves';

export type Phase = 'waiting' | 'playerTurn' | 'enemyTurn' | 'gameOver';

export type GameState = {
  gameId: number;
  enemyType: EnemyType;
  enemyStrength: number;
  enemyMaxStamina: number;
  enemyStamina: number;
  enemySource: EnemySource;
  enemyError: string | null;
  enemyPose: EnemyPose;
  heroStamina: number;
  phase: Phase;
  round: number;
  playerMove: Move | null;
  log: string[];
  outcome: Outcome | null;
};

export function createNewGame({ template, source, error }: LoadedEnemy, gameId = 0): GameState {
  return {
    gameId,
    enemyType: template.race,
    enemyStrength: template.strength,
    enemyMaxStamina: template.stamina,
    enemyStamina: template.stamina,
    enemySource: source,
    enemyError: error,
    enemyPose: 'idle',
    heroStamina: HERO.maxStamina,
    phase: 'waiting',
    round: 0,
    playerMove: null,
    log: [],
    outcome: null,
  };
}
