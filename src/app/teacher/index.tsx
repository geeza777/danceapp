import { useMemo, useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';

import { Body, Button, Card, Chip, Display, Eyebrow, H2, H3, Row, Screen, Small, Stat } from '@/components/ui';
import { dayLabel, longDay, money, sameDay, time } from '@/lib/format';
import { bookingUrl, copy, embedCode } from '@/lib/share';
import { useStore } from '@/lib/store';
import { C, F, R } from '@/lib/theme';
import { Booking } from '@/lib/types';

const VIA = { cash: 'in cash', transfer: 'by transfer', card: 'by card' } as const;

/** Short payment state for a booking, as the teacher reads it. */
function payState(b: Booking): { label: string; done: boolean } {
  if (b.payment === 'paid') return { label: `Paid ${VIA[b.settledVia ?? b.method]}`, done: true };
  const rest = money(b.total - b.amountPaid);
  if (b.payment === 'deposit') return { label: `Deposit paid · ${rest} due`, done: false };
  if (b.method === 'cash') return { label: `${rest} cash due`, done: false };
  if (b.method === 'transfer') return { label: `${rest} transfer due`, done: false };
  return { label: `${rest} unpaid`, done: false };
}

export default function Diary() {
  const { state, cancelBooking, markPaid } = useStore();
  const { width } = useWindowDimensions();
  const wide = width >= 820;
  const [copied, setCopied] = useState<'link' | 'embed' | null>(null);
  const [showEmbed, setShowEmbed] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const now = new Date();
  const live = state.bookings.filter((b) => b.status === 'confirmed');
  const upcoming = useMemo(
    () => live.filter((b) => new Date(b.end) > now).sort((a, b) => a.start.localeCompare(b.start)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.bookings],
  );
  const unpaidPast = useMemo(
    () => live.filter((b) => new Date(b.end) <= now && b.payment !== 'paid').sort((a, b) => a.start.localeCompare(b.start)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.bookings],
  );
  const weekEnd = new Date(now.getTime() + 7 * 86400000);
  const thisWeek = upcoming.filter((b) => new Date(b.start) < weekEnd);
  const booked = thisWeek.reduce((s, b) => s + b.total, 0);
  const owedUpcoming = upcoming.reduce((s, b) => s + (b.total - b.amountPaid), 0);
  const owedPast = unpaidPast.reduce((s, b) => s + (b.total - b.amountPaid), 0);
  const lessonById = (id: string) => state.lessons.find((l) => l.id === id);

  // group by day
  const groups: { day: Date; items: Booking[] }[] = [];
  upcoming.forEach((b) => {
    const d = new Date(b.start);
    const g = groups.find((x) => sameDay(x.day, d));
    if (g) g.items.push(b);
    else groups.push({ day: d, items: [b] });
  });

  const url = bookingUrl(state.teacher.slug);
  const doCopy = async (what: 'link' | 'embed') => {
    await copy(what === 'link' ? url : embedCode(state.teacher.slug));
    setCopied(what);
    setTimeout(() => setCopied(null), 1800);
  };

  const paidButtons = (b: Booking) => (
    <>
      <Button small variant="ghost" label="Got cash" onPress={() => markPaid(b.id, 'cash')} />
      <Button small variant="ghost" label="Got transfer" onPress={() => markPaid(b.id, 'transfer')} />
    </>
  );

  const bookingCard = (b: Booking, delay: number, past = false) => {
    const l = lessonById(b.lessonTypeId);
    const venue = state.teacher.venues.find((v) => v.id === l?.venueId);
    const s = new Date(b.start);
    const ps = payState(b);
    return (
      <Card key={b.id} delay={delay} inner={{ padding: 16, gap: 10 }}>
        <Row style={{ alignItems: 'flex-start' }} gap={14}>
          <View style={{ width: 64 }}>
            <Text style={{ fontFamily: F.bold, letterSpacing: -0.5, fontSize: past ? 17 : 22, color: C.ink }}>{past ? dayLabel(s).split(' ').slice(1).join(' ') : time(s)}</Text>
            <Small>{past ? time(s) : `${l?.durationMins ?? ''} min`}</Small>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <H3>{b.studentName}</H3>
            <Small>
              {l?.name ?? 'Lesson'}
              {venue ? ` · ${venue.name}` : ''}
            </Small>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 4 }}>
            <Text style={{ fontFamily: F.bold, letterSpacing: -0.5, fontSize: 17, color: C.ink }}>{money(b.total)}</Text>
            <Chip label={ps.label} style={{ paddingVertical: 4, paddingHorizontal: 10, backgroundColor: ps.done ? C.greenSoft : C.brassSoft, borderColor: 'transparent', boxShadow: 'none' }} />
          </View>
        </Row>
        {confirmId === b.id ? (
          <Row gap={8} style={{ flexWrap: 'wrap' }}>
            <Small style={{ flex: 1, minWidth: 180 }}>Cancel this lesson? In the full app the student is emailed, and refunded if they paid by card.</Small>
            <Button small variant="danger" label="Yes, cancel" onPress={() => { cancelBooking(b.id); setConfirmId(null); }} />
            <Button small variant="quiet" label="Keep" onPress={() => setConfirmId(null)} />
          </Row>
        ) : (
          <Row gap={8} style={{ flexWrap: 'wrap' }}>
            {!ps.done ? paidButtons(b) : null}
            {!past ? <Button small variant="quiet" label="Cancel lesson" onPress={() => setConfirmId(b.id)} /> : null}
          </Row>
        )}
      </Card>
    );
  };

  return (
    <Screen max={960}>
      <View style={{ gap: 10, marginBottom: 24 }}>
        <Eyebrow tone="brass">{longDay(now)}</Eyebrow>
        <Display size={wide ? 48 : 36}>Good to see you, {state.teacher.name.split(' ')[0]}.</Display>
      </View>

      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16 }}>
        <Card style={{ flex: wide ? 1.3 : undefined }}>
          <Small>Your booking link</Small>
          <View style={{ backgroundColor: C.bg, borderRadius: R.md, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)' }}>
            <Text selectable style={{ fontFamily: F.semibold, fontSize: 15, color: C.ink }}>
              {url.replace(/^https?:\/\//, '')}
            </Text>
          </View>
          <Row style={{ flexWrap: 'wrap' }} gap={8}>
            <Button small label={copied === 'link' ? 'Copied' : 'Copy link'} onPress={() => doCopy('link')} />
            <Button small variant="ghost" label={showEmbed ? 'Hide website code' : 'Add to my website'} onPress={() => setShowEmbed((v) => !v)} />
          </Row>
          {showEmbed ? (
            <View style={{ gap: 8 }}>
              <Small>Paste this into your website builder (Wix, Squarespace or WordPress) as an HTML or embed block.</Small>
              <View style={{ backgroundColor: C.glassInk, borderRadius: R.md, padding: 14, boxShadow: 'inset 0px 1px 0px rgba(255,255,255,0.18)' }}>
                <Text selectable style={{ fontFamily: 'monospace', fontSize: 12, lineHeight: 18, color: 'rgba(255,255,255,0.86)' }}>
                  {embedCode(state.teacher.slug)}
                </Text>
              </View>
              <Button small variant="ghost" label={copied === 'embed' ? 'Copied' : 'Copy code'} onPress={() => doCopy('embed')} />
            </View>
          ) : (
            <Small>Put it in your Instagram bio, WhatsApp status or website. Students pick a time and choose cash, transfer or card.</Small>
          )}
        </Card>
        <Card style={{ flex: wide ? 1 : undefined }} delay={80}>
          <Row style={{ flexWrap: 'wrap', alignItems: 'flex-start' }} gap={16}>
            <Stat label="Next 7 days" value={`${thisWeek.length}`} note={thisWeek.length === 1 ? 'lesson' : 'lessons'} />
            <Stat label="Booked value" value={money(booked)} note="next 7 days" />
          </Row>
          <View style={{ backgroundColor: owedUpcoming || owedPast ? C.brassSoft : C.greenSoft, borderRadius: R.md, padding: 12, gap: 2 }}>
            {owedPast ? (
              <Text style={{ fontFamily: F.semibold, fontSize: 13, color: C.brass }}>{money(owedPast)} owed for lessons already taught</Text>
            ) : null}
            <Text style={{ fontFamily: F.medium, fontSize: 13, color: owedUpcoming || owedPast ? C.brass : C.green }}>
              {owedUpcoming ? `${money(owedUpcoming)} to collect from upcoming lessons` : owedPast ? 'Upcoming lessons are all paid' : 'Everything is paid'}
            </Text>
          </View>
        </Card>
      </View>

      {unpaidPast.length ? (
        <View style={{ marginTop: 40, gap: 12 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <H2>Waiting for payment</H2>
            <Small>{unpaidPast.length} taught, not paid</Small>
          </Row>
          <Small>Tap when the money arrives. In the full app Ovila can send a polite reminder for you.</Small>
          {unpaidPast.map((b, i) => bookingCard(b, i * 40, true))}
        </View>
      ) : null}

      <View style={{ marginTop: 40, gap: 16 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <H2>Coming up</H2>
          <Small>{upcoming.length} booked</Small>
        </Row>
        {groups.length === 0 ? (
          <Card>
            <H3>Nothing booked yet</H3>
            <Body>Share your link and new bookings will appear here.</Body>
          </Card>
        ) : (
          groups.map((g, gi) => (
            <View key={g.day.toISOString()} style={{ gap: 10 }}>
              <Text style={{ fontFamily: F.bold, fontSize: 18, letterSpacing: -0.4, color: C.ink, marginTop: 10, paddingLeft: 4 }}>
                {sameDay(g.day, now) ? 'Today' : longDay(g.day)}
              </Text>
              {g.items.map((b, i) => bookingCard(b, Math.min(gi * 60 + i * 40, 400)))}
            </View>
          ))
        )}
      </View>
    </Screen>
  );
}
