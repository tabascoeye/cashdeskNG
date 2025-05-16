import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import { Pencil, CirclePlus } from 'lucide-react';

const emptyProduct = { name: "", price: "", ean: "", category: "drinks", image: "" };

function ProductForm({ initialData, onSubmit, isEditing, onCancelEdit }) {
  const [productData, setProductData] = useState(emptyProduct);

  useEffect(() => {
    if (isEditing && initialData) {
      setProductData({
        name: initialData.name || '',
        price: initialData.price || '',
        // EAN might be an array in initialData, convert to string for TextField
        ean: Array.isArray(initialData.ean) ? initialData.ean.join(', ') : (initialData.ean || ''),
        category: initialData.category || 'drinks',
        image: initialData.image || ''
      });
    } else {
      setProductData(emptyProduct);
    }
  }, [initialData, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Special handling for EAN to remove '∆'
    if (name === 'ean') {
        setProductData({ ...productData, [name]: value.replaceAll('∆', '') });
    } else {
        setProductData({ ...productData, [name]: value });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent default form submission if it were a <form>
    if (!productData.name || !productData.price || !productData.ean) return;
    
    // Prepare EAN codes - split by comma if it's a string
    let eanCodes = productData.ean;
    if (typeof eanCodes === 'string') {
      eanCodes = eanCodes.split(',').map(code => code.trim()).filter(code => code);
    }

    onSubmit({ 
        ...productData, 
        price: parseFloat(productData.price),
        ean: eanCodes
    });
    // Optionally reset form here if onSubmit doesn't trigger a full reset via parent state
    // if (!isEditing) { // Or always reset if desired
    //   setProductData(emptyProduct);
    // }
  };

  // Helper to check if form is not empty for cancel logic
  const isFormNotEmpty = () => {
    return Object.values(productData).some(val => val !== '' && val !== undefined && val !== null);
  };

  return (
    <Box sx={{ display: "flex", gap: 3, flexWrap: 'wrap', bgcolor: 'background.paper', p: 3, borderRadius: 2, boxShadow: 2, mb: 4 }} onClick={e => e.stopPropagation()}>
      <TextField
        name="name"
        label="Product Name"
        value={productData.name}
        onChange={handleChange}
        sx={{ minWidth: 180 }}
      />
      <TextField
        name="price"
        label="Price (€)"
        type="number"
        value={productData.price}
        onChange={handleChange}
        sx={{ width: 120 }}
      />
      <TextField
        name="ean"
        label="EAN Code(s) (comma-separated)"
        value={productData.ean}
        onChange={handleChange}
        sx={{ minWidth: 180 }}
      />
      <TextField
        name="category"
        select
        label="Category"
        value={productData.category}
        onChange={handleChange}
        sx={{ width: 140 }}
        SelectProps={{ native: true }}
      >
        <option value="drinks">Drinks</option>
        <option value="snacks">Snacks</option>
      </TextField>
      <TextField
        name="image"
        label="Image URL"
        value={productData.image}
        onChange={handleChange}
        sx={{ minWidth: 220 }}
        placeholder="/images/example.png or https://..."
      />
      <IconButton variant="contained" onClick={handleSubmit} sx={{ height: 56, minWidth: 100, fontWeight: 600 }} title={isEditing ? 'Save Changes' : 'Add Product'}>
        {isEditing ? <Pencil /> : <CirclePlus />}
      </IconButton>
      {/* Optional: Add a cancel button for edit mode */}
      {isEditing && (
        <IconButton onClick={() => { setProductData(emptyProduct); if(onCancelEdit) onCancelEdit(); }} sx={{ height: 56 }} title="Cancel Edit">
          X
        </IconButton>
      )}
    </Box>
  );
}

export default React.memo(ProductForm);
