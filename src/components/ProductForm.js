import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import { X, Pencil, CirclePlus } from 'lucide-react';
import theme from '../theme';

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
    // Special handling for EAN to remove '∆' (barcode scanner sends "alt+k" which macos translates to delta char)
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
  };

  // Helper to check if form is not empty for cancel logic
  const isFormNotEmpty = () => {
    return Object.values(productData).some(val => val !== '' && val !== undefined && val !== null);
  };

  return (
    <Box sx={{ 
      position: 'relative',
      bgcolor: 'background.paper', 
      p: 3, 
      borderRadius: 2, 
      boxShadow: 2, 
      mb: 4,
      width: '100%'
    }} onClick={e => e.stopPropagation()}>
      <Box sx={{ 
        display: "flex", 
        flexWrap: 'wrap', 
        gap: { xs: 1.5, sm: 2, md: 3 },
        pr: { xs: 0, sm: 20 }
      }}>
        <TextField
          name="name"
          label="Product Name"
          value={productData.name}
          onChange={handleChange}
          sx={{ 
            flexGrow: 1,
            width: { xs: '100%', sm: 400 },
          }}
          size="small"
        />
        <TextField
          name="price"
          label="Price (€)"
          type="number"
          value={productData.price}
          onChange={handleChange}
          sx={{ 
            width: { xs: '48%', sm: 150 }
          }}
          size="small"
        />
        <TextField
          name="category"
          select
          label="Category"
          value={productData.category}
          onChange={handleChange}
          sx={{ 
            width: { xs: '48%', sm: 150 }
          }}
          SelectProps={{ native: true }}
          size="small"
        >
          <option value="drinks">Drinks</option>
          <option value="snacks">Snacks</option>
        </TextField>
        <TextField
          name="ean"
          label="EAN Code(s)"
          value={productData.ean}
          onChange={handleChange}
          sx={{ 
            flexGrow: 1,
            width: { xs: '100%', sm: 400 }
          }}
          size="small"
          placeholder="Comma-separated"
        />
        <TextField
          name="image"
          label="Image URL"
          value={productData.image}
          onChange={handleChange}
          sx={{ 
            flexGrow: 2,
            width: { xs: '100%', sm: 400 }
          }}
          size="small"
          placeholder="/images/example.png or https://..."
        />
      </Box>
      
      {/* Floating action buttons */}
      <Box sx={{ 
        position: { xs: 'relative', sm: 'absolute' },
        top: { sm: '50%' },
        right: { sm: 16 },
        transform: { sm: 'translateY(-50%)' },
        display: 'flex',
        justifyContent: { xs: 'flex-end', sm: 'flex-start' },
        mt: { xs: 2, sm: 0 },
        gap: 2
      }}>
        <Button
          variant="contained"
          onClick={handleSubmit}
          sx={{
            height: 56,
            minWidth: 56,
            width: 'auto',
            px: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textTransform: "none",
            fontWeight: 600,
            fontSize: 16,
            bgcolor: theme.button.primaryBg,
            color: theme.button.primaryText,
            boxShadow: theme.button.primaryShadow,
            borderRadius: theme.button.primaryRadius,
            '&:hover': { bgcolor: theme.button.primaryHoverBg },
          }}
          title={isEditing ? 'Save Changes' : 'Add Product'}
        >
          {isEditing ? 
            <>
              <Pencil size={24} style={{ marginRight: '8px' }} />
            </> : 
            <>
              <CirclePlus size={24} style={{ marginRight: '8px' }} />
              Add
            </>
          }
        </Button>
        
        {/* Cancel button for edit mode */}
        {isEditing && (
          <Button
            variant="contained"
            onClick={() => { setProductData(emptyProduct); if(onCancelEdit) onCancelEdit(); }}
            sx={{
              height: 56,
              minWidth: 56,
              width: 'auto',
              px: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textTransform: "none",
              fontWeight: 600,
              fontSize: 16,
              bgcolor: theme.error,
              color: theme.button.primaryText,
              boxShadow: theme.button.primaryShadow,
              borderRadius: theme.button.primaryRadius,
              '&:hover': { bgcolor: '#d32f2f' },
            }}
            title="Cancel Edit"
          >
            <X size={24} style={{ marginRight: '8px' }} />
          </Button>
        )}
      </Box>
    </Box>
  );
}

export default React.memo(ProductForm);
