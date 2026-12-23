import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { api, errorMessage } from '../api/client';

// Insert or replace by id, ignoring anything older than what is already shown.
const upsert = (record) => (list) => {
  const current = list.find((item) => item._id === record._id);
  if (!current) return [record, ...list];
  if (current.updatedAt > record.updatedAt) return list;
  return list.map((item) => (item._id === record._id ? record : item));
};
const without = (id) => (list) => list.filter((item) => item._id !== id);

export function useEquipment(token, onUnauthorized) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(false);
  // Changes that arrive while a fetch is in flight are replayed on top of its result.
  const pending = useRef(null);

  const apply = useCallback((change) => {
    pending.current?.push(change);
    setItems(change);
  }, []);

  const load = useCallback(async () => {
    const queue = [];
    pending.current = queue;
    try {
      const { data } = await api.get('/equipment');
      if (pending.current !== queue) return; // a newer load has replaced this one
      setItems(queue.reduce((list, change) => change(list), data));
      setError('');
    } catch (err) {
      if (pending.current !== queue) return;
      if (err.response?.status === 401) onUnauthorized();
      else setError(errorMessage(err));
    } finally {
      if (pending.current === queue) {
        pending.current = null;
        setLoading(false);
      }
    }
  }, [onUnauthorized]);

  useEffect(() => {
    load();
    const socket = io({ auth: { token } });
    socket.on('connect', () => {
      setConnected(true);
      load(); // recover anything missed while offline
    });
    socket.on('disconnect', (reason) => {
      setConnected(false);
      // The server only drops a client itself when its token expires.
      if (reason === 'io server disconnect') onUnauthorized();
    });
    socket.on('connect_error', (err) => err.message === 'unauthorized' && onUnauthorized());
    socket.on('equipment:created', (record) => apply(upsert(record)));
    socket.on('equipment:updated', (record) => apply(upsert(record)));
    socket.on('equipment:deleted', ({ id }) => apply(without(id)));
    return () => {
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [token, load, apply, onUnauthorized]);

  // Each action applies its own response too, so it shows even if the socket is down.
  const request = async (call) => {
    try {
      return await call();
    } catch (err) {
      if (err.response?.status === 401) onUnauthorized();
      throw err;
    }
  };

  const save = (id, values) =>
    request(async () => {
      const { data } = id
        ? await api.put(`/equipment/${id}`, values)
        : await api.post('/equipment', values);
      apply(upsert(data));
    });
  const setStatus = (id, status) =>
    request(async () => apply(upsert((await api.patch(`/equipment/${id}/status`, { status })).data)));
  const remove = (id) =>
    request(async () => {
      await api.delete(`/equipment/${id}`);
      apply(without(id));
    });

  return { items, loading, error, connected, reload: load, save, setStatus, remove };
}
