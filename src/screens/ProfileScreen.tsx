import { useCallback, useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Field, Loading, Message } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { getProfile, saveProfile } from '../services/data';
import { errorMessage } from '../services/errors';

export default function ProfileScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [skills, setSkills] = useState('');
  const [experience, setExperience] = useState('');
  const [contact, setContact] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setLoadError('');
    try {
      const p = await getProfile(user.uid);
      if (p) {
        setName(p.name);
        setSkills(p.skills.join(', '));
        setExperience(p.experience);
        setContact(p.contact);
      }
    } catch (e) {
      setLoadError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  async function save() {
    if (!user) return;
    const skillList = skills.split(',').map((s) => s.trim()).filter(Boolean);
    if (!name.trim() || skillList.length === 0 || !experience.trim() || !contact.trim()) {
      return Alert.alert('Missing details', 'Please fill in all fields.');
    }
    if (skillList.length > 30) return Alert.alert('Too many skills', 'Add up to 30 skills.');
    setSaving(true);
    try {
      await saveProfile(user.uid, {
        name: name.trim(), skills: skillList,
        experience: experience.trim(), contact: contact.trim(),
      });
      Alert.alert('Saved', 'Your profile has been updated.');
    } catch (e) {
      Alert.alert('Could not save', errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading />;
  // Load fail hone par form nahi dikhate, warna khali data purani profile ko overwrite kar sakta hai.
  if (loadError) return <Message text={loadError} onRetry={load} />;

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.flex} keyboardVerticalOffset={90}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Field label="Name" value={name} onChangeText={setName} maxLength={80} />
        <Field label="Skills (comma separated)" value={skills} onChangeText={setSkills} maxLength={300} />
        <Field label="Experience" value={experience} onChangeText={setExperience}
          multiline maxLength={1000} style={styles.multi} />
        <Field label="Contact (phone or email)" value={contact} onChangeText={setContact}
          autoCapitalize="none" maxLength={100} />
        <Button title="Save profile" onPress={save} loading={saving} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 20 },
  multi: { minHeight: 100, textAlignVertical: 'top' },
});
