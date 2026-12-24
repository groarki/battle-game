import { DEFAULT_ENEMY, EnemyTemplate } from '../logic/characters';
import { cacheEnemy, loadCachedEnemies } from '../storage/enemyCache';
import { describeFetchError, fetchMonster } from './monsterApi';

export type EnemySource = 'server' | 'cache' | 'default';

export type LoadedEnemy = {
  template: EnemyTemplate;
  source: EnemySource;
  error: string | null;
};

export async function loadEnemy(): Promise<LoadedEnemy> {
  try {
    const template = await fetchMonster();
    await cacheEnemy(template);
    return { template, source: 'server', error: null };
  } catch (e) {
    const error = describeFetchError(e);
    const cached = await loadCachedEnemies();
    if (cached.length > 0) {
      const template = cached[Math.floor(Math.random() * cached.length)];
      return { template, source: 'cache', error };
    }
    return { template: DEFAULT_ENEMY, source: 'default', error };
  }
}
