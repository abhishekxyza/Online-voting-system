import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { ActionButton, AppShell, Notice, colors } from '@/components/app-shell';
import type { Candidate } from '@/lib/elections';
import { electionSchema } from '@/lib/validation';
import { useAuth } from '@/store/auth-context';

const initialStart = new Date(Date.now() + 60 * 60 * 1000).toISOString();
const initialEnd = new Date(Date.now() + 25 * 60 * 60 * 1000).toISOString();

export default function CreateElectionScreen() {
  const { addDemoElection } = useAuth();
  const [title, setTitle] = useState('');
  const [level, setLevel] = useState('Lok Sabha');
  const [constituencyLabel, setConstituencyLabel] = useState('');
  const [startsAt, setStartsAt] = useState(initialStart);
  const [endsAt, setEndsAt] = useState(initialEnd);
  const [candidateOne, setCandidateOne] = useState('');
  const [partyOne, setPartyOne] = useState('');
  const [manifestoOne, setManifestoOne] = useState('');
  const [candidateTwo, setCandidateTwo] = useState('');
  const [partyTwo, setPartyTwo] = useState('');
  const [manifestoTwo, setManifestoTwo] = useState('');
  const [error, setError] = useState('');

  function submit() {
    const candidates = [
      { name: candidateOne.trim(), party: partyOne.trim(), manifesto: manifestoOne.trim() },
      { name: candidateTwo.trim(), party: partyTwo.trim(), manifesto: manifestoTwo.trim() },
    ];
    const result = electionSchema.safeParse({ title, level, constituencyLabel, startsAt, endsAt, candidates });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? 'Review the election details.');
      return;
    }
    const mappedCandidates: Candidate[] = [
      ...result.data.candidates.map((candidate, index) => {
        const initials = candidate.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
        return {
          id: `${Date.now()}-${index}`,
          name: candidate.name,
          party: candidate.party,
          symbol: ['🌾', '🪔', '⭐', '🌳'][index % 4],
          initials,
          manifesto: candidate.manifesto,
          photoLabel: 'Candidate photo placeholder',
        };
      }),
      {
        id: `${Date.now()}-nota`,
        name: 'None of the Above (NOTA)',
        party: 'Constitutional option',
        symbol: '⬜',
        initials: 'NA',
        manifesto: 'Reject all contesting candidates while exercising your right to vote.',
        photoLabel: 'NOTA',
        isNota: true,
      },
    ];

    addDemoElection({
      id: `demo-${Date.now()}`,
      title: result.data.title,
      level: result.data.level as 'Lok Sabha' | 'Vidhan Sabha' | 'Local Body',
      constituencyCode: 'DEMO-LOCAL',
      constituencyLabel: result.data.constituencyLabel,
      startsAt: result.data.startsAt,
      endsAt: result.data.endsAt,
      candidates: mappedCandidates,
      description: 'Organizer-created local demo election (not published to any election service).',
      rolloutPhase: 1,
      eligibleCategories: ['domestic_resident', 'service_voter', 'nri', 'domestic_migrant'],
    });
    router.replace('/');
  }

  return (
    <AppShell title="Election configuration (demo)" eyebrow="ADMIN & ORGANIZER PORTAL">
      <Notice text="Prototype only. Production requires ECI-authorized organizer provisioning, candidate nomination workflows, observer access, and publication controls on sovereign infrastructure." />
      <View style={styles.card}>
        <Field label="Election title" value={title} onChangeText={setTitle} placeholder="e.g. General Election — Parliamentary Constituency" />
        <Field label="Level" value={level} onChangeText={setLevel} placeholder="Lok Sabha / Vidhan Sabha / Local Body" />
        <Field label="Constituency" value={constituencyLabel} onChangeText={setConstituencyLabel} placeholder="Assembly / Parliamentary constituency" />
        <Field label="Starts at (UTC, ISO 8601)" value={startsAt} onChangeText={setStartsAt} autoCapitalize="none" />
        <Field label="Ends at (UTC, ISO 8601)" value={endsAt} onChangeText={setEndsAt} autoCapitalize="none" />
        <Text style={styles.sectionTitle}>Candidates (NOTA added automatically)</Text>
        <CandidateFields n="1" name={candidateOne} party={partyOne} manifesto={manifestoOne} setName={setCandidateOne} setParty={setPartyOne} setManifesto={setManifestoOne} />
        <CandidateFields n="2" name={candidateTwo} party={partyTwo} manifesto={manifestoTwo} setName={setCandidateTwo} setParty={setPartyTwo} setManifesto={setManifestoTwo} />
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <ActionButton label="Create local demo ballot" onPress={submit} />
      </View>
    </AppShell>
  );
}

function Field(props: { label: string; value: string; onChangeText: (v: string) => void; placeholder?: string; autoCapitalize?: 'none' | 'characters' | 'sentences' }) {
  return (
    <View style={{ marginBottom: 4 }}>
      <Text style={styles.label}>{props.label}</Text>
      <TextInput {...props} style={styles.input} placeholderTextColor="#9aa7a2" />
    </View>
  );
}

function CandidateFields({ n, name, party, manifesto, setName, setParty, setManifesto }: { n: string; name: string; party: string; manifesto: string; setName: (v: string) => void; setParty: (v: string) => void; setManifesto: (v: string) => void }) {
  return (
    <View style={styles.group}>
      <Text style={styles.groupTitle}>Candidate {n}</Text>
      <TextInput value={name} onChangeText={setName} placeholder="Candidate name" style={styles.input} />
      <TextInput value={party} onChangeText={setParty} placeholder="Party / Independent" style={styles.input} />
      <TextInput value={manifesto} onChangeText={setManifesto} placeholder="Short manifesto" multiline style={[styles.input, styles.multiline]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%', maxWidth: 760, alignSelf: 'center' },
  label: { color: colors.ink, fontSize: 12, fontWeight: '700', marginBottom: 7, marginTop: 12 },
  input: { minHeight: 46, borderWidth: 1, borderColor: colors.border, borderRadius: 11, paddingHorizontal: 13, paddingVertical: 11, color: colors.ink, backgroundColor: '#fff', fontSize: 13 },
  sectionTitle: { color: colors.ink, fontSize: 18, fontWeight: '800', marginTop: 22, marginBottom: 8 },
  group: { borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 14, backgroundColor: 'white', gap: 8, marginTop: 10 },
  groupTitle: { color: colors.ink, fontWeight: '700' },
  multiline: { minHeight: 72, textAlignVertical: 'top' },
  error: { color: colors.red, fontSize: 12, marginVertical: 12 },
});
