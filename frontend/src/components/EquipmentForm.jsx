import { useState } from 'react';
import { errorMessage, STATUSES } from '../api/client';
import Modal from './Modal';

export default function EquipmentForm({ item, onSave, onClose }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await onSave(Object.fromEntries(new FormData(event.target)));
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Modal title={item._id ? 'Edit equipment' : 'Add equipment'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm">Name<input name="name" className="input mt-1" defaultValue={item.name} maxLength={100} required /></label>
        <label className="block text-sm">Type<input name="type" className="input mt-1" defaultValue={item.type} maxLength={60} required /></label>
        <label className="block text-sm">
          Status
          <select name="status" className="input mt-1" defaultValue={item.status || STATUSES[0]}>
            {STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-plain" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save equipment'}</button>
        </div>
      </form>
    </Modal>
  );
}
