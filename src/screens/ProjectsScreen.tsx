import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppliedBadge, Avatar, Loading, Message, SkillChips } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { getAppliedIds, getProjects } from '../services/data';
import { errorMessage } from '../services/errors';
import { colors, shadow } from '../theme';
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

  const term = search.trim().toLowerCase();
  const visible = projects.filter(
    (p) =>
      (!onlyApplied || applied.includes(p.id)) &&
      [p.title, ...p.skills].join(' ').toLowerCase().includes(term),
  );
  const name = (user?.email ?? 'developer').split('@')[0];

  if (loading && projects.length === 0) return <Loading />;

  const header = (
    <View style={[styles.hero, { paddingTop: insets.top + 16 }]}>
      <Text style={styles.hello}>Hi, {name}</Text>
      <Text style={styles.heroTitle}>Find your next project</Text>
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{projects.length}</Text>
          <Text style={styles.statLabel}>Open projects</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{applied.length}</Text>
          <Text style={styles.statLabel}>Applied</Text>
        </View>
      </View>
      <TextInput
        style={styles.search} value={search} onChangeText={setSearch}
        placeholder="Search by title or skill" placeholderTextColor={colors.muted}
      />
    </View>
  );

  return (
    <View style={styles.flex}>
      {error ? (
        <View style={styles.flex}>{header}<Message text={error} onRetry={load} /></View>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(p) => p.id}
          refreshing={loading}
          onRefresh={load}
          ListHeaderComponent={header}
          contentContainerStyle={{ paddingBottom: 96 + insets.bottom, gap: 12 }}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {onlyApplied ? 'You have not applied to any project yet.' : 'No projects to show.'}
            </Text>
          }
          renderItem={({ item }: { item: Project }) => (
            <Pressable
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
              onPress={() => navigation.navigate('ProjectDetails', { project: item })}
            >
              <View style={styles.cardTop}>
                <Avatar label={item.title} />
                <View style={styles.flex}>
                  <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                  <Text style={styles.meta}>{item.duration}</Text>
                </View>
                <Text style={styles.budget}>{item.budget}</Text>
              </View>
              <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
              <SkillChips skills={item.skills} />
              {applied.includes(item.id) && <AppliedBadge />}
            </Pressable>
          )}
        />
      )}

      <View style={[styles.bar, { paddingBottom: insets.bottom + 8 }]}>
        {[
          { key: 'explore', label: 'Explore', active: !onlyApplied, onPress: () => setOnlyApplied(false) },
          { key: 'apps', label: `Applications (${applied.length})`, active: onlyApplied, onPress: () => setOnlyApplied(true) },
          { key: 'profile', label: 'Profile', active: false, onPress: () => navigation.navigate('Profile') },
        ].map((t) => (
          <Pressable key={t.key} accessibilityRole="tab" accessibilityState={{ selected: t.active }}
            style={[styles.barItem, t.active && styles.barItemActive]} onPress={t.onPress}>
            <Text style={[styles.barText, t.active && styles.barTextActive]}>{t.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: {
    backgroundColor: colors.dark, paddingHorizontal: 20, paddingBottom: 24, gap: 8,
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28, marginBottom: 16,
  },
  hello: { color: colors.accent, fontSize: 15 },
  heroTitle: { color: '#fff', fontSize: 26, fontWeight: '600', marginBottom: 8 },
  stats: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  stat: { flex: 1, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 16, padding: 14 },
  statNum: { color: '#fff', fontSize: 24, fontWeight: '600' },
  statLabel: { color: colors.accent, fontSize: 13 },
  search: {
    backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 16, minHeight: 48,
    fontSize: 16, color: colors.text,
  },
  card: {
    backgroundColor: colors.card, borderRadius: 20, padding: 16, gap: 12,
    marginHorizontal: 16, ...shadow,
  },
  pressed: { opacity: 0.85 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontSize: 17, fontWeight: '600', color: colors.text },
  meta: { color: colors.muted, fontSize: 13, marginTop: 2 },
  budget: { color: colors.primary, fontWeight: '600', fontSize: 15 },
  desc: { color: colors.muted, lineHeight: 20 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40, paddingHorizontal: 32 },
  bar: {
    position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: 8,
    paddingHorizontal: 12, paddingTop: 8, backgroundColor: '#fff',
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  barItem: { flex: 1, minHeight: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  barItemActive: { backgroundColor: colors.chip },
  barText: { color: colors.muted, fontWeight: '600', fontSize: 13, textAlign: 'center' },
  barTextActive: { color: colors.primary },
});
