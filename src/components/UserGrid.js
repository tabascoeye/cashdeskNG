import React from "react";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import theme from "../theme";

import { useRef, useEffect, useState } from "react";

export default function UserGrid({ users, setSelectedUser }) {

  const validUsers = users.filter(user => (
    user && 
    user.id !== undefined && 
    user.username && 
    user.credit !== undefined
  ));

  // Calculate button size dynamically based on container width
  const buttonSize = 180; // Reduced from 224 to fit more buttons
  const avatarSize = 80; // Reduced from 96 to match smaller button size

  return (
    <>
      <Box sx={{ mx: { xs: 0.5, sm: 1, md: 2, lg: 3 }, my: 1 }}>
        <Grid
          container
          spacing={{ xs: 1.5, sm: 2, md: 2.5 }}
          justifyContent="flex-start"
          alignItems="center"
          wrap="wrap"
        >
          {validUsers.map((user) => (
            <Grid
              item
              key={user.id}
              xs={6} sm={4} md={3} lg={2} xl={1.7}
              sx={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center',
                p: 0.5
              }}
            >
              <Button
                fullWidth
                variant="contained"
                sx={{
                  minHeight: buttonSize,
                  minWidth: buttonSize,
                  width: '100%',
                  height: buttonSize,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: 24,
                  lineHeight: 1.2,
                  whiteSpace: "normal",
                  p: 2,
                  bgcolor: theme.button.primaryBg,
                  color: theme.button.primaryText,
                  boxShadow: theme.button.primaryShadow,
                  borderRadius: theme.button.primaryRadius,
                  overflow: 'hidden',
                  '&:hover': { bgcolor: theme.button.primaryHoverBg },
                }}
                onClick={() => setSelectedUser(user.id)}
              >
                <Box sx={{ mb: 1, height: avatarSize, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      width={avatarSize}
                      height={avatarSize}
                      style={{
                        display: 'block',
                        margin: '0 auto',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        background: theme.border,
                      }}
                    />
                  ) : null}
                </Box>
                <Box sx={{ fontSize: 20, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>
                  {user.username}
                </Box>
                <Box sx={{ fontSize: 20, color: user.credit < 0 ? theme.userCreditNegative : theme.userCreditPositive, fontWeight: 500 }}>
                  {user.credit.toFixed(2)} €
                </Box>
              </Button>
            </Grid>
          ))}
        </Grid>
      </Box>
    </>
  );
}
