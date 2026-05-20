import React, { useState, useRef, useEffect, useMemo } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import { ArrowLeft, ShoppingCart } from 'lucide-react';
import TextField from "@mui/material/TextField";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";
import { styled } from '@mui/material/styles';
import LinearProgress from '@mui/material/LinearProgress';
import theme from "../theme";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Avatar from "@mui/material/Avatar";
import Settings from "@mui/icons-material/Settings";

import { TOP_UP_SOUNDS, REMOVE_SOUNDS, ERROR_SOUNDS } from "../sounds";
import api from "../services/api";

const amounts = [0.5, 1, 2, 5, 10, 20];
const lastTransactionCount = 5;

const formatMoney = (value) => {
  const amount = Number(value || 0);
  const sign = amount > 0 ? "+" : "";
  return `${sign}${amount.toFixed(2).replace(".", ",")}€`;
};

const formatTransactionDate = (timestamp) => {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("de-DE", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const getTransactionLabel = (transaction, productById) => {
  const product = productById.get(Number(transaction.productId));
  if (product?.name) return product.name;

  if (transaction.type === "topup") return "Top-up";
  if (transaction.type === "remove") return "Manual removal";
  if (transaction.type === "purchase") return "Purchase";
  return transaction.type || "Transaction";
};

// Styled component for the timer progress bar
const TimerProgress = styled(LinearProgress)(({ theme }) => ({
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  height: '3px',
  zIndex: theme.zIndex.appBar + 1,
  '& .MuiLinearProgress-bar': {
    transition: 'transform 0.1s linear',
  },
}));

export default function UserPage({ user, setUsers, setTransactions, transactions = [], setSelectedUser, creditLimits, showToast, products = [], setProducts }) {
  const [editingFields, setEditingFields] = useState(false);
  const [editName, setEditName] = useState(user.username);
  const [editAvatar, setEditAvatar] = useState(user.avatarUrl || "");
  const [editTopUpSound, setEditTopUpSound] = useState(user.topUpSound || TOP_UP_SOUNDS[0].value);
  const [editRemoveSound, setEditRemoveSound] = useState(user.removeSound || REMOVE_SOUNDS[0].value);
  const [barcode, setBarcode] = useState("");
  const [scanMode, setScanMode] = useState('off'); // 'off', 'entering', 'on'
  const audioRef = useRef(null);
  const inactivityTimerRef = useRef(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const TIMEOUT_DURATION = 30000; // 30 seconds
  const [timeLeft, setTimeLeft] = useState(TIMEOUT_DURATION);
  const lastActivityTime = useRef(Date.now());
  const animationFrameRef = useRef();
  const productById = useMemo(
    () => new Map(products.map((product) => [Number(product.id), product])),
    [products]
  );
  const recentTransactions = useMemo(
    () =>
      transactions
        .filter((transaction) => Number(transaction.userid) === Number(user.id))
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, lastTransactionCount),
    [transactions, user.id]
  );

  // Reset inactivity timer whenever there's user activity
  const resetInactivityTimer = () => {
    lastActivityTime.current = Date.now();
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }
    inactivityTimerRef.current = setTimeout(() => {
      // Navigate back to main page after 30 seconds of inactivity
      setSelectedUser(null);
    }, TIMEOUT_DURATION);
  };

  // Animation frame for smooth progress bar
  const updateTimer = () => {
    const elapsed = Date.now() - lastActivityTime.current;
    const remaining = Math.max(0, TIMEOUT_DURATION - elapsed);
    setTimeLeft(remaining);
    // Always schedule next frame so that if the timer hits 0 and then resets,
    // the progress bar resumes updating immediately on activity
    animationFrameRef.current = requestAnimationFrame(updateTimer);
  };

  useEffect(() => {
    // Start the animation
    animationFrameRef.current = requestAnimationFrame(updateTimer);
    
    // Cleanup
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  useEffect(() => {
    resetInactivityTimer();

    const handleUserActivity = () => resetInactivityTimer();
    const activityEvents = ['mousedown', 'touchstart', 'click', 'scroll'];
    activityEvents.forEach(event => {
      document.addEventListener(event, handleUserActivity);
    });

    const handleKeyDown = (e) => {
      resetInactivityTimer();
      // If focus is on an input, textarea, or contentEditable, only proceed if Alt key is pressed for starting scan mode.
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) {
        if (e.key !== "Alt" && scanMode === 'off') { // Allow Alt to initiate scanning even from inputs
          // For other keys, if not in scanning mode, let the input handle it.
          // If already in scanning mode ('entering' or 'on'), we want to capture those keys.
           if (scanMode !== 'entering' && scanMode !== 'on') return;
        }
      }
      if (settingsOpen && e.key !== "Escape") return; // Allow Escape to close settings dialog

      // State machine for barcode scanning

      // Handle direct '∆' input (e.g., from macOS interpreting Alt+K)
      if (e.key === '∆' && scanMode === 'off') {
        e.preventDefault();
        
        setScanMode('on');
        setBarcode('');
        if (e.target && typeof e.target.blur === 'function') {
          e.target.blur();
        }
        return; // Directly enter 'on' mode, skip 'Alt' key check below
      }

      if (e.key === "Alt") {
        e.preventDefault();
        
        setScanMode("entering");
        setBarcode(""); // Clear barcode when Alt is pressed
        return;
      }

      if (scanMode === "entering") {
        
        if (e.key.toLowerCase() === 'k' || e.key === '∆') { // Accept 'k' or '∆' to transition to 'on'
          e.preventDefault();
          const triggerKey = e.key.toLowerCase() === 'k' ? 'k' : '∆';
          
          setScanMode("on");
          setBarcode(""); // Clear barcode again, just in case
          if (e.target && typeof e.target.blur === 'function') {
            e.target.blur();
          }
        } else if (e.key !== "Alt") { // Any other key pressed while waiting for 'k'/'∆' (and not another Alt press)
          
          setScanMode("off");
          // Do not return, allow other global key handlers if any, though unlikely here
        }
        return; // Consume the key event if we were in 'entering' mode
      }

      if (scanMode === "on") {
        
        e.preventDefault(); // Prevent default for all keys while actively scanning

        if (e.key === "Enter") {
          
          if (barcode.length > 0) {
            if (barcode.toLowerCase() === "back") {
              setSelectedUser(null);
            } else {
              const prod = products.find(p =>
                (typeof p.ean === 'string' && p.ean === barcode) ||
                (Array.isArray(p.ean) && p.ean.includes(barcode))
              );
              if (prod) {
                handleProduct(prod);
              } else {
                showToast("No product with this EAN code", "warning");
                const errSound = ERROR_SOUNDS[Math.floor(Math.random() * ERROR_SOUNDS.length)];
                if (audioRef.current) {
                  audioRef.current.src = errSound;
                  audioRef.current.currentTime = 0;
                  audioRef.current.play();
                }
              }
            }
          }
          setScanMode("off");
          setBarcode("");
          
        } else if (e.key === "Escape") {
          
          setScanMode("off");
          setBarcode("");
        } else if (/^[a-zA-Z0-9]$/.test(e.key)) { // Accumulate alphanumeric chars
          const newBarcode = barcode + e.key;
          
          if (newBarcode.length > 100) {
            showToast("Barcode too long. Cleared.", "warning");
            setBarcode("");
            setScanMode("off"); // Reset mode if barcode gets too long
            
          } else {
            setBarcode(newBarcode);
          }
        } else {
          // Potentially ignore other keys like Shift, Control or non-alphanumeric
          // Or, if the old app included them (e.key.toLowerCase() !== "shift"), adjust the regex above.
          // For now, only strict alphanumeric for typical EANs.
        }
        return; // Crucial: if in 'on' mode, no other general key logic should run after this point
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
      activityEvents.forEach(event => {
        document.removeEventListener(event, handleUserActivity);
      });
      document.removeEventListener("keydown", handleKeyDown);
      // No altKTimerRef to clear anymore
    };
  }, [setSelectedUser, products, barcode, showToast, settingsOpen, scanMode]); // Added scanMode to dependencies

  const playSound = () => {
    const selectedSound = TOP_UP_SOUNDS.find(s => s.value === user.topUpSound) || REMOVE_SOUNDS.find(s => s.value === user.removeSound);
    if (audioRef.current) {
      audioRef.current.src = selectedSound.value;
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    }
  };
  const updateCredit = async (delta, action = "", opts = {}) => {
    resetInactivityTimer();
    const currentUser = user;
    const newCredit = currentUser.credit + delta;
    
    if (newCredit < creditLimits.min || newCredit > creditLimits.max) {
      const errSound = ERROR_SOUNDS[Math.floor(Math.random() * ERROR_SOUNDS.length)];
      if (audioRef.current) {
        audioRef.current.src = errSound;
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
      showToast("Credit limit reached!", "warning");
      return;
    }
    
    try {
      const { productId = null, type = null } = opts;
      const transactionType = type || (delta > 0 ? "topup" : "remove");
      
      const response = await api.user.updateCredit(user.id, {
        creditDelta: delta,
        type: transactionType,
        productId: typeof productId !== "undefined" ? productId : null
      });
      
      setUsers((users) =>
        users.map((u) =>
          u.id === user.id ? { ...u, ...response.data.user } : u
        )
      );

      if (response.data.transaction) {
        setTransactions((transactions) => [response.data.transaction, ...transactions]);
      }
      
      if (action) showToast(action, "success");
      
      const soundToPlay = delta > 0 ? (editTopUpSound || TOP_UP_SOUNDS[0].value) : (editRemoveSound || REMOVE_SOUNDS[0].value);
      if (audioRef.current) {
        audioRef.current.src = soundToPlay;
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
    } catch (error) {
      console.error('Error updating credit:', error);
      showToast("Failed to update credit", "error");
    }
  };


  const handleProduct = (product) => {
    resetInactivityTimer();
    updateCredit(-product.price, `Purchased ${product.name}`, { productId: product.id, type: "purchase" });
  };


  const handleSaveName = async () => {
    resetInactivityTimer();
    if (editName && editName !== user.username) {
      try {
        const response = await api.user.update(user.id, { username: editName });
        const updatedUsername = response.data.username || editName.trim();
        setUsers((users) =>
          users.map((u) =>
            u.id === user.id ? { ...u, username: updatedUsername } : u
          )
        );
        setEditName(updatedUsername);
        showToast("Username updated", "info");
      } catch (error) {
        console.error('Error updating username:', error);
        showToast(error.response?.data?.error || "Failed to update username", "error");
      }
    }
  };

  const handleSaveAvatar = async () => {
    resetInactivityTimer();
    if (editAvatar.endsWith(".png") || editAvatar === "") {
      try {
        const response = await api.user.update(user.id, { avatarUrl: editAvatar });
        setUsers((users) =>
          users.map((u) =>
            u.id === user.id ? { ...u, avatarUrl: editAvatar } : u
          )
        );
        showToast("Avatar updated", "info");
      } catch (error) {
        console.error('Error updating avatar:', error);
        showToast("Failed to update avatar", "error");
      }
    } else {
      showToast("Avatar must be a PNG URL", "warning");
    }
  };

  const handleSaveTopUpSound = async (sound) => {
    resetInactivityTimer();
    try {
      const response = await api.user.update(user.id, { topUpSound: sound });
      setUsers((users) =>
        users.map((u) =>
          u.id === user.id ? { ...u, topUpSound: sound } : u
        )
      );
      setEditTopUpSound(sound);
      showToast("Top-up sound updated", "info");
    } catch (error) {
      console.error('Error updating top-up sound:', error);
      showToast("Failed to update top-up sound", "error");
    }
  };

  const handleSaveRemoveSound = async (sound) => {
    resetInactivityTimer();
    try {
      const response = await api.user.update(user.id, { removeSound: sound });
      setUsers((users) =>
        users.map((u) =>
          u.id === user.id ? { ...u, removeSound: sound } : u
        )
      );
      setEditRemoveSound(sound);
      showToast("Remove sound updated", "info");
    } catch (error) {
      console.error('Error updating remove sound:', error);
      showToast("Failed to update remove sound", "error");
    }
  };

  const renderLastTransactions = (compact = false) => (
    <Box
      sx={{
        width: compact ? 284 : "100%",
        maxWidth: "100%",
        px: compact ? 1 : 0,
        py: compact ? 0 : 1,
        overflow: "hidden",
      }}
    >
      <Typography
        sx={{
          color: "#fff",
          fontWeight: 700,
          fontSize: compact ? 14 : 18,
          lineHeight: 1.25,
          mb: compact ? 1.5 : 1.5,
        }}
      >
        Last Transactions
      </Typography>
      {recentTransactions.length === 0 ? (
        <Typography sx={{ color: "rgba(255,255,255,0.72)", fontSize: compact ? 14 : 16 }}>
          No transactions yet.
        </Typography>
      ) : (
        recentTransactions.map((transaction) => (
          <Box key={transaction.transactionId} sx={{ mb: compact ? 1.4 : 1.75 }}>
            <Typography
              sx={{
                color: Number(transaction.creditDelta) < 0 ? "#ff1f1f" : theme.userCreditPositive,
                fontSize: compact ? 18 : 22,
                lineHeight: 1.1,
                wordBreak: "break-word",
              }}
            >
              {formatMoney(transaction.creditDelta)}
              <Box component="span" sx={{ color: "#fff", ml: 0.75 }}>
                ({getTransactionLabel(transaction, productById)})
              </Box>
            </Typography>
            <Typography sx={{ color: "rgba(255,255,255,0.72)", fontSize: compact ? 15 : 17, lineHeight: 1.2 }}>
              {formatTransactionDate(transaction.timestamp)}
            </Typography>
          </Box>
        ))
      )}
    </Box>
  );

  return (
    <Box>
      <TimerProgress 
        variant="determinate" 
        value={(timeLeft / TIMEOUT_DURATION) * 100} 
      />
      <Box sx={{ p: 2, pt: 3 }}>
        <audio ref={audioRef} src={user.soundUrl || "/kaching.mp3"} preload="auto" />
        <Box
          sx={{
            position: "relative",
            minHeight: { xs: "auto", lg: 350 },
            mb: 2.5,
            pt: { xs: 5, lg: 7 },
          }}
        >
          <IconButton onClick={() => setSelectedUser(null)} sx={{ position: "absolute", top: 0, left: 0 }}>
            <ArrowLeft size={24} />
          </IconButton>
          <IconButton onClick={() => setSettingsOpen(true)} sx={{ position: "absolute", top: 0, right: 0 }}>
            <Settings />
          </IconButton>
          <Box sx={{ display: { xs: "none", lg: "block" }, position: "absolute", top: 0, left: 96 }}>
            {renderLastTransactions(true)}
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mx: "auto" }}>
            <Avatar
              src={user.avatarUrl}
              alt={user.username}
              sx={{ width: 80, height: 80, border: '3px solid', borderColor: 'primary.main', mb: 2 }}
            />
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main', textAlign: 'center' }}>
              {user.username}
            </Typography>
            <Typography variant="body2" sx={{ color: theme.textMuted, mt: 0.5, textAlign: 'center' }}>
              ID {user.id}
            </Typography>
            <Typography
              variant="h3"
              sx={{
                color: user.credit < 0 ? theme.userCreditNegative : theme.userCreditPositive,
                fontWeight: 800,
                mt: 1,
                textAlign: 'center',
              }}
            >
              {user.credit.toFixed(2)} €
            </Typography>
          </Box>
          <Box sx={{ display: { xs: "block", lg: "none" }, mt: 3 }}>
            {renderLastTransactions(false)}
          </Box>
        </Box>
      <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)}>
        <DialogTitle>User Settings</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 350 }}>
          <Box sx={{ pt: 1 }} />
          <TextField
            label="Username"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={handleSaveName}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveName();
            }}
            sx={{ width: '100%' }}
          />
          <TextField
            label="Avatar PNG URL"
            value={editAvatar}
            onChange={(e) => setEditAvatar(e.target.value)}
            onBlur={handleSaveAvatar}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveAvatar();
            }}
            sx={{ width: '100%' }}
            placeholder="https://.../avatar.png"
          />
          <TextField
            select
            label="Top-up Sound"
            value={editTopUpSound}
            onChange={e => {
              setEditTopUpSound(e.target.value);
              handleSaveTopUpSound(e.target.value);
              setTimeout(() => {
                if (audioRef.current) {
                  audioRef.current.src = e.target.value;
                  audioRef.current.currentTime = 0;
                  audioRef.current.play();
                }
              }, 100);
            }}
            sx={{ width: '100%' }}
            SelectProps={{ native: true }}
          >
            {TOP_UP_SOUNDS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </TextField>
          <TextField
            select
            label="Remove Sound"
            value={editRemoveSound}
            onChange={e => {
              setEditRemoveSound(e.target.value);
              handleSaveRemoveSound(e.target.value);
              setTimeout(() => {
                if (audioRef.current) {
                  audioRef.current.src = e.target.value;
                  audioRef.current.currentTime = 0;
                  audioRef.current.play();
                }
              }, 100);
            }}
            sx={{ width: '100%' }}
            SelectProps={{ native: true }}
          >
            {REMOVE_SOUNDS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSettingsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
      <Divider sx={{ mb: 4, bgcolor: '#414868' }} />
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 2, justifyContent: 'center' }}>
        {amounts.map((amt) => (
          <Button
            key={amt}
            variant="contained"
            color="success"
            sx={{ minWidth: 110, minHeight: 56, fontSize: 24, fontWeight: 600, flex: "1 0 110px" }}
            onClick={() => updateCredit(amt)}
          >
            +{amt < 1 ? `${(amt * 100).toFixed(0)}¢` : `${amt}€`}
          </Button>
        ))}
      </Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 2, justifyContent: 'center' }}>
        {amounts.map((amt) => (
          <Button
            key={-amt}
            variant="contained"
            color="error"
            sx={{ minWidth: 110, minHeight: 56, fontSize: 24, fontWeight: 600, flex: "1 0 110px" }}
            onClick={() => updateCredit(-amt)}
          >
            -{amt < 1 ? `${(amt * 100).toFixed(0)}¢` : `${amt}€`}
          </Button>
        ))}
      </Box>
      <Divider sx={{ mb: 4, bgcolor: '#414868' }} />
      <Typography variant="subtitle1" sx={{ mb: 1 }}>
        Drinks
      </Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 2, justifyContent: 'center' }}>
        {products.filter(p => p.category === 'drinks').map((prod) => (
          <Button
            key={prod.id}
            variant="outlined"
            color="secondary"
            sx={{
              minWidth: 160,
              minHeight: 160,
              flex: "1 0 180px",
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              p: 2,
              m: 1,
              fontSize: 20,
              fontWeight: 600,
              borderRadius: theme.button.outlinedRadius,
              boxShadow: theme.button.outlinedShadow,
              backgroundColor: theme.button.outlinedBg,
              color: theme.button.outlinedText,
              border: theme.button.outlinedBorder,
              '&:hover': {
                backgroundColor: theme.button.outlinedHoverBg,
                border: theme.button.outlinedHoverBorder === 'none' ? 'none' : undefined,
                borderColor: theme.button.outlinedHoverBorder === 'none' ? 'none' : theme.button.outlinedHoverBorder,
                color: theme.button.outlinedText,
              }
            }}
            onClick={() => handleProduct(prod)}
          >
            {prod.image ? (
              <img src={prod.image} style={{ width: 64, height: 64, objectFit: 'contain', marginBottom: 8, borderRadius: 8 }} />
            ) : (
              <Box sx={{ width: 64, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 1, borderRadius: 2, bgcolor: theme.button.placeholderBg || '#25293c' }}>
                <ShoppingCart size={32} color="#888" />
              </Box>
            )}
            {prod.name} <br />
            <span style={{ fontWeight: 400, fontSize: 18 }}>{prod.price.toFixed(2)}€</span>
          </Button>
        ))}
      </Box>
      <Divider sx={{ mb: 4, bgcolor: '#414868' }} />
      <Typography variant="subtitle1" sx={{ mb: 1, mt: 3 }}>
        Snacks
      </Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 2, justifyContent: 'center' }}>
        {products.filter(p => p.category === 'snacks').map((prod) => (
          <Button
            key={prod.id}
            variant="outlined"
            color="secondary"
            sx={{
              minWidth: 160,
              minHeight: 160,
              flex: "1 0 180px",
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              p: 2,
              m: 1,
              fontSize: 20,
              fontWeight: 600,
              borderRadius: theme.button.outlinedRadius,
              boxShadow: theme.button.outlinedShadow,
              backgroundColor: theme.button.outlinedBg,
              color: theme.button.outlinedText,
              border: theme.button.outlinedBorder,
              '&:hover': {
                backgroundColor: theme.button.outlinedHoverBg,
                border: theme.button.outlinedHoverBorder === 'none' ? 'none' : undefined,
                borderColor: theme.button.outlinedHoverBorder === 'none' ? 'none' : theme.button.outlinedHoverBorder,
                color: theme.button.outlinedText,
              }
            }}
            onClick={() => handleProduct(prod)}
          >
            {prod.image ? (
              <img src={prod.image} alt={prod.name} style={{ width: 64, height: 64, objectFit: 'contain', marginBottom: 8, borderRadius: 8 }} />
            ) : (
              <Box sx={{ width: 64, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 1, borderRadius: 2, bgcolor: theme.button.placeholderBg || '#25293c' }}>
                <ShoppingCart size={32} color="#888" />
              </Box>
            )}
            {prod.name} <br />
            <span style={{ fontWeight: 400, fontSize: 18 }}>{prod.price.toFixed(2)}€</span>
          </Button>
        ))}
      </Box>
      </Box>
    </Box>
  );
}
