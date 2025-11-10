import * as S from "../services/user.service";

export async function getUsers(req, res) {
  res.json(await S.getUsers());
}

export async function createUser(req, res) {
  const { username, age, hobbies } = req.body;
  if (!username || !age || !Array.isArray(hobbies))
    return res.status(400).json({ error: "Invalid" });
  const u = await S.createUser(username, age, hobbies);
  res.json(u);
}

export async function updateUser(req, res) {
  const u = await S.updateUser(req.params.id, req.body);
  if (!u) return res.status(404).json({ error: "Not found" });
  res.json(u);
}

export async function deleteUser(req, res) {
  try {
    await S.deleteUser(req.params.id);
    res.json({ ok: true });
  } catch (e) {
    if (e.message === "UNLINK_REQUIRED")
      return res.status(409).json({ error: "Unlink first" });
    throw e;
  }
}

export async function linkUser(req, res) {
  try {
    await S.linkUsers(req.params.id, req.body.friendId);
    res.json({ ok: true });
  } catch (e) {
    res.status(409).json({ error: e.message });
  }
}

export async function unlinkUser(req, res) {
  try {
    await S.unlinkUsers(req.params.id, req.body.friendId);
    res.json({ ok: true });
  } catch (e) {
    res.status(409).json({ error: e.message });
  }
}

export async function getGraph(req, res) {
  res.json(await S.getGraph());
}
