import React from "react";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import {Search} from 'lucide-react';
import theme from "../theme";

export default function SearchBar({ value, setValue }) {
  return (
    <TextField
      variant="outlined"
      size="small"
      placeholder="Search users or ID..."
      value={value}
      onChange={(e) => setValue(e.target.value)}
      sx={{ flex: 1, bgcolor: theme.surface, borderRadius: 2 }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <Search sx={{ color: theme.textMuted }} />
          </InputAdornment>
        ),
      }}
    />
  );
}
