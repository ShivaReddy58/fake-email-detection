import { MongoClient, Db, Collection } from 'mongodb';

export interface UserDocument {
  _id?: string;
  email: string;
  fullName: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
  profileImage?: string;
  preferences?: {
    emailNotifications: boolean;
    darkMode: boolean;
  };
}

export interface AnalysisDocument {
  _id?: string;
  userId: string;
  emailContent: string;
  subject?: string;
  sender?: string;
  classification: 'LEGITIMATE' | 'SUSPICIOUS' | 'PHISHING';
  confidence: number;
  riskScore: number;
  riskFactors: string[];
  analysis: string;
  links: any[];
  phishingRiskScore: number;
  suspiciousLinkCount: number;
  criticalLinkCount: number;
  contentAnalysis: {
    urgencyIndicators: string[];
    spoofingIndicators: string[];
    paymentRequestIndicators: string[];
    impersonationIndicators: string[];
  };
  createdAt: Date;
  updatedAt: Date;
  starred?: boolean;
  tags?: string[];
}

let cachedDb: Db | null = null;
let isMongoAvailable = false;
let cachedUsersCollection: Collection<UserDocument> | null = null;
let cachedAnalysisCollection: Collection<AnalysisDocument> | null = null;

// Fallback in-memory storage for when MongoDB is not available
const inMemoryUsers = new Map<string, UserDocument>();
const inMemoryAnalyses = new Map<string, AnalysisDocument>();

async function getDatabase(): Promise<Db> {
  if (cachedDb) return cachedDb;

  const uri = process.env.MONGODB_URI;
  
  if (!uri) {
    console.warn('[v0] MONGODB_URI not set - using in-memory storage (dev mode)');
    isMongoAvailable = false;
    return null as any;
  }

  try {
    const client = new MongoClient(uri);
    await client.connect();
    cachedDb = client.db('mailguard');
    isMongoAvailable = true;
    console.log('[v0] Connected to MongoDB');
    return cachedDb;
  } catch (err) {
    console.warn('[v0] MongoDB connection failed - using in-memory storage:', err instanceof Error ? err.message : 'Unknown error');
    isMongoAvailable = false;
    return null as any;
  }
}

export async function getUsersCollection(): Promise<Collection<UserDocument>> {
  // Return cached collection if available
  if (cachedUsersCollection) return cachedUsersCollection;

  await getDatabase();
  
  if (isMongoAvailable && cachedDb) {
    try {
      const collection = cachedDb.collection<UserDocument>('users');
      // Create index on email for faster lookups
      await collection.createIndex({ email: 1 }, { unique: true });
      cachedUsersCollection = collection;
      console.log('[v0] Using MongoDB for users collection');
      return collection;
    } catch (err) {
      console.warn('[v0] Failed to use MongoDB collection, falling back:', err);
      isMongoAvailable = false;
      cachedUsersCollection = createInMemoryCollection<UserDocument>(inMemoryUsers);
      return cachedUsersCollection;
    }
  }
  
  // Return fallback collection (cached)
  console.log('[v0] Using in-memory storage for users collection');
  cachedUsersCollection = createInMemoryCollection<UserDocument>(inMemoryUsers);
  return cachedUsersCollection;
}

export async function getAnalysisCollection(): Promise<Collection<AnalysisDocument>> {
  // Return cached collection if available
  if (cachedAnalysisCollection) return cachedAnalysisCollection;

  await getDatabase();
  
  if (isMongoAvailable && cachedDb) {
    try {
      const collection = cachedDb.collection<AnalysisDocument>('analyses');
      // Create indexes
      await collection.createIndex({ userId: 1, createdAt: -1 });
      await collection.createIndex({ userId: 1 });
      cachedAnalysisCollection = collection;
      console.log('[v0] Using MongoDB for analysis collection');
      return collection;
    } catch (err) {
      console.warn('[v0] Failed to use MongoDB collection, falling back:', err);
      isMongoAvailable = false;
      cachedAnalysisCollection = createInMemoryCollection<AnalysisDocument>(inMemoryAnalyses);
      return cachedAnalysisCollection;
    }
  }
  
  // Return fallback collection (cached)
  console.log('[v0] Using in-memory storage for analysis collection');
  cachedAnalysisCollection = createInMemoryCollection<AnalysisDocument>(inMemoryAnalyses);
  return cachedAnalysisCollection;
}

