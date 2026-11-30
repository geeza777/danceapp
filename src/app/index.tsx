import { router } from 'expo-router';
import { Text, useWindowDimensions, View } from 'react-native';

import { Avatar, Body, Button, Card, Display, Eyebrow, H2, H3, Row, Screen, Small } from '@/components/ui';
import { duration, money } from '@/lib/format';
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
            Set your hours, lessons and prices once. Put one link in your Instagram bio. Students pick a time, pay up front, and it lands in
            your diary. No more WhatsApp back-and-forth or chasing bank transfers.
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
            ['03', 'Share one link', 'Bio, website, WhatsApp. Students book and pay, and the money goes to your bank.'],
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
              <H3>Deposits and late-cancel fees</H3>
              <Small>Take a deposit or full payment up front. Your cancellation policy, enforced politely.</Small>
            </Card>
            <Card delay={160}>
              <H3>Group classes with caps</H3>
              <Small>Your Thursday beginners’ class shows spaces left and stops at capacity.</Small>
            </Card>
          </View>
        </View>
      </View>

      <View style={{ marginTop: gap, alignItems: 'center', gap: 16 }}>
        <Display size={wide ? 44 : 32} style={{ textAlign: 'center' }}>
          No monthly fee.
        </Display>
        <Body style={{ textAlign: 'center', maxWidth: 520 }}>
          Pricing idea we’re testing: no monthly fee, just 1% of each online booking on top of the card fee. Student payments go straight to your bank.
        </Body>
        <Button label="Open the teacher app" arrow onPress={() => router.push('/teacher')} style={{ alignSelf: 'center' }} />
        <Small style={{ marginTop: 32, textAlign: 'center' }}>
          {BRAND.name} is a working name. This is a prototype: payments are simulated and data stays in your browser.
        </Small>
      </View>
    </Screen>
  );
}
