import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

export type NoticeTone = 'warning' | 'danger';

type Props = {
  visible: boolean;
  tone: NoticeTone;
  title: string;
  message: string;
  detail?: string;
  busy?: boolean;
  buttonLabel: string;
  onClose: () => void;
};

const TONE_COLORS: Record<NoticeTone, string> = {
  warning: '#e67e22',
  danger: '#c0392b',
};

const ACCENT = '#1a2f6b';

export default function NoticeModal({
  visible,
  tone,
  title,
  message,
  detail,
  busy = false,
  buttonLabel,
  onClose,
}: Props) {
  const color = TONE_COLORS[tone];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={[styles.title, { color }]}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          {(busy || detail) && (
            <View style={styles.detailRow}>
              {busy && <ActivityIndicator color={ACCENT} />}
              {detail && <Text style={styles.detail}>{detail}</Text>}
            </View>
          )}
          <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            onPress={onClose}
          >
            <Text style={styles.buttonText}>{buttonLabel}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    color: '#424242',
    textAlign: 'center',
    lineHeight: 21,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  detail: {
    fontSize: 15,
    fontWeight: '600',
    color: '#424242',
  },
  button: {
    marginTop: 4,
    borderRadius: 10,
    paddingVertical: 12,
    backgroundColor: ACCENT,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
