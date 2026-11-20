import { StyleSheet, Text, View } from 'react-native';

import { AppShell, Notice, colors } from '@/components/app-shell';
import { rolloutPhases } from '@/lib/elections';

const pillars = [
  {
    title: '1. Legislative & constitutional backing',
    body: 'Amendments to the Representation of the People Act, 1951 (beyond Section 61A context) and Supreme Court clearance are required to legally recognize remote digital ballots alongside physical EVMs. Policy must define precedence between remote re-votes and polling-booth overrides.',
  },
  {
    title: '2. Sovereign cloud & air-gapped counting',
    body: 'Host on MeghRaj (NIC Sovereign Cloud) and C-DAC data centers within Indian jurisdiction with no reliance on foreign servers. Split final decryption keys among Election Commissioners and party observers using threshold cryptography / multi-party computation.',
  },
  {
    title: '3. Cybersecurity & nodal agencies',
    body: '24/7 joint cyber-defense by ECI, C-DAC, NIC, CERT-In, BEL, and ECIL; public code audits by IITs and independent researchers; red-teaming, DDoS resilience, supply-chain security, and incident response drills.',
  },
  {
    title: '4. Physical assisted-voting kiosks',
    body: 'Assisted digital kiosks at Indian embassies/consulates, military bases, and Common Service Centres (CSCs) for citizens without smartphones or reliable internet, with accessibility and observer safeguards.',
  },
  {
    title: '5. Independent grievance & audit tribunal',
    body: 'Real-time dispute resolution, immutable audit logs, and observer-verifiable turnout/tally evidence without compromising voter secrecy. Publish verifiable procedures and post-election audit reports.',
  },
];

const stepStatus = (phase: number) => {
  if (phase === 1) return 'Blueprint UI/demo scaffolding in this app';
  if (phase === 2) return 'Not implemented (requires ECI/service-voter systems)';
  if (phase === 3) return 'Not implemented (requires NRI/migrant legal & infra rollout)';
  return 'Not implemented (national opt-in requires full certification)';
};

export default function RoadmapScreen() {
  return (
    <AppShell title="National rollout & institutional blueprint" eyebrow="STEPS 4–5 · RESOURCES & PHASED DEPLOYMENT">
      <Notice text="This application is a cross-platform blueprint demo. It cannot provide sovereign-grade security, legal authority, or production election operations. Each item below states required real-world controls." />
      <Text style={styles.heading}>Phased rollout strategy</Text>
      {rolloutPhases.map((phase) => (
        <View key={phase.phase} style={styles.card}>
          <Text style={styles.phaseTitle}>Phase {phase.phase} — {phase.title}</Text>
          <Text style={styles.phaseCohort}>Cohort: {phase.cohort}</Text>
          <Text style={styles.body}>{phase.summary}</Text>
          <Text style={styles.planStatus}>Plan status: {phase.status}</Text>
          <Text style={styles.status}>App status: {stepStatus(phase.phase)}</Text>
        </View>
      ))}
      <Text style={styles.heading}>Institutional, legal & infrastructure resources</Text>
      {pillars.map((pillar) => (
        <View key={pillar.title} style={styles.card}>
          <Text style={styles.phaseTitle}>{pillar.title}</Text>
          <Text style={styles.body}>{pillar.body}</Text>
        </View>
      ))}
      <Text style={styles.heading}>Accessibility & inclusivity commitments</Text>
      <View style={styles.card}>
        <Text style={styles.body}>• 22 Eighth Schedule languages + voice guidance for production (demo includes language scaffold and sample Hindi/English strings).</Text>
        <Text style={styles.body}>• Screen-reader labels, high-contrast mode, adjustable text size, and simplified navigation (available in demo settings).</Text>
        <Text style={styles.body}>• Low-bandwidth/offline-resilient delivery, lightweight payloads, and assisted kiosks/CSCs for citizens without devices or connectivity (production requirement).</Text>
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  heading: { color: colors.ink, fontSize: 20, fontWeight: '800', marginTop: 8, marginBottom: 10 },
  card: { backgroundColor: 'white', borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 16, marginBottom: 12 },
  phaseTitle: { color: colors.ink, fontWeight: '800', fontSize: 15, marginBottom: 4 },
  phaseCohort: { color: colors.greenDark, fontWeight: '700', fontSize: 12, marginBottom: 6 },
  body: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 4 },
  planStatus: { color: colors.muted, fontSize: 12, fontWeight: '700', marginTop: 8 },
  status: { color: colors.blueInk, fontSize: 12, fontWeight: '700', marginTop: 4 },
});
