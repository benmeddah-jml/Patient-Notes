import React, { useState, useMemo } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '@/src/context/AppContext';
import { useTheme } from '@/src/theme';
import { Card } from '@/src/components/Card';
import { formatShortDate, getEffectiveDestination, formatFullAddress } from '@/src/utils/helpers';
import { Search, ChevronLeft, Users, MapPin, Clock, Send, RotateCcw, SendAndArchive } from 'lucide-react-native';
import { router } from 'expo-router';
import type { Intervention } from '@/src/types';

export default function SentScreen() {
  const { interventions, settings, setInterventionStatus } = useApp();
  const theme = useTheme(settings.theme);
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    let list = interventions.filter(i => i.status === 'sent');

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(inv => {
        const fields = [
          inv.date, inv.location, inv.building, inv.doorNumber,
          inv.sharedDestination, inv.generalNotes, inv.dispatchTime,
          inv.exitTime, inv.entryTime,
        ];
        if (fields.some(f => (f || '').toLowerCase().includes(q))) return true;
        return inv.victims.some(v => {
          const vFields = [v.fullName, v.age, v.condition, getEffectiveDestination(v, inv), v.notes];
          return vFields.some(f => (f || '').toLowerCase().includes(q));
        });
      });
    }

    return list.sort((a, b) => b.updatedAt - a.updatedAt);
  }, [interventions, searchQuery]);

  const renderItem = ({ item }: { item: Intervention }) => {
    const fullAddress = formatFullAddress(item);
    return (
      <Card
        theme={theme}
        onPress={() => router.push(`/intervention/${item.id}`)}
        elevation
        style={{ marginBottom: 10 }}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Send size={16} color={theme.primary} />
            <Text style={[styles.cardDate, { color: theme.textSecondary, fontFamily: 'Cairo-SemiBold' }]}>
              {formatShortDate(item.date)} {item.time && `• ${item.time}`}
            </Text>
          </View>
          <ChevronLeft size={20} color={theme.textMuted} />
        </View>

        {item.victims.length > 0 ? (
          <View style={styles.victimLines}>
            {item.victims.map((v) => (
              <View key={v.id} style={styles.victimLine}>
                <Text style={[styles.victimLineName, { color: theme.text, fontFamily: 'Cairo-Bold' }]} numberOfLines={1}>
                  {v.fullName || 'ضحية بدون اسم'}
                </Text>
                {v.condition ? (
                  <Text style={[styles.victimLineCondition, { color: theme.textSecondary, fontFamily: 'Cairo-Regular' }]} numberOfLines={1}>
                    {v.condition}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {fullAddress && (
          <View style={styles.infoRow}>
            <MapPin size={15} color={theme.textMuted} />
            <Text style={[styles.infoText, { color: theme.text, fontFamily: 'Cairo-Regular' }]} numberOfLines={2}>{fullAddress}</Text>
          </View>
        )}
        {item.sharedDestination && (
          <View style={styles.infoRow}>
            <Clock size={15} color={theme.textMuted} />
            <Text style={[styles.infoText, { color: theme.textSecondary, fontFamily: 'Cairo-Regular' }]}>الوجهة: {item.sharedDestination}</Text>
          </View>
        )}

        <View style={styles.cardFooter}>
          {item.victims.length > 0 && (
            <View style={[styles.victimBadge, { backgroundColor: theme.primaryLight }]}>
              <Users size={14} color={theme.primary} />
              <Text style={[styles.victimCount, { color: theme.primary, fontFamily: 'Cairo-SemiBold' }]}>{item.victims.length} ضحية</Text>
            </View>
          )}
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation?.();
              setInterventionStatus(item.id, 'active');
            }}
            style={[styles.restoreBtn, { borderColor: theme.primary }]}
          >
            <RotateCcw size={14} color={theme.primary} />
            <Text style={[styles.restoreText, { color: theme.primary, fontFamily: 'Cairo-SemiBold' }]}>استعادة</Text>
          </TouchableOpacity>
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: theme.headerBg, borderBottomColor: theme.border }]}>
        <Text style={[styles.headerTitle, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>تم الإرسال</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={[styles.searchBox, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
          <Search size={18} color={theme.textMuted} style={{ marginLeft: 8 }} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="ابحث في التدخلات المرسلة..."
            placeholderTextColor={theme.textMuted}
            style={[styles.searchInput, { color: theme.text, fontFamily: 'Cairo-Regular' }]}
            textAlign="right"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={{ color: theme.textMuted, fontSize: 18, paddingHorizontal: 8 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <SendAndArchive size={48} color={theme.textMuted} />
            <Text style={[styles.emptyTitle, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>
              {searchQuery ? 'لا توجد نتائج' : 'لا توجد تدخلات في قائمة تم الإرسال'}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  headerTitle: { fontSize: 22 },
  searchContainer: { padding: 16, paddingBottom: 8 },
  searchBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 8, height: 48 },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 8 },
  listContent: { padding: 16, paddingTop: 8 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardDate: { fontSize: 13 },
  victimLines: { marginBottom: 8 },
  victimLine: { flexDirection: 'column', paddingVertical: 3 },
  victimLineName: { fontSize: 15, fontWeight: '700' },
  victimLineCondition: { fontSize: 13, marginTop: 2 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  infoText: { fontSize: 14, flex: 1, writingDirection: 'rtl' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  victimBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  victimCount: { fontSize: 12 },
  restoreBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1.5 },
  restoreText: { fontSize: 13 },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 16, marginTop: 12, textAlign: 'center' },
});
