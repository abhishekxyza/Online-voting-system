import { Link, router } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { AppShell, Notice, colors } from '@/components/app-shell';
import { categoryLabel, formatLocalDate, getElectionStatus, type Election } from '@/lib/elections';
import { shortHash } from '@/lib/receipt';
import { useAuth } from '@/store/auth-context';

function ElectionCard({ election }: { election: Election }) {
  const status = getElectionStatus(election);
  const { receipts } = useAuth();
  const latest = [...receipts].reverse().find((r) => r.electionId === election.id && !r.superseded);
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${election.title}, ${status}`}
      onPress={() => router.push({ pathname: '/elections/[id]', params: { id: election.id } })}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.cardTop}>
        <Text style={[styles.status, status === 'Live' ? styles.live : status === 'Closed' ? styles.closed : styles.upcoming]}>{status}</Text>
        <Text style={styles.level}>{election.level} · Phase {election.rolloutPhase}</Text>
      </View>
      <Text style={styles.cardTitle}>{election.title}</Text>
      <Text style={styles.constituency}>{election.constituencyLabel}</Text>
      <Text style={styles.description}>{election.description}</Text>
      <View style={styles.cardBottom}>
        <Text style={styles.cardMeta}>{election.candidates.length} options incl. NOTA</Text>
        <Text style={styles.cardMeta}>Ends {formatLocalDate(election.endsAt)}</Text>
      </View>
      {latest ? <Text style={styles.receipt}>Latest digital receipt: {shortHash(latest.receiptHash)} (rev. {latest.revision})</Text> : null}
      <Text style={styles.cardLink}>Open constituency ballot →</Text>
    </Pressable>
  );
}

export default function ElectionsScreen() {
  const { elections, voter, prefs } = useAuth();
  const { width } = useWindowDimensions();
  const columns = width > 900 ? 2 : 1;
  const narrow = width < 640;
  const visible = useMemo(() => {
    if (!voter) return elections;
    return elections.filter((e) => e.constituencyCode === voter.constituencyCode && e.eligibleCategories.includes(voter.category));
  }, [elections, voter]);
  const liveCount = visible.filter((election) => getElectionStatus(election) === 'Live').length;
  const s = (n: number) => n * prefs.fontScale;

  const header = (
    <>
      <View style={[styles.hero, narrow && styles.heroNarrow]}>
        <View style={styles.heroCopy}>
          <Text style={[styles.eyebrow, { fontSize: s(11) }]}>FREE, FAIR, SECRET & VERIFIABLE</Text>
          <Text style={[styles.heroTitle, { fontSize: s(34), lineHeight: s(41) }]}>Constituency-correct remote voting blueprint</Text>
          <Text style={[styles.heroDescription, { fontSize: s(14), lineHeight: s(22) }]}>Demonstrates sovereign identity gates, secret-ballot concepts, anti-coercion re-vote, and digital VVPAT receipts. This is not a live election system.</Text>
          {voter ? (
            <Text style={[styles.signedIn, { fontSize: s(13) }]}>{voter.fullName} · {categoryLabel(voter.category)} · {voter.constituencyCode}</Text>
          ) : (
            <Link href="/login" asChild><Pressable accessibilityRole="link"><Text style={[styles.heroLink, { fontSize: s(14) }]}>Verify identity to load your ballot →</Text></Pressable></Link>
          )}
        </View>
        <View style={[styles.statsCard, narrow && styles.statsCardNarrow]}>
          <Text style={styles.statNumber}>{liveCount}</Text>
          <Text style={styles.statLabel}>open ballots for you</Text>
          <View style={styles.statDivider} />
          <Text style={styles.statNote}>Times shown in your local timezone</Text>
        </View>
      </View>
      {!voter ? <Notice tone="info" text="No constituency is mapped yet. Sign in to see only the ballots for your registered constituency and voter cohort (domestic, service, NRI, migrant)." /> : null}
      <View style={styles.linksRow}>
        <Link href="/roadmap" asChild><Pressable accessibilityRole="link" style={styles.linkPill}><Text style={styles.linkPillText}>Institutional & rollout blueprint</Text></Pressable></Link>
        <Link href="/verify" asChild><Pressable accessibilityRole="link" style={styles.linkPill}><Text style={styles.linkPillText}>Verify digital VVPAT receipt</Text></Pressable></Link>
      </View>
      <View style={styles.sectionHeading}>
        <View>
          <Text style={[styles.sectionTitle, { fontSize: s(22) }]}>Ballots</Text>
          <Text style={[styles.sectionSubtitle, { fontSize: s(13) }]}>{voter ? 'Loaded from your verified constituency mapping (demo)' : 'Sample constituencies and rollout cohorts'}</Text>
        </View>
      </View>
    </>
  );

  return (
    <AppShell scroll={false}>
      <FlatList
        key={columns}
        data={visible}
        numColumns={columns}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ElectionCard election={item} />}
        columnWrapperStyle={columns === 2 ? styles.columns : undefined}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={header}
        ListEmptyComponent={<Text style={styles.empty}>{voter ? 'No demo ballot is available for your constituency/category in this build.' : 'No elections available.'}</Text>}
        ListFooterComponent={<Notice text="Low-bandwidth mode: text-first UI, lightweight payloads, and offline-resilient delivery are required for production; this demo uses local data only." />}
        showsVerticalScrollIndicator={false}
      />
    </AppShell>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: '#e8f2ed', borderRadius: 24, padding: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 20, marginBottom: 20 },
  heroNarrow: { flexDirection: 'column', alignItems: 'stretch' },
  heroCopy: { flex: 1, maxWidth: 600 },
  eyebrow: { color: colors.green, fontWeight: '800', letterSpacing: 1.3, marginBottom: 10 },
  heroTitle: { color: colors.ink, fontWeight: '800', marginBottom: 10 },
  heroDescription: { color: colors.muted, maxWidth: 520, marginBottom: 14 },
  heroLink: { color: colors.green, fontWeight: '800' },
  signedIn: { color: colors.greenDark, fontWeight: '700' },
  statsCard: { minWidth: 200, borderRadius: 18, backgroundColor: 'white', padding: 18 },
  statsCardNarrow: { width: '100%' },
  statNumber: { color: colors.green, fontSize: 34, fontWeight: '800' },
  statLabel: { color: colors.ink, fontWeight: '700', marginTop: 3 },
  statDivider: { height: 1, backgroundColor: colors.border, marginVertical: 14 },
  statNote: { color: colors.muted, fontSize: 12 },
  linksRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 18 },
  linkPill: { backgroundColor: colors.mint, borderRadius: 20, paddingVertical: 10, paddingHorizontal: 14 },
  linkPillText: { color: colors.greenDark, fontWeight: '700', fontSize: 13 },
  sectionHeading: { marginBottom: 12 },
  sectionTitle: { color: colors.ink, fontWeight: '800' },
  sectionSubtitle: { color: colors.muted, marginTop: 4 },
  listContent: { gap: 14, paddingBottom: 20 },
  columns: { gap: 14 },
  card: { flex: 1, minWidth: 0, backgroundColor: 'white', borderColor: colors.border, borderWidth: 1, borderRadius: 18, padding: 18, marginBottom: 14 },
  pressed: { opacity: 0.85 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  status: { fontSize: 11, fontWeight: '800', paddingVertical: 5, paddingHorizontal: 9, borderRadius: 20 },
  live: { color: '#176b53', backgroundColor: '#e5f3ed' },
  upcoming: { color: '#785719', backgroundColor: colors.amber },
  closed: { color: '#5f6b66', backgroundColor: '#edf1ef' },
  level: { color: colors.muted, fontSize: 11 },
  cardTitle: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  constituency: { color: colors.greenDark, fontSize: 13, fontWeight: '700', marginTop: 4 },
  description: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 8 },
  cardBottom: { borderTopWidth: 1, borderColor: colors.border, marginTop: 14, paddingTop: 10, gap: 4 },
  cardMeta: { color: colors.muted, fontSize: 11 },
  receipt: { color: colors.blueInk, fontSize: 12, marginTop: 10, fontWeight: '600' },
  cardLink: { color: colors.green, fontWeight: '700', marginTop: 12, fontSize: 13 },
  empty: { color: colors.muted, textAlign: 'center', padding: 24 },
});
