import AsyncStorage from '@react-native-async-storage/async-storage';
import { EnemyTemplate, isEnemyTemplate } from '../logic/characters';

const CACHE_KEY = 'battle-game.enemy-cache.v1';
const MAX_TEMPLATES = 10;

export async function loadCachedEnemies(): Promise<EnemyTemplate[]> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isEnemyTemplate) : [];
  } catch {
    return [];
  }
}

export async function cacheEnemy(template: EnemyTemplate): Promise<void> {
  try {
    const cached = await loadCachedEnemies();
    const updated = [template, ...cached].slice(0, MAX_TEMPLATES);
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(updated));
  } catch {}
}
