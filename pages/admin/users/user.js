import React, { useState, useEffect } from "react";

export default function User() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("user"); 
      if (!raw) return setUser(null);
      setUser(JSON.parse(raw));
    } catch (err) {
      console.error("Error reading user from localStorage:", err);
      setUser(null);
    }
  }, []);

  return (
    <div>
      { <span>Welcome, {user.name} 👋</span> }
    </div>
  );
}
