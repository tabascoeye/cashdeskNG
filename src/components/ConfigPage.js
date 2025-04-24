import React, { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";

export default function ConfigPage({ products, setProducts, onBack }) {
  const [newProduct, setNewProduct] = useState({ name: "", price: "", ean: "" });
  const [sortBy, setSortBy] = useState('name');
  const [sortDir, setSortDir] = useState('asc');

  const handleAdd = () => {
    if (!newProduct.name || !newProduct.price || !newProduct.ean) return;
    setProducts((prev) => [
      ...prev,
      { ...newProduct, id: Date.now(), price: parseFloat(newProduct.price) },
    ]);
    setNewProduct({ name: "", price: "", ean: "" });
  };

  const handleRemove = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <Box sx={{ p: 2 }}>
      <Button variant="outlined" onClick={onBack} sx={{ mb: 2 }}>
        Back
      </Button>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Product Configuration
      </Typography>
      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
        <Box sx={{ display: "flex", gap: 2, flexWrap: 'wrap', bgcolor: 'background.paper', p: 2, borderRadius: 2, boxShadow: 2 }}>
          <TextField
            label="Product Name"
            value={newProduct.name}
            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            sx={{ minWidth: 180 }}
          />
          <TextField
            label="Price (€)"
            type="number"
            value={newProduct.price}
            onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
            sx={{ width: 120 }}
          />
          <TextField
            label="EAN Code"
            value={newProduct.ean}
            onChange={(e) => setNewProduct({ ...newProduct, ean: e.target.value })}
            sx={{ minWidth: 180 }}
          />
          <Button variant="contained" onClick={handleAdd} sx={{ height: 56 }}>
            Add
          </Button>
        </Box>
      </Box>
      <Box sx={{ borderRadius: 2, bgcolor: 'background.paper', p: 2, boxShadow: 2, maxWidth: 600, mx: 'auto' }}>
        <Box sx={{ display: 'flex', fontWeight: 700, color: 'text.secondary', mb: 1, pb: 1, borderBottom: '1px solid #313244', userSelect: 'none' }}>
          <Box
            sx={{ flex: 2, cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            onClick={() => setSortBy('name') || setSortDir(sortBy === 'name' && sortDir === 'asc' ? 'desc' : 'asc')}
          >
            Name {sortBy === 'name' && (sortDir === 'asc' ? '▲' : '▼')}
          </Box>
          <Box
            sx={{ flex: 1, textAlign: 'right', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}
            onClick={() => setSortBy('price') || setSortDir(sortBy === 'price' && sortDir === 'asc' ? 'desc' : 'asc')}
          >
            Price (€) {sortBy === 'price' && (sortDir === 'asc' ? '▲' : '▼')}
          </Box>
          <Box
            sx={{ flex: 2, textAlign: 'center', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onClick={() => setSortBy('ean') || setSortDir(sortBy === 'ean' && sortDir === 'asc' ? 'desc' : 'asc')}
          >
            EAN {sortBy === 'ean' && (sortDir === 'asc' ? '▲' : '▼')}
          </Box>
          <Box sx={{ width: 40 }}></Box>
        </Box>
        {products.slice().sort((a, b) => {
          let valA = a[sortBy];
          let valB = b[sortBy];
          if (sortBy === 'price') {
            valA = parseFloat(valA);
            valB = parseFloat(valB);
          }
          if (valA === undefined) return 1;
          if (valB === undefined) return -1;
          if (valA < valB) return sortDir === 'asc' ? -1 : 1;
          if (valA > valB) return sortDir === 'asc' ? 1 : -1;
          return 0;
        }).map((prod) => (
          <Box key={prod.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1, borderBottom: '1px solid #232634', '&:last-child': { borderBottom: 'none' } }}>
            <Box sx={{ flex: 2 }}>{prod.name}</Box>
            <Box sx={{ flex: 1, textAlign: 'right' }}>{prod.price.toFixed(2)}</Box>
            <Box sx={{ flex: 2, textAlign: 'center', fontFamily: 'monospace', letterSpacing: 1 }}>{prod.ean}</Box>
            <Box sx={{ width: 40, textAlign: 'center' }}>
              <IconButton onClick={() => handleRemove(prod.id)} color="error" size="small" title="Delete">
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
