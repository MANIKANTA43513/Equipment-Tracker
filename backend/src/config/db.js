import mongoose from 'mongoose';

export const connectDatabase = (uri) => mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
export const isDatabaseReady = () => mongoose.connection.readyState === 1;
