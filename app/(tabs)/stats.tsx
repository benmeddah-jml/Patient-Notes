import React, { useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '@/src/context/AppContext';
import { useTheme } from '@/src/theme';
import { Card } from '@/src/components/Card';
import { calculateStats } from '@/src/utils/search';
import { getTodayISO } from '@/src/utils/helpers';

function iso(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function minutes(t: string | null): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t ?? '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

function top(values: string[]): [string, number][] {
  const count = new Map<string, number>();
  for (const v of values) if (v.trim()) count.set(v.trim(), (count.get(v.trim()) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1]).slice(0, 5);
}

export default function StatsScreen() {
  const { interventions, settings } = useApp();
  const theme = useTheme(settings.theme);

  const data = useMemo(() => {
    const base = calculateStats(interventions);
    const now = new Date();
    // The work week starts on Sunday.
    const weekStart = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay()));
    const today = getTodayISO();
    const months = Array.from({ length: 6 }, (_, i) => {
      const key = iso(new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)).slice(0, 7);
      return { key, count: interventions.filter((x) => x.date.startsWith(key)).length };
    });
    const durations: number[] = [];
    for (const x of interventions) {
      const out = minutes(x.exitTime);
      const back = minutes(x.entryTime);
      // A return after midnight wraps to the next day.
      if (out !== null && back !== null) durations.push((back - out + 1440) % 1440);
    }
    return {
      ...base,
      today: interventions.filter((x) => x.date === today).length,
      week: interventions.filter((x) => x.date >= weekStart && x.date <= today).length,
      month: interventions.filter((x) => x.date.startsWith(today.slice(0, 7))).length,
      sent: interventions.filter((x) => x.status === 'sent').length,
      months,
      duration: durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : null,
      places: top(interventions.map((x) => x.location)),
      conditions: top(interventions.flatMap((x) => x.victims.map((v) => v.condition))),
    };
  }, [interventions]);

  const max = Math.max(1, ...data.months.map((m) => m.count));
  const bold = { color: theme.text, fontFamily: 'Cairo-Bold' };
  const soft = { color: theme.textSecondary, fontFamily: 'Cairo-Regular' };

  const tiles = (items: [string, number | string][]) => (
    <View style={styles.row}>
      {items.map(([label, value]) => (
        <Card key={label} theme={theme} style={styles.tile}>
          <Text style={[styles.value, { color: theme.primary, fontFamily: 'Cairo-Bold' }]}>{value}</Text>
          <Text style={[styles.label, soft]}>{label}</Text>
        </Card>
      ))}
    </View>
  );

  const ranking = (title: string, list: [string, number][]) =>
    list.length > 0 && (
      <Card theme={theme}>
        <Text style={[styles.title, bold]}>{title}</Text>
        {list.map(([name, count]) => (
          <View key={name} style={styles.item}>
            <View style={styles.itemHead}>
              <Text style={[styles.itemName, soft]} numberOfLines={1}>{name}</Text>
              <Text style={bold}>{count}</Text>
            </View>
            <View style={[styles.track, { backgroundColor: theme.border }]}>
              <View style={[styles.fill, { backgroundColor: theme.primary, width: `${(count / list[0][1]) * 100}%` }]} />
            </View>
          </View>
        ))}
      </Card>
    );

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: theme.headerBg, borderBottomColor: theme.border }]}>
        <Text style={[styles.headerTitle, bold]}>الإحصائيات</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {tiles([['اليوم', data.today], ['هذا الأسبوع', data.week], ['هذا الشهر', data.month]])}
        {tiles([['كل التدخلات', data.totalInterventions], ['كل الضحايا', data.totalVictims]])}
        {tiles([['نشطة', data.activeCount], ['تم الإرسال', data.sent], ['مؤرشفة', data.archivedCount]])}
        {data.duration !== null && tiles([['متوسط مدة التدخل (دقيقة)', data.duration]])}
        <Card theme={theme}>
          <Text style={[styles.title, bold]}>آخر 6 أشهر</Text>
          <View style={styles.chart}>
            {data.months.map((m) => (
              <View key={m.key} style={styles.column}>
                <Text style={[styles.label, bold]}>{m.count}</Text>
                <View style={[styles.bar, { backgroundColor: theme.primary, height: 4 + (m.count / max) * 90 }]} />
                <Text style={[styles.label, soft]}>{m.key.slice(5)}/{m.key.slice(2, 4)}</Text>
              </View>
            ))}
          </View>
        </Card>
        {ranking('أكثر الأحياء', data.places)}
        {ranking('أكثر الحالات', data.conditions)}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { padding: 16, borderBottomWidth: 1 },
  headerTitle: { fontSize: 22 },
  content: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', gap: 10 },
  tile: { flex: 1, alignItems: 'center' },
  value: { fontSize: 28 },
  label: { fontSize: 12, textAlign: 'center' },
  title: { fontSize: 16, marginBottom: 12 },
  item: { marginBottom: 10 },
  itemHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  itemName: { flex: 1 },
  track: { height: 6, borderRadius: 3 },
  fill: { height: 6, borderRadius: 3 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  column: { alignItems: 'center', gap: 4 },
  bar: { width: 24, borderRadius: 6 },
});
