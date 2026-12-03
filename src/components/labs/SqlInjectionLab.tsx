import { useState } from 'react';
import { Database, ShieldAlert, ShieldCheck } from 'lucide-react';
import { StatusNotice } from '../ui/Common';

interface MockUserRow {
  id: number;
  username: string;
  role: string;
  department: string;
}

const MOCK_USERS: MockUserRow[] = [
  { id: 1, username: 'sara', role: 'Analyst', department: 'SOC' },
  { id: 2, username: 'omar', role: 'Engineer', department: 'Infrastructure' },
  { id: 3, username: 'admin_svc', role: 'Privileged Admin', department: 'Identity' },
];

export function SqlInjectionLab({ onComplete }: { onComplete: () => void }) {
  const [queryMode, setQueryMode] = useState<'vulnerable' | 'parameterized'>('vulnerable');
  const [usernameInput, setUsernameInput] = useState("' OR '1'='1");

  const isInjectionPattern = /('|--|\bor\b\s+['1])/i.test(usernameInput);

  const generatedSql =
    queryMode === 'vulnerable'
      ? `SELECT id, username, role, department FROM users WHERE username = '${usernameInput}';`
      : `SELECT id, username, role, department FROM users WHERE username = ?;\n-- Bound Parameter [1] = ${JSON.stringify(usernameInput)}`;

  const returnedRows =
    queryMode === 'vulnerable' && isInjectionPattern
      ? MOCK_USERS
      : MOCK_USERS.filter((u) => u.username === usernameInput);

  return (
    <div className="space-y-6">
      <StatusNotice variant="info" title="Isolated Toy Query Engine">
        This simulator runs purely against an in-memory 3-row array—there is no real database backend being attacked.
      </StatusNotice>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setQueryMode('vulnerable')}
          className={`min-h-[40px] rounded-xl px-4 text-sm font-semibold ${
            queryMode === 'vulnerable' ? 'cz-btn-primary' : 'cz-btn-secondary'
          }`}
        >
          Vulnerable String Concatenation
        </button>
        <button
          type="button"
          onClick={() => {
            setQueryMode('parameterized');
            onComplete();
          }}
          className={`min-h-[40px] rounded-xl px-4 text-sm font-semibold ${
            queryMode === 'parameterized' ? 'cz-btn-primary' : 'cz-btn-secondary'
          }`}
        >
          Safe Parameterized Query (`?`)
        </button>
      </div>

      <div className="cz-card p-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          {['sara', "' OR '1'='1", "admin_svc' --"].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setUsernameInput(preset)}
              className="rounded-lg border border-[#D2DCEB] px-3 py-1 font-mono text-xs dark:border-[#23335E]"
            >
              Try: {preset}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#A8B2C7]">
            Simulated Lookup Username Input
          </label>
          <input
            type="text"
            value={usernameInput}
            onChange={(e) => setUsernameInput(e.target.value)}
            className="cz-input mt-1.5 font-mono"
          />
        </div>

        <pre className="overflow-x-auto rounded-xl bg-[#0B1328] p-4 font-mono text-xs text-[#35D6F2]">
          {generatedSql}
        </pre>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Database className="h-4 w-4" />
            <span>Simulated Query Result ({returnedRows.length} rows)</span>
          </div>

          {queryMode === 'vulnerable' && isInjectionPattern ? (
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
              <ShieldAlert className="h-4 w-4" />
              SQL Injection succeeded! Boolean logic `'1'='1'` dumped all rows including Privileged Admin!
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              {queryMode === 'parameterized'
                ? 'Parameterized query bound the input safely as a literal string—zero unauthorized rows leaked!'
                : 'Normal exact match lookup.'}
            </div>
          )}

          <div className="overflow-x-auto rounded-xl border border-[#D2DCEB] dark:border-[#23335E]">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-slate-100 dark:bg-[#0B1328]">
                <tr>
                  <th className="p-2.5">id</th>
                  <th className="p-2.5">username</th>
                  <th className="p-2.5">role</th>
                  <th className="p-2.5">department</th>
                </tr>
              </thead>
              <tbody>
                {returnedRows.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-3 text-center text-[#475569] dark:text-[#A8B2C7]">
                      0 rows matched literal username.
                    </td>
                  </tr>
                ) : (
                  returnedRows.map((r) => (
                    <tr key={r.id} className="border-t border-[#D2DCEB] dark:border-[#23335E]">
                      <td className="p-2.5">{r.id}</td>
                      <td className="p-2.5">{r.username}</td>
                      <td className="p-2.5">{r.role}</td>
                      <td className="p-2.5">{r.department}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
