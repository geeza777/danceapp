import { router, Slot, usePathname } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { glassAttr } from '@/components/ui';
import { useStore } from '@/lib/store';
import { BRAND, C, F, R, shadow } from '@/lib/theme';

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
    <View style={{ flex: 1, backgroundColor: 'transparent' }}>
      <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 14, paddingBottom: 4, alignItems: 'center', zIndex: 2 }}>
        <View
          {...glassAttr('base')}
          style={{
            width: '100%',
            maxWidth: 960,
            borderRadius: 28,
            backgroundColor: C.glass,
            borderWidth: 1,
            borderColor: C.glassEdge,
            boxShadow: shadow.glass,
            padding: 8,
            gap: 8,
            overflow: 'hidden',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 12 }}>
            <Pressable onPress={() => router.push('/')}>
              <Text style={{ fontFamily: F.bold, fontSize: 21, letterSpacing: -0.8, color: C.ink }}>{BRAND.name}</Text>
            </Pressable>
            <View style={{ flex: 1 }} />
            <Pressable
              onPress={() => router.push(`/${state.teacher.slug}` as any)}
              {...glassAttr('ink')}
              style={({ pressed }) => ({
                borderRadius: R.pill,
                backgroundColor: C.glassInk,
                boxShadow: shadow.glassInk,
                paddingHorizontal: 14,
                paddingVertical: 9,
                overflow: 'hidden',
                transform: [{ scale: pressed ? 0.96 : 1 }],
              })}
            >
              <Text style={{ fontFamily: F.semibold, fontSize: 13, color: C.onInk }}>My booking page ↗</Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxWidth: '100%' }} contentContainerStyle={{ flexGrow: 1 }}>
            <View style={{ flex: 1, flexDirection: 'row', backgroundColor: 'rgba(22,16,28,0.05)', borderRadius: R.pill, padding: 4 }}>
              {TABS.map((t) => {
                const active = t.href === '/teacher' ? path === '/teacher' : path.startsWith(t.href);
                return (
                  <Pressable
                    key={t.href}
                    onPress={() => router.replace(t.href as any)}
                    style={{
                      flex: 1,
                      alignItems: 'center',
                      paddingHorizontal: 14,
                      paddingVertical: 9,
                      borderRadius: R.pill,
                      backgroundColor: active ? 'rgba(255,255,255,0.92)' : 'transparent',
                      boxShadow: active ? 'inset 0px 1px 0px rgba(255,255,255,1), 0px 6px 14px -8px rgba(48,18,52,0.35)' : undefined,
                    }}
                  >
                    <Text style={{ fontFamily: active ? F.semibold : F.medium, fontSize: 14, color: active ? C.ink : C.muted }}>{t.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
      <View style={{ flex: 1 }}>
        <Slot />
      </View>
    </View>
  );
}
