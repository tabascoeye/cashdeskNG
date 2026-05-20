import React, { useState, useEffect, useCallback } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import MainPage from "./components/MainPage";
import UserPage from "./components/UserPage";
import ConfigPage from "./components/ConfigPage";
import StatsPage from "./components/StatsPage";
import Toast from "./components/Toast";
import api from "./services/api";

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
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [creditLimits, setCreditLimits] = useState({ min: -50, max: 150 });
  const [showConfig, setShowConfig] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [toast, setToast] = useState({ open: false, message: "", severity: "info" });
  const [loading, setLoading] = useState(true);

  const showToast = useCallback((message, severity = "info") => {
    setToast({ open: true, message, severity });
  }, []);

  // Fetch the complete SPA data model. UI speedups should not make this partial.
  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    try {
      const userResponse = await api.user.getAll();
      setUsers(userResponse.data);

      const productsResponse = await api.product.getAll();
      setProducts(productsResponse.data);
      
      const transactionsResponse = await api.transaction.getAll();
      setTransactions(transactionsResponse.data);
      
      const settingsResponse = await api.settings.get('credit_limits');
      if (settingsResponse.data && settingsResponse.data.credit_limits) {
        setCreditLimits(settingsResponse.data.credit_limits);
      }
    } catch (error) {
      console.error('Error fetching initial data:', error);
      showToast('Failed to load initial data from server', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const handleAddUser = async (newUserPayload) => {
    try {
      const response = await api.user.create(newUserPayload);
      setUsers((prevUsers) =>
        [...prevUsers, response.data].sort((a, b) => a.username.localeCompare(b.username))
      );
      showToast('User created', 'success');
    } catch (error) {
      console.error('Error creating user:', error);
      showToast(error.response?.data?.error || 'Failed to create user', 'error');
    }
  };


  const applyRouteFromPath = useCallback((path) => {
    if (path.startsWith('/user/')) {
      const userId = parseInt(path.split('/').pop(), 10);
      if (!Number.isNaN(userId)) {
        setSelectedUser(userId);
        setShowConfig(false);
        setShowStats(false);
        return;
      }
    }

    if (path === '/stats') {
      setShowStats(true);
      setShowConfig(false);
      setSelectedUser(null);
      return;
    }

    if (path === '/config') {
      setShowConfig(true);
      setShowStats(false);
      setSelectedUser(null);
      return;
    }

    setShowConfig(false);
    setShowStats(false);
    setSelectedUser(null);
  }, []);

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
    const onPopState = () => applyRouteFromPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    applyRouteFromPath(window.location.pathname);
    return () => window.removeEventListener('popstate', onPopState);
  }, [applyRouteFromPath]);


  const selectedUserData = selectedUser
    ? users.find((u) => u.id === selectedUser)
    : null;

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
        ) : selectedUser && selectedUserData ? (
          <UserPage
            user={selectedUserData}
            setUsers={setUsers}
            setTransactions={setTransactions}
            transactions={transactions}
            products={products}
            setSelectedUser={(userId) => {
              if (userId === null || typeof userId === 'undefined') {
                goToMain();
              } else {
                goToUser(userId);
              }
            }}
            creditLimits={creditLimits}
            showToast={showToast}
            setProducts={setProducts}
            onBack={goToMain}
          />
        ) : selectedUser && loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : selectedUser ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              User not found.
            </Typography>
            <Button variant="contained" onClick={goToMain}>Back</Button>
          </Box>
        ) : (
          <MainPage
            users={users}
            setSelectedUser={goToUser}
            onConfig={goToConfig}
            onStats={goToStats}
            loading={loading}
            onAddUser={handleAddUser}
          />
        )}
        <Toast open={toast.open} message={toast.message} severity={toast.severity} onClose={() => setToast({ ...toast, open: false })} />
      </Box>
    </ThemeProvider>
  );
}
