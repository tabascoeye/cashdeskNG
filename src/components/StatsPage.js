import React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import Container from "@mui/material/Container";
import theme from "../theme";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CircleDollarSign,
  ReceiptText,
  ShoppingCart,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import ActivityHeatmap from "./ActivityHeatmap";
import { aggregateTransactionsByDay } from "./activityHeatmapUtils";

const DAY_MS = 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * DAY_MS;
const NINETY_DAYS_MS = 90 * DAY_MS;

const formatMoney = (value) => `${Number(value || 0).toFixed(2)} EUR`;

function getMedian(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
}

function StatCard({ icon, label, value, detail, color }) {
  return (
    <Box sx={{
      height: "100%",
      background: theme.surface,
      borderRadius: 2,
      borderBottom: `1px solid ${theme.border}`,
      boxShadow: 3,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      p: 3,
      minHeight: 150,
    }}>
      <Box sx={{ mb: 1 }}>{icon}</Box>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#c0caf5", textAlign: "center" }}>
        {label}
      </Typography>
      <Typography variant="h5" sx={{ fontWeight: 700, color: color || theme.primary, mt: 1, textAlign: "center" }}>
        {value}
      </Typography>
      {detail && (
        <Typography variant="body2" sx={{ color: theme.textMuted, mt: 0.5, textAlign: "center" }}>
          {detail}
        </Typography>
      )}
    </Box>
  );
}

function ProductCard({ product, count }) {
  return (
    <Box sx={{
      height: "100%",
      background: theme.surface,
      borderRadius: 2,
      borderBottom: `1px solid ${theme.border}`,
      boxShadow: 2,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      p: 2,
      minHeight: 145,
    }}>
      {product?.image ? (
        <img src={product.image} alt={product.name} style={{ width: 48, height: 48, objectFit: "contain", marginBottom: 4, borderRadius: 8 }} />
      ) : (
        <Box sx={{ width: 48, height: 48, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 1, borderRadius: 2, bgcolor: theme.button?.placeholderBg || "#25293c" }}>
          <ShoppingCart size={28} color="#888" />
        </Box>
      )}
      <Typography variant="body1" sx={{ fontWeight: 600, textAlign: "center", mb: 1 }}>
        {product?.name || "N/A"}
      </Typography>
      <Typography variant="h6" sx={{ color: theme.primary, fontWeight: 700 }}>
        {count || ""}
      </Typography>
    </Box>
  );
}

