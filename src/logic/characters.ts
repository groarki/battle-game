export type CharacterStats = {
  name: string;
  strength: number;
  maxStamina: number;
};

export const HERO: CharacterStats = {
  name: 'Ty',
  strength: 3,
  maxStamina: 30,
};

export type EnemyType = 'ork' | 'goblin' | 'troll';

export const ENEMY_TYPES: EnemyType[] = ['ork', 'goblin', 'troll'];

export const ENEMY_NAMES: Record<EnemyType, string> = {
  goblin: 'Goblin',
  ork: 'Ork',
  troll: 'Troll',
};

export type EnemyTemplate = {
  race: EnemyType;
  strength: number;
  stamina: number;
};

export const DEFAULT_ENEMY: EnemyTemplate = { race: 'goblin', strength: 2, stamina: 6 };

function isPositiveInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

export function isEnemyTemplate(data: unknown): data is EnemyTemplate {
  if (typeof data !== 'object' || data === null) return false;
  const t = data as Partial<EnemyTemplate>;
  return (
    typeof t.race === 'string' &&
    ENEMY_TYPES.includes(t.race) &&
    isPositiveInt(t.strength) &&
    isPositiveInt(t.stamina)
  );
}

export type DamageResult = {
  stamina: number;
  dead: boolean;
};

export function applyDamage(stamina: number, hitPoints: number): DamageResult {
  const left = Math.max(0, stamina - hitPoints);
  return { stamina: left, dead: hitPoints >= stamina };
}
