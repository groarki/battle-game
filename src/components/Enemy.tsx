import { Image, StyleSheet, Text, View } from 'react-native';
import { ENEMY_NAMES, EnemyType } from '../logic/characters';
import { ENEMY_IMAGES, EnemyPose } from './enemyImages';
import StaminaBar from './StaminaBar';

type Props = {
  type: EnemyType;
  strength: number;
  maxStamina: number;
  stamina: number;
  highlight?: 'strength' | 'stamina' | null;
  pose?: EnemyPose;
  hidden?: boolean;
};

export default function Enemy({
  type,
  strength,
  maxStamina,
  stamina,
  pose = 'idle',
  hidden = false,
  highlight = null,
}: Props) {
  const shownPose = stamina <= 0 ? 'defeated' : pose;

  return (
    <View style={styles.container}>
      <Text style={styles.name}>{hidden ? '???' : ENEMY_NAMES[type]}</Text>

      <Text style={[styles.strength, highlight === 'strength' && styles.highlight]}>
        Siła: {hidden ? '?' : strength}
      </Text>

      <View
        style={[styles.bar, hidden && styles.invisible, highlight === 'stamina' && styles.highlightBar]}
      >
        <StaminaBar value={stamina} max={maxStamina} />
      </View>
      {hidden ? (
        <View style={[styles.image, styles.mystery]}>
          <Text style={styles.mysteryText}>?</Text>
        </View>
      ) : (
        <Image source={ENEMY_IMAGES[type][shownPose]} style={styles.image} resizeMode="contain" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  name: {
    fontSize: 26,
    fontWeight: 'bold',
  },
  strength: {
    fontSize: 20,
    color: '#424242',
    marginBottom: 12
  },
  image: {
    width: '100%',
    height: 200,
    marginVertical: 12,
  },
  mystery: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#eee',
  },
  mysteryText: {
    fontSize: 120,
    fontWeight: 'bold',
    color: '#bbb',
  },
  bar: {
    width: '100%',
  },
  invisible: {
    opacity: 0,
  },
  highlight: {
    color: '#e67e22',
    fontWeight: 'bold',
  },
  highlightBar: {
    borderRadius: 8,
    backgroundColor: '#fff4e5',
  },
});
