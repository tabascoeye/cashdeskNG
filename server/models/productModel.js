const db = require('./db');

const Product = {
  // Get all products
  getAll: () => {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM products ORDER BY name', (err, rows) => {
        if (err) {
          reject(err);
        } else {
          // Parse EAN JSON strings back to arrays
          const products = rows.map(product => ({
            ...product,
            ean: product.ean ? JSON.parse(product.ean) : []
          }));
          resolve(products);
        }
      });
    });
  },

  // Get a product by ID
  getById: (id) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM products WHERE id = ?', [id], (err, row) => {
        if (err) {
          reject(err);
        } else if (row) {
          // Parse EAN JSON string back to array
          row.ean = row.ean ? JSON.parse(row.ean) : [];
          resolve(row);
        } else {
          resolve(null);
        }
      });
    });
  },

  // Get products by EAN code
  getByEan: (eanCode) => {
    return new Promise((resolve, reject) => {
      // We need to search within JSON arrays stored as strings
      db.all('SELECT * FROM products', (err, rows) => {
        if (err) {
          reject(err);
        } else {
          // Filter products that have the EAN code
          const matchingProducts = rows.filter(product => {
            if (!product.ean) return false;
            
            try {
              const eanArray = JSON.parse(product.ean);
              return eanArray.includes(eanCode);
            } catch (e) {
              console.error('Error parsing EAN array:', e);
              return false;
            }
          }).map(product => ({
            ...product,
            ean: product.ean ? JSON.parse(product.ean) : []
          }));
          
          resolve(matchingProducts);
        }
      });
    });
  },

  // Create a new product
  create: (product) => {
    return new Promise((resolve, reject) => {
      const { name, price, category, ean, image } = product;
      const eanJson = Array.isArray(ean) ? JSON.stringify(ean) : JSON.stringify([]);
      
      db.run(
        'INSERT INTO products (name, price, category, ean, image) VALUES (?, ?, ?, ?, ?)',
        [name, price, category || 'drinks', eanJson, image || ''],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve({ 
              id: this.lastID, 
              name, 
              price, 
              category: category || 'drinks', 
              ean: Array.isArray(ean) ? ean : [],
              image: image || '' 
            });
          }
        }
      );
    });
  },

  // Update a product
  update: (id, updates) => {
    return new Promise((resolve, reject) => {
      // Handle EAN array specially
      if (updates.ean && Array.isArray(updates.ean)) {
        updates.ean = JSON.stringify(updates.ean);
      }
      
      // Create SET part of the query dynamically based on provided updates
      const fields = Object.keys(updates)
        .filter(key => key !== 'id') // Don't update the ID
        .map(key => `${key} = ?`);
      
      // If no fields to update, resolve with the original ID
      if (fields.length === 0) {
        resolve({ id });
        return;
      }

      // Get values for the query
      const values = Object.keys(updates)
        .filter(key => key !== 'id')
        .map(key => updates[key]);
      
      // Add ID for the WHERE clause
      values.push(id);

      const query = `UPDATE products SET ${fields.join(', ')} WHERE id = ?`;
      
      db.run(query, values, function(err) {
        if (err) {
          reject(err);
        } else {
          // Convert EAN back to array for response
          const responseUpdates = { ...updates };
          if (responseUpdates.ean) {
            try {
              responseUpdates.ean = JSON.parse(responseUpdates.ean);
            } catch (e) {
              responseUpdates.ean = [];
            }
          }
          resolve({ id, ...responseUpdates });
        }
      });
    });
  },

  // Delete a product
  delete: (id) => {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM products WHERE id = ?', [id], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id });
        }
      });
    });
  }
};

module.exports = Product;
