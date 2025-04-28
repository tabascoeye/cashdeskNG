import React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import theme from "../theme";
import { Users, ShoppingCart, CircleDollarSign, TrendingUp, TrendingDown, ArrowLeft } from 'lucide-react';


export default function StatsPage({ users = [], products = [], creditLimits = {}, onBack }) {
  const numUsers = users.length;
  const numProducts = products.length;
  const totalCredit = users.reduce((sum, u) => sum + (u.credit || 0), 0);
  const avgCredit = numUsers > 0 ? (totalCredit / numUsers) : 0;
  const minCredit = Math.min(...users.map(u => u.credit ?? 0));
  const maxCredit = Math.max(...users.map(u => u.credit ?? 0));
  return (
    <Box sx={{ minHeight: '100vh', background: theme.background, color: theme.text, p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <IconButton onClick={onBack} sx={{ mr: 1 }}>
          <ArrowLeft size={24} />
        </IconButton>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
          Dashboard Statistics
        </Typography>
      </Box>
      <Divider sx={{ mb: 4, bgcolor: theme.surface2 }} />
      <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center', mb: 6 }}>
        <StatCard icon={<Users size={48} color={theme.secondary} />} label="Users" value={numUsers} />
        <StatCard icon={<ShoppingCart size={48} color="#9ece6a" />} label="Products" value={numProducts} />
        <StatCard icon={<CircleDollarSign size={48} color="#f7768e" />} label="Total Credit" value={totalCredit.toFixed(2) + ' €'} color={totalCredit >= 0 ? '#a6e3a1' : '#f38ba8'} />
        <StatCard icon={<TrendingUp size={48} color="#e0af68" />} label="Avg. Credit" value={avgCredit.toFixed(2) + ' €'} color={avgCredit >= 0 ? '#a6e3a1' : '#f38ba8'} />
        <StatCard icon={<TrendingDown size={48} color={theme.primary} />} label="Min Credit" value={minCredit.toFixed(2) + ' €'} color={minCredit >= 0 ? theme.highlight : theme.error} usernames={users.filter(u => (u.credit ?? 0) === minCredit).map(u => u.username)} />
        <StatCard icon={<TrendingUp size={48} color={theme.secondary} />} label="Max Credit" value={maxCredit.toFixed(2) + ' €'} color={maxCredit >= 0 ? theme.highlight : theme.error} usernames={users.filter(u => (u.credit ?? 0) === maxCredit).map(u => u.username)} />
      </Box>
      <Divider sx={{ mb: 4, bgcolor: theme.surface2 }} />
      
    </Box>
  );
}

function StatCard({ icon, label, value, usernames, color }) {
  return (
    <Box sx={{
      minWidth: 180,
      minHeight: 160,
      background: theme.surface,
      borderBottom: `1px solid ${theme.border}`,
      boxShadow: 3,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      p: 3,
      mb: 2
    }}>
      <Box sx={{ mb: 1 }}>{icon}</Box>
      <Typography variant="h6" sx={{ fontWeight: 700, color: '#c0caf5' }}>{label}</Typography>
      <Typography variant="h5" sx={{ fontWeight: 600, color: color || theme.primary, mt: 1 }}>{value}</Typography>
      {usernames && usernames.length > 0 && (
        <Typography variant="subtitle1" sx={{ fontStyle: 'italic', color: theme.textMuted, mt: 0.5, fontWeight: 500 }}>
          ({usernames.join(', ')})
        </Typography>
      )}
    </Box>
  );
}
