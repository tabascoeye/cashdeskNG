import React, { useState } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Box from "@mui/material/Box";
import MainPage from "./components/MainPage";
import UserPage from "./components/UserPage";
import ConfigPage from "./components/ConfigPage";
import StatsPage from "./components/StatsPage";
import Toast from "./components/Toast";
import { initialUsers, initialProducts, CREDIT_LIMITS, transactions } from "./data";

const catppuccinDark = {
  palette: {
    mode: "dark",
    primary: { main: "#89b4fa" },
    secondary: { main: "#f5c2e7" },
    background: { default: "#1e1e2e", paper: "#181825" },
    text: { primary: "#cdd6f4", secondary: "#a6adc8" },
  },
  typography: {
    fontFamily: '"Fira Sans", "Roboto", "Arial", sans-serif',
  },
};

const theme = createTheme(catppuccinDark);

export default function App() {
  const [users, setUsers] = useState(initialUsers);
  const [products, setProducts] = useState(initialProducts);
  const [selectedUser, setSelectedUser] = useState(null);
  const [creditLimits] = useState(CREDIT_LIMITS);
  const [showConfig, setShowConfig] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [toast, setToast] = useState({ open: false, message: "", severity: "info" });

  const showToast = (message, severity = "info") => {
    setToast({ open: true, message, severity });
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
        {showConfig ? (
          <ConfigPage
            products={products}
            setProducts={setProducts}
            onBack={() => setShowConfig(false)}
          />
        ) : showStats ? (
          <StatsPage
            users={users}
            products={products}
            creditLimits={creditLimits}
            transactions={transactions}
            onBack={() => setShowStats(false)}
          />
        ) : selectedUser ? (
          <UserPage
            user={users.find((u) => u.id === selectedUser)}
            setUsers={setUsers}
            products={products}
            setSelectedUser={setSelectedUser}
            creditLimits={creditLimits}
            showToast={showToast}
            setProducts={setProducts}
          />
        ) : (
          <MainPage
            users={users}
            setUsers={setUsers}
            setSelectedUser={setSelectedUser}
            creditLimits={creditLimits}
            onConfig={() => setShowConfig(true)}
            onStats={() => setShowStats(true)}
          />
        )}
        <Toast open={toast.open} message={toast.message} severity={toast.severity} onClose={() => setToast({ ...toast, open: false })} />
      </Box>
    </ThemeProvider>
  );
}
