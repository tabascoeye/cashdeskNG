import React from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import SortByAlphaIcon from "@mui/icons-material/SortByAlpha";
import SortIcon from "@mui/icons-material/Sort";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import SearchBar from "./SearchBar";

export default function TopBar({ search, setSearch, sort, setSort, sortDir, setSortDir }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", mb: 2, gap: 1 }}>
      <SearchBar value={search} setValue={setSearch} />
      <IconButton
        color={sort === "name" && sortDir === "asc" ? "primary" : "default"}
        onClick={() => {
          setSort("name");
          setSortDir("asc");
        }}
        title="Sort by name (A-Z)"
      >
        <SortByAlphaIcon />
      </IconButton>
      <IconButton
        color={sort === "name" && sortDir === "desc" ? "primary" : "default"}
        onClick={() => {
          setSort("name");
          setSortDir("desc");
        }}
        title="Sort by name (Z-A)"
      >
        <SortIcon />
      </IconButton>
      <IconButton
        color={sort === "lastActivity" ? "primary" : "default"}
        onClick={() => {
          setSort("lastActivity");
        }}
        title="Sort by last activity"
      >
        <AccessTimeIcon />
      </IconButton>

    </Box>
  );
}
