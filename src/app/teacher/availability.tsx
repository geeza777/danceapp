import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Body, Button, Card, Chip, Display, H3, Row, Screen, Small } from '@/components/ui';
import { DAYS, fromMins, toMins, uid } from '@/lib/format';
import { useStore } from '@/lib/store';
import { C, F, R } from '@/lib/theme';
import { AvailabilityRule } from '@/lib/types';

const ORDER = [1, 2, 3, 4, 5, 6, 0]; // Monday first, the way UK diaries run
const valid = (t: string) => /^\d{1,2}:\d{2}$/.test(t) && toMins(t) >= 0 && toMins(t) <= 24 * 60;

function TimeBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <View style={{ backgroundColor: C.paper, borderRadius: R.sm, borderWidth: 1, borderColor: C.glassEdge, boxShadow: 'inset 0px 1px 2px rgba(48,18,52,0.06)' }}>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="09:00"
        placeholderTextColor={C.faint}
        style={{ width: 74, textAlign: 'center', backgroundColor: valid(value) ? 'transparent' : C.accentSoft, borderRadius: R.sm, paddingVertical: 9, fontFamily: F.semibold, fontSize: 15, color: C.ink, outlineStyle: 'none' as any }}
      />
    </View>
  );
}

export default function Availability() {
  const { state, setAvailability } = useStore();
  const [rules, setRules] = useState<AvailabilityRule[]>(state.availability);
  const [saved, setSaved] = useState(false);
  const venues = state.teacher.venues;

  const update = (id: string, patch: Partial<AvailabilityRule>) => {
    setSaved(false);
    setRules((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };
  const add = (weekday: number) => {
    setSaved(false);
    const last = rules.filter((r) => r.weekday === weekday).sort((a, b) => toMins(b.end) - toMins(a.end))[0];
    const start = last ? Math.min(toMins(last.end) + 60, 22 * 60) : 10 * 60;
    setRules((rs) => [...rs, { id: uid(), weekday, start: fromMins(start), end: fromMins(Math.min(start + 180, 23 * 60)), venueId: venues[0]?.id ?? '' }]);
  };
  const remove = (id: string) => {
    setSaved(false);
    setRules((rs) => rs.filter((r) => r.id !== id));
  };
  const allValid = rules.every((r) => valid(r.start) && valid(r.end) && toMins(r.end) > toMins(r.start));
  const hours = rules.reduce((s, r) => (valid(r.start) && valid(r.end) ? s + Math.max(0, toMins(r.end) - toMins(r.start)) : s), 0) / 60;

  const save = () => {
    setAvailability(rules.map((r) => ({ ...r, start: r.start.padStart(5, '0'), end: r.end.padStart(5, '0') })));
    setSaved(true);
  };

  return (
    <Screen max={760}>
      <View style={{ gap: 8, marginBottom: 24 }}>
        <Display size={36}>Teaching hours</Display>
        <Body>
          When private and couple lessons can be booked, and where. Group classes run at their own fixed time. {hours ? `${hours} hours a week open.` : ''}
        </Body>
      </View>

      <View style={{ gap: 12 }}>
        {ORDER.map((d, i) => {
          const dayRules = rules.filter((r) => r.weekday === d).sort((a, b) => a.start.localeCompare(b.start));
          return (
            <Card key={d} delay={i * 40} inner={{ padding: 16, gap: 12 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <H3>{DAYS[d]}</H3>
                {dayRules.length === 0 ? <Small>Not teaching</Small> : null}
              </Row>
              {dayRules.map((r) => (
                <View key={r.id} style={{ gap: 8 }}>
                  <Row gap={8} style={{ flexWrap: 'wrap' }}>
                    <TimeBox value={r.start} onChange={(start) => update(r.id, { start })} />
                    <Text style={{ fontFamily: F.medium, color: C.muted }}>to</Text>
                    <TimeBox value={r.end} onChange={(end) => update(r.id, { end })} />
                    <Pressable onPress={() => remove(r.id)} hitSlop={8} style={{ marginLeft: 4 }}>
                      <Text style={{ fontFamily: F.medium, color: C.red, fontSize: 13 }}>Remove</Text>
                    </Pressable>
                  </Row>
                  {venues.length > 1 ? (
                    <Row gap={6} style={{ flexWrap: 'wrap' }}>
                      {venues.map((v) => (
                        <Chip key={v.id} label={v.name} active={r.venueId === v.id} onPress={() => update(r.id, { venueId: v.id })} style={{ paddingVertical: 6, paddingHorizontal: 12 }} />
                      ))}
                    </Row>
                  ) : null}
                </View>
              ))}
              <Pressable onPress={() => add(d)} hitSlop={6}>
                <Text style={{ fontFamily: F.semibold, color: C.accent, fontSize: 14 }}>+ Add hours</Text>
              </Pressable>
            </Card>
          );
        })}
      </View>

      <View style={{ marginTop: 24, gap: 8 }}>
        {!allValid ? <Small style={{ color: C.red }}>Check the times highlighted. Use 24-hour times like 09:30, and end after start.</Small> : null}
        <Row gap={10}>
          <Button label={saved ? 'Saved' : 'Save hours'} arrow={!saved} disabled={!allValid} onPress={save} />
          {saved ? <Small>Your booking page is updated.</Small> : null}
        </Row>
      </View>
    </Screen>
  );
}
