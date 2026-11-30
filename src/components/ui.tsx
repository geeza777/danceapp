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

import '@/lib/glass';
import { C, F, R, shadow } from '@/lib/theme';

type TP = { children: React.ReactNode; style?: StyleProp<TextStyle>; numberOfLines?: number };

// RNW renders dataSet as data-* attributes; the glass CSS keys off data-glass.
export const glassAttr = (kind: 'base' | 'thin' | 'ink' | 'flat' = 'base') => ({ dataSet: { glass: kind } }) as any;

export const Display = ({ children, style, size = 40 }: TP & { size?: number }) => (
  <Text style={[{ fontFamily: F.display, fontSize: size, lineHeight: size * 1.04, color: C.ink, letterSpacing: -size * 0.035 }, style]}>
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
/** Field and section labels: plain sentence case, never shouted. */
export const Label = ({ children, style }: TP) => <Text style={[s.label, style]}>{children}</Text>;

/** A short lead-in line above a heading, in the accent colour. No pill, no caps. */
export const Eyebrow = ({ children, tone = 'accent' }: { children: React.ReactNode; tone?: 'accent' | 'brass' | 'ink' }) => {
  const fg = tone === 'accent' ? C.accent : tone === 'brass' ? C.brass : C.inkSoft;
  return <Text style={[s.eyebrow, { color: fg }]}>{children}</Text>;
};

/** A frosted glass panel. `inner` styles the content box (kept for older call sites). */
export function Card({
  children,
  style,
  inner,
  delay = 0,
  tone = 'light',
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  inner?: StyleProp<ViewStyle>;
  delay?: number;
  tone?: 'light' | 'ink';
}) {
  const ink = tone === 'ink' || isInk(inner);
  return (
    <Animated.View entering={FadeInDown.duration(700).delay(delay)} style={[{ borderRadius: R.xl }, style]}>
      <View {...glassAttr(ink ? 'ink' : 'base')} style={[s.glass, ink && s.glassInk, inner, ink && { backgroundColor: C.glassInk }]}>
        {children}
      </View>
    </Animated.View>
  );
}

function isInk(st: StyleProp<ViewStyle>): boolean {
  const flat = StyleSheet.flatten(st) as ViewStyle | undefined;
  return !!flat && (flat.backgroundColor === C.ink || flat.backgroundColor === C.glassInk);
}

/** Inset well inside a glass panel (summaries, embed code, stats). */
export function Well({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.well, style]}>{children}</View>;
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
  const primary = variant === 'primary';
  const glassy = primary || variant === 'ghost';
  const fg = primary ? C.onInk : variant === 'danger' ? C.red : C.ink;
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      {...(glassy ? glassAttr(primary ? 'ink' : 'thin') : {})}
      style={({ pressed, hovered }: any) => [
        s.btn,
        small && s.btnSmall,
        !arrow && { paddingRight: small ? 16 : 22 },
        primary && { backgroundColor: hovered ? 'rgba(22,16,28,0.92)' : C.glassInk, boxShadow: shadow.glassInk },
        variant === 'ghost' && { backgroundColor: hovered ? 'rgba(255,255,255,0.7)' : C.glass, borderWidth: 1, borderColor: C.glassEdge, boxShadow: shadow.glass },
        { opacity: disabled ? 0.4 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
        style,
      ]}
    >
      {({ hovered }: any) => (
        <>
          <Text style={[s.btnText, small && { fontSize: 13 }, { color: fg }, !arrow && { paddingRight: 0 }]}>{label}</Text>
          {arrow ? (
            <View
              style={[
                s.btnIcon,
                { backgroundColor: primary ? 'rgba(255,255,255,0.16)' : 'rgba(22,16,28,0.06)' },
                hovered && { transform: [{ translateX: 2 }, { translateY: -1 }, { scale: 1.06 }] },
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
      {...glassAttr(active ? 'ink' : 'thin')}
      style={({ pressed }) => [
        s.chip,
        active && { backgroundColor: C.glassInk, borderColor: 'rgba(255,255,255,0.18)', boxShadow: shadow.glassInk },
        { transform: [{ scale: pressed ? 0.96 : 1 }] },
        style,
      ]}
    >
      <Text style={[s.chipText, active && { color: C.onInk }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, hint, style, ...props }: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={{ gap: 7 }}>
      <Label>{label}</Label>
      <View style={s.fieldShell}>
        <TextInput placeholderTextColor={C.faint} style={[s.input, props.multiline && { minHeight: 84, textAlignVertical: 'top' }, style]} {...props} />
      </View>
      {hint ? <Small>{hint}</Small> : null}
    </View>
  );
}

export function Row({ children, style, gap = 12, ...rest }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; gap?: number; dataSet?: Record<string, string> }) {
  return (
    <View {...(rest as any)} style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>
      {children}
    </View>
  );
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: C.line, marginVertical: 4 }} />;
}

export function Screen({ children, max = 1080, pad = true }: { children: React.ReactNode; max?: number; pad?: boolean }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: 'transparent' }} contentContainerStyle={{ alignItems: 'center' }}>
      <View style={{ width: '100%', maxWidth: max, paddingHorizontal: pad ? 18 : 0, paddingTop: 24, paddingBottom: 120 }}>{children}</View>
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
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: C.accent,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.8)',
        boxShadow: `inset 0px 1px 0px rgba(255,255,255,0.45), 0px 12px 28px -12px rgba(194,31,60,0.6)`,
      }}
    >
      <Text style={{ color: C.accentInk, fontFamily: F.bold, fontSize: size * 0.36, letterSpacing: -0.5 }}>{initials}</Text>
    </View>
  );
}

