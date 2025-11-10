import { getDB } from "../db/db";
import { v4 as uuid } from "uuid";

interface User {
  id: string;
  username: string;
  age: number;
  hobbies: string[];
  friends: string[];
  popularityScore?: number;
}

function computePopularity(user: User, friends: User[]): number {
  let friendCount = friends.length;
  let shared = 0;
  for (const f of friends) {
    for (const h of user.hobbies) {
      if (f.hobbies.includes(h)) shared++;
    }
  }
  return friendCount + shared * 0.5;
}

export async function getUsers(): Promise<User[]> {
  const db = await getDB();
  const rows = await db.all("SELECT * FROM users");
  return rows.map((r) => ({
    ...r,
    hobbies: JSON.parse(r.hobbies),
    friends: JSON.parse(r.friends),
  }));
}

export async function createUser(
  username: string,
  age: number,
  hobbies: string[]
): Promise<User | null> {
  const db = await getDB();
  const id = uuid();
  const createdAt = new Date().toISOString();
  await db.run(
    "INSERT INTO users (id, username, age, hobbies, friends, createdAt) VALUES (?,?,?,?,?,?)",
    id,
    username,
    age,
    JSON.stringify(hobbies),
    JSON.stringify([]),
    createdAt
  );
  return getUser(id);
}

export async function getUser(id: string): Promise<User | null> {
  const db = await getDB();
  const r = await db.get("SELECT * FROM users WHERE id=?", id);
  if (!r) return null;
  return {
    ...r,
    hobbies: JSON.parse(r.hobbies),
    friends: JSON.parse(r.friends),
  };
}

export async function updateUser(
  id: string,
  data: Partial<{ username: string; age: number; hobbies: string[] }>
): Promise<User | null> {
  const user = await getUser(id);
  if (!user) return null;
  const updated = { ...user, ...data };
  const db = await getDB();
  await db.run(
    "UPDATE users SET username=?, age=?, hobbies=? WHERE id=?",
    updated.username,
    updated.age,
    JSON.stringify(updated.hobbies),
    id
  );
  return getUser(id);
}

export async function deleteUser(id: string): Promise<boolean | null> {
  const user = await getUser(id);
  if (!user) return null;
  if (user.friends.length > 0) throw new Error("UNLINK_REQUIRED");
  const db = await getDB();
  await db.run("DELETE FROM users WHERE id=?", id);
  return true;
}

export async function linkUsers(id: string, friendId: string): Promise<void> {
  if (id === friendId) throw new Error("SELF_LINK");
  const db = await getDB();
  const u = await getUser(id);
  const f = await getUser(friendId);
  if (!u || !f) throw new Error("NOT_FOUND");
  if (u.friends.includes(friendId)) return;
  u.friends.push(friendId);
  f.friends.push(id);
  await db.run(
    "UPDATE users SET friends=? WHERE id=?",
    JSON.stringify(u.friends),
    id
  );
  await db.run(
    "UPDATE users SET friends=? WHERE id=?",
    JSON.stringify(f.friends),
    friendId
  );
}

export async function unlinkUsers(id: string, friendId: string): Promise<void> {
  const db = await getDB();
  const u = await getUser(id);
  const f = await getUser(friendId);
  if (!u || !f) throw new Error("NOT_FOUND");
  u.friends = u.friends.filter((x: string) => x !== friendId);
  f.friends = f.friends.filter((x: string) => x !== id);
  await db.run(
    "UPDATE users SET friends=? WHERE id=?",
    JSON.stringify(u.friends),
    id
  );
  await db.run(
    "UPDATE users SET friends=? WHERE id=?",
    JSON.stringify(f.friends),
    friendId
  );
}

export async function getGraph(): Promise<{
  users: User[];
  nodes: any[];
  edges: any[];
}> {
  const users = await getUsers();
  const db = await getDB();
  const nodes = users.map((u) => ({
    id: u.id,
    position: { x: Math.random() * 400, y: Math.random() * 400 },
    data: { username: u.username, age: u.age, hobbies: u.hobbies },
  }));
  const edges: any[] = [];
  for (const u of users) {
    for (const f of u.friends) {
      if (edges.find((e) => e.source === f && e.target === u.id)) continue;
      edges.push({ source: u.id, target: f });
    }
  }
  for (const u of users) {
    const friends = users.filter((x) => u.friends.includes(x.id));
    u.popularityScore = computePopularity(u, friends);
  }
  return { users, nodes, edges };
}
