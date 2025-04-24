import React from "react";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";

export default function UserGrid({ users, setSelectedUser }) {
  return (
    <Grid container spacing={1}>
      {users.map((user) => (
        <Grid
          item
          key={user.id}
          xs={6}
          sm={4}
          md={3}
          lg={2}
          xl={1}
        >
          <Button
            fullWidth
            variant="contained"
            sx={{
              minHeight: 112,
              height: 'auto',
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              textTransform: "none",
              fontWeight: 500,
              fontSize: 18,
              lineHeight: 1.2,
              whiteSpace: "normal",
              p: 2,
              bgcolor: "rgb(50,70,90)",
              color: "#cdd6f4",
              boxShadow: 3,
              borderRadius: 3,
              overflow: 'hidden',
              '&:hover': { bgcolor: "rgb(40,60,80)" },
            }}
            onClick={() => setSelectedUser(user.id)}
          >
            {user.avatarUrl && (
              <Box sx={{ mb: 0.5 }}>
                <img
                  src={user.avatarUrl}
                  alt="avatar"
                  width={48}
                  height={48}
                  style={{
                    display: 'block',
                    margin: '0 auto',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    background: '#313244',
                  }}
                />
              </Box>
            )}
            <Box sx={{ fontSize: 15 }}>{user.username}</Box>
            <Box sx={{ fontSize: 14, color: user.credit < 0 ? "#f38ba8" : "#a6e3a1" }}>
              {user.credit.toFixed(2)} €
            </Box>
          </Button>
        </Grid>
      ))}
    </Grid>
  );
}
