import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Loading, Message } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { applyToProject, getAppliedIds, getProfile } from '../services/data';
import { errorMessage } from '../services/errors';
import { colors } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'ProjectDetails'>;

export default function ProjectDetailsScreen({ route, navigation }: Props) {
  const { project } = route.params;
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [applied, setApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const ids = await getAppliedIds(user.uid);
      setApplied(ids.includes(project.id));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [user, project.id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function apply() {
    if (!user) return;
    setBusy(true);
    try {
      if (!(await getProfile(user.uid))) {
        Alert.alert('Complete your profile', 'Please save your profile before applying.', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open profile', onPress: () => navigation.navigate('Profile') },
        ]);
        return;
      }
      await applyToProject(user.uid, project.id);
      setApplied(true);
      Alert.alert('Application sent', `You applied to ${project.title}.`);
    } catch (e) {
      Alert.alert('Could not apply', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Loading />;
  if (error) return <Message text={error} onRetry={load} />;

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}>
      <Text style={styles.title}>{project.title}</Text>
      <Text style={styles.body}>{project.description}</Text>
      <Text style={styles.label}>Required skills</Text>
      <Text style={styles.body}>{project.skills.join(', ')}</Text>
      <Text style={styles.label}>Budget</Text>
      <Text style={styles.body}>{project.budget}</Text>
      <Text style={styles.label}>Duration</Text>
      <Text style={styles.body}>{project.duration}</Text>
      <Button title={applied ? '✓ Applied' : 'Apply now'} onPress={apply} loading={busy} disabled={applied} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 8 },
  title: { fontSize: 24, fontWeight: '700', color: colors.text },
  label: { fontWeight: '700', color: colors.muted, marginTop: 12 },
  body: { fontSize: 16, color: colors.text, lineHeight: 23, marginBottom: 4 },
});
