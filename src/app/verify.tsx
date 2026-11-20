import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { ActionButton, AppShell, Notice, colors } from '@/components/app-shell';
import { formatLocalDate } from '@/lib/elections';
import { useAuth } from '@/store/auth-context';

export default function VerifyReceiptScreen() {
  const { verifyReceipt } = useAuth();
  const [hash, setHash] = useState('');
  const [result, setResult] = useState<ReturnType<typeof verifyReceipt> | null>(null);

  return (
    <AppShell title="Digital VVPAT verification" eyebrow="END-TO-END VERIFIABILITY (DEMO)">
      <Notice tone="info" text="Public bulletin board concept: a voter can confirm that a receipt hash was recorded and whether it is the latest counted ballot, without revealing the chosen candidate. This demo uses an in-app local bulletin board only." />
      <Notice text="Production requires a tamper-evident public bulletin board, cryptographic proofs, independent monitors, and privacy-preserving verification so receipts cannot enable vote-buying or coercion." />
      <View style={styles.card}>
        <Text style={styles.label}>Receipt hash</Text>
        <TextInput
          value={hash}
          onChangeText={setHash}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="Paste your receipt hash"
          style={styles.input}
          accessibilityLabel="Receipt hash input"
        />
        <View style={{ marginTop: 12 }}>
          <ActionButton label="Check bulletin board" onPress={() => setResult(verifyReceipt(hash))} disabled={!hash.trim()} />
        </View>
        {result ? (
          <View style={[styles.result, result.found ? styles.ok : styles.bad]}>
            {result.found && result.entry ? (
              <>
                <Text style={styles.resultTitle}>Receipt found on bulletin board (demo)</Text>
                <Text style={styles.resultText}>Election: {result.entry.electionId}</Text>
                <Text style={styles.resultText}>Recorded: {formatLocalDate(result.entry.castAt)}</Text>
                <Text style={styles.resultText}>Status: {result.entry.superseded ? 'Superseded by a later ballot (not counted)' : 'Latest recorded ballot (counted in demo state)'}</Text>
                <Text style={styles.resultText}>Candidate choice: not displayed (secret ballot)</Text>
              </>
            ) : (
              <>
                <Text style={styles.resultTitle}>Receipt not found</Text>
                <Text style={styles.resultText}>No matching entry exists in this local demo bulletin board. Check the hash or cast a demo ballot to generate one.</Text>
              </>
            )}
          </View>
        ) : null}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%', maxWidth: 760, alignSelf: 'center', backgroundColor: 'white', borderWidth: 1, borderColor: colors.border, borderRadius: 18, padding: 18 },
  label: { color: colors.ink, fontWeight: '700', marginBottom: 8 },
  input: { minHeight: 52, borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, color: colors.ink, fontFamily: 'monospace' },
  result: { marginTop: 16, borderRadius: 14, padding: 14 },
  ok: { backgroundColor: colors.mint },
  bad: { backgroundColor: '#fdecea' },
  resultTitle: { color: colors.ink, fontWeight: '800', marginBottom: 6 },
  resultText: { color: colors.ink, fontSize: 13, lineHeight: 19, marginTop: 2 },
});
