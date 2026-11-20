import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ActionButton, AppShell, Notice, colors } from '@/components/app-shell';
import { formatLocalDate, getElectionStatus } from '@/lib/elections';
import { useAuth } from '@/store/auth-context';

export default function BallotScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { elections, voter, receipts, castVote, prefs } = useAuth();
  const election = elections.find((item) => item.id === id);
  const electionId = election?.id ?? '';
  const [selectedCandidate, setSelectedCandidate] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [lastReceipt, setLastReceipt] = useState('');

  let latestReceipt;
  if (electionId) {
    for (let i = receipts.length - 1; i >= 0; i -= 1) {
      const r = receipts[i];
      if (r.electionId === electionId && !r.superseded) {
        latestReceipt = r;
        break;
      }
    }
  }
  const s = (n: number) => n * prefs.fontScale;

  if (!election) {
    return <AppShell title="Election not found"><Notice text="This ballot could not be found." /></AppShell>;
  }

  const status = getElectionStatus(election);
  const allowed = voter && voter.constituencyCode === election.constituencyCode && election.eligibleCategories.includes(voter.category);
  const canVote = status === 'Live' && Boolean(allowed);
  const hadPrevious = Boolean(latestReceipt);

  async function submitVote() {
    if (!selectedCandidate || !canVote || busy) return;
    setBusy(true);
    setMessage('');
    const result = await castVote(electionId, selectedCandidate);
    setBusy(false);
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    setLastReceipt(result.receipt.receiptHash);
    setSelectedCandidate('');
    setMessage(hadPrevious ? 'A new ballot was recorded and your previous digital ballot was superseded (demo anti-coercion behavior).' : 'Ballot recorded. A cryptographic receipt hash was generated (demo).');
  }

  return (
    <AppShell title={election.title} eyebrow={`${election.level} · ${election.constituencyLabel}`}>
      <View style={styles.summary}>
        <Text style={[styles.description, { fontSize: s(14), lineHeight: s(22) }]}>{election.description}</Text>
        <Text style={[styles.time, { fontSize: s(12) }]}>Polling closes {formatLocalDate(election.endsAt)} (shown in your local timezone; stored in UTC).</Text>
      </View>
      <Notice text="Secret ballot (demo concept): your identity and choice are separated. This prototype does not implement zero-knowledge proofs or a real anonymous tallying protocol." />
      <Notice tone="info" text="Anti-coercion (demo): before polls close you may submit again to overwrite your previous digital ballot. In production, policy/legal rules decide whether a later digital vote or in-person vote takes precedence." />
      {!voter ? <Notice text="Verify your identity to load eligibility for this constituency. Use the demo verification flow; no real KYC is performed." /> : null}
      {voter && !allowed ? <Notice text={`This ballot is not available for your verified profile (${voter.constituencyCode}, ${voter.category}). Dynamic constituency mapping prevents cross-constituency voting.`} /> : null}
      {status !== 'Live' ? <Notice text={`This election is ${status.toLowerCase()} and cannot accept votes.`} /> : null}

      {lastReceipt || latestReceipt ? (
        <View style={styles.receiptCard} accessibilityLabel="Digital VVPAT receipt">
          <Text style={styles.receiptTitle}>Digital VVPAT receipt (demo)</Text>
          <Text selectable style={styles.receiptHash}>{lastReceipt || latestReceipt?.receiptHash}</Text>
          <Text style={styles.receiptMeta}>Revision {latestReceipt?.revision ?? 1} · {latestReceipt?.superseded ? 'Superseded' : 'Latest recorded receipt'} · {formatLocalDate((latestReceipt?.castAt ?? new Date().toISOString()))}</Text>
          <Text style={styles.receiptMeta}>Verify on the public bulletin board without revealing your choice.</Text>
          <View style={{ marginTop: 10 }}><ActionButton label="Open receipt verification" onPress={() => router.push('/verify')} secondary /></View>
        </View>
      ) : null}

      {message ? <Text style={styles.message}>{message}</Text> : null}

      <Text style={[styles.sectionTitle, { fontSize: s(17) }]}>Select one option</Text>
      <View style={styles.candidates}>
        {election.candidates.map((candidate) => {
          const selected = selectedCandidate === candidate.id;
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel={`${candidate.name}, ${candidate.party}${candidate.isNota ? ', constitutional option' : ''}`}
              accessibilityHint={candidate.manifesto}
              accessibilityState={{ checked: selected }}
              key={candidate.id}
              onPress={() => setSelectedCandidate(candidate.id)}
              style={[styles.candidate, selected && styles.selectedCandidate, candidate.isNota && styles.nota]}>
              <View style={styles.candidateHeader}>
                <View style={styles.symbol}><Text style={styles.symbolText}>{candidate.symbol}</Text></View>
                <Text style={styles.party}>{candidate.party}</Text>
                <Text style={styles.radio}>{selected ? '●' : '○'}</Text>
              </View>
              <Text style={[styles.candidateName, { fontSize: s(16) }]}>{candidate.name}</Text>
              <Text style={styles.photoLabel}>{candidate.photoLabel}</Text>
              <Text style={[styles.manifesto, { fontSize: s(13), lineHeight: s(20) }]}>{candidate.manifesto}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.submit}>
        <ActionButton
          label={busy ? 'Recording demo ballot…' : latestReceipt ? 'Cast new demo ballot (overwrite previous)' : 'Cast demo ballot'}
          onPress={submitVote}
          disabled={!canVote || !selectedCandidate || busy}
        />
        {!voter ? <Pressable onPress={() => router.push('/login')}><Text style={styles.signIn}>Verify identity to continue →</Text></Pressable> : null}
      </View>
      <Text style={styles.footerNote}>Production controls required: end-to-end encrypted ballot transport, zero-knowledge tally proofs, threshold decryption/MPC, certified client builds, and independent observation — none of which are implemented in this demo.</Text>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  summary: { backgroundColor: '#e8f2ed', borderRadius: 18, padding: 18, marginBottom: 14 },
  description: { color: colors.ink },
  time: { color: colors.muted, marginTop: 10 },
  sectionTitle: { color: colors.ink, fontWeight: '800', marginBottom: 12 },
  candidates: { gap: 12 },
  candidate: { backgroundColor: 'white', borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 16 },
  selectedCandidate: { borderColor: colors.green, borderWidth: 2, backgroundColor: '#f5fbf7' },
  nota: { borderStyle: 'dashed' },
  candidateHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  symbol: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  symbolText: { fontSize: 20 },
  party: { flex: 1, color: colors.muted, fontSize: 12, fontWeight: '600' },
  radio: { color: colors.green, fontSize: 20 },
  candidateName: { color: colors.ink, fontWeight: '800', marginTop: 10 },
  photoLabel: { color: colors.muted, fontSize: 11, marginTop: 2 },
  manifesto: { color: colors.muted, marginTop: 6 },
  submit: { gap: 12, marginTop: 18, alignItems: 'flex-start' },
  signIn: { color: colors.green, fontWeight: '700', paddingVertical: 8 },
  receiptCard: { backgroundColor: '#f4f8ff', borderWidth: 1, borderColor: '#d7e3f7', borderRadius: 16, padding: 16, marginBottom: 14 },
  receiptTitle: { color: colors.blueInk, fontWeight: '800', marginBottom: 8 },
  receiptHash: { color: colors.ink, fontFamily: 'monospace', fontSize: 12, lineHeight: 18 },
  receiptMeta: { color: colors.muted, fontSize: 12, marginTop: 6 },
  message: { color: colors.greenDark, fontWeight: '600', marginBottom: 12 },
  footerNote: { color: colors.muted, fontSize: 11, lineHeight: 17, marginTop: 18 },
});
