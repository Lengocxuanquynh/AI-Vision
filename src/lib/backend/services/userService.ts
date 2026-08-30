import { inMemoryDb, DbUser } from "../db/client";

export class UserService {
  public async getAllUsers(): Promise<DbUser[]> {
    return Array.from(inMemoryDb.users.values());
  }

  public async getUserById(id: string): Promise<DbUser | null> {
    return inMemoryDb.users.get(id) || null;
  }

  public async createUser(
    name: string,
    email?: string,
    role = "member",
  ): Promise<DbUser> {
    const newUser: DbUser = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `user_${Date.now()}`,
      name,
      email,
      role,
      createdAt: new Date(),
    };

    inMemoryDb.users.set(newUser.id, newUser);
    return newUser;
  }

  public async deleteUser(id: string): Promise<boolean> {
    return inMemoryDb.users.delete(id);
  }
}

export const userService = new UserService();
