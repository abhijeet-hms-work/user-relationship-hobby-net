import axios from "axios";

const API = "http://localhost:5051/api";

export async function getUsers() {
  const r = await axios.get(`${API}/users`);
  return r.data;
}

export async function createUser(data: {
  username: string;
  age: number;
  hobbies: string[];
}) {
  const r = await axios.post(`${API}/users`, data);
  return r.data;
}

export async function updateUser(
  id: string,
  data: Partial<{ username: string; age: number; hobbies: string[] }>
) {
  const r = await axios.put(`${API}/users/${id}`, data);
  return r.data;
}

export async function deleteUser(id: string) {
  const r = await axios.delete(`${API}/users/${id}`);
  return r.data;
}

export async function linkUser(id: string, friendId: string) {
  const r = await axios.post(`${API}/users/${id}/link`, { friendId });
  return r.data;
}

export async function unlinkUser(id: string, friendId: string) {
  const r = await axios.delete(`${API}/users/${id}/unlink`, {
    data: { friendId },
  });
  return r.data;
}

export async function getGraph() {
  const r = await axios.get(`${API}/graph`);
  return r.data;
}
