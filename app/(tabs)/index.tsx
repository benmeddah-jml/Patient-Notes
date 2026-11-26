import React, { useState, useMemo, useCallback, useRef } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, FlatList, RefreshControl, Platform, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '@/src/context/AppContext';
import { useTheme, isCardColorDarkText } from '@/src/theme';
import { Card } from '@/src/components/Card';
import { SwipeableCard } from '@/src/components/SwipeableCard';
import { searchInterventions, findSimilarNames } from '@/src/utils/search';
import { formatShortDate, formatFullAddress } from '@/src/utils/helpers';
import { Pin, Search, LayoutGrid, List, PlusCircle, MapPin, Users, Clock, Archive as ArchiveIcon, ChevronLeft, AlertTriangle, Undo2, Columns2 } from 'lucide-react-native';
import { router } from 'expo-router';
import type { Intervention } from '@/src/types';
import * as Haptics from 'expo-haptics';

const SCREEN_WIDTH = Dimensions.get('window').width;

export default function HomeScreen() {
  const { interventions, loaded, setInterventionStatus, settings, updateSettings } = useApp();
  const theme = useTheme(settings.theme);
  const cardLayout = settings.cardLayout || 'cards';
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showSimilarAlert, setShowSimilarAlert] = useState(false);
  const [archivedUndo, setArchivedUndo] = useState<{ id: string; prevStatus: Intervention['status'] } | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cycleLayout = useCallback(() => {
    const next = cardLayout === 'cards' ? 'grid' : cardLayout === 'grid' ? 'list' : 'cards';
    updateSettings({ cardLayout: next });
  }, [cardLayout, updateSettings]);

  const handleSwipeArchive = useCallback((id: string) => {
    const inv = interventions.find(i => i.id === id);
    if (!inv) return;
    const prevStatus = inv.status;
    setInterventionStatus(id, 'archived');
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    setArchivedUndo({ id, prevStatus });
    if (undoTimer.current) clearTimeout(undoTimer.current);
    undoTimer.current = setTimeout(() => setArchivedUndo(null), 5000);
  }, [interventions, setInterventionStatus]);

  const handleUndoArchive = useCallback(() => {
    if (archivedUndo) {
      setInterventionStatus(archivedUndo.id, archivedUndo.prevStatus);
      setArchivedUndo(null);
      if (undoTimer.current) clearTimeout(undoTimer.current);
    }
  }, [archivedUndo, setInterventionStatus]);

  const activeInterventions = useMemo(() =>
    interventions.filter(i => i.status === 'active'),
    [interventions]
  );

  const sortedInterventions = useMemo(() => {
    const pinned = activeInterventions.filter(i => i.pinned);
    const unpinned = activeInterventions.filter(i => !i.pinned);
    return [...pinned, ...unpinned];
  }, [activeInterventions]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchInterventions(interventions, searchQuery, { status: 'all' });
  }, [interventions, searchQuery]);

  const similarNames = useMemo(() => findSimilarNames(interventions), [interventions]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  const renderInterventionCard = (item: Intervention) => {
    const fullAddress = formatFullAddress(item);
    const isGrid = cardLayout === 'grid';
    const cardBg = item.color !== '#FFFFFF' ? item.color : theme.surface;
    const useDarkText = isCardColorDarkText(theme, cardBg);
    const mainTextColor = useDarkText ? theme.textOnCardLight : theme.text;
    const secondaryColor = useDarkText ? theme.textSecondaryOnCardLight : theme.textSecondary;
    const mutedColor = useDarkText ? theme.textMutedOnCardLight : theme.textMuted;

    const cardContent = (
      <View style={{ padding: isGrid ? 12 : 16 }}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            {item.pinned && <Pin size={14} color={useDarkText ? theme.primary : theme.primary} fill={theme.primary} />}
            <Text style={[styles.cardDate, { color: secondaryColor, fontFamily: 'Cairo-SemiBold' }]} numberOfLines={1}>
              {formatShortDate(item.date)} {item.time && `• ${item.time}`}
            </Text>
          </View>
          <View style={styles.cardHeaderRight}>
            {item.status === 'sent' && <Text style={[styles.statusBadge, { color: useDarkText ? theme.success : theme.success, fontFamily: 'Cairo-Regular' }]}>تم الإرسال</Text>}
            <ChevronLeft size={18} color={mutedColor} />
          </View>
        </View>

        {item.victims.length > 0 ? (
          <View style={styles.victimLines}>
            {item.victims.map((v) => (
              <View key={v.id} style={styles.victimLine}>
                <Text style={[styles.victimLineName, { color: mainTextColor, fontFamily: 'Cairo-Bold' }]} numberOfLines={isGrid ? 1 : 2}>
                  {v.fullName || 'ضحية بدون اسم'}
                </Text>
                {v.condition ? (
                  <Text style={[styles.victimLineCondition, { color: secondaryColor, fontFamily: 'Cairo-Regular' }]} numberOfLines={1}>
                    {v.condition}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : (
          <Text style={[styles.noVictims, { color: mutedColor, fontFamily: 'Cairo-Regular' }]}>لا يوجد ضحايا</Text>
        )}

        {!isGrid && fullAddress && (
          <View style={styles.infoRow}>
            <MapPin size={15} color={mutedColor} />
            <Text style={[styles.infoText, { color: mainTextColor, fontFamily: 'Cairo-Regular' }]} numberOfLines={2}>{fullAddress}</Text>
          </View>
        )}

        {!isGrid && item.sharedDestination && (
          <View style={styles.infoRow}>
            <MapPin size={15} color={mutedColor} />
            <Text style={[styles.infoText, { color: secondaryColor, fontFamily: 'Cairo-Regular' }]}>الوجهة: {item.sharedDestination}</Text>
          </View>
        )}

        <View style={styles.cardFooter}>
          <View style={styles.footerLeft}>
            {item.victims.length > 0 && (
              <View style={[styles.victimBadge, { backgroundColor: useDarkText ? theme.primary + '20' : theme.primary + '30' }]}>
                <Users size={12} color={useDarkText ? theme.primary : theme.primary} />
                <Text style={[styles.victimCount, { color: useDarkText ? theme.primary : theme.primary, fontFamily: 'Cairo-SemiBold' }]}>{item.victims.length} ضحية</Text>
              </View>
            )}
            {item.exitTime && (
              <View style={styles.timeBadge}>
                <Clock size={12} color={mutedColor} />
                <Text style={[styles.timeText, { color: mutedColor, fontFamily: 'Cairo-Regular' }]}>خروج {item.exitTime}</Text>
              </View>
            )}
            {item.dispatchTime && (
              <View style={styles.timeBadge}>
                <Clock size={12} color={mutedColor} />
                <Text style={[styles.timeText, { color: mutedColor, fontFamily: 'Cairo-Regular' }]}>توجيه {item.dispatchTime}</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    );

    const cardInner = (
      <View style={{
        borderRadius: isGrid ? 14 : 16,
        backgroundColor: cardBg,
        borderColor: theme.border,
        borderWidth: 1,
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
      }}>
        {cardContent}
      </View>
    );

    if (isGrid) {
      const gridWidth = (SCREEN_WIDTH - 32 - 12) / 2;
      return (
        <View style={{ width: gridWidth, marginBottom: 12 }}>
          <SwipeableCard
            theme={theme}
            onArchive={() => handleSwipeArchive(item.id)}
            onPress={() => router.push(`/intervention/${item.id}`)}
          >
            {cardInner}
          </SwipeableCard>
        </View>
      );
    }

    return (
      <View style={{ marginBottom: cardLayout === 'list' ? 8 : 12 }}>
        <SwipeableCard
          theme={theme}
          onArchive={() => handleSwipeArchive(item.id)}
          onPress={() => router.push(`/intervention/${item.id}`)}
        >
          {cardInner}
        </SwipeableCard>
      </View>
    );
  };

  const renderSearchResult = ({ item }: { item: { intervention: Intervention; victim?: any; matchedField: string } }) => (
    <Card
      theme={theme}
      onPress={() => router.push(`/intervention/${item.intervention.id}`)}
      elevation
      style={{ marginBottom: 10 }}
    >
      <View style={styles.searchResultRow}>
        <View style={{ flex: 1 }}>
          {item.victim ? (
            <>
              <Text style={[styles.searchTitle, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>{item.victim.fullName || 'بدون اسم'}</Text>
              <Text style={[styles.searchSub, { color: theme.textSecondary, fontFamily: 'Cairo-Regular' }]}>
                {item.victim.age && `العمر: ${item.victim.age} • `}
                {item.victim.condition && `الحالة: ${item.victim.condition}`}
              </Text>
              <Text style={[styles.searchMeta, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>
                {formatFullAddress(item.intervention) || 'بدون مكان'} • {formatShortDate(item.intervention.date)}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.searchTitle, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>
                {item.intervention.victims.length > 0
                  ? item.intervention.victims.map(v => v.fullName || 'ضحية').slice(0, 2).join('، ')
                  : 'تدخل'}
              </Text>
              <Text style={[styles.searchSub, { color: theme.textSecondary, fontFamily: 'Cairo-Regular' }]}>
                {formatFullAddress(item.intervention) || ''} {formatShortDate(item.intervention.date)}
              </Text>
              <Text style={[styles.searchMeta, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>
                {item.intervention.victims.length} ضحية
              </Text>
            </>
          )}
        </View>
        <ChevronLeft size={20} color={theme.textMuted} />
      </View>
    </Card>
  );

  if (!loaded) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={{ color: theme.text, fontFamily: 'Cairo-Regular' }}>جارٍ التحميل...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const layoutIcon = cardLayout === 'cards' ? <LayoutGrid size={22} color={theme.text} strokeWidth={2} />
    : cardLayout === 'grid' ? <Columns2 size={22} color={theme.text} strokeWidth={2} />
    : <List size={22} color={theme.text} strokeWidth={2} />;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: theme.headerBg, borderBottomColor: theme.border }]}>
        <View style={styles.headerTop}>
          <Text style={[styles.appTitle, { color: theme.primary, fontFamily: 'Cairo-Bold' }]}>Patient Notes</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={() => setShowSearch(!showSearch)} style={styles.iconButton}>
              <Search size={22} color={theme.text} strokeWidth={2} />
            </TouchableOpacity>
            <TouchableOpacity onPress={cycleLayout} style={styles.iconButton}>
              {layoutIcon}
            </TouchableOpacity>
          </View>
        </View>

        {showSearch && (
          <View style={[styles.searchContainer, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
            <Search size={18} color={theme.textMuted} style={{ marginLeft: 8 }} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="ابحث عن اسم، مكان، وجهة، حالة..."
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
        )}
      </View>

      {similarNames.size > 0 && !searchQuery && (
        <TouchableOpacity
          onPress={() => setShowSimilarAlert(!showSimilarAlert)}
          style={[styles.alertBar, { backgroundColor: theme.warning + '20' }]}
        >
          <AlertTriangle size={16} color={theme.warning} />
          <Text style={[styles.alertText, { color: theme.warning, fontFamily: 'Cairo-Regular' }]}>
            يوجد أسماء متشابهة في السجلات
          </Text>
        </TouchableOpacity>
      )}

      {showSimilarAlert && (
        <View style={[styles.similarList, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {Array.from(similarNames.entries()).slice(0, 5).map(([name, invs]) => (
            <TouchableOpacity
              key={name}
              onPress={() => router.push(`/intervention/${invs[0].id}`)}
              style={styles.similarItem}
            >
              <Text style={[styles.similarName, { color: theme.text, fontFamily: 'Cairo-SemiBold' }]}>{name}</Text>
              <Text style={[styles.similarCount, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>{invs.length} سجل</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {searchQuery.trim() ? (
        <FlatList
          data={searchResults}
          renderItem={renderSearchResult}
          keyExtractor={(item) => item.intervention.id + (item.victim?.id || '')}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={{ color: theme.textMuted, fontFamily: 'Cairo-Regular', fontSize: 16, textAlign: 'center' }}>
                لا توجد نتائج مطابقة
              </Text>
            </View>
          }
        />
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.scrollContent, cardLayout === 'grid' && styles.scrollContentGrid]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.primary]} />}
        >
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: 'Cairo-Bold' }]}>التدخلات الحديثة</Text>
            <TouchableOpacity onPress={() => router.push('/add')}>
              <View style={[styles.addButton, { backgroundColor: theme.primary }]}>
                <PlusCircle size={18} color="#FFFFFF" />
                <Text style={[styles.addButtonText, { fontFamily: 'Cairo-SemiBold' }]}>تدخل جديد</Text>
              </View>
            </TouchableOpacity>
          </View>

          {sortedInterventions.length === 0 ? (
            <View style={styles.emptyState}>
              <PlusCircle size={48} color={theme.textMuted} />
              <Text style={[styles.emptyTitle, { color: theme.text, fontFamily: 'Cairo-SemiBold' }]}>لا توجد تدخلات نشطة</Text>
              <Text style={[styles.emptySub, { color: theme.textMuted, fontFamily: 'Cairo-Regular' }]}>اضغط على "تدخل جديد" للبدء</Text>
            </View>
          ) : cardLayout === 'grid' ? (
            <View style={styles.gridContainer}>
              {sortedInterventions.map((item) => (
                <React.Fragment key={item.id}>
                  {renderInterventionCard(item)}
                </React.Fragment>
              ))}
            </View>
          ) : (
            <View>
              {sortedInterventions.map((item) => (
                <React.Fragment key={item.id}>
                  {renderInterventionCard(item)}
                </React.Fragment>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {archivedUndo && (
        <View style={[styles.undoToast, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.undoToastText, { color: theme.text, fontFamily: 'Cairo-Regular' }]}>تمت الأرشفة</Text>
          <TouchableOpacity onPress={handleUndoArchive} style={[styles.undoBtn, { backgroundColor: theme.primary }]}>
            <Undo2 size={16} color="#FFFFFF" />
            <Text style={styles.undoBtnText}>تراجع</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  appTitle: { fontSize: 26, fontWeight: '700' },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconButton: { padding: 8, borderRadius: 10 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    marginTop: 10,
    paddingHorizontal: 8,
    height: 48,
  },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 8 },
  alertBar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8 },
  alertText: { fontSize: 13 },
  similarList: { margin: 12, borderRadius: 12, padding: 12, borderWidth: 1 },
  similarItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: 'rgba(0,0,0,0.1)' },
  similarName: { fontSize: 15 },
  similarCount: { fontSize: 13 },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16, paddingTop: 8 },
  scrollContentGrid: { padding: 16, paddingTop: 8 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 18 },
  addButton: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  addButtonText: { color: '#FFFFFF', fontSize: 14 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  cardHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardDate: { fontSize: 12 },
  statusBadge: { fontSize: 11 },
  victimLines: { marginBottom: 8 },
  victimLine: { flexDirection: 'column', paddingVertical: 3 },
  victimLineName: { fontSize: 15, fontWeight: '700' },
  victimLineCondition: { fontSize: 13, marginTop: 2 },
  noVictims: { fontSize: 14, marginBottom: 8 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  infoText: { fontSize: 13, flex: 1, writingDirection: 'rtl' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  footerLeft: { flexDirection: 'row', gap: 8, flex: 1, flexWrap: 'wrap' },
  victimBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  victimCount: { fontSize: 11 },
  timeBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  timeText: { fontSize: 11 },
  searchResultRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  searchTitle: { fontSize: 16, fontWeight: '700' },
  searchSub: { fontSize: 13, marginTop: 4 },
  searchMeta: { fontSize: 12, marginTop: 4 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48 },
  emptyTitle: { fontSize: 18, marginTop: 12 },
  emptySub: { fontSize: 14, marginTop: 6 },
  undoToast: {
    position: 'absolute',
    bottom: 90,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  undoToastText: { fontSize: 15 },
  undoBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  undoBtnText: { color: '#FFFFFF', fontFamily: 'Cairo-SemiBold', fontSize: 14 },
});
