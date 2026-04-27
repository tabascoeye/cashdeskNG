import React from "react";
/** Material UI imports */
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import Container from "@mui/material/Container";
/** Theme */
import theme from "../theme";
/** Icons from lucide (https://lucide.dev/) */
import { Users, ShoppingCart, CircleDollarSign, TrendingUp, TrendingDown, ArrowLeft } from 'lucide-react';
/** Activity/Heat map for one year of activity (transactions) */
import ActivityHeatmap from "./ActivityHeatmap";
import { aggregateTransactionsByDay } from "./activityHeatmapUtils";


/******************************************************************************************/
/***** Function to create the Stats page ********/
export default function StatsPage({ users = [], products = [], creditLimits = {}, transactions = [], onBack }) {
  const numUsers = users.length;
  const numProducts = products.length;
  const totalCredit = users.reduce((sum, u) => sum + (u.credit || 0), 0);
  const avgCredit = numUsers > 0 ? (totalCredit / numUsers) : 0;
  const minCredit = Math.min(...users.map(u => u.credit ?? 0));
  const maxCredit = Math.max(...users.map(u => u.credit ?? 0));
  const now = new Date();
  const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
  const isLast30Days = ts => (now - new Date(ts)) <= THIRTY_DAYS_MS;

  // Utility: get top N products by purchase count
  function getTopProducts(transactions, products, category, last30Days = false, topN = 5) {
    const filtered = transactions.filter(t => t.type === 'purchase' && (!last30Days || isLast30Days(t.timestamp)));
    const byProduct = {};
    filtered.forEach(t => {
      const prod = products.find(p => p.id === t.productId);
      if (!prod || prod.category !== category) return;
      byProduct[t.productId] = (byProduct[t.productId] || 0) + 1;
    });
    const sorted = Object.entries(byProduct)
      .sort((a, b) => b[1] - a[1])
      .slice(0, topN)
      .map(([pid, count]) => ({ product: products.find(p => p.id === Number(pid)), count }));
    return sorted;
  }

  // Utility: sum credit deltas for a type (or types)
  function sumCredit(transactions, types, last30Days = false) {
    return transactions.filter(t => types.includes(t.type) && (!last30Days || isLast30Days(t.timestamp)))
      .reduce((sum, t) => sum + (t.creditDelta || 0), 0);
  }

  // Top 5 products
  const topDrinks30 = getTopProducts(transactions, products, 'drinks', true, 5);
  const topSnacks30 = getTopProducts(transactions, products, 'snacks', true, 5);
  const topDrinksAll = getTopProducts(transactions, products, 'drinks', false, 5);
  const topSnacksAll = getTopProducts(transactions, products, 'snacks', false, 5);
  const creditIn30 = sumCredit(transactions, ['topup'], true);
  const creditOut30 = sumCredit(transactions, ['remove', 'purchase'], true); // this will be negative or zero
  const creditDelta30 = creditIn30 + creditOut30;

  // Users active in last 30 days
  const activeUsers30 = users.filter(u => u.lastActivity && isLast30Days(u.lastActivity)).length;

  // Prepare daily activity data for the heatmap
  const dailyActivity = aggregateTransactionsByDay(transactions);

  // A single instance of a stat card, to be rendered in the page multiple times
  function StatCard({ icon, label, value, usernames, color }) {
    return (
      <Box sx={{
        height: '100%',
        background: theme.surface,
        borderRadius: 2,
        borderBottom: `1px solid ${theme.border}`,
        boxShadow: 3,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
        transition: 'transform 0.2s ease-in-out',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 4
        }
      }}>
        {/* An icon representing the statistic */}
        <Box sx={{ mb: 1 }}>{icon}</Box>
        {/* The label of the statistic */}
        <Typography variant="h6" sx={{ fontWeight: 700, color: '#c0caf5' }}>{label}</Typography>
        {/* The value of the statistic */}
        <Typography variant="h5" sx={{ fontWeight: 600, color: color || theme.primary, mt: 1 }}>{value}</Typography>
        {/* The usernames of the users who have the minimum or maximum credit (for that specific stat only) */}
        {usernames && usernames.length > 0 && (
          <Typography variant="subtitle1" sx={{ fontStyle: 'italic', color: theme.textMuted, mt: 0.5, fontWeight: 500 }}>
            ({usernames.join(', ')})
          </Typography>
        )}
      </Box>
    );
  }
  
  // A single instance of a product card, to be rendered in the grid
  function ProductCard({ product, count }) {
    return (
      <Box sx={{
        height: '100%',
        background: theme.surface,
        borderRadius: 2,
        borderBottom: `1px solid ${theme.border}`,
        boxShadow: 2,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
        transition: 'transform 0.2s ease-in-out',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 4
        }
      }}>
        {/* Product image or placeholder */}
        {product?.image ? (
          <img src={product.image} alt={product.name} style={{ width: 48, height: 48, objectFit: 'contain', marginBottom: 4, borderRadius: 8 }} />
        ) : (
          <Box sx={{ width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 1, borderRadius: 2, bgcolor: theme.button?.placeholderBg || '#25293c' }}>
            <ShoppingCart size={28} color="#888" />
          </Box>
        )}
        {/* Product name */}
        <Typography variant="body1" sx={{ fontWeight: 600, textAlign: 'center', mb: 1 }}>{product?.name || 'N/A'}</Typography>
        {/* Purchase count */}
        <Typography variant="h6" sx={{ color: theme.primary, fontWeight: 700 }}>{count || ''}</Typography>
      </Box>
    );
  }

  // A section for top products category
  function TopProductsSection({ title, products }) {
    // Always show 5 slots
    const filled = [...products];
    while (filled.length < 5) filled.push(null);
    
    return (
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: theme.text }}>{title}</Typography>
        <Grid container spacing={2}>
          {filled.map((item, idx) => (
            <Grid item xs={12} sm={6} md={2.4} key={item ? `product-${item.product.id}` : `empty-${idx}`}>
              <ProductCard 
                product={item ? item.product : null} 
                count={item ? item.count : null} 
              />
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  /******************************************************************************************/
  /***** The Page itself ********/
  return (
    <Box sx={{ minHeight: '100vh', background: theme.background, color: theme.text, p: 3 }}>
      <Container maxWidth="xl">
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <IconButton onClick={onBack} sx={{ mr: 1 }}>
            <ArrowLeft size={24} />
          </IconButton>
          <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
            Dashboard Statistics
          </Typography>
        </Box>
        <Divider sx={{ mb: 4, bgcolor: theme.surface2 }} />
        
        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 6 }}>
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <StatCard icon={<Users size={48} color={theme.secondary} />} label="Users" value={numUsers} />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <StatCard icon={<Users size={48} color="#89b4fa" />} label="Users Active (30d)" value={activeUsers30} />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <StatCard icon={<ShoppingCart size={48} color="#9ece6a" />} label="Products" value={numProducts} />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <StatCard icon={<CircleDollarSign size={48} color="#f7768e" />} label="Total Credit" value={totalCredit.toFixed(2) + ' €'} color={totalCredit >= 0 ? '#a6e3a1' : '#f38ba8'} />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <StatCard icon={<TrendingUp size={48} color="#e0af68" />} label="Avg. Credit" value={avgCredit.toFixed(2) + ' €'} color={avgCredit >= 0 ? '#a6e3a1' : '#f38ba8'} />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <StatCard 
              icon={<TrendingDown size={48} color={theme.primary} />} 
              label="Min Credit" 
              value={minCredit.toFixed(2) + ' €'} 
              color={minCredit >= 0 ? theme.highlight : theme.error} 
              usernames={users.filter(u => (u.credit ?? 0) === minCredit).map(u => u.username)} 
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <StatCard 
              icon={<TrendingUp size={48} color={theme.secondary} />} 
              label="Max Credit" 
              value={maxCredit.toFixed(2) + ' €'} 
              color={maxCredit >= 0 ? theme.highlight : theme.error} 
              usernames={users.filter(u => (u.credit ?? 0) === maxCredit).map(u => u.username)} 
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <StatCard icon={<CircleDollarSign size={48} color="#a6e3a1" />} label="Credit In (30d)" value={creditIn30.toFixed(2) + ' €'} color={theme.success} />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <StatCard icon={<CircleDollarSign size={48} color="#f7768e" />} label="Credit Out (30d)" value={creditOut30.toFixed(2) + ' €'} color={theme.error} />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <StatCard icon={<CircleDollarSign size={48} color="#e0af68" />} label="Credit Delta (30d)" value={creditDelta30.toFixed(2) + ' €'} color="#e0af68" />
          </Grid>
        </Grid>
        
        {/* Activity Heatmap */}
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'center', 
          overflow: 'auto',
          mb: 4 
        }}>
          <ActivityHeatmap data={dailyActivity} />
        </Box>
        
        <Divider sx={{ mb: 4, bgcolor: theme.surface2 }} />
        
        {/* Top Products Sections */}
        <TopProductsSection title="Top 5 Drinks (30d)" products={topDrinks30} />
        <TopProductsSection title="Top 5 Snacks (30d)" products={topSnacks30} />
        <TopProductsSection title="Top 5 Drinks (All)" products={topDrinksAll} />
        <TopProductsSection title="Top 5 Snacks (All)" products={topSnacksAll} />
      </Container>
    </Box>
  );
}
