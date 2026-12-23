export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const notFound = (req, res, next) => next(new HttpError(404, 'Route not found'));

export function errorHandler(error, req, res, next) {
  const status = error.name === 'ValidationError' ? 400 : error.status || 500;
  if (status === 500) console.error(error);
  res.status(status).json({ message: status === 500 ? 'Something went wrong' : error.message });
}
