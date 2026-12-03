import { useState } from 'react';
import { CheckCircle2, KeyRound, Lock, ShieldAlert, Unlock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusNotice } from '../ui/Common';

function caesarShift(text: string, shift: number): string {
  const s = ((shift % 26) + 26) % 26;
  return text.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base);
  });
}

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function EncryptionLab({ onComplete }: { onComplete: () => void }) {
  const { skillLevel } = useApp();
  const [mode, setMode] = useState<'caesar' | 'aes-sha'>('caesar');
  const [plaintext, setPlaintext] = useState('Cyberzi defends critical systems!');
  const [shift, setShift] = useState(5);
  const [showBruteForce, setShowBruteForce] = useState(false);

  const [aesKeyText, setAesKeyText] = useState('demo-exhibition-key-32bytes-seed');
  const [aesResult, setAesResult] = useState<{
    ivHex: string;
    cipherHex: string;
    decrypted: string;
    sha256: string;
  } | null>(null);
  const [cryptoError, setCryptoError] = useState('');

  const caesarCipher = caesarShift(plaintext, shift);

  const runWebCrypto = async () => {
    setCryptoError('');
    try {
      if (!window.crypto?.subtle) {
        setCryptoError('Web Crypto API requires HTTPS or localhost.');
        return;
      }
      const enc = new TextEncoder();
      const rawData = enc.encode(plaintext);
      const hashBuf = await window.crypto.subtle.digest('SHA-256', rawData);

      // Derive deterministic 256-bit demo AES key via SHA-256 of passphrase
      const keyMaterial = await window.crypto.subtle.digest('SHA-256', enc.encode(aesKeyText || 'demo'));
      const aesKey = await window.crypto.subtle.importKey(
        'raw',
        keyMaterial,
        { name: 'AES-GCM' },
        false,
        ['encrypt', 'decrypt']
      );

      const iv = window.crypto.getRandomValues(new Uint8Array(12));
      const cipherBuf = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, rawData);
      const plainBuf = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, cipherBuf);

      setAesResult({
        ivHex: toHex(iv.buffer),
        cipherHex: toHex(cipherBuf),
        decrypted: new TextDecoder().decode(plainBuf),
        sha256: toHex(hashBuf),
      });
      onComplete();
    } catch {
      setCryptoError('Could not complete browser crypto operation.');
    }
  };

  return (
    <div className="space-y-6">
      <StatusNotice variant="info" title={`Difficulty Mode: ${skillLevel.toUpperCase()}`}>
        {skillLevel === 'beginner' &&
          'Start with the educational Caesar Cipher to see how keys transform plaintext into ciphertext, then compare it with modern AES-GCM.'}
        {skillLevel === 'intermediate' &&
          'Notice how Caesar Cipher fails instantly against brute force (only 25 shifts), whereas AES-256-GCM uses a fresh 96-bit IV and authentication tag.'}
        {skillLevel === 'advanced' &&
          'Inspect AEAD properties: AES-GCM guarantees both confidentiality and integrity via its 128-bit auth tag, while SHA-256 provides one-way integrity digests.'}
      </StatusNotice>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode('caesar')}
          className={`min-h-[40px] rounded-xl px-4 text-sm font-semibold ${
            mode === 'caesar' ? 'cz-btn-primary' : 'cz-btn-secondary'
          }`}
        >
          1. Educational Caesar Cipher (Obsolete)
        </button>
        <button
          type="button"
          onClick={() => setMode('aes-sha')}
          className={`min-h-[40px] rounded-xl px-4 text-sm font-semibold ${
            mode === 'aes-sha' ? 'cz-btn-primary' : 'cz-btn-secondary'
          }`}
        >
          2. Modern AES-256-GCM + SHA-256 (WebCrypto)
        </button>
      </div>

      <div className="cz-card p-5 space-y-4">
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#A8B2C7]">
          Sample Plaintext (Do not enter real secrets)
        </label>
        <textarea
          rows={2}
          value={plaintext}
          onChange={(e) => setPlaintext(e.target.value)}
          className="cz-input font-mono"
        />

        {mode === 'caesar' ? (
          <div className="space-y-4">
            <StatusNotice variant="warning" title="Educational Demo Only — Zero Real Protection">
              Caesar shifts only have 25 possible keys and preserve letter frequencies. Never use historical substitution ciphers to protect real data.
            </StatusNotice>

            <div>
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>Shift Key: +{shift}</span>
                <button
                  type="button"
                  onClick={() => {
                    setShowBruteForce((p) => !p);
                    onComplete();
                  }}
                  className="text-xs font-semibold text-[#0891B2] hover:underline dark:text-[#35D6F2]"
                >
                  {showBruteForce ? 'Hide Brute-Force Demo' : 'Run 25-Key Brute-Force Attack Demo'}
                </button>
              </div>
              <input
                type="range"
                min={1}
                max={25}
                value={shift}
                onChange={(e) => setShift(Number(e.target.value))}
                className="mt-2 w-full accent-[#35D6F2]"
              />
            </div>

            <div className="rounded-xl border border-[#D2DCEB] bg-[#0B1328] p-4 font-mono text-sm text-[#35D6F2] dark:border-[#23335E]">
              <div className="text-[11px] uppercase text-[#A8B2C7]">Ciphertext Output</div>
              <div className="mt-1 break-all">{caesarCipher}</div>
            </div>

            {showBruteForce && (
              <div className="max-h-56 overflow-y-auto rounded-xl border border-[#D2DCEB] bg-[#F8FAFC] p-3 font-mono text-xs dark:border-[#23335E] dark:bg-[#0B1328]">
                {Array.from({ length: 25 }, (_, i) => i + 1).map((k) => {
                  const candidate = caesarShift(caesarCipher, -k);
                  const isMatch = candidate === plaintext;
                  return (
                    <div
                      key={k}
                      className={`flex justify-between gap-3 rounded px-2 py-1 ${
                        isMatch ? 'bg-emerald-500/20 font-bold text-emerald-600 dark:text-emerald-300' : ''
                      }`}
                    >
                      <span>Key -{k}:</span>
                      <span className="truncate">{candidate}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#475569] dark:text-[#A8B2C7]">
                Demo Passphrase (hashed to 256-bit AES key in browser)
              </label>
              <input
                type="text"
                value={aesKeyText}
                onChange={(e) => setAesKeyText(e.target.value)}
                className="cz-input mt-1 font-mono"
              />
            </div>

            <button type="button" onClick={runWebCrypto} className="cz-btn-primary">
              <KeyRound className="h-4 w-4" />
              Encrypt with AES-256-GCM & Compute SHA-256
            </button>

            {cryptoError && (
              <StatusNotice variant="warning" title="Web Crypto Unavailable">
                {cryptoError}
              </StatusNotice>
            )}

            {aesResult && (
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-[#D2DCEB] bg-[#0B1328] p-3.5 font-mono text-xs text-[#E2E8F0] dark:border-[#23335E]">
                  <div className="flex items-center gap-1.5 text-[#35D6F2]">
                    <Lock className="h-3.5 w-3.5" />
                    Random 96-bit IV (Nonce)
                  </div>
                  <div className="mt-1 break-all">{aesResult.ivHex}</div>
                  <div className="mt-3 text-[#C4B5FD]">AES-256-GCM Ciphertext + Auth Tag (Hex)</div>
                  <div className="mt-1 break-all">{aesResult.cipherHex}</div>
                </div>

                <div className="rounded-xl border border-[#D2DCEB] bg-[#0B1328] p-3.5 font-mono text-xs text-[#E2E8F0] dark:border-[#23335E]">
                  <div className="flex items-center gap-1.5 text-emerald-400">
                    <Unlock className="h-3.5 w-3.5" />
                    Verified Decrypted Plaintext
                  </div>
                  <div className="mt-1 break-all">{aesResult.decrypted}</div>
                  <div className="mt-3 flex items-center gap-1.5 text-[#35D6F2]">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    One-Way SHA-256 Digest
                  </div>
                  <div className="mt-1 break-all">{aesResult.sha256}</div>
                </div>
              </div>
            )}

            {aesResult && (
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Notice: Clicking Encrypt again produces a completely different ciphertext because of the random 96-bit IV!
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
