import { STATUSES } from '../api/client';

const STATUS_STYLES = {
  Available: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  'In Use': 'bg-blue-50 text-blue-800 border-blue-300',
  Maintenance: 'bg-amber-50 text-amber-800 border-amber-300',
};

const date = (value) => new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' });

export default function EquipmentTable({ items, onStatus, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-2xl text-left text-sm">
        <thead className="border-b border-slate-200 text-slate-500">
          <tr>
            {['Name', 'Type', 'Status', 'Created', 'Updated', 'Actions'].map((heading) => (
              <th key={heading} className="px-4 py-3 font-medium">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item) => (
            <tr key={item._id}>
              <td className="px-4 py-3 font-medium break-all">{item.name}</td>
              <td className="px-4 py-3 break-all">{item.type}</td>
              <td className="px-4 py-3">
                <select aria-label={`Status of ${item.name}`} value={item.status} onChange={(e) => onStatus(item, e.target.value)} className={`rounded-full border px-2 py-1 text-xs font-medium ${STATUS_STYLES[item.status]}`}>
                  {STATUSES.map((status) => <option key={status}>{status}</option>)}
                </select>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">{date(item.createdAt)}</td>
              <td className="px-4 py-3 whitespace-nowrap">{date(item.updatedAt)}</td>
              <td className="px-4 py-3 whitespace-nowrap">
                <button className="mr-4 text-cyan-800 hover:underline" onClick={() => onEdit(item)}>Edit</button>
                <button className="text-red-700 hover:underline" onClick={() => onDelete(item)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
