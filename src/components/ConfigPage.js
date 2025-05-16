import React, { useState, useMemo, useEffect } from "react";
/** Material UI imports */
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import DeleteIcon from "@mui/icons-material/Delete";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";
/** Theme */
import theme from "../theme";
/** Icons from lucide (https://lucide.dev/) */
import { ArrowLeft, Search } from 'lucide-react';
/** API Service */
import api from "../services/api";
import ProductForm from './ProductForm';

/******************************************************************************************/
/***** Function to create the Config page ********/ 
export default function ConfigPage({ products, setProducts, onBack, loading }) {
  const [sortBy, setSortBy] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [productToEdit, setProductToEdit] = useState(null);

  useEffect(() => {
    if (editingId) {
      const foundProduct = products.find(p => p.id === editingId);
      setProductToEdit(foundProduct);
    } else {
      setProductToEdit(null);
    }
  }, [editingId, products]);

  const handleAddOrEditProduct = async (productDataFromForm) => {
    try {
      if (editingId) {
        const response = await api.product.update(editingId, productDataFromForm);
        setProducts((prev) => prev.map(p => p.id === editingId ? response.data : p));
      } else {
        const response = await api.product.create(productDataFromForm);
        setProducts((prev) => [...prev, response.data]);
      }
      
      setEditingId(null);
      setProductToEdit(null);
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Failed to save product. Please try again.');
    }
  };

  const handleRemove = async (id) => {
    try {
      await api.product.delete(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      if (editingId === id) {
        setEditingId(null);
        setProductToEdit(null);
      }
    } catch (error) {
      console.error('Error removing product:', error);
      alert('Failed to remove product. Please try again.');
    }
  };

  const handleRowClick = (prod) => {
    setEditingId(prod.id);
  };

  const handleOuterClick = () => {
    if (editingId !== null) {
      // Potentially prompt user if they want to discard changes from ProductForm
      // For now, just clear edit mode. ProductForm itself doesn't clear on outer click.
      // setEditingId(null);
      // setProductToEdit(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setProductToEdit(null);
  };

  const displayedProducts = useMemo(() => {
    return products
      .filter(prod => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        const nameMatch = prod.name?.toLowerCase().includes(query);
        const eanMatch = Array.isArray(prod.ean) 
          ? prod.ean.some(e => e?.toLowerCase().includes(query))
          : prod.ean?.toLowerCase().includes(query);
        const categoryMatch = prod.category?.toLowerCase().includes(query);
        return nameMatch || eanMatch || categoryMatch;
      })
      .slice().sort((a, b) => {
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
          <Box sx={{ flex: 2, textAlign: 'center', fontFamily: 'monospace', letterSpacing: 1, whiteSpace: 'pre-line', wordBreak: 'break-all' }}>{
            Array.isArray(prod.ean)
              ? prod.ean.join('\n')
              : (typeof prod.ean === 'string' && prod.ean.includes(','))
                ? prod.ean.split(',').map(e => e.trim()).join('\n')
                : prod.ean
          }</Box>
          <Box sx={{ width: 90, textAlign: 'center' }}>{prod.category}</Box>
          <Box sx={{ width: 40, textAlign: 'center' }}>
            <IconButton onClick={e => { e.stopPropagation(); handleRemove(prod.id); }} color="error" size="small" title="Delete">
              <DeleteIcon />
            </IconButton>
          </Box>
        </Box>
      ));
  }, [products, searchQuery, sortBy, sortDir, editingId]);

  /******************************************************************************************/
  /***** The Page itself ********/
  return (
    <Box sx={{ p: 2 }} onClick={handleOuterClick}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <IconButton onClick={onBack} sx={{ mr: 1 }}>
          <ArrowLeft size={24} />
        </IconButton>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
          Product Configuration
        </Typography>
      </Box>
      <Divider sx={{ mb: 4, bgcolor: theme.surface2 }} />
      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
        <ProductForm 
          key={editingId || 'new'} 
          initialData={productToEdit} 
          onSubmit={handleAddOrEditProduct} 
          isEditing={!!editingId}
          onCancelEdit={handleCancelEdit}
        />
      </Box>
      <Divider sx={{ mb: 4, bgcolor: theme.surface2 }} />
      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
        <TextField
          variant="outlined"
          size="small"
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ width: 300, bgcolor: theme.surface, borderRadius: 2 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: theme.textMuted }} />
              </InputAdornment>
            ),
          }}
        />
      </Box>
      <Box sx={{ borderRadius: 2, bgcolor: 'background.paper', p: 3, boxShadow: 2, maxWidth: 1100, mx: 'auto', minWidth: 800, overflowX: 'auto' }} onClick={e => e.stopPropagation()}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <Box sx={{ display: 'flex', fontWeight: 700, color: 'text.secondary', mb: 2, pb: 2, borderBottom: '1px solid #313244', userSelect: 'none', gap: 3, minHeight: 48 }}>
              <Box sx={{ width: 48, textAlign: 'center', display: 'flex', alignItems: 'center', height: 48 }}>Image</Box>
              <Box
                sx={{ flex: 2, cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                onClick={() => setSortBy('name') || setSortDir(sortBy === 'name' && sortDir === 'asc' ? 'desc' : 'asc')}
              >
                Name {sortBy === 'name' && (sortDir === 'asc' ? '▲' : '▼')}
              </Box>
              <Box
                sx={{ flex: 1, minWidth: 110, textAlign: 'right', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}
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
              <Box sx={{ width: 90, textAlign: 'center', display: 'flex', alignItems: 'center', height: 48 }}>Category</Box>
              <Box sx={{ width: 40 }}></Box>
            </Box>
            {displayedProducts}
          </>
        )}
      </Box>
      <Divider sx={{ mb: 4, bgcolor: theme.surface2 }} />
    </Box>
  );
}
