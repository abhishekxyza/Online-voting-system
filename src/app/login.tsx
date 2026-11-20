import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ActionButton, AppShell, Notice, colors } from '@/components/app-shell';
import { categoryLabel, demoConstituencies, type VoterCategory } from '@/lib/elections';
import { useAuth } from '@/store/auth-context';
import { identitySchema, verificationSchema } from '@/lib/validation';

const categories: VoterCategory[] = ['domestic_resident', 'service_voter', 'nri', 'domestic_migrant'];

export default function LoginScreen() {
  const { signIn, voter } = useAuth();
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [category, setCategory] = useState<VoterCategory>('domestic_resident');
  const [fullName, setFullName] = useState('');
  const [epicNumber, setEpicNumber] = useState('');
  const [constituencyCode, setConstituencyCode] = useState(demoConstituencies[0].code);
  const [aadhaarOrDigiLocker, setAadhaarOrDigiLocker] = useState('');
  const [passportNumber, setPassportNumber] = useState('');
  const [visaOrOci, setVisaOrOci] = useState('');
  const [form6a, setForm6a] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [otp, setOtp] = useState('');
  const [livenessConfirmed, setLivenessConfirmed] = useState(false);
  const [deviceIntegrityConfirmed, setDeviceIntegrityConfirmed] = useState(false);

  const identity = useMemo(
    () => ({ category, fullName, epicNumber, constituencyCode, aadhaarOrDigiLocker, passportNumber, visaOrOci, form6a, serviceId }),
    [aadhaarOrDigiLocker, category, constituencyCode, epicNumber, form6a, fullName, passportNumber, serviceId, visaOrOci],
  );

  function nextIdentity() {
    const result = identitySchema.safeParse(identity);
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? 'Check identity details.');
      return;
    }
    setError('');
    setStep(2);
  }

  function completeVerification() {
    const checks = verificationSchema.safeParse({ otp, livenessConfirmed, deviceIntegrityConfirmed });
    if (!checks.success) {
      setError(checks.error.issues[0]?.message ?? 'Complete all verification checks.');
      return;
    }
    const idResult = identitySchema.safeParse(identity);
    if (!idResult.success) {
      setError('Identity details are incomplete.');
      setStep(1);
      return;
    }
    signIn(idResult.data);
    router.replace('/');
  }

  if (voter) {
    return (
      <AppShell title="Identity verified (demo)" eyebrow="SOVEREIGN KYC FLOW">
        <Notice tone="info" text={`Verified as ${voter.fullName} · ${categoryLabel(voter.category)} · Constituency ${voter.constituencyCode}. This is a simulated verification only.`} />
        <ActionButton label="Go to my ballot" onPress={() => router.replace('/')} />
      </AppShell>
    );
  }

  return (
    <AppShell title="Sovereign voter verification" eyebrow="STEP 1 · IDENTITY, ELIGIBILITY & ANTI-FRAUD">
      <Notice text="Prototype only. No EPIC, Aadhaar, DigiLocker, Passport, Visa/OCI, liveness, or device-attestation system is connected. Do not enter real identity numbers." />
      <View style={styles.card}>
        <Text style={styles.step}>Step {step} of 2 — {step === 1 ? 'Identity & eligibility' : 'Liveness, OTP & device integrity'}</Text>
        {step === 1 ? (
          <>
            <Text style={styles.label}>Voter category</Text>
            <View style={styles.wrap}>
              {categories.map((item) => (
                <Pressable key={item} accessibilityRole="radio" accessibilityState={{ checked: category === item }} onPress={() => setCategory(item)} style={[styles.choice, category === item && styles.choiceActive]}>
                  <Text style={[styles.choiceText, category === item && styles.choiceTextActive]}>{categoryLabel(item)}</Text>
                </Pressable>
              ))}
            </View>
            <Field label="Full name" value={fullName} onChangeText={setFullName} placeholder="As per electoral roll" />
            <Field label="EPIC (Voter ID)" value={epicNumber} onChangeText={setEpicNumber} autoCapitalize="characters" placeholder="EPIC number (demo)" />
            <Text style={styles.label}>Registered constituency</Text>
            <View style={styles.wrap}>
              {demoConstituencies.map((c) => (
                <Pressable key={c.code} accessibilityRole="radio" accessibilityState={{ checked: constituencyCode === c.code }} onPress={() => setConstituencyCode(c.code)} style={[styles.choice, constituencyCode === c.code && styles.choiceActive]}>
                  <Text style={[styles.choiceText, constituencyCode === c.code && styles.choiceTextActive]}>{c.assembly}, {c.parliamentary}</Text>
                </Pressable>
              ))}
            </View>
            {(category === 'domestic_resident' || category === 'domestic_migrant') && (
              <Field label="Aadhaar / DigiLocker reference (demo)" value={aadhaarOrDigiLocker} onChangeText={setAadhaarOrDigiLocker} placeholder="Reference only — not verified" />
            )}
            {category === 'service_voter' && <Field label="Service ID / unit reference (demo)" value={serviceId} onChangeText={setServiceId} placeholder="Service reference — not verified" />}
            {category === 'nri' && (
              <>
                <Field label="Passport number (demo)" value={passportNumber} onChangeText={setPassportNumber} autoCapitalize="characters" placeholder="Passport number" />
                <Field label="Visa / OCI details (demo)" value={visaOrOci} onChangeText={setVisaOrOci} placeholder="Visa or OCI reference" />
                <Field label="Form 6A registration (demo)" value={form6a} onChangeText={setForm6a} placeholder="Form 6A reference" />
              </>
            )}
            {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
            <ActionButton label="Continue to verification checks" onPress={nextIdentity} />
          </>
        ) : (
          <>
            <Notice tone="info" text="Production requires real-time facial liveness against the electoral roll, OTP delivery, and hardware attestation (Apple App Attest / Android Play Integrity). This demo simulates those gates only." />
            <Field label="One-time password (demo)" value={otp} onChangeText={setOtp} keyboardType="number-pad" maxLength={6} placeholder="Enter any 6 digits" />
            <Check label="Liveness challenge completed (simulated blink/head movement)" checked={livenessConfirmed} onToggle={() => setLivenessConfirmed((v) => !v)} />
            <Check label="Device integrity check passed (simulated attestation / anti-bot)" checked={deviceIntegrityConfirmed} onToggle={() => setDeviceIntegrityConfirmed((v) => !v)} />
            <Text style={styles.note}>Screen recording, rooted/jailbroken devices, emulators, and automation must be blocked by trusted platform attestation and backend policy in production.</Text>
            {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
            <View style={styles.actions}>
              <ActionButton label="Back" onPress={() => { setError(''); setStep(1); }} secondary />
              <ActionButton label="Complete simulated verification" onPress={completeVerification} />
            </View>
          </>
        )}
      </View>
    </AppShell>
  );
}

function Field(props: { label: string; value: string; onChangeText: (v: string) => void; placeholder?: string; keyboardType?: 'default' | 'number-pad' | 'email-address'; autoCapitalize?: 'none' | 'characters' | 'sentences'; maxLength?: number }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{props.label}</Text>
      <TextInput {...props} style={styles.input} placeholderTextColor="#9aa7a2" />
    </View>
  );
}

