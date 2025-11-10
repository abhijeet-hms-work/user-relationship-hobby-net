import {
  createUser,
  getUsers,
  linkUsers,
  unlinkUsers,
  deleteUser,
  getGraph,
} from "../src/services/user.service";

describe("User Service Tests", () => {
  beforeAll(async () => {
    // Assume DB is initialized
  });

  test("Create user", async () => {
    const user = await createUser("testuser", 25, ["reading", "gaming"]);
    expect(user?.username).toBe("testuser");
    expect(user?.age).toBe(25);
    expect(user?.hobbies).toEqual(["reading", "gaming"]);
  });

  test("Get users", async () => {
    const users = await getUsers();
    expect(Array.isArray(users)).toBe(true);
  });

  test("Link users", async () => {
    const u1 = await createUser("user1", 20, ["hiking"]);
    const u2 = await createUser("user2", 22, ["hiking"]);
    if (u1 && u2) {
      await linkUsers(u1.id, u2.id);
      const graph = await getGraph();
      const user1 = graph.users.find((u) => u.id === u1.id);
      expect(user1?.friends).toContain(u2.id);
    }
  });

  test("Unlink users", async () => {
    const u1 = await createUser("user3", 20, ["swimming"]);
    const u2 = await createUser("user4", 22, ["swimming"]);
    if (u1 && u2) {
      await linkUsers(u1.id, u2.id);
      await unlinkUsers(u1.id, u2.id);
      const graph = await getGraph();
      const user1 = graph.users.find((u) => u.id === u1.id);
      expect(user1?.friends).not.toContain(u2.id);
    }
  });

  test("Delete user with friends should throw", async () => {
    const u1 = await createUser("user5", 20, ["coding"]);
    const u2 = await createUser("user6", 22, ["coding"]);
    if (u1 && u2) {
      await linkUsers(u1.id, u2.id);
      await expect(deleteUser(u1.id)).rejects.toThrow("UNLINK_REQUIRED");
    }
  });

  test("Popularity score calculation", async () => {
    const u1 = await createUser("user7", 20, ["coding", "reading"]);
    const u2 = await createUser("user8", 22, ["coding", "gaming"]);
    if (u1 && u2) {
      await linkUsers(u1.id, u2.id);
      const graph = await getGraph();
      const user1 = graph.users.find((u) => u.id === u1.id);
      // 1 friend + 1 shared hobby * 0.5 = 1.5
      expect(user1?.popularityScore).toBe(1.5);
    }
  });
});