function TopProductsSection({ title, items }) {
  const filled = [...items];
  while (filled.length < 5) filled.push(null);

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: theme.text }}>{title}</Typography>
      <Grid container spacing={2}>
        {filled.map((item, idx) => (
          <Grid item xs={12} sm={6} md={2.4} key={item ? `product-${item.product?.id || idx}` : `empty-${idx}`}>
            <ProductCard
              product={item?.product || null}
              count={item?.count || null}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

function AttentionList({ title, users, emptyText }) {
  return (
    <Box sx={{ background: theme.surface, borderRadius: 2, p: 2.5, height: "100%", boxShadow: 2 }}>
      <Typography variant="h6" sx={{ fontWeight: 700, color: theme.text, mb: 1.5 }}>
        {title}
      </Typography>
      {users.length === 0 ? (
        <Typography variant="body2" sx={{ color: theme.textMuted }}>{emptyText}</Typography>
      ) : (
        users.slice(0, 8).map((user) => (
          <Box key={user.id} sx={{ display: "flex", justifyContent: "space-between", gap: 2, py: 0.75, borderBottom: `1px solid ${theme.border}` }}>
            <Typography variant="body2" sx={{ color: theme.text, overflow: "hidden", textOverflow: "ellipsis" }}>
              {user.username || "(empty name)"}
            </Typography>
            <Typography variant="body2" sx={{ color: user.credit < 0 ? theme.error : theme.success, whiteSpace: "nowrap", fontWeight: 700 }}>
              {formatMoney(user.credit)}
            </Typography>
          </Box>
        ))
      )}
    </Box>
  );
}

function GenericStats({ stats }) {
  return (
    <Box sx={{
      display: "flex",
      flexWrap: "wrap",
      gap: 2,
      justifyContent: "center",
      color: theme.textMuted,
      fontSize: 13,
      mt: 1,
      mb: 2,
    }}>
      {stats.map((stat) => (
        <Typography key={stat.label} variant="caption" sx={{ color: theme.textMuted }}>
          {stat.label}: <Box component="span" sx={{ color: theme.text, fontWeight: 700 }}>{stat.value}</Box>
        </Typography>
      ))}
    </Box>
  );
}

export default function StatsPage({ users = [], products = [], creditLimits = {}, transactions = [], onBack }) {
  const now = new Date();
  const isLast30Days = (ts) => (now - new Date(ts)) <= THIRTY_DAYS_MS;
  const isInactive90 = (ts) => !ts || (now - new Date(ts)) > NINETY_DAYS_MS;

  const numUsers = users.length;
  const numProducts = products.length;
  const numDrinks = products.filter((p) => p.category === "drinks").length;
  const numSnacks = products.filter((p) => p.category === "snacks").length;
  const totalCredit = users.reduce((sum, u) => sum + (u.credit || 0), 0);
  const medianCredit = getMedian(users.map((u) => u.credit ?? 0));
  const positiveCredit = users.reduce((sum, u) => sum + Math.max(0, u.credit || 0), 0);
  const outstandingDebt = users.reduce((sum, u) => sum + Math.abs(Math.min(0, u.credit || 0)), 0);
  const nearLimitThreshold = (creditLimits.min ?? -50) + 10;
  const nearLimitUsers = users
    .filter((u) => (u.credit ?? 0) <= nearLimitThreshold)
    .sort((a, b) => (a.credit ?? 0) - (b.credit ?? 0));
  const inactiveDebtUsers = users
    .filter((u) => (u.credit ?? 0) < 0 && isInactive90(u.lastActivity))
    .sort((a, b) => (a.credit ?? 0) - (b.credit ?? 0));

  const tx30 = transactions.filter((t) => isLast30Days(t.timestamp));
  const purchases30 = tx30.filter((t) => t.type === "purchase");
  const topups30 = tx30.filter((t) => t.type === "topup");
  const removals30 = tx30.filter((t) => t.type === "remove");
  const purchaseValue30 = purchases30.reduce((sum, t) => sum + Math.abs(t.creditDelta || 0), 0);
  const topupValue30 = topups30.reduce((sum, t) => sum + (t.creditDelta || 0), 0);
  const manualRemovalValue30 = removals30.reduce((sum, t) => sum + Math.abs(t.creditDelta || 0), 0);
  const netChange30 = topupValue30 - purchaseValue30 - manualRemovalValue30;
  const activeBuyers30 = new Set(purchases30.map((t) => t.userid).filter(Boolean)).size;
  const dailyActivity = aggregateTransactionsByDay(transactions);
  const genericStats = [
    { label: "Total users", value: numUsers },
    { label: "Total products", value: `${numProducts} (${numDrinks} drinks, ${numSnacks} snacks)` },
    { label: "Total transactions", value: transactions.length },
  ];

  function getTopProductsByCount(category, last30Days = false, topN = 5) {
    const byProduct = {};
    transactions
      .filter((t) => t.type === "purchase" && (!last30Days || isLast30Days(t.timestamp)))
      .forEach((t) => {
        const prod = products.find((p) => p.id === t.productId);
        if (!prod || prod.category !== category) return;
        byProduct[t.productId] = (byProduct[t.productId] || 0) + 1;
      });
    return Object.entries(byProduct)
      .sort((a, b) => b[1] - a[1])
      .slice(0, topN)
      .map(([pid, count]) => ({ product: products.find((p) => p.id === Number(pid)), count }));
  }

  return (
    <Box sx={{ minHeight: "100vh", background: theme.background, color: theme.text, p: 3 }}>
      <Container maxWidth="xl">
        <Box sx={{ display: "flex", alignItems: "center", mb: 2, gap: 2, flexWrap: "wrap" }}>
          <IconButton onClick={onBack} sx={{ mr: 1 }}>
            <ArrowLeft size={24} />
          </IconButton>
          <Typography variant="h6" sx={{ fontWeight: 700, color: "primary.main", flex: 1 }}>
            Dashboard Statistics
          </Typography>
        </Box>
        <Divider sx={{ mb: 4, bgcolor: theme.surface2 }} />
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard icon={<Wallet size={48} color={totalCredit >= 0 ? theme.success : theme.error} />} label="Net Balance" value={formatMoney(totalCredit)} color={totalCredit >= 0 ? theme.success : theme.error} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard icon={<TrendingUp size={48} color={theme.success} />} label="User Credit" value={formatMoney(positiveCredit)} detail="prepaid balance" color={theme.success} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard icon={<TrendingDown size={48} color={theme.error} />} label="User Debt" value={formatMoney(outstandingDebt)} detail={`${users.filter((u) => (u.credit ?? 0) < 0).length} users below zero`} color={theme.error} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard icon={<CircleDollarSign size={48} color={medianCredit >= 0 ? theme.success : theme.error} />} label="Median Credit" value={formatMoney(medianCredit)} detail="typical user balance" color={medianCredit >= 0 ? theme.success : theme.error} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard icon={<AlertTriangle size={48} color={nearLimitUsers.length ? theme.warning : theme.success} />} label="Near Limit" value={nearLimitUsers.length} detail={`<= ${formatMoney(nearLimitThreshold)}`} color={nearLimitUsers.length ? theme.warning : theme.success} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard icon={<ShoppingCart size={48} color="#9ece6a" />} label="Purchases 30d" value={formatMoney(purchaseValue30)} detail={`${purchases30.length} purchases`} color="#9ece6a" />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard icon={<CircleDollarSign size={48} color={theme.success} />} label="Topups 30d" value={formatMoney(topupValue30)} detail={`${topups30.length} topups`} color={theme.success} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard icon={<Users size={48} color={theme.primary} />} label="Active Buyers 30d" value={activeBuyers30} detail={`${tx30.length} total tx`} />
          </Grid>
        </Grid>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={4}>
            <StatCard icon={<Activity size={44} color={netChange30 >= 0 ? theme.success : theme.error} />} label="Net Change 30d" value={formatMoney(netChange30)} detail="topups - purchases - removals" color={netChange30 >= 0 ? theme.success : theme.error} />
          </Grid>
          <Grid item xs={12} md={4}>
            <StatCard icon={<ReceiptText size={44} color={manualRemovalValue30 ? theme.warning : theme.success} />} label="Manual Removals 30d" value={formatMoney(manualRemovalValue30)} detail={`${removals30.length} corrections/removals`} color={manualRemovalValue30 ? theme.warning : theme.success} />
          </Grid>
          <Grid item xs={12} md={4}>
            <StatCard icon={<AlertTriangle size={44} color={inactiveDebtUsers.length ? theme.warning : theme.success} />} label="Inactive Debt" value={inactiveDebtUsers.length} detail={`90d inactive, total ${formatMoney(inactiveDebtUsers.reduce((sum, u) => sum + Math.abs(u.credit || 0), 0))}`} color={inactiveDebtUsers.length ? theme.warning : theme.success} />
          </Grid>
        </Grid>

        <Box sx={{ display: "flex", justifyContent: "center", overflow: "auto", mb: 4 }}>
          <ActivityHeatmap data={dailyActivity} />
        </Box>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <AttentionList title="Inactive Debt" users={inactiveDebtUsers} emptyText="No inactive debt users." />
          </Grid>
          <Grid item xs={12} md={6}>
            <AttentionList title="Near Credit Limit" users={nearLimitUsers} emptyText="No users near the configured limit." />
          </Grid>
        </Grid>

        <Divider sx={{ mb: 4, bgcolor: theme.surface2 }} />
        <TopProductsSection title="Top Drinks (30d)" items={getTopProductsByCount("drinks", true)} />
        <TopProductsSection title="Top Snacks (30d)" items={getTopProductsByCount("snacks", true)} />
        <Divider sx={{ mb: 4, bgcolor: theme.surface2 }} />
        <TopProductsSection title="Top 5 Drinks (All time)" items={getTopProductsByCount("drinks", false)} />
        <TopProductsSection title="Top 5 Snacks (All time)" items={getTopProductsByCount("snacks", false)} />
        <Divider sx={{ mb: 2, bgcolor: theme.surface2 }} />
        <GenericStats stats={genericStats} />
      </Container>
    </Box>
  );
}
