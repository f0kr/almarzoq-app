import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/screen-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Toast } from '@/components/ui/toast';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useToast } from '@/hooks/use-toast';
import type { Gender, ProfileUpdate } from '@/lib/api';
import { t } from '@/lib/i18n';
import { useUpdateProfile } from '@/lib/queries';
import { useSession } from '@/lib/session';

const PHONE_RE = /^\+?[0-9\s-]{7,20}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Edit the same details as the web's profile page (PATCH /api/profile).
 * Only fields the student actually changed are sent: until the backend's /me
 * returns the profile fields, the form can't know their stored values, and
 * sending an untouched empty field would wipe them.
 */
export default function EditProfileScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { user, updateUser } = useSession();
  const update = useUpdateProfile();

  const initial = {
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    dateOfBirth: user?.dateOfBirth ? user.dateOfBirth.slice(0, 10) : '',
    gender: (user?.gender ?? null) as Gender | null,
    bio: user?.bio ?? '',
  };
  const [form, setForm] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const changes: ProfileUpdate = {};
  if (form.name.trim() !== initial.name) changes.name = form.name.trim();
  if (form.phone.trim() !== initial.phone) changes.phone = form.phone.trim() || null;
  if (form.bio.trim() !== initial.bio) changes.bio = form.bio.trim() || null;
  if (form.gender !== initial.gender) changes.gender = form.gender;
  if (form.dateOfBirth.trim() !== initial.dateOfBirth) {
    const value = form.dateOfBirth.trim();
    changes.dateOfBirth = value ? new Date(`${value}T00:00:00.000Z`).toISOString() : null;
  }
  const dirty = Object.keys(changes).length > 0;

  function validate(): string | null {
    if (changes.name !== undefined && changes.name.length < 2) return t.profile.nameMin;
    if (changes.phone && !PHONE_RE.test(changes.phone)) return t.profile.phoneInvalid;
    if (changes.bio && changes.bio.length > 500) return t.profile.bioMax;
    const dob = form.dateOfBirth.trim();
    if (changes.dateOfBirth !== undefined && dob) {
      const date = new Date(`${dob}T00:00:00.000Z`);
      if (!DATE_RE.test(dob) || Number.isNaN(date.getTime()) || date > new Date()) {
        return t.profile.dobInvalid;
      }
    }
    return null;
  }

  function onSave() {
    const problem = validate();
    setError(problem);
    if (problem || !dirty) return;
    update.mutate(changes, {
      onSuccess: (saved) => {
        updateUser(saved);
        toast.show(t.profile.profileUpdated);
        setTimeout(() => router.back(), 700);
      },
      onError: (err) => setError(err.message),
    });
  }

  const genders: { value: Gender | null; label: string }[] = [
    { value: null, label: t.profile.genderNone },
    { value: 'MALE', label: t.profile.genderMale },
    { value: 'FEMALE', label: t.profile.genderFemale },
    { value: 'UNSPECIFIED', label: t.profile.genderUnspecified },
  ];

  return (
    <ThemedView style={styles.container}>
      <ScreenHeader title={t.profile.editProfile} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.five }]}
          keyboardShouldPersistTaps="handled">
          <ThemedText type="sectionTitle">{t.profile.personalDetails}</ThemedText>

          <TextField
            label={t.profile.fullName}
            value={form.name}
            onChangeText={(v) => set('name', v)}
            placeholder={t.profile.namePlaceholder}
            autoComplete="name"
            maxLength={60}
          />
          <TextField
            label={t.profile.phone}
            value={form.phone}
            onChangeText={(v) => set('phone', v)}
            keyboardType="phone-pad"
            autoComplete="tel"
            placeholder="+964 …"
          />
          <TextField
            label={t.profile.dateOfBirth}
            value={form.dateOfBirth}
            onChangeText={(v) => set('dateOfBirth', v)}
            placeholder={t.profile.dateFormat}
            keyboardType="numbers-and-punctuation"
            autoComplete="birthdate-full"
            maxLength={10}
          />

          <View style={styles.fieldGroup}>
            <ThemedText type="smallBold" themeColor="textSecondary">
              {t.profile.gender}
            </ThemedText>
            <View style={styles.chips} accessibilityRole="radiogroup">
              {genders.map((g) => {
                const active = form.gender === g.value;
                return (
                  <Pressable
                    key={g.label}
                    onPress={() => set('gender', g.value)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? theme.tint : theme.backgroundElement,
                        borderColor: active ? theme.tint : theme.border,
                      },
                    ]}>
                    <ThemedText
                      style={[styles.chipLabel, { color: active ? theme.onTint : theme.textSecondary }]}>
                      {g.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <TextField
            label={t.profile.aboutMe}
            value={form.bio}
            onChangeText={(v) => set('bio', v)}
            placeholder={t.profile.bioPlaceholder}
            multiline
            maxLength={500}
            style={styles.bio}
          />

          {error && (
            <ThemedText type="small" themeColor="danger">
              {error}
            </ThemedText>
          )}

          <Button
            title={t.profile.saveChanges}
            onPress={onSave}
            loading={update.isPending}
            disabled={!dirty}
          />
        </ScrollView>
      </KeyboardAvoidingView>
      <Toast message={toast.message} bottomOffset={insets.bottom + Spacing.five} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  content: { paddingHorizontal: 20, gap: Spacing.three },
  fieldGroup: { gap: Spacing.two },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: {
    borderRadius: Radius.chip,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: Spacing.two,
  },
  chipLabel: { fontFamily: Fonts.sansMedium, fontSize: 12.5 },
  bio: { minHeight: 110, textAlignVertical: 'top' },
});
