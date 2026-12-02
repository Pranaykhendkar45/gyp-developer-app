import {
  ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View,
} from 'react-native';
import { colors, shadow } from '../theme';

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

export function SkillChips({ skills }: { skills: string[] }) {
  return (
    <View style={styles.chips}>
      {skills.map((skill, i) => (
        <View key={`${skill}-${i}`} style={styles.chip}>
          <Text style={styles.chipText}>{skill}</Text>
        </View>
      ))}
    </View>
  );
}

// Poore app mein "Applied" status ek hi tarah dikhta hai.
export function AppliedBadge() {
  return (
    <View style={styles.badge}>
      <View style={styles.badgeDot} />
      <Text style={styles.badgeText}>Applied</Text>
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
  badge: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badgeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  badgeText: { color: colors.primary, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: colors.chip, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 },
  chipText: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  button: { backgroundColor: colors.primary, borderRadius: 10, padding: 16, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  dim: { opacity: 0.6 },
  field: { marginBottom: 16 },
  label: { color: colors.text, fontWeight: '600', marginBottom: 8 },
  input: {
    backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
    borderRadius: 14, padding: 14, fontSize: 16, color: colors.text,
  },
  center: { flex: 1, justifyContent: 'center', padding: 24, gap: 16 },
  message: { textAlign: 'center', color: colors.muted, fontSize: 16 },
});

// Project ke naam ka pehla akshar, rang title se tay hota hai.
const tints = ['#0B6E4F', '#1D5FA8', '#8A4B08', '#6B3FA0', '#A3324A', '#3F6B1E'];
export function Avatar({ label, size = 48 }: { label: string; size?: number }) {
  const sum = [...label].reduce((a, c) => a + c.charCodeAt(0), 0);
  return (
    <View style={{ width: size, height: size, borderRadius: size / 3, backgroundColor: tints[sum % tints.length], alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#fff', fontWeight: '600', fontSize: size * 0.4 }}>{(label.trim()[0] ?? '?').toUpperCase()}</Text>
    </View>
  );
}
