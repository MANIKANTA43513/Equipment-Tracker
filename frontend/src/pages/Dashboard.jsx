import { useEffect, useState } from 'react';
import { errorMessage, STATUSES } from '../api/client';
import EquipmentForm from '../components/EquipmentForm';
import EquipmentTable from '../components/EquipmentTable';
import Modal from '../components/Modal';
import Sidebar from '../components/Sidebar';
import { useEquipment } from '../hooks/useEquipment';

export default function Dashboard({ token, onSignOut }) {
  const { items, loading, error, connected, reload, save, setStatus, remove } = useEquipment(token, onSignOut);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const run = async (action, message) => {
    try {
      await action();
      setToast({ message });
    } catch (err) {
      setToast({ message: errorMessage(err), failed: true });
    }
  };

  const count = (status) => items.filter((item) => item.status === status).length;
  const query = search.trim().toLowerCase();
  const visible = items.filter(
    (item) =>
      (filter === 'All' || item.status === filter) &&
      `${item.name} ${item.type}`.toLowerCase().includes(query),
  );

  return (
    <div className="min-h-screen md:flex">
      <Sidebar filter={filter} onFilter={setFilter} connected={connected} onSignOut={onSignOut} />
      <main className="min-w-0 flex-1 space-y-6 p-4 md:p-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold">Equipment</h1>
          <button className="btn-primary" onClick={() => setEditing({})}>Add equipment</button>
        </header>

        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {['Total', ...STATUSES].map((label) => (
            <div key={label} className="rounded-lg border border-slate-200 bg-white p-4">
              <dt className="text-sm text-slate-500">{label}</dt>
              <dd className="text-3xl font-semibold tabular-nums">{label === 'Total' ? items.length : count(label)}</dd>
            </div>
          ))}
        </dl>

        {error && (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-md bg-red-50 p-3 text-sm text-red-800">
            {error}
            <button className="btn-plain" onClick={reload}>Try again</button>
          </div>
        )}

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row">
            <input type="search" aria-label="Search equipment" placeholder="Search by name or type" className="input" value={search} onChange={(e) => setSearch(e.target.value)} />
            <select aria-label="Filter by status" className="input sm:w-48" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="All">All statuses</option>
              {STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
          </div>
          {loading ? (
            <p role="status" className="animate-pulse p-10 text-center text-slate-500">Loading equipment…</p>
          ) : visible.length ? (
            <EquipmentTable
              items={visible}
              onStatus={(item, status) => run(() => setStatus(item._id, status), `${item.name} is now ${status}`)}
              onEdit={setEditing}
              onDelete={setDeleting}
            />
          ) : (
            !error && <p className="p-10 text-center text-slate-500">{items.length ? 'No equipment matches your search or filter.' : 'No equipment yet. Select “Add equipment” to create the first record.'}</p>
          )}
        </section>
      </main>

      {editing && (
        <EquipmentForm
          item={editing}
          onClose={() => setEditing(null)}
          onSave={async (values) => {
            // updatedAt lets the server reject the save if someone else edited first.
            await save(editing._id, { ...values, updatedAt: editing.updatedAt });
            setToast({ message: editing._id ? 'Equipment updated' : 'Equipment added' });
            setEditing(null);
          }}
        />
      )}
      {deleting && (
        <Modal title="Delete equipment?" onClose={() => setDeleting(null)}>
          <p className="mb-4 text-sm break-all">{deleting.name} will be permanently removed.</p>
          <div className="flex justify-end gap-2">
            <button className="btn-plain" onClick={() => setDeleting(null)}>Cancel</button>
            <button
              className="btn-danger"
              onClick={() => {
                setDeleting(null);
                run(() => remove(deleting._id), 'Equipment deleted');
              }}
            >
              Delete
            </button>
          </div>
        </Modal>
      )}
      {toast && (
        <p role="status" className={`fixed right-4 bottom-4 rounded-md px-4 py-3 text-sm text-white ${toast.failed ? 'bg-red-700' : 'bg-slate-900'}`}>
          {toast.message}
        </p>
      )}
    </div>
  );
}
