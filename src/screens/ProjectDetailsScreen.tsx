import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppliedBadge, Avatar, Button, Loading, Message, SkillChips } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { applyToProject, getAppliedIds, getProfile } from '../services/data';
import { errorMessage } from '../services/errors';
import { colors, shadow } from '../theme';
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
    <View style={styles.flex}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.top}>
          <Avatar label={project.title} size={64} />
          <Text style={styles.title}>{project.title}</Text>
        </View>
        <View style={styles.tiles}>
          <View style={styles.tile}>
            <Text style={styles.tileLabel}>Budget</Text>
            <Text style={styles.tileValue}>{project.budget}</Text>
          </View>
          <View style={styles.tile}>
            <Text style={styles.tileLabel}>Duration</Text>
            <Text style={styles.tileValue}>{project.duration}</Text>
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.heading}>About this project</Text>
          <Text style={styles.body}>{project.description}</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.heading}>Required skills</Text>
          <SkillChips skills={project.skills} />
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        {applied ? <AppliedBadge /> : <Button title="Apply now" onPress={apply} loading={busy} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, gap: 16 },
  top: { alignItems: 'center', gap: 12, paddingVertical: 8 },
  title: { fontSize: 24, fontWeight: '600', color: colors.text, textAlign: 'center' },
  tiles: { flexDirection: 'row', gap: 12 },
  tile: { flex: 1, backgroundColor: colors.card, borderRadius: 16, padding: 16, ...shadow },
  tileLabel: { color: colors.muted, fontSize: 13 },
  tileValue: { color: colors.primary, fontSize: 18, fontWeight: '600', marginTop: 4 },
  section: { backgroundColor: colors.card, borderRadius: 20, padding: 16, gap: 12, ...shadow },
  heading: { fontSize: 16, fontWeight: '600', color: colors.text },
  body: { fontSize: 16, color: colors.text, lineHeight: 24 },
  footer: {
    padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: colors.border,
    alignItems: 'stretch', justifyContent: 'center',
  },
});
