import { Download, Copy, Trash2 } from 'lucide-react';
import { adminApi } from '../lib/api';
import { useApp } from '../context/AppContext';
import { useAsync } from '../lib/hooks';
import { ErrorBox } from '../components/ui';
import { PageHead, Spinner } from './kit';

export default function Subscribers() {
  const { toast } = useApp();
  const { data, loading, error, reload } = useAsync(() => adminApi.subscribers(), []);
  const emails = (data || []).map((s) => s.email);
  const copy = async () => { try { await navigator.clipboard.writeText(emails.join(', ')); toast('Copied all emails'); } catch { toast('Could not copy', 'error'); } };
  const csv = () => {
    const rows = ['email,date', ...(data || []).map((s) => `${s.email},${new Date(s.createdAt).toISOString().slice(0, 10)}`)].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows], { type: 'text/csv' })); a.download = 'subscribers.csv'; a.click(); URL.revokeObjectURL(a.href);
  };
  const del = async (s) => { if (!window.confirm(`Remove ${s.email}?`)) return; try { await adminApi.removeSubscriber(s._id); toast('Removed'); reload(); } catch (e) { toast(e.message, 'error'); } };
  return (
    <div>
      <PageHead title="Subscribers" sub={data ? `${data.length} email(s) from the newsletter box` : ''}>
        <button className="btn btn-outline" onClick={copy} disabled={!emails.length}><Copy size={16} />Copy emails</button>
        <button className="btn btn-brand" onClick={csv} disabled={!emails.length}><Download size={16} />Download CSV</button>
      </PageHead>
      {error ? <ErrorBox error={error} onRetry={reload} /> : loading ? <Spinner /> : data.length === 0 ? <div className="card p-10 text-center text-muted">No subscribers yet.</div> : (
        <div className="card divide-y divide-line">
          {data.map((s) => (
            <div key={s._id} className="flex items-center gap-3 px-4 py-3">
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{s.email}</span>
              <span className="text-xs text-muted">{new Date(s.createdAt).toLocaleDateString()}</span>
              <button className="btn btn-danger !p-2" onClick={() => del(s)} aria-label="Remove"><Trash2 size={15} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
