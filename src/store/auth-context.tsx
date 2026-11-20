import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { demoElections, type Election, type VoterCategory } from '@/lib/elections';
import { createReceiptHash } from '@/lib/receipt';
import type { IdentityInput } from '@/lib/validation';

export type AccessibilityPrefs = {
  language: string;
  fontScale: number;
  highContrast: boolean;
  reduceMotion: boolean;
};

export type VerifiedVoter = {
  fullName: string;
  epicNumber: string;
  constituencyCode: string;
  category: VoterCategory;
  verification: {
    identityChecked: boolean;
    livenessChecked: boolean;
    deviceIntegrityChecked: boolean;
    otpChecked: boolean;
    simulated: true;
  };
};

export type VoteReceipt = {
  electionId: string;
  receiptHash: string;
  castAt: string;
  revision: number;
  superseded: boolean;
  counted: boolean;
};

type CastVoteResult = { ok: true; receipt: VoteReceipt } | { ok: false; error: string };

type AppContextValue = {
  voter: VerifiedVoter | null;
  elections: Election[];
  receipts: VoteReceipt[];
  bulletinBoard: { receiptHash: string; electionId: string; castAt: string; superseded: boolean }[];
  prefs: AccessibilityPrefs;
  signIn: (identity: IdentityInput) => void;
  signOut: () => void;
  castVote: (electionId: string, candidateId: string) => Promise<CastVoteResult>;
  addDemoElection: (election: Election) => void;
  setLanguage: (language: string) => void;
  setFontScale: (scale: number) => void;
  toggleHighContrast: () => void;
  toggleReduceMotion: () => void;
  verifyReceipt: (hash: string) => { found: boolean; entry?: { receiptHash: string; electionId: string; castAt: string; superseded: boolean } };
};

const AppContext = createContext<AppContextValue | null>(null);

const defaultPrefs: AccessibilityPrefs = {
  language: 'en',
  fontScale: 1,
  highContrast: false,
  reduceMotion: false,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [voter, setVoter] = useState<VerifiedVoter | null>(null);
  const [elections, setElections] = useState(demoElections);
  const [receipts, setReceipts] = useState<VoteReceipt[]>([]);
  const [prefs, setPrefs] = useState(defaultPrefs);

  const bulletinBoard = useMemo(
    () =>
      receipts.map((r) => ({
        receiptHash: r.receiptHash,
        electionId: r.electionId,
        castAt: r.castAt,
        superseded: r.superseded,
      })),
    [receipts],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      voter,
      elections,
      receipts,
      bulletinBoard,
      prefs,
      signIn: (identity) =>
        setVoter({
          fullName: identity.fullName,
          epicNumber: identity.epicNumber,
          constituencyCode: identity.constituencyCode,
          category: identity.category,
          verification: {
            identityChecked: true,
            livenessChecked: true,
            deviceIntegrityChecked: true,
            otpChecked: true,
            simulated: true,
          },
        }),
      signOut: () => setVoter(null),
      castVote: async (electionId, candidateId) => {
        if (!voter) return { ok: false, error: 'Verify your identity before voting.' };
        const election = elections.find((e) => e.id === electionId);
        if (!election) return { ok: false, error: 'Election not found.' };
        if (Date.now() >= new Date(election.endsAt).getTime()) {
          return { ok: false, error: 'Voting has closed for this election.' };
        }
        const previous = receipts.filter((r) => r.electionId === electionId);
        const revision = previous.length + 1;
        const receiptHash = await createReceiptHash({
          electionId,
          candidateId,
          revision,
          voterKey: voter.epicNumber,
        });
        const receipt: VoteReceipt = {
          electionId,
          receiptHash,
          castAt: new Date().toISOString(),
          revision,
          superseded: false,
          counted: true,
        };
        setReceipts((current) => [
          ...current.map((r) => (r.electionId === electionId ? { ...r, superseded: true, counted: false } : r)),
          receipt,
        ]);
        return { ok: true, receipt };
      },
      addDemoElection: (election) => setElections((current) => [election, ...current]),
      setLanguage: (language) => setPrefs((p) => ({ ...p, language })),
      setFontScale: (fontScale) => setPrefs((p) => ({ ...p, fontScale })),
      toggleHighContrast: () => setPrefs((p) => ({ ...p, highContrast: !p.highContrast })),
      toggleReduceMotion: () => setPrefs((p) => ({ ...p, reduceMotion: !p.reduceMotion })),
      verifyReceipt: (hash) => {
        const normalized = hash.trim().toLowerCase();
        const entry = bulletinBoard.find((b) => b.receiptHash.toLowerCase() === normalized);
        return entry ? { found: true, entry } : { found: false };
      },
    }),
    [bulletinBoard, elections, prefs, receipts, voter],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAuth() {
  const value = useContext(AppContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}
