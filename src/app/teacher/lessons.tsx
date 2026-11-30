import { useState } from 'react';
import { Text, View } from 'react-native';

import { Body, Button, Card, Chip, Display, Field, H3, Label, Row, Screen, Small } from '@/components/ui';
import { DAYS_SHORT, duration, money, uid } from '@/lib/format';
import { useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';
import { LessonKind, LessonType } from '@/lib/types';

const KINDS: { k: LessonKind; label: string }[] = [
  { k: 'private', label: 'Private' },
  { k: 'couple', label: 'Couple' },
  { k: 'group', label: 'Group class' },
];
const DURATIONS = [30, 45, 60, 90];

const toPounds = (p: number) => (p / 100).toString();
const toPence = (s: string) => Math.round(parseFloat(s.replace(/[^0-9.]/g, '') || '0') * 100);

function Editor({ lesson, onDone }: { lesson: LessonType; onDone: () => void }) {
  const { state, saveLesson, deleteLesson } = useStore();
  const [l, setL] = useState<LessonType>(lesson);
  const [price, setPrice] = useState(toPounds(lesson.price));
  const [packOn, setPackOn] = useState(!!lesson.pack);
  const [packCount, setPackCount] = useState(String(lesson.pack?.count ?? 5));
  const [packPrice, setPackPrice] = useState(toPounds(lesson.pack?.price ?? lesson.price * 5));
  const [cap, setCap] = useState(String(lesson.capacity));
  const [schedTime, setSchedTime] = useState(lesson.schedule?.time ?? '19:00');
  const isNew = !state.lessons.some((x) => x.id === lesson.id);

  const set = (patch: Partial<LessonType>) => setL((x) => ({ ...x, ...patch }));
  const save = () => {
    const kind = l.kind;
    saveLesson({
      ...l,
      price: toPence(price),
      capacity: kind === 'group' ? Math.max(1, parseInt(cap, 10) || 1) : kind === 'couple' ? 2 : 1,
      schedule: kind === 'group' ? { weekday: l.schedule?.weekday ?? 4, time: /^\d{1,2}:\d{2}$/.test(schedTime) ? schedTime.padStart(5, '0') : '19:00' } : undefined,
      pack: packOn && kind !== 'group' ? { count: Math.max(2, parseInt(packCount, 10) || 5), price: toPence(packPrice) } : undefined,
      name: l.name.trim() || 'Untitled lesson',
    });
    onDone();
  };

  return (
    <Card inner={{ gap: 16 }}>
      <Field label="Name" value={l.name} onChangeText={(name) => set({ name })} placeholder="e.g. Private lesson" />
      <View style={{ gap: 8 }}>
        <Label>Type</Label>
        <Row gap={8} style={{ flexWrap: 'wrap' }}>
          {KINDS.map((k) => (
            <Chip key={k.k} label={k.label} active={l.kind === k.k} onPress={() => set({ kind: k.k, schedule: k.k === 'group' ? l.schedule ?? { weekday: 4, time: '19:00' } : undefined })} />
          ))}
        </Row>
      </View>
      <View style={{ gap: 8 }}>
        <Label>Length</Label>
        <Row gap={8} style={{ flexWrap: 'wrap' }}>
          {DURATIONS.map((d) => (
            <Chip key={d} label={duration(d)} active={l.durationMins === d} onPress={() => set({ durationMins: d })} />
          ))}
        </Row>
      </View>
      <Row gap={12} style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <View style={{ flex: 1, minWidth: 140 }}>
          <Field label={l.kind === 'couple' ? 'Price per couple (£)' : l.kind === 'group' ? 'Price per person (£)' : 'Price (£)'} value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
        </View>
        {l.kind === 'group' ? (
          <View style={{ flex: 1, minWidth: 140 }}>
            <Field label="Spaces" value={cap} onChangeText={setCap} keyboardType="number-pad" />
          </View>
        ) : null}
      </Row>
      {l.kind === 'group' ? (
        <View style={{ gap: 8 }}>
          <Label>Runs every</Label>
          <Row gap={6} style={{ flexWrap: 'wrap' }}>
            {DAYS_SHORT.map((d, i) => (
              <Chip key={d} label={d} active={l.schedule?.weekday === i} onPress={() => set({ schedule: { weekday: i, time: schedTime } })} />
            ))}
          </Row>
          <View style={{ maxWidth: 160 }}>
            <Field label="Start time" value={schedTime} onChangeText={setSchedTime} placeholder="19:30" />
          </View>
        </View>
      ) : null}
      <View style={{ gap: 8 }}>
        <Label>Where</Label>
        <Row gap={8} style={{ flexWrap: 'wrap' }}>
          {state.teacher.venues.map((v) => (
            <Chip key={v.id} label={v.name} active={l.venueId === v.id} onPress={() => set({ venueId: v.id })} />
          ))}
        </Row>
      </View>
      <Field label="Description" value={l.description} onChangeText={(description) => set({ description })} multiline placeholder="What students get" />
      {l.kind !== 'group' ? (
        <View style={{ gap: 10 }}>
          <Row gap={8}>
            <Chip label={packOn ? 'Lesson pack on' : 'Offer a lesson pack'} active={packOn} onPress={() => setPackOn((v) => !v)} />
          </Row>
          {packOn ? (
            <Row gap={12} style={{ flexWrap: 'wrap' }}>
              <View style={{ flex: 1, minWidth: 120 }}>
                <Field label="Lessons in pack" value={packCount} onChangeText={setPackCount} keyboardType="number-pad" />
              </View>
              <View style={{ flex: 1, minWidth: 120 }}>
                <Field label="Pack price (£)" value={packPrice} onChangeText={setPackPrice} keyboardType="decimal-pad" />
              </View>
            </Row>
          ) : null}
        </View>
      ) : null}
      <Row gap={8}>
        <Chip label={l.active ? 'Showing on booking page' : 'Hidden from booking page'} active={l.active} onPress={() => set({ active: !l.active })} />
      </Row>
      <Row gap={8} style={{ flexWrap: 'wrap' }}>
        <Button label={isNew ? 'Add lesson' : 'Save changes'} arrow onPress={save} />
        <Button label="Cancel" variant="quiet" onPress={onDone} />
        {!isNew ? <Button label="Delete" variant="danger" onPress={() => { deleteLesson(l.id); onDone(); }} /> : null}
      </Row>
    </Card>
  );
}

export default function Lessons() {
  const { state } = useStore();
  const [editing, setEditing] = useState<LessonType | null>(null);

  const blank = (): LessonType => ({
    id: uid(), name: '', kind: 'private', description: '', durationMins: 60, price: 6000, capacity: 1,
    venueId: state.teacher.venues[0]?.id ?? '', active: true,
  });

  return (
    <Screen max={760}>
      <View style={{ gap: 8, marginBottom: 24 }}>
        <Display size={36}>Lessons & prices</Display>
        <Body>What students can book from your page. Couples pay one price for two people.</Body>
      </View>

      {editing && !state.lessons.some((x) => x.id === editing.id) ? <Editor lesson={editing} onDone={() => setEditing(null)} /> : null}

      <View style={{ gap: 12, marginTop: 12 }}>
        {state.lessons.map((l, i) =>
          editing?.id === l.id ? (
            <Editor key={l.id} lesson={l} onDone={() => setEditing(null)} />
          ) : (
            <Card key={l.id} delay={i * 60} inner={{ padding: 18, gap: 8, opacity: l.active ? 1 : 0.55 }}>
              <Row style={{ alignItems: 'flex-start' }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <H3>{l.name}</H3>
                  <Small>
                    {KINDS.find((k) => k.k === l.kind)?.label} · {duration(l.durationMins)}
                    {l.schedule ? ` · ${DAYS_SHORT[l.schedule.weekday]} ${l.schedule.time} · ${l.capacity} spaces` : ''}
                    {!l.active ? ' · hidden' : ''}
                  </Small>
                </View>
                <Text style={{ fontFamily: F.bold, letterSpacing: -0.5, fontSize: 22, color: C.ink }}>{money(l.price)}</Text>
              </Row>
              {l.pack ? <Small style={{ color: C.accent }}>Pack: {l.pack.count} for {money(l.pack.price)}</Small> : null}
              <Button small variant="ghost" label="Edit" onPress={() => setEditing(l)} />
            </Card>
          ),
        )}
      </View>
      {!editing ? <Button label="Add a lesson" arrow onPress={() => setEditing(blank())} style={{ marginTop: 20 }} /> : null}
    </Screen>
  );
}
