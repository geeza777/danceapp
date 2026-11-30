import { router, Slot, usePathname } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '@/lib/store';
import { BRAND, C, F, R } from '@/lib/theme';

const TABS = [
  { href: '/teacher', label: 'Diary' },
  { href: '/teacher/lessons', label: 'Lessons' },
  { href: '/teacher/availability', label: 'Hours' },
  { href: '/teacher/settings', label: 'Settings' },
] as const;

export default function TeacherLayout() {
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const { state } = useStore();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ paddingTop: insets.top + 14, paddingHorizontal: 16, paddingBottom: 6, alignItems: 'center', zIndex: 2 }}>
        <View style={{ width: '100%', maxWidth: 960, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Pressable onPress={() => router.push('/')}>
            <Text style={{ fontFamily: F.display, fontSize: 22, color: C.ink }}>{BRAND.name}</Text>
          </Pressable>
          <View style={{ flex: 1 }} />
          <Pressable
            onPress={() => router.push(`/${state.teacher.slug}` as any)}
            style={({ pressed }) => ({ borderRadius: R.pill, borderWidth: 1, borderColor: C.line, backgroundColor: C.paper, paddingHorizontal: 14, paddingVertical: 8, transform: [{ scale: pressed ? 0.97 : 1 }] })}
          >
            <Text style={{ fontFamily: F.semibold, fontSize: 13, color: C.ink }}>My booking page ↗</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14, maxWidth: '100%' }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
          <View style={{ flexDirection: 'row', backgroundColor: C.shell, borderRadius: R.pill, padding: 4, borderWidth: 1, borderColor: C.line }}>
            {TABS.map((t) => {
              const active = t.href === '/teacher' ? path === '/teacher' : path.startsWith(t.href);
              return (
                <Pressable
                  key={t.href}
                  onPress={() => router.replace(t.href as any)}
                  style={{ paddingHorizontal: 18, paddingVertical: 9, borderRadius: R.pill, backgroundColor: active ? C.paper : 'transparent', boxShadow: active ? '0px 4px 12px -6px rgba(42,31,26,0.25)' : undefined }}
                >
                  <Text style={{ fontFamily: active ? F.semibold : F.medium, fontSize: 14, color: active ? C.ink : C.muted }}>{t.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </View>
      <View style={{ flex: 1 }}>
        <Slot />
      </View>
    </View>
  );
}
