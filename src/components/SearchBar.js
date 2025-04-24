import React from "react";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import SearchIcon from "@mui/icons-material/Search";

export default function SearchBar({ value, setValue }) {
  return (
    <TextField
      variant="outlined"
      size="small"
      placeholder="Search users..."
      value={value}
      onChange={(e) => setValue(e.target.value)}
      sx={{ flex: 1, bgcolor: "background.paper", borderRadius: 2 }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon sx={{ color: "text.secondary" }} />
          </InputAdornment>
        ),
      }}
    />
  );
}
