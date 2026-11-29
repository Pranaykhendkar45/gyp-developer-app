import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { signOut } from 'firebase/auth';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Loading, Message } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { getAppliedIds, getProjects } from '../services/data';
import { errorMessage } from '../services/errors';
import { auth } from '../services/firebase';
import { colors } from '../theme';
import type { Project, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Projects'>;

export default function ProjectsScreen({ navigation }: Props) {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [projects, setProjects] = useState<Project[]>([]);
  const [applied, setApplied] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [onlyApplied, setOnlyApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const [list, ids] = await Promise.all([getProjects(), getAppliedIds(user.uid)]);
      setProjects(list);
      setApplied(ids);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Details screen se wapas aane par applied status refresh hota hai.
  useFocusEffect(useCallback(() => { load(); }, [load]));

  function logout() {
    signOut(auth).catch((e) => Alert.alert('Logout failed', errorMessage(e)));
  }

  const term = search.trim().toLowerCase();
  const visible = projects.filter(
    (p) =>
      (!onlyApplied || applied.includes(p.id)) &&
      [p.title, ...p.skills].join(' ').toLowerCase().includes(term),
  );

  // Pehli baar full loader; baad mein list dikhti rahti hai.
  if (loading && projects.length === 0) return <Loading />;

  return (
    <View style={styles.flex}>
      <View style={styles.header}>
        <View style={styles.row}>
          <Pressable onPress={() => navigation.navigate('Profile')}>
            <Text style={styles.link}>My profile</Text>
          </Pressable>
          <Pressable onPress={() => setOnlyApplied((v) => !v)}>
            <Text style={styles.link}>{onlyApplied ? 'Show all' : 'My applications'}</Text>
          </Pressable>
          <Pressable onPress={logout}>
            <Text style={styles.link}>Log out</Text>
          </Pressable>
        </View>
        <TextInput
          style={styles.search} value={search} onChangeText={setSearch}
          placeholder="Search by title or skill" placeholderTextColor={colors.muted}
        />
      </View>
      {error ? (
        <Message text={error} onRetry={load} />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(p) => p.id}
          refreshing={loading}
          onRefresh={load}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 16 }]}
          ListEmptyComponent={<Text style={styles.empty}>No projects to show.</Text>}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => navigation.navigate('ProjectDetails', { project: item })}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.muted} numberOfLines={2}>{item.description}</Text>
              <Text style={styles.skills}>{item.skills.join(' • ')}</Text>
              <Text style={styles.muted}>{item.budget} · {item.duration}</Text>
              {applied.includes(item.id) && <Text style={styles.badge}>✓ Applied</Text>}
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { padding: 16, paddingBottom: 8, gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  link: { color: colors.primary, fontWeight: '600', paddingVertical: 4 },
  search: {
    backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, padding: 12, color: colors.text,
  },
  list: { padding: 16, paddingTop: 8, gap: 12 },
  card: { backgroundColor: colors.card, borderRadius: 12, padding: 16, gap: 6 },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  muted: { color: colors.muted },
  skills: { color: colors.text, fontWeight: '500' },
  badge: { color: colors.primary, fontWeight: '700' },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 32 },
});
