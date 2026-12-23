import { STATUSES } from '../api/client';

export default function Sidebar({ filter, onFilter, connected, onSignOut }) {
  return (
    <aside className="flex flex-col gap-4 bg-slate-900 p-4 text-slate-200 md:sticky md:top-0 md:h-screen md:w-60">
      <p className="text-lg font-semibold text-white">EyeROV Tracker</p>
      <nav aria-label="Equipment views" className="flex flex-wrap gap-1 md:flex-col">
        {['All', ...STATUSES].map((status) => (
          <button key={status} aria-current={filter === status} onClick={() => onFilter(status)} className={`rounded-md px-3 py-2 text-left text-sm ${filter === status ? 'bg-cyan-800 text-white' : 'hover:bg-slate-800'}`}>
            {status === 'All' ? 'All equipment' : status}
          </button>
        ))}
      </nav>
      <div className="flex items-center justify-between gap-3 text-sm md:mt-auto md:flex-col md:items-start">
        <p role="status" className="flex items-center gap-2">
          <span className={`size-2 rounded-full ${connected ? 'bg-emerald-400' : 'bg-red-500'}`} />
          {connected ? 'Connected' : 'Disconnected'}
        </p>
        <button className="hover:underline" onClick={onSignOut}>Sign out</button>
      </div>
    </aside>
  );
}
