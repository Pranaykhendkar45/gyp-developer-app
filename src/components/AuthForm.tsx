import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { errorMessage } from '../services/errors';
import { colors } from '../theme';
import { Button, Field } from './ui';

type Props = {
  title: string;
  submitLabel: string;
  switchLabel: string;
  onSubmit: (email: string, password: string) => Promise<unknown>;
  onSwitch: () => void;
};

export default function AuthForm({ title, submitLabel, switchLabel, onSubmit, onSwitch }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Please enter a valid email address.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    setError('');
    setBusy(true);
    try {
      await onSubmit(email.trim(), password);
      // Success par AuthContext screen khud badal deta hai.
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.flex}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{title}</Text>
        <Field label="Email" value={email} onChangeText={setEmail}
          keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
        <Field label="Password" value={password} onChangeText={setPassword}
          secureTextEntry autoCapitalize="none" />
        {!!error && <Text style={styles.error}>{error}</Text>}
        <Button title={submitLabel} onPress={submit} loading={busy} />
        <Pressable onPress={onSwitch} disabled={busy}>
          <Text style={styles.link}>{switchLabel}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  title: { fontSize: 28, fontWeight: '700', color: colors.text, marginBottom: 24 },
  error: { color: colors.error, marginBottom: 12 },
  link: { color: colors.primary, textAlign: 'center', padding: 16, fontWeight: '600' },
});
