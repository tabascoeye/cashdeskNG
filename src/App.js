import React, { useState, useEffect } from "react";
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

  // Navigation helpers
  const goToUser = (userId) => {
    window.history.pushState({ page: "user", userId }, "", `/user/${userId}`);
    setSelectedUser(userId);
    setShowConfig(false);
    setShowStats(false);
  };
  const goToStats = () => {
    window.history.pushState({ page: "stats" }, "", "/stats");
    setShowStats(true);
    setShowConfig(false);
    setSelectedUser(null);
  };
  const goToConfig = () => {
    window.history.pushState({ page: "config" }, "", "/config");
    setShowConfig(true);
    setShowStats(false);
    setSelectedUser(null);
  };
  const goToMain = () => {
    window.history.pushState({ page: "main" }, "", "/");
    setShowConfig(false);
    setShowStats(false);
    setSelectedUser(null);
  };

  // Listen for browser navigation
  useEffect(() => {
    const onPopState = (event) => {
      const { page, userId } = event.state || {};
      if (page === "user") {
        setSelectedUser(userId);
        setShowConfig(false);
        setShowStats(false);
      } else if (page === "stats") {
        setShowStats(true);
        setShowConfig(false);
        setSelectedUser(null);
      } else if (page === "config") {
        setShowConfig(true);
        setShowStats(false);
        setSelectedUser(null);
      } else {
        setShowConfig(false);
        setShowStats(false);
        setSelectedUser(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Set initial state on load based on URL
  useEffect(() => {
    const path = window.location.pathname;
    if (path.startsWith('/user/')) {
      const userId = parseInt(path.replace('/user/', ''), 10);
      setSelectedUser(userId);
      setShowConfig(false);
      setShowStats(false);
      window.history.replaceState({ page: "user", userId }, "", path);
    } else if (path === '/stats') {
      setShowStats(true);
      setShowConfig(false);
      setSelectedUser(null);
      window.history.replaceState({ page: "stats" }, "", path);
    } else if (path === '/config') {
      setShowConfig(true);
      setShowStats(false);
      setSelectedUser(null);
      window.history.replaceState({ page: "config" }, "", path);
    } else {
      setShowConfig(false);
      setShowStats(false);
      setSelectedUser(null);
      window.history.replaceState({ page: "main" }, "", "/");
    }
  }, []);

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
            onBack={goToMain}
          />
        ) : showStats ? (
          <StatsPage
            users={users}
            products={products}
            creditLimits={creditLimits}
            transactions={transactions}
            onBack={goToMain}
          />
        ) : selectedUser ? (
          <UserPage
            user={users.find((u) => u.id === selectedUser)}
            setUsers={setUsers}
            products={products}
            setSelectedUser={goToUser}
            creditLimits={creditLimits}
            showToast={showToast}
            setProducts={setProducts}
            onBack={goToMain}
          />
        ) : (
          <MainPage
            users={users}
            setUsers={setUsers}
            setSelectedUser={goToUser}
            creditLimits={creditLimits}
            onConfig={goToConfig}
            onStats={goToStats}
            products={initialProducts}
          />
        )}
        <Toast open={toast.open} message={toast.message} severity={toast.severity} onClose={() => setToast({ ...toast, open: false })} />
      </Box>
    </ThemeProvider>
  );
}
