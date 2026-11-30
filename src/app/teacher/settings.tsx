import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Body, Button, Card, Chip, Display, Field, H2, Label, Row, Screen, Small } from '@/components/ui';
import { money, uid } from '@/lib/format';
import { daysLeft, PLANS } from '@/lib/plans';
import { METHOD_LABEL } from '@/lib/slots';
import { useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';
import { PayMethod, PlanTier, Teacher, Venue } from '@/lib/types';

const METHODS: { m: PayMethod; note: string }[] = [
  { m: 'cash', note: 'Student books now and pays you at the lesson.' },
  { m: 'transfer', note: 'Student books now; you send your bank details and mark it paid when it lands.' },
  { m: 'card', note: 'Student pays by card through Stripe when booking.' },
];

const num = (s: string, min = 0, max = 1000) => Math.min(max, Math.max(min, parseInt(s, 10) || 0));
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

export default function Settings() {
  const { state, updateTeacher, reset } = useStore();
  const [planMsg, setPlanMsg] = useState('');
  const pickPlan = (tier: PlanTier) => {
    updateTeacher({ plan: { ...state.teacher.plan, tier } });
    setPlanMsg(`Switched to ${PLANS[tier].name}. Billing is simulated here.`);
  };
  const t = state.teacher;
  const [f, setF] = useState({
    name: t.name, slug: t.slug, headline: t.headline, bio: t.bio, instagram: t.instagram, styles: t.styles.join(', '),
    deposit: String(t.depositPercent), cancelH: String(t.cancellationHours), lateFee: String(t.lateCancelFeePercent),
    notice: String(t.minNoticeHours), buffer: String(t.bufferMins), horizon: String(t.horizonDays),
  });
  const [methods, setMethods] = useState<PayMethod[]>(t.payMethods);
  const [cardTakes, setCardTakes] = useState<Teacher['cardTakes']>(t.cardTakes);
  const toggleMethod = (m: PayMethod) => {
    setSaved(false);
    setMethods((ms) => (ms.includes(m) ? (ms.length > 1 ? ms.filter((x) => x !== m) : ms) : [...ms, m]));
  };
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
      payMethods: (['cash', 'transfer', 'card'] as PayMethod[]).filter((m) => methods.includes(m)),
      cardTakes,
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
          <H2>How students can pay</H2>
          <Small>Pick any. Students choose one when they book. At least one stays on.</Small>
          {METHODS.map((m) => (
            <Pressable key={m.m} onPress={() => toggleMethod(m.m)} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
              <View style={{ width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: methods.includes(m.m) ? C.ink : C.faint, backgroundColor: methods.includes(m.m) ? C.ink : C.paper, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
                {methods.includes(m.m) ? <Text style={{ color: C.onInk, fontSize: 13 }}>✓</Text> : null}
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontFamily: F.semibold, color: C.ink, fontSize: 15 }}>{METHOD_LABEL[m.m]}</Text>
                <Small>{m.note}</Small>
              </View>
            </Pressable>
          ))}
          {methods.includes('card') ? (
            <View style={{ gap: 10 }}>
              <Label>Card bookings take</Label>
              <Row gap={8} style={{ flexWrap: 'wrap' }}>
                <Chip label="The full price" active={cardTakes === 'full'} onPress={() => { setCardTakes('full'); setSaved(false); }} />
                <Chip label="A deposit" active={cardTakes === 'deposit'} onPress={() => { setCardTakes('deposit'); setSaved(false); }} />
              </Row>
              {cardTakes === 'deposit' ? <Field label="Deposit (%)" value={f.deposit} onChangeText={on('deposit')} keyboardType="number-pad" hint="The rest is paid at the lesson." /> : null}
              <View style={{ backgroundColor: C.bg, borderRadius: 16, padding: 14, gap: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)' }}>
                <Text style={{ fontFamily: F.semibold, color: C.ink, fontSize: 14 }}>Card payouts: Stripe (test mode)</Text>
                <Small>In the full app you connect your bank through Stripe. Stripe’s own card fee comes off each payment; Ovila adds nothing on top.</Small>
              </View>
            </View>
          ) : null}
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

        <Card inner={{ gap: 14 }} delay={300}>
          <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <H2>Your plan</H2>
            <Small>Free trial · {daysLeft(t.plan.trialEndsAt)} days left</Small>
          </Row>
          {(Object.keys(PLANS) as PlanTier[]).map((tier) => {
            const p = PLANS[tier];
            const current = t.plan.tier === tier;
            return (
              <View key={tier} style={{ backgroundColor: current ? C.accentSoft : C.bg, borderRadius: 16, padding: 14, gap: 6, borderWidth: 1, borderColor: current ? 'rgba(194,31,60,0.25)' : 'rgba(255,255,255,0.7)' }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Text style={{ fontFamily: F.semibold, color: C.ink, fontSize: 15 }}>{p.name}</Text>
                  <Text style={{ fontFamily: F.bold, letterSpacing: -0.5, color: C.ink, fontSize: 18 }}>{money(p.monthly)}<Text style={{ fontFamily: F.body, fontSize: 13, color: C.muted }}> a month</Text></Text>
                </Row>
                <Small>{p.pitch} Or {money(p.yearly)} a year.</Small>
                {current ? <Small style={{ color: C.accent, fontFamily: F.semibold }}>Your plan</Small> : <Button small variant="ghost" label={`Switch to ${p.name}`} onPress={() => pickPlan(tier)} />}
              </View>
            );
          })}
          <Small>{planMsg || 'No card needed for the trial. Billing is simulated in this prototype.'}</Small>
        </Card>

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
