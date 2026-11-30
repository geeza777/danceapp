import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { C, F, R, shadow } from '@/lib/theme';

type TP = { children: React.ReactNode; style?: StyleProp<TextStyle>; numberOfLines?: number };

export const Display = ({ children, style, size = 40 }: TP & { size?: number }) => (
  <Text style={[{ fontFamily: F.display, fontSize: size, lineHeight: size * 1.08, color: C.ink, letterSpacing: -size * 0.02 }, style]}>
    {children}
  </Text>
);
export const H2 = ({ children, style }: TP) => <Text style={[s.h2, style]}>{children}</Text>;
export const H3 = ({ children, style }: TP) => <Text style={[s.h3, style]}>{children}</Text>;
export const Body = ({ children, style, numberOfLines }: TP) => (
  <Text numberOfLines={numberOfLines} style={[s.body, style]}>
    {children}
  </Text>
);
export const Small = ({ children, style, numberOfLines }: TP) => (
  <Text numberOfLines={numberOfLines} style={[s.small, style]}>
    {children}
  </Text>
);
export const Label = ({ children, style }: TP) => <Text style={[s.label, style]}>{children}</Text>;

export const Eyebrow = ({ children, tone = 'accent' }: { children: React.ReactNode; tone?: 'accent' | 'brass' | 'ink' }) => {
  const bg = tone === 'accent' ? C.accentSoft : tone === 'brass' ? C.brassSoft : C.shell;
  const fg = tone === 'accent' ? C.accent : tone === 'brass' ? C.brass : C.inkSoft;
  return (
    <View style={[s.eyebrow, { backgroundColor: bg }]}>
      <Text style={[s.eyebrowText, { color: fg }]}>{children}</Text>
    </View>
  );
};

/** Double-bezel card: a quiet tray holding a paper core. */
export function Card({ children, style, inner, delay = 0 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; inner?: StyleProp<ViewStyle>; delay?: number }) {
  return (
    <Animated.View entering={FadeInDown.duration(650).delay(delay)} style={[s.shell, style]}>
      <View style={[s.core, inner]}>{children}</View>
    </Animated.View>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  arrow,
  disabled,
  style,
  small,
}: {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'ghost' | 'quiet' | 'danger';
  arrow?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
}) {
  const bg = variant === 'primary' ? C.ink : variant === 'ghost' ? C.paper : 'transparent';
  const fg = variant === 'primary' ? C.paper : variant === 'danger' ? C.red : C.ink;
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      style={({ pressed, hovered }: any) => [
        s.btn,
        small && s.btnSmall,
        { backgroundColor: bg, opacity: disabled ? 0.4 : 1 },
        variant === 'ghost' && { borderWidth: 1, borderColor: C.line },
        { transform: [{ scale: pressed ? 0.98 : 1 }] },
        hovered && variant === 'primary' && { backgroundColor: C.inkSoft },
        style,
      ]}
    >
      {({ hovered }: any) => (
        <>
          <Text style={[s.btnText, small && { fontSize: 13 }, { color: fg }]}>{label}</Text>
          {arrow ? (
            <View
              style={[
                s.btnIcon,
                { backgroundColor: variant === 'primary' ? 'rgba(255,253,249,0.14)' : C.shell },
                hovered && { transform: [{ translateX: 2 }, { translateY: -1 }, { scale: 1.05 }] },
              ]}
            >
              <Text style={{ color: fg, fontSize: 14, fontFamily: F.medium }}>↗</Text>
            </View>
          ) : null}
        </>
      )}
    </Pressable>
  );
}

export function Chip({ label, active, onPress, style }: { label: string; active?: boolean; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        s.chip,
        active && { backgroundColor: C.ink, borderColor: C.ink },
        { transform: [{ scale: pressed ? 0.97 : 1 }] },
        style,
      ]}
    >
      <Text style={[s.chipText, active && { color: C.paper }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, hint, style, ...props }: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      <View style={s.fieldShell}>
        <TextInput placeholderTextColor={C.faint} style={[s.input, props.multiline && { minHeight: 84, textAlignVertical: 'top' }, style]} {...props} />
      </View>
      {hint ? <Small>{hint}</Small> : null}
    </View>
  );
}

export function Row({ children, style, gap = 12 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: C.line, marginVertical: 4 }} />;
}

export function Screen({ children, max = 1080, pad = true }: { children: React.ReactNode; max?: number; pad?: boolean }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ alignItems: 'center' }}>
      <View style={{ width: '100%', maxWidth: max, paddingHorizontal: pad ? 20 : 0, paddingTop: 28, paddingBottom: 120 }}>{children}</View>
    </ScrollView>
  );
}

export function Avatar({ name, size = 56 }: { name: string; size?: number }) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('');
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', boxShadow: shadow.soft }}>
      <Text style={{ color: C.accentInk, fontFamily: F.display, fontSize: size * 0.38 }}>{initials}</Text>
    </View>
  );
}

export function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <View style={{ gap: 4, flex: 1, minWidth: 140 }}>
      <Small>{label}</Small>
      <Display size={32}>{value}</Display>
      {note ? <Small style={{ color: C.faint }}>{note}</Small> : null}
    </View>
  );
}

export const webOnly = Platform.OS === 'web';

const s = StyleSheet.create({
  h2: { fontFamily: F.display, fontSize: 26, lineHeight: 30, color: C.ink, letterSpacing: -0.4 },
  h3: { fontFamily: F.semibold, fontSize: 16, lineHeight: 22, color: C.ink },
  body: { fontFamily: F.body, fontSize: 15, lineHeight: 23, color: C.inkSoft },
  small: { fontFamily: F.body, fontSize: 13, lineHeight: 19, color: C.muted },
  label: { fontFamily: F.semibold, fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase', color: C.muted },
  eyebrow: { alignSelf: 'flex-start', borderRadius: R.pill, paddingHorizontal: 12, paddingVertical: 5 },
  eyebrowText: { fontFamily: F.semibold, fontSize: 10, letterSpacing: 2, textTransform: 'uppercase' },
  shell: { backgroundColor: C.shell, borderRadius: R.xl, padding: 6, borderWidth: 1, borderColor: C.line },
  core: {
    backgroundColor: C.paper,
    borderRadius: R.xl - 6,
    padding: 22,
    gap: 14,
    boxShadow: `inset 0px 1px 1px rgba(255,255,255,0.9), ${shadow.soft}`,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: R.pill,
    paddingLeft: 22,
    paddingRight: 8,
    paddingVertical: 8,
    minHeight: 48,
    alignSelf: 'flex-start',
  },
  btnSmall: { minHeight: 38, paddingLeft: 16, paddingRight: 16 },
  btnText: { fontFamily: F.semibold, fontSize: 15, paddingRight: 14 },
  btnIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginLeft: -8 },
  chip: { borderRadius: R.pill, borderWidth: 1, borderColor: C.line, backgroundColor: C.paper, paddingHorizontal: 14, paddingVertical: 9 },
  chipText: { fontFamily: F.medium, fontSize: 14, color: C.ink },
  fieldShell: { backgroundColor: C.shell, borderRadius: R.md, padding: 3 },
  input: {
    backgroundColor: C.paper,
    borderRadius: R.md - 3,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: F.body,
    fontSize: 15,
    color: C.ink,
    outlineStyle: 'none' as any,
  },
});
