import React, { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Fab from "@mui/material/Fab";
import IconButton from "@mui/material/IconButton";
import SettingsIcon from "@mui/icons-material/Settings";
import AddIcon from "@mui/icons-material/Add";
import SearchBar from "./SearchBar";
import UserGrid from "./UserGrid";
import TopBar from "./TopBar";
import { initialProducts } from "../data";

export default function MainPage({ users, setUsers, setSelectedUser, creditLimits, onConfig }) {
  const [products, setProducts] = useState(initialProducts);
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
    // lastActivity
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
        },
      ]);
    }
  };

  return (
    <Box sx={{ p: 2, position: "relative" }}>
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Box sx={{ flex: 1 }}>
          <TopBar
            search={search}
            setSearch={setSearch}
            sort={sort}
            setSort={setSort}
            sortDir={sortDir}
            setSortDir={setSortDir}
          />
        </Box>
        <IconButton onClick={onConfig} sx={{ height: 40, width: 40, alignSelf: 'center' }} title="Configuration">
          <SettingsIcon />
        </IconButton>
      </Box>
      <UserGrid users={sorted} setSelectedUser={setSelectedUser} />
      {/* If a user is selected, render the UserPage with products info */}
      {/* The actual conditional rendering may be in App.js, but ensure products/setProducts are passed to UserPage wherever it is used */}
      <Fab
        color="primary"
        aria-label="add"
        sx={{ position: "fixed", bottom: 32, right: 32 }}
        onClick={handleAddUser}
      >
        <AddIcon />
      </Fab>
      {/*
      If UserPage is rendered here, e.g.,
      {selectedUser && (
        <UserPage
          user={users.find(u => u.id === selectedUser)}
          setUsers={setUsers}
          products={products}
          setProducts={setProducts}
          ...otherProps
        />
      )}
      */}
      {sorted.length === 0 && (
        <Typography variant="h6" sx={{ mt: 6, color: "text.secondary", textAlign: "center" }}>
          No users found.
        </Typography>
      )}
    </Box>
  );
}