export function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <View style={{ gap: 4, flex: 1, minWidth: 140 }}>
      <Small>{label}</Small>
      <Display size={34}>{value}</Display>
      {note ? <Small style={{ color: C.faint }}>{note}</Small> : null}
    </View>
  );
}

export const webOnly = Platform.OS === 'web';

const s = StyleSheet.create({
  h2: { fontFamily: F.bold, fontSize: 26, lineHeight: 30, color: C.ink, letterSpacing: -0.8 },
  h3: { fontFamily: F.semibold, fontSize: 16, lineHeight: 22, color: C.ink, letterSpacing: -0.2 },
  body: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.inkSoft },
  small: { fontFamily: F.body, fontSize: 13, lineHeight: 19, color: C.muted },
  label: { fontFamily: F.semibold, fontSize: 13, lineHeight: 18, color: C.muted },
  eyebrow: { fontFamily: F.semibold, fontSize: 14, lineHeight: 20 },
  glass: {
    backgroundColor: C.glass,
    borderRadius: R.xl,
    padding: 22,
    gap: 14,
    borderWidth: 1,
    borderColor: C.glassEdge,
    boxShadow: shadow.glass,
    overflow: 'hidden',
  },
  glassInk: { borderColor: 'rgba(255,255,255,0.16)', boxShadow: shadow.glassInk },
  well: { backgroundColor: C.bg, borderRadius: R.lg, padding: 16, gap: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)' },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: R.pill,
    paddingLeft: 22,
    paddingRight: 7,
    paddingVertical: 7,
    minHeight: 50,
    alignSelf: 'flex-start',
    overflow: 'hidden',
  },
  btnSmall: { minHeight: 40, paddingLeft: 16, paddingRight: 16 },
  btnText: { fontFamily: F.semibold, fontSize: 15, paddingRight: 12, letterSpacing: -0.1 },
  btnIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginLeft: -6 },
  chip: {
    borderRadius: R.pill,
    borderWidth: 1,
    borderColor: C.glassEdge,
    backgroundColor: C.glass,
    paddingHorizontal: 15,
    paddingVertical: 10,
    boxShadow: 'inset 0px 1px 0px rgba(255,255,255,0.9), 0px 6px 16px -10px rgba(48,18,52,0.25)',
    overflow: 'hidden',
  },
  chipText: { fontFamily: F.medium, fontSize: 14, color: C.ink },
  fieldShell: {
    backgroundColor: C.paper,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.glassEdge,
    boxShadow: 'inset 0px 1px 2px rgba(48,18,52,0.06), 0px 1px 0px rgba(255,255,255,0.9)',
  },
  input: {
    backgroundColor: 'transparent',
    borderRadius: R.md,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontFamily: F.body,
    fontSize: 16,
    color: C.ink,
    outlineStyle: 'none' as any,
  },
});
