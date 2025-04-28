import React from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import {SortAsc, SortDesc, Clock, Settings, ChartNoAxesCombined } from 'lucide-react';
import SearchBar from "./SearchBar";

export default function TopBar({ search, setSearch, sort, setSort, sortDir, setSortDir, onConfig, onStats }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", mb: 2, gap: 1 }}>
      <IconButton
        color={sort === "lastActivity" ? "primary" : "default"}
        onClick={() => {
          setSort("lastActivity");
        }}
        title="Sort by last activity"
      >
        <Clock />
      </IconButton>
      <IconButton
        color={sort === "name" && sortDir === "asc" ? "primary" : "default"}
        onClick={() => {
          setSort("name");
          setSortDir("asc");
        }}
        title="Sort by name (A-Z)"
      >
        <SortAsc />
      </IconButton>
      <IconButton
        color={sort === "name" && sortDir === "desc" ? "primary" : "default"}
        onClick={() => {
          setSort("name");
          setSortDir("desc");
        }}
        title="Sort by name (Z-A)"
      >
        <SortDesc />
      </IconButton>
      <SearchBar value={search} setValue={setSearch} />
      <IconButton onClick={onConfig} sx={{ height: 40, width: 40, alignSelf: 'center' }} title="Configuration">
        <Settings />
      </IconButton>
      <IconButton onClick={onStats} sx={{ height: 40, width: 40, alignSelf: 'center' }} title="Configuration">
        <ChartNoAxesCombined />
      </IconButton>
    </Box>
  );
}
