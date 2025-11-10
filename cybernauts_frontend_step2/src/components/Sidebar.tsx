import { useApp } from "../context/AppContext";
import { useState } from "react";

export default function Sidebar() {
  const { users, updateUser } = useApp();
  const [search, setSearch] = useState("");
  const allHobbies = Array.from(new Set(users.flatMap((u) => u.hobbies)));
  const filteredHobbies = allHobbies.filter((h) =>
    h.toLowerCase().includes(search.toLowerCase())
  );

  const onDragStart = (event: React.DragEvent, hobby: string) => {
    event.dataTransfer.setData("text/plain", hobby);
  };

  const onDrop = (event: React.DragEvent, userId: string) => {
    event.preventDefault();
    const hobby = event.dataTransfer.getData("text/plain");
    const user = users.find((u) => u.id === userId);
    if (user && !user.hobbies.includes(hobby)) {
      updateUser(userId, { hobbies: [...user.hobbies, hobby] });
    }
  };

  const onDropToSidebar = (event: React.DragEvent) => {
    event.preventDefault();
    // Allow dropping hobbies back to sidebar if needed, but for now just prevent default
  };

  const onDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  return (
    <div className="sidebar" onDrop={onDropToSidebar} onDragOver={onDragOver}>
      <h3>Hobbies</h3>
      <input
        type="text"
        placeholder="Search hobbies..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: "100%", marginBottom: 10 }}
      />
      <div style={{ maxHeight: "40vh", overflowY: "auto" }}>
        {filteredHobbies.map((hobby) => (
          <div
            key={hobby}
            draggable
            onDragStart={(e) => onDragStart(e, hobby)}
            style={{
              padding: 5,
              margin: 5,
              background: "#f0f0f0",
              cursor: "grab",
            }}
          >
            {hobby}
          </div>
        ))}
      </div>
      <h4>Users (Drop hobbies here)</h4>
      <div style={{ maxHeight: "40vh", overflowY: "auto" }}>
        {users.map((user) => (
          <div
            key={user.id}
            onDrop={(e) => onDrop(e, user.id)}
            onDragOver={onDragOver}
            style={{
              padding: 5,
              margin: 5,
              border: "1px solid #ccc",
              minHeight: 50,
            }}
          >
            <strong>{user.username}</strong>
            <div>Hobbies: {user.hobbies.join(", ")}</div>
            <div>Score: {user.popularityScore || 0}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
