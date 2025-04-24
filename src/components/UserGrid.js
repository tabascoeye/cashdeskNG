import React from "react";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";

export default function UserGrid({ users, setSelectedUser }) {
  return (
    <Box sx={{ mx: { xs: 1, sm: 2, md: 5, lg: 8 }, my: 2 }}>
      <Grid
        container
        spacing={{ xs: 2, sm: 3, md: 4 }}
        justifyContent="center"
        alignItems="center"
        wrap="wrap"
      >
      {users.map((user) => (
        <Grid
          item
          key={user.id}
          xs={12} sm={6} md={4} lg={3} xl={2}
          sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
        >
          <Button
            fullWidth
            variant="contained"
            sx={{
              minHeight: 224,
              minWidth: 224,
              width: 224,
              height: 224,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              textTransform: "none",
              fontWeight: 600,
              fontSize: 32,
              lineHeight: 1.2,
              whiteSpace: "normal",
              p: 4,
              bgcolor: "rgb(50,70,90)",
              color: "#cdd6f4",
              boxShadow: 3,
              borderRadius: 3,
              overflow: 'hidden',
              '&:hover': { bgcolor: "rgb(40,60,80)" },
            }}
            onClick={() => setSelectedUser(user.id)}
          >
            <Box sx={{ mb: 1, height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
  {user.avatarUrl ? (
    <img
      src={user.avatarUrl}
      alt="avatar"
      width={96}
      height={96}
      style={{
        display: 'block',
        margin: '0 auto',
        borderRadius: '50%',
        objectFit: 'cover',
        background: '#313244',
      }}
    />
  ) : null}
</Box>
            <Box sx={{ fontSize: 28, fontWeight: 600 }}>{user.username}</Box>
            <Box sx={{ fontSize: 24, color: user.credit < 0 ? "#f38ba8" : "#a6e3a1", fontWeight: 500 }}>
              {user.credit.toFixed(2)} €
            </Box>
          </Button>
        </Grid>
      ))}
      </Grid>
    </Box>
  );
}