// Create a minimal in-memory collection mock for fallback
function createInMemoryCollection<T extends { _id?: any }>(
  store: Map<string, T>
): Collection<T> {
  return {
    findOne: async (query: any) => {
      for (const doc of store.values()) {
        let matches = true;
        for (const [key, value] of Object.entries(query)) {
          if (doc[key as keyof T] !== value) {
            matches = false;
            break;
          }
        }
        if (matches) return doc || null;
      }
      return null;
    },
    find: (query: any) => {
      let results: T[] = [];
      for (const doc of store.values()) {
        let matches = true;
        for (const [key, value] of Object.entries(query)) {
          if (doc[key as keyof T] !== value) {
            matches = false;
            break;
          }
        }
        if (matches) results.push(doc);
      }

      // Return chainable cursor-like object
      const cursor = {
        sort: function (sortSpec: any) {
          const sortKey = Object.keys(sortSpec)[0];
          const sortOrder = sortSpec[sortKey];
          results.sort((a: any, b: any) => {
            const aVal = a[sortKey];
            const bVal = b[sortKey];
            if (aVal < bVal) return sortOrder === -1 ? -1 : 1;
            if (aVal > bVal) return sortOrder === -1 ? 1 : -1;
            return 0;
          });
          return cursor;
        },
        limit: function (n: number) {
          results = results.slice(0, n);
          return cursor;
        },
        toArray: async function () {
          return results;
        },
        [Symbol.asyncIterator]: async function* () {
          for (const doc of results) {
            yield doc;
          }
        },
      };
      return cursor;
    },
    insertOne: async (doc: T) => {
      const id = String(Date.now() + Math.random());
      const newDoc = { ...doc, _id: id };
      store.set(id, newDoc);
      return { insertedId: id } as any;
    },
    updateOne: async (query: any, update: any) => {
      for (const [key, doc] of store.entries()) {
        let matches = true;
        for (const [queryKey, value] of Object.entries(query)) {
          if (doc[queryKey as keyof T] !== value) {
            matches = false;
            break;
          }
        }
        if (matches) {
          const updated = { ...doc, ...update.$set };
          store.set(key, updated);
          return { modifiedCount: 1 } as any;
        }
      }
      return { modifiedCount: 0 } as any;
    },
    createIndex: async () => undefined,
  } as Collection<T>;
}

export async function findUserByEmail(email: string): Promise<UserDocument | null> {
  const collection = await getUsersCollection();
  return collection.findOne({ email: email.toLowerCase() });
}

export async function findUserById(id: string): Promise<UserDocument | null> {
  const collection = await getUsersCollection();
  return collection.findOne({ _id: id } as any);
}

export async function createUser(user: Omit<UserDocument, '_id'>): Promise<UserDocument> {
  const collection = await getUsersCollection();
  const result = await collection.insertOne(user as any);
  return {
    ...user,
    _id: result.insertedId.toString(),
  };
}

export async function saveAnalysis(analysis: Omit<AnalysisDocument, '_id'>): Promise<AnalysisDocument> {
  const collection = await getAnalysisCollection();
  const result = await collection.insertOne(analysis as any);
  return {
    ...analysis,
    _id: result.insertedId.toString(),
  };
}

export async function getUserAnalyses(userId: string, limit: number = 50): Promise<AnalysisDocument[]> {
  try {
    const collection = await getAnalysisCollection();
    const cursor = collection.find({ userId });
    const sorted = cursor.sort({ createdAt: -1 });
    const limited = sorted.limit(limit);
    const data = await limited.toArray();
    return data as any;
  } catch (err) {
    console.error('[v0] getUserAnalyses error:', err);
    return [];
  }
}

export async function getUserAnalysisStats(userId: string) {
  try {
    const collection = await getAnalysisCollection();
    const cursor = collection.find({ userId });
    const analyses = await cursor.toArray() as any;

    return {
      totalAnalyses: analyses.length,
      phishingDetected: analyses.filter((a: any) => a.classification === 'PHISHING').length,
      suspiciousDetected: analyses.filter((a: any) => a.classification === 'SUSPICIOUS').length,
      legitimateDetected: analyses.filter((a: any) => a.classification === 'LEGITIMATE').length,
      averageRiskScore: analyses.length > 0 
        ? Math.round(analyses.reduce((sum: number, a: any) => sum + a.riskScore, 0) / analyses.length)
        : 0,
    };
  } catch (err) {
    console.error('[v0] getUserAnalysisStats error:', err);
    return {
      totalAnalyses: 0,
      phishingDetected: 0,
      suspiciousDetected: 0,
      legitimateDetected: 0,
      averageRiskScore: 0,
    };
  }
}
