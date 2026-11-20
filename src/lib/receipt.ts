import * as Crypto from 'expo-crypto';

export async function createReceiptHash(input: {
  electionId: string;
  candidateId: string;
  revision: number;
  voterKey: string;
}) {
  const nonce = Math.random().toString(36).slice(2);
  const payload = `${input.electionId}|${input.candidateId}|${input.revision}|${input.voterKey}|${nonce}|${Date.now()}`;
  const digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, payload);
  return digest;
}

export function shortHash(hash: string) {
  if (hash.length <= 16) return hash;
  return `${hash.slice(0, 8)}…${hash.slice(-8)}`;
}
