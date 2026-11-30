import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Body, Button, Card, Chip, Display, Field, H2, Label, Row, Screen, Small } from '@/components/ui';
import { uid } from '@/lib/format';
import { useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';
import { PaymentMode, Teacher, Venue } from '@/lib/types';

const MODES: { m: PaymentMode; label: string; note: string }[] = [
  { m: 'online', label: 'Full payment', note: 'Students pay the whole price when they book.' },
  { m: 'deposit', label: 'Deposit', note: 'Students pay part now and the rest on the day.' },
  { m: 'in_person', label: 'Pay on the day', note: 'No card needed to book. Cash or transfer at the lesson.' },
];

const num = (s: string, min = 0, max = 1000) => Math.min(max, Math.max(min, parseInt(s, 10) || 0));
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

export default function Settings() {
  const { state, updateTeacher, reset } = useStore();
  const t = state.teacher;
  const [f, setF] = useState({
    name: t.name, slug: t.slug, headline: t.headline, bio: t.bio, instagram: t.instagram, styles: t.styles.join(', '),
    deposit: String(t.depositPercent), cancelH: String(t.cancellationHours), lateFee: String(t.lateCancelFeePercent),
    notice: String(t.minNoticeHours), buffer: String(t.bufferMins), horizon: String(t.horizonDays),
  });
  const [mode, setMode] = useState<PaymentMode>(t.paymentMode);
  const [venues, setVenues] = useState<Venue[]>(t.venues);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const on = (k: keyof typeof f) => (v: string) => {
    setSaved(false);
    setF((x) => ({ ...x, [k]: v }));
  };

  const save = () => {
    const patch: Partial<Teacher> = {
      name: f.name.trim() || t.name,
      slug: slugify(f.slug) || t.slug,
      headline: f.headline.trim(),
      bio: f.bio.trim(),
      instagram: f.instagram.replace(/^@/, '').trim(),
      styles: f.styles.split(',').map((s) => s.trim()).filter(Boolean),
      paymentMode: mode,
      depositPercent: num(f.deposit, 5, 90),
      cancellationHours: num(f.cancelH, 0, 168),
      lateCancelFeePercent: num(f.lateFee, 0, 100),
      minNoticeHours: num(f.notice, 0, 168),
      bufferMins: num(f.buffer, 0, 120),
      horizonDays: num(f.horizon, 7, 120),
      venues: venues.filter((v) => v.name.trim()),
    };
    updateTeacher(patch);
    setF((x) => ({ ...x, slug: patch.slug! }));
    setSaved(true);
  };

  return (
    <Screen max={760}>
      <View style={{ gap: 8, marginBottom: 24 }}>
        <Display size={36}>Settings</Display>
        <Body>Your profile, how students pay and your cancellation policy.</Body>
      </View>

      <View style={{ gap: 16 }}>
        <Card inner={{ gap: 14 }}>
          <H2>Profile</H2>
          <Field label="Your name" value={f.name} onChangeText={on('name')} />
          <Field label="Booking link" value={f.slug} onChangeText={on('slug')} hint={`Your page: /${slugify(f.slug) || t.slug}`} autoCapitalize="none" />
          <Field label="Headline" value={f.headline} onChangeText={on('headline')} />
          <Field label="About you" value={f.bio} onChangeText={on('bio')} multiline />
          <Field label="Styles you teach" value={f.styles} onChangeText={on('styles')} hint="Separate with commas" />
          <Field label="Instagram" value={f.instagram} onChangeText={on('instagram')} autoCapitalize="none" />
        </Card>

        <Card inner={{ gap: 14 }} delay={60}>
          <H2>Payments</H2>
          <Row gap={8} style={{ flexWrap: 'wrap' }}>
            {MODES.map((m) => (
              <Chip key={m.m} label={m.label} active={mode === m.m} onPress={() => { setMode(m.m); setSaved(false); }} />
            ))}
          </Row>
          <Small>{MODES.find((m) => m.m === mode)?.note}</Small>
          {mode === 'deposit' ? <Field label="Deposit (%)" value={f.deposit} onChangeText={on('deposit')} keyboardType="number-pad" /> : null}
          <View style={{ backgroundColor: C.bg, borderRadius: 14, padding: 14, gap: 4 }}>
            <Text style={{ fontFamily: F.semibold, color: C.ink, fontSize: 14 }}>Payouts: Stripe (test mode)</Text>
            <Small>In the full app you connect your bank through Stripe in about five minutes. Money arrives two working days after each lesson is paid.</Small>
          </View>
        </Card>

        <Card inner={{ gap: 14 }} delay={120}>
          <H2>Cancellations</H2>
          <Row gap={12} style={{ flexWrap: 'wrap' }}>
            <View style={{ flex: 1, minWidth: 160 }}>
              <Field label="Free to cancel until (hours before)" value={f.cancelH} onChangeText={on('cancelH')} keyboardType="number-pad" />
            </View>
            <View style={{ flex: 1, minWidth: 160 }}>
              <Field label="Late cancel fee (%)" value={f.lateFee} onChangeText={on('lateFee')} keyboardType="number-pad" />
            </View>
          </Row>
          <Small>
            Students see: “Free cancellation up to {num(f.cancelH, 0, 168)} hours before. After that, {num(f.lateFee, 0, 100)}% of the price is kept.”
          </Small>
        </Card>

        <Card inner={{ gap: 14 }} delay={180}>
          <H2>Booking rules</H2>
          <Row gap={12} style={{ flexWrap: 'wrap' }}>
            <View style={{ flex: 1, minWidth: 140 }}>
              <Field label="Minimum notice (hours)" value={f.notice} onChangeText={on('notice')} keyboardType="number-pad" />
            </View>
            <View style={{ flex: 1, minWidth: 140 }}>
              <Field label="Gap between lessons (min)" value={f.buffer} onChangeText={on('buffer')} keyboardType="number-pad" />
            </View>
            <View style={{ flex: 1, minWidth: 140 }}>
              <Field label="Book up to (days ahead)" value={f.horizon} onChangeText={on('horizon')} keyboardType="number-pad" />
            </View>
          </Row>
        </Card>

        <Card inner={{ gap: 14 }} delay={240}>
          <H2>Where you teach</H2>
          {venues.map((v) => (
            <View key={v.id} style={{ gap: 8 }}>
              <Field label="Venue" value={v.name} onChangeText={(name) => { setSaved(false); setVenues((vs) => vs.map((x) => (x.id === v.id ? { ...x, name } : x))); }} />
              <Field label="Address" value={v.address} onChangeText={(address) => { setSaved(false); setVenues((vs) => vs.map((x) => (x.id === v.id ? { ...x, address } : x))); }} />
              {venues.length > 1 ? (
                <Pressable onPress={() => { setSaved(false); setVenues((vs) => vs.filter((x) => x.id !== v.id)); }}>
                  <Text style={{ fontFamily: F.medium, color: C.red, fontSize: 13 }}>Remove venue</Text>
                </Pressable>
              ) : null}
            </View>
          ))}
          <Pressable onPress={() => setVenues((vs) => [...vs, { id: uid(), name: '', address: '' }])}>
            <Text style={{ fontFamily: F.semibold, color: C.accent, fontSize: 14 }}>+ Add a venue</Text>
          </Pressable>
        </Card>

        <Row gap={10}>
          <Button label={saved ? 'Saved' : 'Save settings'} arrow={!saved} onPress={save} />
          {saved ? <Small>Your booking page is updated.</Small> : null}
        </Row>

        <View style={{ marginTop: 32, gap: 8 }}>
          <Label>Prototype</Label>
          {confirmReset ? (
            <Row gap={8} style={{ flexWrap: 'wrap' }}>
              <Small>Put the demo teacher, lessons and bookings back?</Small>
              <Button small variant="danger" label="Reset demo" onPress={() => { reset(); setConfirmReset(false); router.replace('/teacher'); }} />
              <Button small variant="quiet" label="Keep my changes" onPress={() => setConfirmReset(false)} />
            </Row>
          ) : (
            <Button small variant="ghost" label="Reset demo data" onPress={() => setConfirmReset(true)} />
          )}
        </View>
      </View>
    </Screen>
  );
}
