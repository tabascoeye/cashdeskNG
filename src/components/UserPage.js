import React, { useState, useRef, useEffect } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import { ArrowLeft, Pencil } from 'lucide-react';
import TextField from "@mui/material/TextField";
import Divider from "@mui/material/Divider";
import theme from "../theme";

const TOP_UP_SOUNDS = [
  { label: "139-item-catch.mp3", value: "/audio/top-up/139-item-catch.mp3" },
  { label: "mario-1up_eSTTTOB.mp3", value: "/audio/top-up/mario-1up_eSTTTOB.mp3" },
];
const REMOVE_SOUNDS = [
  { label: "and-its-gone.mp3", value: "/audio/remove/and-its-gone.mp3" },
  { label: "dry-fart.mp3", value: "/audio/remove/dry-fart.mp3" },
  { label: "erro.mp3", value: "/audio/remove/erro.mp3" },
  { label: "ka-ching.mp3", value: "/audio/remove/ka-ching.mp3" },
  { label: "meow.mp3", value: "/audio/remove/meow.mp3" },
  { label: "michael-jackson-hee-hee.mp3", value: "/audio/remove/michael-jackson-hee-hee.mp3" },
  { label: "nokia-ringtone-1994-youtubemp3free.mp3", value: "/audio/remove/nokia-ringtone-1994-youtubemp3free.mp3" },
  { label: "nom-nom-nom_gPJiWn4.mp3", value: "/audio/remove/nom-nom-nom_gPJiWn4.mp3" },
  { label: "t-mobile-sound-logo.mp3", value: "/audio/remove/t-mobile-sound-logo.mp3" },
  { label: "yoshi-tongue.mp3", value: "/audio/remove/yoshi-tongue.mp3" },
];
const ERROR_SOUNDS = [
  "/audio/error/erro.mp3",
  "/audio/error/ich_hab_ganis_gemakt.mp3",
  "/audio/error/kann-es-sein-das-du-dumm-bist-oder-so-was.mp3",
  "/audio/error/little-britain-usa-computer-sagt-nein-mp3cut.mp3"
];

const amounts = [0.5, 1, 2, 5, 10, 20];

