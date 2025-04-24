import React, { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";

export default function ConfigPage({ products, setProducts, onBack }) {
  const emptyProduct = { name: "", price: "", ean: "", category: "drinks", image: "" };
  const [newProduct, setNewProduct] = useState(emptyProduct);
  const [sortBy, setSortBy] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [editingId, setEditingId] = useState(null);

  const handleAddOrEdit = () => {
    if (!newProduct.name || !newProduct.price || !newProduct.ean) return;
    if (editingId) {
      setProducts((prev) => prev.map(p => p.id === editingId ? { ...newProduct, id: editingId, price: parseFloat(newProduct.price) } : p));
    } else {
      setProducts((prev) => [
        ...prev,
        { ...newProduct, id: Date.now(), price: parseFloat(newProduct.price) },
      ]);
    }
    setNewProduct(emptyProduct);
    setEditingId(null);
  };

  const handleRemove = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    if (editingId === id) {
      setNewProduct(emptyProduct);
      setEditingId(null);
    }
  };

  const handleRowClick = (prod) => {
    setNewProduct({
      name: prod.name,
      price: prod.price,
      ean: prod.ean,
      category: prod.category || 'drinks',
      image: prod.image || ''
    });
    setEditingId(prod.id);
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
        <Box sx={{ display: "flex", gap: 3, flexWrap: 'wrap', bgcolor: 'background.paper', p: 3, borderRadius: 2, boxShadow: 2, mb: 4 }}>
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
          <TextField
            select
            label="Category"
            value={newProduct.category}
            onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
            sx={{ width: 140 }}
            SelectProps={{ native: true }}
          >
            <option value="drinks">Drinks</option>
            <option value="snacks">Snacks</option>
          </TextField>
          <TextField
            label="Image URL"
            value={newProduct.image}
            onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
            sx={{ minWidth: 220 }}
            placeholder="/images/example.png or https://..."
          />
          <Button variant="contained" onClick={handleAddOrEdit} sx={{ height: 56, minWidth: 100, fontWeight: 600 }}>
            {editingId ? 'Edit' : 'Add'}
          </Button>
        </Box>
      </Box>
      <Box sx={{ borderRadius: 2, bgcolor: 'background.paper', p: 3, boxShadow: 2, maxWidth: 720, mx: 'auto' }}>
        <Box sx={{ display: 'flex', fontWeight: 700, color: 'text.secondary', mb: 2, pb: 2, borderBottom: '1px solid #313244', userSelect: 'none', gap: 3, minHeight: 48 }}>
          <Box sx={{ width: 48, textAlign: 'center' }}>Image</Box>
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
          <Box sx={{ width: 90, textAlign: 'center' }}>Category</Box>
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
          <Box key={prod.id} sx={{ display: 'flex', alignItems: 'center', gap: 3, py: 2, borderBottom: '1px solid #232634', '&:last-child': { borderBottom: 'none' }, minHeight: 56, cursor: 'pointer', background: editingId === prod.id ? 'rgba(100, 150, 255, 0.06)' : 'none', transition: 'background 0.2s' }} onClick={() => handleRowClick(prod)}>
            <Box sx={{ width: 48, textAlign: 'center' }}>
              {prod.image ? <img src={prod.image} alt={prod.name} style={{ width: 32, height: 32, objectFit: 'contain', borderRadius: 6 }} /> : null}
            </Box>
            <Box sx={{ flex: 2 }}>{prod.name}</Box>
            <Box sx={{ flex: 1, textAlign: 'right' }}>{prod.price?.toFixed(2)}</Box>
            <Box sx={{ flex: 2, textAlign: 'center', fontFamily: 'monospace', letterSpacing: 1 }}>{prod.ean}</Box>
            <Box sx={{ width: 90, textAlign: 'center' }}>{prod.category}</Box>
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
