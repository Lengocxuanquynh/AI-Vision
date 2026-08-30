/**
 * Quản lý kết nối Cơ sở dữ liệu PostgreSQL cho AI Vision Backend.
 * Hỗ trợ tự động fallback in-memory store khi chưa cấu hình DATABASE_URL.
 */

export interface DbUser {
  id: string;
  name: string;
  email?: string;
  role?: string;
  createdAt: Date;
}

export interface DbFaceEmbedding {
  id: string;
  userId: string;
  embedding: number[];
  createdAt: Date;
}

// In-memory mock storage khi chạy local development mà chưa gắn PostgreSQL
class InMemoryDb {
  public users: Map<string, DbUser> = new Map();
  public faceEmbeddings: Map<string, DbFaceEmbedding> = new Map();
}

export const inMemoryDb = new InMemoryDb();

export function getDatabaseConnection() {
  const connectionString = process.env.DATABASE_URL;

  return {
    isLiveDb: Boolean(connectionString),
    connectionString: connectionString || "in-memory-fallback",
  };
}
