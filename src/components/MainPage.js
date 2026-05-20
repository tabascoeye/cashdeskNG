import React, { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";
import CircularProgress from "@mui/material/CircularProgress";
import UserGrid from "./UserGrid";
import TopBar from "./TopBar";
import FullscreenButton from "./FullscreenButton";

export default function MainPage({
  users,
  setSelectedUser,
  onConfig,
  onStats,
  loading,
  onAddUser,
}) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("lastActivity");
  const [sortDir, setSortDir] = useState("desc");

  const searchTerm = search.trim().toLowerCase();
  const filtered = users.filter((u) => {
    if (!u) return false;
    if (!searchTerm) return true;

    const usernameMatches = u.username
      ? u.username.toLowerCase().includes(searchTerm)
      : false;
    const idMatches = String(u.id).includes(searchTerm);

    return usernameMatches || idMatches;
  });
  const sorted = [...filtered].sort((a, b) => {
    if (sort === "name") {
      if (!a.username) return 1;
      if (!b.username) return -1;
      if (sortDir === "asc") return a.username.localeCompare(b.username);
      return b.username.localeCompare(a.username);
    }
    const aActivity = a.lastActivity || 0;
    const bActivity = b.lastActivity || 0;
    return bActivity - aActivity; // Default sort: lastActivity desc
  });

  const handleAddUser = async () => {
    const username = prompt("Enter new username:")?.trim();
    if (!username) return;

    if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      alert("User already exists.");
      return;
    }

    await onAddUser({
      username,
      credit: 0,
      lastActivity: Date.now(),
      avatarUrl: `https://api.dicebear.com/7.x/bottts/png?seed=${encodeURIComponent(username)}`,
      topUpSound: "/audio/top-up/ka-ching.mp3",
      removeSound: "/audio/remove/ka-ching.mp3"
    });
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
      <FullscreenButton />

      {loading && sorted.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <UserGrid users={sorted} setSelectedUser={setSelectedUser} />
      )}
      
      <Fab
        color="primary"
        aria-label="add"
        sx={{ position: "fixed", bottom: 32, right: 32 }}
        onClick={handleAddUser}
      >
        <AddIcon />
      </Fab>
      {!loading && sorted.length === 0 && (
        <Typography variant="h6" sx={{ mt: 6, color: "text.secondary", textAlign: "center" }}>
          No users found.
        </Typography>
      )}
    </Box>
  );
}