export default function UserPage({ user, setUsers, setSelectedUser, creditLimits, showToast, products = [], setProducts }) {
  const [editingFields, setEditingFields] = useState(false);
  const [editName, setEditName] = useState(user.username);
  const [editAvatar, setEditAvatar] = useState(user.avatarUrl || "");
  const [editTopUpSound, setEditTopUpSound] = useState(user.topUpSound || TOP_UP_SOUNDS[0].value);
  const [editRemoveSound, setEditRemoveSound] = useState(user.removeSound || REMOVE_SOUNDS[0].value);
  const [barcode, setBarcode] = useState("");
  const audioRef = useRef(null);
  const barcodeInputRef = useRef(null);

  useEffect(() => {
    // Focus hidden barcode input
    if (barcodeInputRef.current) barcodeInputRef.current.focus();
  }, []);

  const playSound = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    }
  };
  const updateCredit = (delta, action = "") => {
    const currentUser = user;
    const newCredit = currentUser.credit + delta;
    if (newCredit < creditLimits.min || newCredit > creditLimits.max) {
      // Play random error sound
      const errSound = ERROR_SOUNDS[Math.floor(Math.random() * ERROR_SOUNDS.length)];
      if (audioRef.current) {
        audioRef.current.src = errSound;
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
     showToast("Credit limit reached!", "warning");
      return;
    }
   setUsers((users) =>
      users.map((u) =>
        u.id === user.id
          ? {
              ...u,
              credit: Math.max(
                creditLimits.min,
                Math.min(creditLimits.max, u.credit + delta)
              ),
              lastActivity: Date.now(),
            }
         : u
      )
    );
    if (action) showToast(action, "success");
    // Play top-up or remove sound
    const soundToPlay = delta > 0 ? (editTopUpSound || TOP_UP_SOUNDS[0].value) : (editRemoveSound || REMOVE_SOUNDS[0].value);
    if (audioRef.current) {
      audioRef.current.src = soundToPlay;
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    }
 };

  const handleProduct = (product) => {
    updateCredit(-product.price, `Purchased ${product.name}`);
  };

  const handleSaveName = () => {
    if (editName && editName !== user.username) {
      setUsers((users) =>
        users.map((u) =>
          u.id === user.id ? { ...u, username: editName } : u
        )
      );
      showToast("Username updated", "info");
    }
 };

  const handleSaveAvatar = () => {
    if (editAvatar.endsWith(".png") || editAvatar === "") {
      setUsers((users) =>
        users.map((u) =>
          u.id === user.id ? { ...u, avatarUrl: editAvatar } : u
        )
      );
      showToast("Avatar updated", "info");
    } else {
      showToast("Avatar must be a PNG URL", "warning");
    }
 };

  const handleSaveTopUpSound = (sound) => {
    setUsers((users) =>
      users.map((u) =>
        u.id === user.id ? { ...u, topUpSound: sound } : u
      )
    );
    showToast("Top-up sound updated", "info");
  };

  const handleSaveRemoveSound = (sound) => {
    setUsers((users) =>
      users.map((u) =>
        u.id === user.id ? { ...u, removeSound: sound } : u
      )
    );
    showToast("Remove sound updated", "info");
  };

  // Barcode scanner input logic
  const handleBarcodeInput = (e) => {
    // Remove leading delta (∆) if present for all checks
    const normalizedBarcode = barcode.startsWith('∆') ? barcode.slice(1) : barcode;
    if (e.key === "Enter" && normalizedBarcode.length > 0) {
      if (normalizedBarcode.toLowerCase() === "back") {
        setSelectedUser(null);
        setBarcode("");
        return;
      }
      const prod = products.find((p) => p.ean === normalizedBarcode);
      if (prod) {
        handleProduct(prod);
        setBarcode("");
      } else {
        showToast("No product with this EAN code", "warning");
        // Play random error sound
        const errSound = ERROR_SOUNDS[Math.floor(Math.random() * ERROR_SOUNDS.length)];
        if (audioRef.current) {
          audioRef.current.src = errSound;
          audioRef.current.currentTime = 0;
          audioRef.current.play();
        }
        setBarcode("");
      }
   } else if (/^[a-zA-Z0-9]$/.test(e.key)) {
      setBarcode((prev) => prev + e.key);
    } else if (e.key === "Backspace") {
      setBarcode((prev) => prev.slice(0, -1));
    }
 };

  return (
    <Box sx={{ p: 2 }}>
      <audio ref={audioRef} src={user.soundUrl || "/kaching.mp3"} preload="auto" />
      <input
        ref={barcodeInputRef}
       style={{ position: "absolute", opacity: 0, pointerEvents: "none" }}
       tabIndex={-1}
       value={barcode}
       onKeyDown={handleBarcodeInput}
       onChange={() => {}}
       aria-label="barcode-input"
      />
      <IconButton onClick={() => setSelectedUser(null)}>
        <ArrowLeft />
        </IconButton>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
            <TextField
              label="Username"
              value={editName}
         onChange={(e) => setEditName(e.target.value)}
         onBlur={handleSaveName}
         onKeyDown={(e) => {
            if (e.key === "Enter") handleSaveName();
          }}
         sx={{ width: 180 }}
            />
            <TextField
          label="Avatar PNG URL"
              value={editAvatar}
         onChange={(e) => setEditAvatar(e.target.value)}
         onBlur={handleSaveAvatar}
         onKeyDown={(e) => {
            if (e.key === "Enter") handleSaveAvatar();
          }}
         sx={{ width: 220 }}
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
         sx={{ width: 220 }}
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
         sx={{ width: 220 }}
              SelectProps={{ native: true }}
            >
          {REMOVE_SOUNDS.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </TextField>
        <Typography
          variant="h5"
          sx={{
            color: user.credit < 0 ? theme.userCreditNegative : theme.userCreditPositive,
            fontWeight: 700,
          }}
       >
          {user.credit.toFixed(2)} €
        </Typography>
          </Box>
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
            <img src={prod.image} alt={prod.name} style={{ width: 64, height: 64, objectFit: 'contain', marginBottom: 8, borderRadius: 8 }} />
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
            <img src={prod.image} alt={prod.name} style={{ width: 64, height: 64, objectFit: 'contain', marginBottom: 8, borderRadius: 8 }} />
            {prod.name} <br />
            <span style={{ fontWeight: 400, fontSize: 18 }}>{prod.price.toFixed(2)}€</span>
          </Button>
        ))}
      </Box>
    </Box>
  );
}