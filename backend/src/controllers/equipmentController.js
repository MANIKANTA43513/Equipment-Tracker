import { HttpError } from '../middleware/errors.js';
import { Equipment } from '../models/Equipment.js';

// Express 4 does not catch rejected promises, so forward them to the error handler.
const handle = (action) => (req, res, next) => action(req, res).catch(next);

const found = (record) => {
  if (!record) throw new HttpError(404, 'Equipment not found');
  return record;
};

export const list = handle(async (req, res) => {
  res.json(await Equipment.find().sort({ createdAt: -1 }));
});

export const create = handle(async (req, res) => {
  const record = await Equipment.create(req.body);
  req.app.get('io').emit('equipment:created', record);
  res.status(201).json(record);
});

// Shared by PUT (all fields) and PATCH (status only).
export const update = handle(async (req, res) => {
  const options = { returnDocument: 'after', runValidators: true };
  const filter = { _id: req.params.id };
  if (req.version) filter.updatedAt = req.version; // only update the version the user saw
  const record = await Equipment.findOneAndUpdate(filter, req.body, options);
  if (!record && req.version && (await Equipment.exists({ _id: req.params.id }))) {
    throw new HttpError(409, 'Someone else changed this record. Close the form and open it again.');
  }
  found(record);
  req.app.get('io').emit('equipment:updated', record);
  res.json(record);
});

export const remove = handle(async (req, res) => {
  found(await Equipment.findByIdAndDelete(req.params.id));
  req.app.get('io').emit('equipment:deleted', { id: req.params.id });
  res.status(204).end();
});
