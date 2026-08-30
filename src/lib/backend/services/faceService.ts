import { inMemoryDb, DbFaceEmbedding } from "../db/client";
import { userService } from "./userService";

export interface MatchResult {
  matched: boolean;
  user: { id: string; name: string } | null;
  similarity: number;
  distance: number;
}

export class FaceBackendService {
  // Tính khoảng cách Euclid (Euclidean Distance) giữa 2 vector
  private calculateEuclideanDistance(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) return 999;
    let sum = 0;
    for (let i = 0; i < vecA.length; i++) {
      const diff = vecA[i] - vecB[i];
      sum += diff * diff;
    }
    return Math.sqrt(sum);
  }

  // Đăng ký vector khuôn mặt cho người dùng
  public async registerFace(
    userName: string,
    embedding: number[],
  ): Promise<{ userId: string; embeddingId: string }> {
    // Tìm hoặc tạo người dùng mới
    const allUsers = await userService.getAllUsers();
    let user = allUsers.find(
      (u) => u.name.toLowerCase() === userName.toLowerCase(),
    );

    if (!user) {
      user = await userService.createUser(userName);
    }

    const faceRecord: DbFaceEmbedding = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `face_${Date.now()}`,
      userId: user.id,
      embedding,
      createdAt: new Date(),
    };

    inMemoryDb.faceEmbeddings.set(faceRecord.id, faceRecord);

    return {
      userId: user.id,
      embeddingId: faceRecord.id,
    };
  }

  // So khớp khuôn mặt với cơ sở dữ liệu đã lưu
  public async recognizeFace(
    queryEmbedding: number[],
    threshold = 0.6,
  ): Promise<MatchResult> {
    let bestMatch: { userId: string; distance: number } | null = null;
    let minDistance = Infinity;

    for (const record of inMemoryDb.faceEmbeddings.values()) {
      const distance = this.calculateEuclideanDistance(
        queryEmbedding,
        record.embedding,
      );
      if (distance < minDistance) {
        minDistance = distance;
        bestMatch = { userId: record.userId, distance };
      }
    }

    if (bestMatch && bestMatch.distance <= threshold) {
      const user = await userService.getUserById(bestMatch.userId);
      if (user) {
        return {
          matched: true,
          user: { id: user.id, name: user.name },
          similarity: Math.max(0, 1 - bestMatch.distance),
          distance: bestMatch.distance,
        };
      }
    }

    return {
      matched: false,
      user: null,
      similarity: 0,
      distance: minDistance === Infinity ? 1.0 : minDistance,
    };
  }
}

export const faceBackendService = new FaceBackendService();
