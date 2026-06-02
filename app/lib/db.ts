import { MongoClient } from 'mongodb';

const uri = process.env.DATABASE_URL || '';
if (!uri) {
    throw new Error('DATABASE_URL environment variable is not set');
}

let client: MongoClient;
let clientPromise: Promise<MongoClient>

if (process.env.NODE_ENV === 'development') {
    // In development mode, use a global variable so the value is preserved
    // across module reloads caused by HMR (Hot Module Replacement).   
    const globalWithMongo = global as typeof globalThis & {
        _MongoClientPromise?: Promise<MongoClient>
    };

    if (!globalWithMongo._MongoClientPromise) {
        client = new MongoClient(uri);
        globalWithMongo._MongoClientPromise = client.connect();
    }
    clientPromise = globalWithMongo._MongoClientPromise;
} else {
    // In production mode, it's best to not use a global variable.
    client = new MongoClient(uri);
    clientPromise = client.connect();
}

export default clientPromise;