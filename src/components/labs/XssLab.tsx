import { useState } from 'react';
import { Code2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusNotice } from '../ui/Common';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function analyzeXssPayload(input: string) {
  const lower = input.toLowerCase();
  const hasScriptTag = /<\s*script\b/i.test(input);
  const hasEventAttr = /\bon\w+\s*=/i.test(input);
  const hasJsUri = /javascript\s*:/i.test(lower);
  const hasHtmlTags = /<[a-z!/]/i.test(input);
  const triggersExecution = hasScriptTag || hasEventAttr || hasJsUri;

  return {
    triggersExecution,
    hasHtmlTags,
    reasons: [
      hasScriptTag ? 'Contains executable <script> element.' : '',
      hasEventAttr ? 'Contains inline DOM event handler attribute (e.g., onerror=, onload=).' : '',
      hasJsUri ? 'Contains javascript: pseudo-protocol URI.' : '',
    ].filter(Boolean),
  };
}

export function XssLab({ onComplete }: { onComplete: () => void }) {
  const { skillLevel } = useApp();
  const [payload, setPayload] = useState('<img src="x" onerror="alert(\'Simulated XSS\')">');
  const [fixChoice, setFixChoice] = useState<string>('');
  const [fixFeedback, setFixFeedback] = useState<string>('');

  const analysis = analyzeXssPayload(payload);
  const encodedOutput = escapeHtml(payload);

  const presets = [
    { label: 'Friendly Greeting', value: 'Welcome, Cyberzi Visitor!' },
    { label: 'Script Tag Test', value: '<script>alert("XSS Demo")</script>' },
    { label: 'Image Event Handler', value: '<img src=x onerror="alert(\'Session Read\')">' },
    { label: 'Malicious Link', value: '<a href="javascript:alert(1)">Click Prize</a>' },
  ];

  const checkAdvancedFix = (choice: string) => {
    setFixChoice(choice);
    if (choice === 'textContent') {
      setFixFeedback('Correct! Using `element.textContent = userInput` (or React JSX auto-escaping) treats input strictly as text.');
      onComplete();
    } else {
      setFixFeedback('Not safe enough—removing only `<script>` leaves `<img onerror=...>` and `<svg onload=...>` wide open.');
    }
  };

  return (
    <div className="space-y-6">
      <StatusNotice variant="info" title="Isolated Simulated DOM Environment">
        Payloads are analyzed purely as inert strings in a virtual sandbox—no untrusted HTML or JavaScript is ever executed in your browser or sent externally.
      </StatusNotice>

      <div className="cz-card p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setPayload(p.value);
                onComplete();
              }}
              className="rounded-lg border border-[#D2DCEB] px-3 py-1.5 text-xs font-semibold hover:border-[#0891B2] dark:border-[#23335E] dark:hover:border-[#35D6F2]"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#A8B2C7]">
            Simulated Search Box Input
          </label>
          <input
            type="text"
            value={payload}
            onChange={(e) => setPayload(e.target.value)}
            className="cz-input mt-1.5 font-mono"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Unsafe Sink */}
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/5 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-rose-600 dark:text-rose-400">
              <ShieldAlert className="h-4 w-4" />
              Unsafe Sink: `innerHTML = userInput`
            </div>
            <pre className="overflow-x-auto rounded-lg bg-[#0B1328] p-3 font-mono text-xs text-rose-200">
              {`<div>Results for: ${payload}</div>`}
            </pre>
            {analysis.triggersExecution ? (
              <div className="rounded-lg bg-rose-500/15 p-3 text-xs text-rose-800 dark:text-rose-200">
                <strong>SIMULATED XSS TRIGGERED!</strong>
                <ul className="mt-1 space-y-1">
                  {analysis.reasons.map((r) => (
                    <li key={r}>• {r}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="text-xs text-[#475569] dark:text-[#A8B2C7]">
                {analysis.hasHtmlTags
                  ? 'Raw HTML tags rendered without script execution, though markup injection is still unsafe.'
                  : 'Plain text only—no script trigger in this input.'}
              </div>
            )}
          </div>

          {/* Safe Sink */}
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/5 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              Safe Sink: `textContent` / HTML Escaped
            </div>
            <pre className="overflow-x-auto rounded-lg bg-[#0B1328] p-3 font-mono text-xs text-emerald-300">
              {`<div>Results for: ${encodedOutput}</div>`}
            </pre>
            <div className="rounded-lg bg-emerald-500/15 p-3 text-xs text-emerald-900 dark:text-emerald-200">
              <strong>Browser renders literal text safely:</strong>
              <div className="mt-1 font-mono break-all">Results for: {payload}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Intermediate / Advanced Remediation Exercise */}
      <div className="cz-card p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold">
          <Code2 className="h-4 w-4 text-[#0891B2] dark:text-[#35D6F2]" />
          <span>Defensive Code Fix ({skillLevel} Challenge)</span>
        </div>
        <pre className="overflow-x-auto rounded-xl bg-[#0B1328] p-3.5 font-mono text-xs text-[#E2E8F0]">
{`// Vulnerable code:
const banner = document.getElementById('search-banner');
banner.innerHTML = 'Showing results for: ' + query;`}
        </pre>
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            { id: 'stripScript', label: "query.replace('<script>', '')" },
            { id: 'textContent', label: "banner.textContent = 'Showing results for: ' + query" },
            { id: 'alertBlock', label: "if (query.includes('alert')) return;" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => checkAdvancedFix(opt.id)}
              className={`rounded-xl border p-3 text-start font-mono text-xs transition ${
                fixChoice === opt.id
                  ? 'border-[#0891B2] bg-[#0891B2]/10 dark:border-[#35D6F2] dark:bg-[#35D6F2]/10'
                  : 'border-[#D2DCEB] dark:border-[#23335E]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {fixFeedback && (
          <StatusNotice variant={fixChoice === 'textContent' ? 'success' : 'warning'}>
            {fixFeedback}
          </StatusNotice>
        )}
      </div>
    </div>
  );
}
