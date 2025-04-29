import React, { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Fab from "@mui/material/Fab";
import IconButton from "@mui/material/IconButton";
import AddIcon from "@mui/icons-material/Add";
import UserGrid from "./UserGrid";
import TopBar from "./TopBar";

export default function MainPage({ users, setUsers, setSelectedUser, creditLimits, onConfig, onStats, products }) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("lastActivity");
  const [sortDir, setSortDir] = useState("desc");

  const filtered = users.filter((u) =>
    u.username.toLowerCase().includes(search.toLowerCase())
  );
  const sorted = [...filtered].sort((a, b) => {
    if (sort === "name") {
      if (sortDir === "asc") return a.username.localeCompare(b.username);
      return b.username.localeCompare(a.username);
    }
    return b.lastActivity - a.lastActivity;
  });

  const handleAddUser = () => {
    const username = prompt("Enter new username:");
    if (username && !users.some((u) => u.username === username)) {
      setUsers([
        ...users,
        {
          id: Date.now(),
          username,
          credit: 0,
          lastActivity: Date.now(),
          avatarUrl: `https://api.dicebear.com/7.x/bottts/png?seed=${encodeURIComponent(username)}`,
        },
      ]);
    }
  };

  return (
    <Box sx={{ p: 2, position: "relative" }}>
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Box sx={{ flex: 1 }}>
          <TopBar
            sort={sort}
            setSort={setSort}
            sortDir={sortDir}
            setSortDir={setSortDir}
            search={search}
            setSearch={setSearch}
            onConfig={onConfig}
            onStats={onStats}
          />
        </Box>

      </Box>
      <UserGrid users={sorted} setSelectedUser={setSelectedUser} />
      <Fab
        color="primary"
        aria-label="add"
        sx={{ position: "fixed", bottom: 32, right: 32 }}
        onClick={handleAddUser}
      >
        <AddIcon />
      </Fab>
      {sorted.length === 0 && (
        <Typography variant="h6" sx={{ mt: 6, color: "text.secondary", textAlign: "center" }}>
          No users found.
        </Typography>
      )}
    </Box>
  );
}