function Check({ label, checked, onToggle }: { label: string; checked: boolean; onToggle: () => void }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked }} onPress={onToggle} style={styles.checkRow}>
      <View style={[styles.box, checked && styles.boxChecked]}><Text style={styles.boxMark}>{checked ? '✓' : ''}</Text></View>
      <Text style={styles.checkLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%', maxWidth: 760, alignSelf: 'center', borderRadius: 20, backgroundColor: 'white', padding: 22, borderWidth: 1, borderColor: colors.border },
  step: { color: colors.green, fontWeight: '800', marginBottom: 14 },
  label: { color: colors.ink, fontSize: 12, fontWeight: '700', marginBottom: 7, marginTop: 12 },
  field: { marginBottom: 2 },
  input: { minHeight: 46, borderWidth: 1, borderColor: colors.border, borderRadius: 11, paddingHorizontal: 13, color: colors.ink, backgroundColor: '#fff', fontSize: 14 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12, backgroundColor: '#fff' },
  choiceActive: { borderColor: colors.green, backgroundColor: colors.mint },
  choiceText: { color: colors.ink, fontSize: 13 },
  choiceTextActive: { color: colors.greenDark, fontWeight: '700' },
  checkRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 14 },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  boxChecked: { backgroundColor: colors.green, borderColor: colors.green },
  boxMark: { color: '#fff', fontWeight: '800' },
  checkLabel: { flex: 1, color: colors.ink, lineHeight: 20 },
  note: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 12 },
  error: { color: colors.red, fontSize: 12, marginVertical: 12 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
});
