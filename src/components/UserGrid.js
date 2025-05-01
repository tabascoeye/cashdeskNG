import React from "react";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import theme from "../theme";

import { useRef, useEffect, useState } from "react";

export default function UserGrid({ users, setSelectedUser }) {
  const barcodeInputRef = useRef(null);
  const [barcode, setBarcode] = useState("");

  useEffect(() => {
    // Focus the hidden input on mount
    if (barcodeInputRef.current) {
      barcodeInputRef.current.focus();
    }
  }, []);

  const handleBarcodeInput = (e) => {
    if (e.key === "Enter" && barcode.length > 0) {
      // Check for delta and username match
      if (barcode.startsWith("∆")) {
        const username = barcode.slice(1);
        const user = users.find(u => u && u.username === username);
        if (user) {
          setSelectedUser(user.id);
          setBarcode("");
          return;
        }
      }
      setBarcode(""); // Reset if not matched
    } else if (/^[a-zA-Z0-9]$/.test(e.key)) {
      setBarcode((prev) => prev + e.key);
    } else if (e.key === "Backspace") {
      setBarcode((prev) => prev.slice(0, -1));
    }
  };

  // Filter out invalid users
  const validUsers = users.filter(user => (
    user && 
    user.id !== undefined && 
    user.username && 
    user.credit !== undefined
  ));

  return (
    <>
      <input
        ref={barcodeInputRef}
        style={{ position: "absolute", opacity: 0, pointerEvents: "none" }}
        tabIndex={-1}
        value={barcode}
        onKeyDown={handleBarcodeInput}
        onChange={() => {}}
        aria-label="barcode-input"
      />
      <Box sx={{ mx: { xs: 1, sm: 2, md: 5, lg: 8 }, my: 2 }}>
        <Grid
          container
          spacing={{ xs: 2, sm: 3, md: 4 }}
          justifyContent="center"
          alignItems="center"
          wrap="wrap"
        >
          {validUsers.map((user) => (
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
                  bgcolor: theme.button.primaryBg,
                  color: theme.button.primaryText,
                  boxShadow: theme.button.primaryShadow,
                  borderRadius: theme.button.primaryRadius,
                  overflow: 'hidden',
                  '&:hover': { bgcolor: theme.button.primaryHoverBg },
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
                        background: theme.border,
                      }}
                    />
                  ) : null}
                </Box>
                <Box sx={{ fontSize: 28, fontWeight: 600 }}>{user.username}</Box>
                <Box sx={{ fontSize: 24, color: user.credit < 0 ? theme.userCreditNegative : theme.userCreditPositive, fontWeight: 500 }}>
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
