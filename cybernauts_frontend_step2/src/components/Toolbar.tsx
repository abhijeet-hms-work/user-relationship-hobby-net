import { useApp } from "../context/AppContext";
import { useState } from "react";

export default function Toolbar() {
  const { refreshGraph, createUser, updateUser, deleteUser, users } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    username: "",
    age: "",
    hobbies: "",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.username.trim()) newErrors.username = "Username is required";
    if (
      !formData.age ||
      isNaN(parseInt(formData.age)) ||
      parseInt(formData.age) < 1
    )
      newErrors.age = "Valid age is required";
    if (!formData.hobbies.trim())
      newErrors.hobbies = "At least one hobby is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const showNotification = (message: string, type: "success" | "error") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleCreate = async () => {
    if (!validateForm()) return;
    try {
      const hobbies = formData.hobbies
        .split(",")
        .map((h) => h.trim())
        .filter(Boolean);
      await createUser({
        username: formData.username.trim(),
        age: parseInt(formData.age),
        hobbies,
      });
      setFormData({ username: "", age: "", hobbies: "" });
      setShowForm(false);
      setErrors({});
      showNotification("User created successfully!", "success");
    } catch (error: any) {
      showNotification(error.message || "Failed to create user", "error");
    }
  };

  const handleEdit = async () => {
    if (!validateForm() || !editingUser) return;
    try {
      const hobbies = formData.hobbies
        .split(",")
        .map((h) => h.trim())
        .filter(Boolean);
      await updateUser(editingUser, {
        username: formData.username.trim(),
        age: parseInt(formData.age),
        hobbies,
      });
      setFormData({ username: "", age: "", hobbies: "" });
      setShowForm(false);
      setEditingUser(null);
      setErrors({});
      showNotification("User updated successfully!", "success");
    } catch (error: any) {
      showNotification(error.message || "Failed to update user", "error");
    }
  };

  const startEdit = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) {
      setFormData({
        username: user.username,
        age: user.age.toString(),
        hobbies: user.hobbies.join(", "),
      });
      setEditingUser(userId);
      setShowForm(true);
      setErrors({});
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await deleteUser(id);
        showNotification("User deleted successfully!", "success");
      } catch (error: any) {
        if (error.response?.status === 409) {
          showNotification(
            "Cannot delete user with connections. Unlink first.",
            "error"
          );
        } else {
          showNotification(error.message || "Failed to delete user", "error");
        }
      }
    }
  };

  return (
    <div className="toolbar">
      {notification && (
        <div
          style={{
            position: "fixed",
            top: 10,
            right: 10,
            padding: 10,
            background: notification.type === "success" ? "#d4edda" : "#f8d7da",
            color: notification.type === "success" ? "#155724" : "#721c24",
            border: `1px solid ${
              notification.type === "success" ? "#c3e6cb" : "#f5c6cb"
            }`,
            borderRadius: 5,
            zIndex: 1000,
          }}
        >
          {notification.message}
        </div>
      )}
      <button onClick={refreshGraph}>Refresh Graph</button>
      <button
        onClick={() => {
          setShowForm(!showForm);
          setEditingUser(null);
          setFormData({ username: "", age: "", hobbies: "" });
        }}
      >
        Add User
      </button>
      {showForm && (
        <div
          style={{
            display: "inline-block",
            marginLeft: 10,
            padding: 10,
            border: "1px solid #ccc",
            borderRadius: 5,
            background: "#f9f9f9",
          }}
        >
          <div style={{ marginBottom: 5 }}>
            <input
              type="text"
              placeholder="Username"
              value={formData.username}
              onChange={(e) =>
                setFormData({ ...formData, username: e.target.value })
              }
              style={{ borderColor: errors.username ? "red" : "#ccc" }}
            />
            {errors.username && (
              <div style={{ color: "red", fontSize: "12px" }}>
                {errors.username}
              </div>
            )}
          </div>
          <div style={{ marginBottom: 5 }}>
            <input
              type="number"
              placeholder="Age"
              value={formData.age}
              onChange={(e) =>
                setFormData({ ...formData, age: e.target.value })
              }
              style={{ borderColor: errors.age ? "red" : "#ccc" }}
            />
            {errors.age && (
              <div style={{ color: "red", fontSize: "12px" }}>{errors.age}</div>
            )}
          </div>
          <div style={{ marginBottom: 5 }}>
            <input
              type="text"
              placeholder="Hobbies (comma separated)"
              value={formData.hobbies}
              onChange={(e) =>
                setFormData({ ...formData, hobbies: e.target.value })
              }
              style={{ borderColor: errors.hobbies ? "red" : "#ccc" }}
            />
            {errors.hobbies && (
              <div style={{ color: "red", fontSize: "12px" }}>
                {errors.hobbies}
              </div>
            )}
          </div>
          <button onClick={editingUser ? handleEdit : handleCreate}>
            {editingUser ? "Update" : "Create"}
          </button>
          <button
            onClick={() => {
              setShowForm(false);
              setEditingUser(null);
              setFormData({ username: "", age: "", hobbies: "" });
            }}
          >
            Cancel
          </button>
        </div>
      )}
      <select
        onChange={(e) => {
          if (e.target.value) {
            const action = e.target.value.split(":")[0];
            const userId = e.target.value.split(":")[1];
            if (action === "edit") startEdit(userId);
            else if (action === "delete") handleDelete(userId);
          }
          e.target.value = "";
        }}
        defaultValue=""
      >
        <option value="">Manage Users</option>
        {users.map((u) => (
          <optgroup key={u.id} label={u.username}>
            <option value={`edit:${u.id}`}>Edit {u.username}</option>
            <option value={`delete:${u.id}`}>Delete {u.username}</option>
          </optgroup>
        ))}
      </select>
    </div>
  );
}
