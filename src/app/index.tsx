import { router } from 'expo-router';
import { Text, useWindowDimensions, View } from 'react-native';

import { Avatar, Body, Button, Card, Display, Eyebrow, H2, H3, Row, Screen, Small } from '@/components/ui';
import { duration, money } from '@/lib/format';
import { PLANS, TRIAL_DAYS } from '@/lib/plans';
import { useStore } from '@/lib/store';
import { BRAND, C, F, R } from '@/lib/theme';

export default function Landing() {
  const { width } = useWindowDimensions();
  const wide = width >= 860;
  const { state } = useStore();
  const gap = wide ? 120 : 72;

  return (
    <Screen max={1120}>
      <View style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: C.paper, borderRadius: R.pill, paddingLeft: 20, paddingRight: 6, paddingVertical: 6, borderWidth: 1, borderColor: C.line, marginBottom: wide ? 72 : 40 }}>
        <Text style={{ fontFamily: F.display, fontSize: 20, color: C.ink }}>{BRAND.name}</Text>
        <Text style={{ fontFamily: F.medium, fontSize: 12, color: C.muted }}>Prototype</Text>
        <Button small label="Teacher app" onPress={() => router.push('/teacher')} />
      </View>

      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 40, alignItems: wide ? 'center' : 'stretch' }}>
        <View style={{ flex: wide ? 1.1 : undefined, gap: 22 }}>
          <Eyebrow>For dance teachers in London</Eyebrow>
          <Display size={wide ? 64 : 42}>
            Your lessons,{'\n'}booked and paid.{'\n'}
            <Text style={{ fontFamily: F.displayItalic, color: C.accent }}>One link.</Text>
          </Display>
          <Body style={{ fontSize: 17, lineHeight: 27, maxWidth: 480 }}>
            Set your hours, lessons and prices once. Put one link in your Instagram bio. Students pick a time, choose cash, transfer or card, and it lands in
            your diary. No more WhatsApp back-and-forth, and no losing track of who has paid.
          </Body>
          <Row style={{ flexWrap: 'wrap' }}>
            <Button label="Try the teacher app" arrow onPress={() => router.push('/teacher')} />
            <Button label="See a booking page" variant="ghost" onPress={() => router.push(`/${state.teacher.slug}` as any)} />
          </Row>
        </View>

        <View style={{ flex: wide ? 0.9 : undefined, alignItems: 'center' }}>
          <Card style={{ width: '100%', maxWidth: 380, transform: wide ? [{ rotate: '-2deg' }] : [] }} delay={120}>
            <Row>
              <Avatar name={state.teacher.name} size={48} />
              <View style={{ flex: 1 }}>
                <H3>{state.teacher.name}</H3>
                <Small>Latin & Ballroom · {state.teacher.city}</Small>
              </View>
            </Row>
            {state.lessons
              .filter((l) => l.active)
              .slice(0, 3)
              .map((l) => (
                <View key={l.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line }}>
                  <View>
                    <Text style={{ fontFamily: F.semibold, color: C.ink, fontSize: 14 }}>{l.name}</Text>
                    <Small>{duration(l.durationMins)}</Small>
                  </View>
                  <Text style={{ fontFamily: F.display, color: C.ink, fontSize: 18 }}>{money(l.price)}</Text>
                </View>
              ))}
            <View style={{ backgroundColor: C.ink, borderRadius: R.pill, paddingVertical: 12, alignItems: 'center' }}>
              <Text style={{ color: C.paper, fontFamily: F.semibold }}>Book a lesson</Text>
            </View>
          </Card>
        </View>
      </View>

      <View style={{ marginTop: gap, gap: 24 }}>
        <Eyebrow tone="brass">How it works</Eyebrow>
        <H2 style={{ fontSize: wide ? 40 : 30, lineHeight: wide ? 44 : 34, maxWidth: 640 }}>Three minutes to set up. Then it runs itself.</H2>
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16 }}>
          {[
            ['01', 'Set your week', 'Add the hours you teach and where: studio, community hall or a client’s home.'],
            ['02', 'Price your lessons', 'Private, couple, wedding first dance or group class. Add lesson packs.'],
            ['03', 'Share one link', 'Bio, website, WhatsApp. Students book, and you always know who has paid.'],
          ].map(([n, t, d], i) => (
            <Card key={n} style={{ flex: wide ? 1 : undefined }} delay={i * 90}>
              <Text style={{ fontFamily: F.display, fontSize: 34, color: C.accent }}>{n}</Text>
              <H3>{t}</H3>
              <Body>{d}</Body>
            </Card>
          ))}
        </View>
      </View>

      <View style={{ marginTop: gap, gap: 24 }}>
        <Eyebrow>Made for how dance is taught</Eyebrow>
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16 }}>
          <Card style={{ flex: wide ? 1.4 : undefined }}>
            <H2>Couples, not just clients</H2>
            <Body>Book a lesson for two with one payment and both names. Wedding first-dance packs that count sessions down to the big day.</Body>
          </Card>
          <View style={{ flex: wide ? 1 : undefined, gap: 16 }}>
            <Card delay={80}>
              <H3>Cash, transfer or card</H3>
              <Small>Students pick how they pay. You see who still owes you, and tap once when the cash or transfer arrives.</Small>
            </Card>
            <Card delay={160}>
              <H3>Group classes with caps</H3>
              <Small>Your Thursday beginners’ class shows spaces left and stops at capacity.</Small>
            </Card>
          </View>
        </View>
      </View>

      <View style={{ marginTop: gap, alignItems: 'center', gap: 16 }}>
        <Eyebrow tone="brass">Pricing</Eyebrow>
        <Display size={wide ? 44 : 32} style={{ textAlign: 'center' }}>
          One simple subscription.
        </Display>
        <Body style={{ textAlign: 'center', maxWidth: 540 }}>
          Try it free for {TRIAL_DAYS} days, no card needed. No fee on your bookings, so cash lessons cost you nothing extra.
        </Body>
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16, width: '100%', maxWidth: 860, marginTop: 8 }}>
          {(['solo', 'pro'] as const).map((tier, i) => {
            const p = PLANS[tier];
            return (
              <Card key={tier} delay={i * 80} style={{ flex: wide ? 1 : undefined }} inner={tier === 'pro' ? { backgroundColor: C.ink } : undefined}>
                <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <H2 style={tier === 'pro' ? { color: C.paper } : undefined}>{p.name}</H2>
                  <Text style={{ fontFamily: F.display, fontSize: 32, color: tier === 'pro' ? C.paper : C.ink }}>
                    {money(p.monthly)}
                    <Text style={{ fontFamily: F.body, fontSize: 14, color: tier === 'pro' ? C.faint : C.muted }}> a month</Text>
                  </Text>
                </Row>
                <Small style={tier === 'pro' ? { color: C.faint } : undefined}>{p.pitch} Or {money(p.yearly)} a year.</Small>
                <View style={{ gap: 8 }}>
                  {p.features.map((f) => (
                    <Row key={f} gap={10} style={{ alignItems: 'flex-start' }}>
                      <Text style={{ color: tier === 'pro' ? C.paper : C.accent, fontSize: 14, marginTop: 2 }}>✓</Text>
                      <Body style={{ flex: 1, fontSize: 14, lineHeight: 21, color: tier === 'pro' ? '#EADFD6' : C.inkSoft }}>{f}</Body>
                    </Row>
                  ))}
                </View>
              </Card>
            );
          })}
        </View>
        <Button label="Open the teacher app" arrow onPress={() => router.push('/teacher')} style={{ alignSelf: 'center' }} />
        <Small style={{ marginTop: 32, textAlign: 'center' }}>
          {BRAND.name} is a working name. This is a prototype: prices are proposals, payments and billing are simulated, and data stays in your browser.
        </Small>
      </View>
    </Screen>
  );
}
