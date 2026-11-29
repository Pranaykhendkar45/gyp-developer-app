import {
  ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View,
} from 'react-native';
import { colors } from '../theme';

type ButtonProps = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export function Button({ title, onPress, loading, disabled }: ButtonProps) {
  const off = loading || disabled;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [styles.button, (off || pressed) && styles.dim]}
    >
      {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{title}</Text>}
    </Pressable>
  );
}

export function Field({ label, style, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        style={[styles.input, style]}
        {...props}
      />
    </View>
  );
}

export function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

export function Message({ text, onRetry }: { text: string; onRetry?: () => void }) {
  return (
    <View style={styles.center}>
      <Text style={styles.message}>{text}</Text>
      {onRetry && <Button title="Try again" onPress={onRetry} />}
    </View>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: colors.primary, borderRadius: 10, padding: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  dim: { opacity: 0.6 },
  field: { marginBottom: 14 },
  label: { color: colors.text, fontWeight: '600', marginBottom: 6 },
  input: {
    backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, padding: 12, fontSize: 16, color: colors.text,
  },
  center: { flex: 1, justifyContent: 'center', padding: 24, gap: 16 },
  message: { textAlign: 'center', color: colors.muted, fontSize: 16 },
});
