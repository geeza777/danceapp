import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';

import { Avatar, Body, Button, Card, Chip, Display, Field, glassAttr, H2, H3, Label, Row, Screen, Small } from '@/components/ui';
import { dayLabel, duration, longDay, money, sameDay, time, uid } from '@/lib/format';
import { amountDueNow, METHOD_LABEL, openDays, Slot, slotsForDay } from '@/lib/slots';
import { useStore } from '@/lib/store';
import { BRAND, C, F, R, shadow } from '@/lib/theme';
import { Booking, LessonType, PayMethod } from '@/lib/types';

type Step = 'lesson' | 'time' | 'details' | 'pay' | 'done';

export default function BookingPage() {
  const { slug, embed } = useLocalSearchParams<{ slug: string; embed?: string }>();
  const isEmbed = embed === '1';
  const { state, addBooking } = useStore();
  const t = state.teacher;
  const { width } = useWindowDimensions();
  const wide = width >= 860 && !isEmbed;

  const [step, setStep] = useState<Step>('lesson');
  const [lesson, setLesson] = useState<LessonType | null>(null);
  const [usePack, setUsePack] = useState(false);
  const [day, setDay] = useState<Date | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', partner: '', notes: '' });
  const [card, setCard] = useState({ number: '4242 4242 4242 4242', exp: '12 / 34', cvc: '123' });
  const [paying, setPaying] = useState(false);
  const [agree, setAgree] = useState(false);
  const [method, setMethod] = useState<PayMethod | null>(t.payMethods.length === 1 ? t.payMethods[0] : null);
  const [booking, setBooking] = useState<Booking | null>(null);

  const days = useMemo(() => (lesson ? openDays(state, lesson) : []), [state, lesson]);
  const slots = useMemo(() => (lesson && day ? slotsForDay(state, lesson, day) : []), [state, lesson, day]);

  if (slug !== t.slug) {
    return (
      <Screen max={560}>
        <Card>
          <H2>We couldn’t find that teacher</H2>
          <Body>Check the link, or try the demo page.</Body>
          <Button label="Open the demo page" arrow onPress={() => router.replace(`/${t.slug}` as any)} />
        </Card>
      </Screen>
    );
  }

  const active = state.lessons.filter((l) => l.active);
  const total = lesson ? (usePack && lesson.pack ? lesson.pack.price : lesson.price) : 0;
  const dueNow = method ? amountDueNow(state, method, total) : 0;
  const first = t.name.split(' ')[0];
  const venue = t.venues.find((v) => v.id === lesson?.venueId);
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email);
  const detailsOk = form.name.trim().length > 1 && emailOk && (lesson?.kind !== 'couple' || form.partner.trim().length > 0) && agree && !!method;

  const pickLesson = (l: LessonType, pack = false) => {
    setLesson(l);
    setUsePack(pack);
    setSlot(null);
    const first = openDays(state, l)[0] ?? null;
    setDay(first);
    setStep('time');
  };

  const confirm = () => {
    if (!lesson || !slot) return;
    setPaying(true);
    setTimeout(() => {
      const b: Booking = {
        id: uid(), lessonTypeId: lesson.id, start: slot.start.toISOString(), end: slot.end.toISOString(),
        studentName: lesson.kind === 'couple' && form.partner ? `${form.name.trim()} & ${form.partner.trim()}` : form.name.trim(),
        email: form.email.trim(), phone: form.phone.trim(), partnerName: form.partner.trim() || undefined, notes: form.notes.trim() || undefined,
        status: 'confirmed', method: method ?? 'cash', payment: dueNow === 0 ? 'unpaid' : dueNow < total ? 'deposit' : 'paid',
        amountPaid: dueNow, total, createdAt: new Date().toISOString(),
      };
      addBooking(b);
      setBooking(b);
      setPaying(false);
      setStep('done');
    }, 900);
  };

  const policy = `Free cancellation up to ${t.cancellationHours} hours before. After that, ${t.lateCancelFeePercent}% of the price is kept.`;

  // ---------- left column: teacher profile ----------
  const profile = (
    <View style={{ gap: 16 }}>
      <Row gap={14}>
        <Avatar name={t.name} size={isEmbed ? 52 : 64} />
        <View style={{ flex: 1, gap: 2 }}>
          <Display size={isEmbed ? 26 : 32}>{t.name}</Display>
          <Small>{t.city}{t.instagram ? ` · @${t.instagram}` : ''}</Small>
        </View>
      </Row>
      <Body style={{ fontFamily: F.medium, color: C.ink }}>{t.headline}</Body>
      {!isEmbed ? <Body>{t.bio}</Body> : null}
      <Row gap={6} style={{ flexWrap: 'wrap' }}>
        {t.styles.map((s) => (
          <View key={s} style={{ backgroundColor: C.accentSoft, borderRadius: R.pill, paddingHorizontal: 12, paddingVertical: 5 }}>
            <Text style={{ fontFamily: F.medium, fontSize: 12, color: C.accent }}>{s}</Text>
          </View>
        ))}
      </Row>
      {!isEmbed ? (
        <View style={{ gap: 6, marginTop: 4 }}>
          <Label>Teaches at</Label>
          {t.venues.map((v) => (
            <Small key={v.id}>
              <Text style={{ fontFamily: F.semibold, color: C.inkSoft }}>{v.name}</Text> · {v.address}
            </Small>
          ))}
        </View>
      ) : null}
    </View>
  );

  // ---------- summary pill shown from step 2 ----------
  const summary = lesson ? (
    <View style={{ backgroundColor: C.bg, borderRadius: R.md, padding: 14, gap: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)' }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: F.semibold, color: C.ink, fontSize: 14, flex: 1 }}>
          {lesson.name}{usePack && lesson.pack ? ` · pack of ${lesson.pack.count}` : ''}
        </Text>
        <Text style={{ fontFamily: F.bold, letterSpacing: -0.5, color: C.ink, fontSize: 17 }}>{money(total)}</Text>
      </Row>
      <Small>
        {duration(lesson.durationMins)}{venue ? ` · ${venue.name}` : ''}
        {slot ? ` · ${longDay(slot.start)}, ${time(slot.start)}` : ''}
      </Small>
    </View>
  ) : null;

  const back = (to: Step, label = 'Back') => (
    <Pressable onPress={() => setStep(to)} hitSlop={8}>
      <Text style={{ fontFamily: F.semibold, color: C.muted, fontSize: 14 }}>← {label}</Text>
    </Pressable>
  );

  // ---------- right column: the booking flow ----------
  let flow: React.ReactNode = null;
  if (step === 'lesson') {
    flow = (
      <View style={{ gap: 12 }}>
        <H2>Book a lesson</H2>
        {active.map((l, i) => (
          <Card key={l.id} delay={i * 60} inner={{ padding: 18, gap: 10 }}>
            <Row style={{ alignItems: 'flex-start' }}>
              <View style={{ flex: 1, gap: 3 }}>
                <H3>{l.name}</H3>
                <Small>
                  {duration(l.durationMins)}
                  {l.kind === 'couple' ? ' · for two' : ''}
                  {l.kind === 'group' && l.schedule ? ` · every ${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][l.schedule.weekday]} at ${l.schedule.time}` : ''}
                </Small>
              </View>
              <Text style={{ fontFamily: F.bold, letterSpacing: -0.5, fontSize: 22, color: C.ink }}>{money(l.price)}</Text>
            </Row>
            {l.description ? <Body style={{ fontSize: 14, lineHeight: 21 }}>{l.description}</Body> : null}
            <Row gap={8} style={{ flexWrap: 'wrap' }}>
              <Button small label={l.kind === 'group' ? 'Choose a date' : 'Choose a time'} onPress={() => pickLesson(l)} />
              {l.pack ? (
                <Button small variant="ghost" label={`${l.pack.count} lessons for ${money(l.pack.price)}`} onPress={() => pickLesson(l, true)} />
              ) : null}
            </Row>
          </Card>
        ))}
      </View>
    );
  } else if (step === 'time' && lesson) {
    flow = (
      <View style={{ gap: 16 }}>
        {back('lesson', 'All lessons')}
        <H2>{lesson.kind === 'group' ? 'Pick a date' : 'Pick a time'}</H2>
        {summary}
        {days.length === 0 ? (
          <Card>
            <H3>No free times in the next {t.horizonDays} days</H3>
            <Body>Message {first} on Instagram to ask about other times.</Body>
          </Card>
        ) : (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 2 }}>
              {days.map((d) => {
                const on = !!day && sameDay(d, day);
                const [w, n, m] = dayLabel(d).split(' ');
                return (
                  <Pressable
                    key={d.toISOString()}
                    onPress={() => { setDay(d); setSlot(null); }}
                    style={({ pressed }) => ({ width: 66, paddingVertical: 12, borderRadius: R.lg, alignItems: 'center', gap: 2, backgroundColor: on ? C.glassInk : C.glass, borderWidth: 1, borderColor: on ? 'rgba(255,255,255,0.2)' : C.glassEdge, boxShadow: on ? shadow.glassInk : shadow.glass, transform: [{ scale: pressed ? 0.96 : 1 }] })}
                  >
                    <Text style={{ fontFamily: F.medium, fontSize: 12, color: on ? C.faint : C.muted }}>{w}</Text>
                    <Text style={{ fontFamily: F.bold, letterSpacing: -0.5, fontSize: 22, color: on ? C.onInk : C.ink }}>{n}</Text>
                    <Text style={{ fontFamily: F.medium, fontSize: 12, color: on ? C.faint : C.muted }}>{m}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {slots.map((s) => (
                <Chip
                  key={s.start.toISOString()}
                  label={s.spotsLeft !== undefined ? `${time(s.start)} · ${s.spotsLeft} spaces left` : time(s.start)}
                  active={!!slot && slot.start.getTime() === s.start.getTime()}
                  onPress={() => setSlot(s)}
                  style={{ minWidth: 86, alignItems: 'center' }}
                />
              ))}
            </View>
            <Button label="Continue" arrow disabled={!slot} onPress={() => setStep('details')} />
          </>
        )}
      </View>
    );
  } else if (step === 'details' && lesson) {
    flow = (
      <View style={{ gap: 14 }}>
        {back('time')}
        <H2>Your details</H2>
        {summary}
        <Field label="Your name" value={form.name} onChangeText={(name) => setForm({ ...form, name })} autoComplete="name" />
        {lesson.kind === 'couple' ? <Field label="Partner’s name" value={form.partner} onChangeText={(partner) => setForm({ ...form, partner })} /> : null}
        <Field label="Email" value={form.email} onChangeText={(email) => setForm({ ...form, email })} keyboardType="email-address" autoCapitalize="none" autoComplete="email" hint="Your confirmation and reminders go here." />
        <Field label="Phone (optional)" value={form.phone} onChangeText={(phone) => setForm({ ...form, phone })} keyboardType="phone-pad" />
        <Field label="Anything to know? (optional)" value={form.notes} onChangeText={(notes) => setForm({ ...form, notes })} multiline placeholder={lesson.name.toLowerCase().includes('wedding') ? 'Your song and wedding date' : 'Level, goals, injuries'} />
        {t.payMethods.length > 1 ? (
          <View style={{ gap: 8 }}>
            <Label>How would you like to pay?</Label>
            <Row gap={8} style={{ flexWrap: 'wrap' }}>
              {t.payMethods.map((m) => (
                <Chip key={m} label={m === 'card' && t.cardTakes === 'deposit' ? `Card deposit now (${t.depositPercent}%)` : METHOD_LABEL[m]} active={method === m} onPress={() => setMethod(m)} />
              ))}
            </Row>
            {method === 'transfer' ? <Small>{first} will send you bank details. Your place is held now.</Small> : null}
            {method === 'cash' ? <Small>Bring {money(total)} in cash to the lesson.</Small> : null}
          </View>
        ) : null}
        <Pressable onPress={() => setAgree((a) => !a)} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <View style={{ width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: agree ? C.ink : C.faint, backgroundColor: agree ? C.ink : C.paper, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
            {agree ? <Text style={{ color: C.onInk, fontSize: 13 }}>✓</Text> : null}
          </View>
          <Small style={{ flex: 1 }}>I accept the cancellation policy. {policy}</Small>
        </Pressable>
        <Button label={dueNow > 0 ? 'Continue to payment' : 'Confirm booking'} arrow disabled={!detailsOk} onPress={() => (dueNow > 0 ? setStep('pay') : confirm())} />
      </View>
    );
  } else if (step === 'pay' && lesson) {
    flow = (
      <View style={{ gap: 14 }}>
        {back('details')}
        <H2>Payment</H2>
        {summary}
        <View style={{ backgroundColor: C.brassSoft, borderRadius: R.md, padding: 12 }}>
          <Text style={{ fontFamily: F.medium, fontSize: 13, color: C.brass }}>
            Test mode: no real card is charged. This is where Stripe’s secure checkout sits in the full app.
          </Text>
        </View>
        <Field label="Card number" value={card.number} onChangeText={(number) => setCard({ ...card, number })} keyboardType="number-pad" />
        <Row gap={12}>
          <View style={{ flex: 1 }}>
            <Field label="Expiry" value={card.exp} onChangeText={(exp) => setCard({ ...card, exp })} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="CVC" value={card.cvc} onChangeText={(cvc) => setCard({ ...card, cvc })} keyboardType="number-pad" />
          </View>
        </Row>
        <View style={{ gap: 4 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Small>{dueNow < total ? `Deposit (${t.depositPercent}%)` : 'Total'}</Small>
            <Text style={{ fontFamily: F.bold, letterSpacing: -0.5, fontSize: 20, color: C.ink }}>{money(dueNow)}</Text>
          </Row>
          {dueNow < total ? <Small>{money(total - dueNow)} is paid to {first} at the lesson.</Small> : null}
        </View>
        <Button label={paying ? 'Paying…' : `Pay ${money(dueNow)}`} arrow={!paying} disabled={paying || card.number.replace(/\s/g, '').length < 12} onPress={confirm} />
      </View>
    );
  } else if (step === 'done' && booking && lesson) {
    const s = new Date(booking.start);
    flow = (
      <Card inner={{ gap: 14 }}>
        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 24, color: C.green }}>✓</Text>
        </View>
        <Display size={30}>You’re booked.</Display>
        <Body>
          {lesson.name} with {t.name}, {longDay(s)} at {time(s)}
          {venue ? `, ${venue.name}` : ''}. A confirmation would go to {booking.email}.
        </Body>
        {usePack && lesson.pack ? (
          <Small style={{ color: C.accent }}>
            Your pack has {lesson.pack.count - 1} more lessons. In the full app you book them from the link in your confirmation email.
          </Small>
        ) : null}
        <Small>
          {booking.method === 'cash'
            ? `Pay ${money(booking.total)} in cash at the lesson.`
            : booking.method === 'transfer'
              ? `${first} will send bank details to pay ${money(booking.total)}.`
              : `Paid ${money(booking.amountPaid)} by card${booking.amountPaid < booking.total ? `, ${money(booking.total - booking.amountPaid)} due at the lesson` : ''}.`}{' '}
          {policy}
        </Small>
        <Row gap={8} style={{ flexWrap: 'wrap' }}>
          <Button label="Book another lesson" onPress={() => { setStep('lesson'); setLesson(null); setSlot(null); setBooking(null); setAgree(false); setMethod(t.payMethods.length === 1 ? t.payMethods[0] : null); }} />
          {!isEmbed ? <Button variant="ghost" label="See it in the teacher app" onPress={() => router.push('/teacher')} /> : null}
        </Row>
      </Card>
    );
  }

  return (
    <Screen max={isEmbed ? 640 : 1040}>
      {!isEmbed ? (
        <Row
          {...glassAttr('base')}
          style={{ justifyContent: 'space-between', marginBottom: wide ? 48 : 28, backgroundColor: C.glass, borderRadius: R.pill, borderWidth: 1, borderColor: C.glassEdge, boxShadow: shadow.glass, paddingVertical: 10, paddingHorizontal: 18, overflow: 'hidden' }}
        >
          <Pressable onPress={() => router.push('/')}>
            <Text style={{ fontFamily: F.bold, letterSpacing: -0.5, fontSize: 20, color: C.ink }}>{BRAND.name}</Text>
          </Pressable>
          <Small>Booking page preview</Small>
        </Row>
      ) : null}
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 56 : 28, alignItems: 'flex-start' }}>
        <View style={{ width: wide ? 360 : '100%' }}>{profile}</View>
        <View style={{ flex: wide ? 1 : undefined, width: wide ? undefined : '100%' }}>{flow}</View>
      </View>
      <Small style={{ marginTop: 48, textAlign: 'center', color: C.faint }}>Bookings by {BRAND.name}</Small>
    </Screen>
  );
}
