const express = require('express');
const router = express.Router();
const User = require('../models/userModel');
const Transaction = require('../models/transactionModel');
const Settings = require('../models/settingsModel');

// Get all users
router.get('/', async (req, res) => {
  try {
    const users = await User.getAll();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get a specific user
router.get('/:id', async (req, res) => {
  try {
    const user = await User.getById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a new user
router.post('/', async (req, res) => {
  try {
    const newUser = await User.create(req.body);
    res.status(201).json(newUser);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update a user
router.put('/:id', async (req, res) => {
  try {
    const updatedUser = await User.update(req.params.id, req.body);
    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete a user
router.delete('/:id', async (req, res) => {
  try {
    await User.delete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user credit (purchase, top-up, remove)
router.post('/:id/credit', async (req, res) => {
  try {
    const { creditDelta, type, productId } = req.body;
    const userId = parseInt(req.params.id);
    
    // Validate credit delta
    if (typeof creditDelta !== 'number') {
      return res.status(400).json({ error: 'Credit delta must be a number' });
    }
    
    // Get credit limits
    const creditLimits = await Settings.get('credit_limits');
    
    // Get current user
    const user = await User.getById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Check if the new credit would be within limits
    const newCredit = user.credit + creditDelta;
    if (newCredit < creditLimits.min || newCredit > creditLimits.max) {
      return res.status(400).json({ error: 'Credit limit reached' });
    }
    
    // Update user credit
    const updatedUser = await User.updateCredit(userId, creditDelta);
    
    // Create transaction record
    const transactionId = `txn_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const transaction = {
      transactionId,
      timestamp: new Date().toISOString(),
      userid: userId,
      productId: productId || null,
      creditDelta,
      type: type || (creditDelta > 0 ? 'topup' : 'remove')
    };
    
    await Transaction.create(transaction);
    
    res.json({
      user: updatedUser,
      transaction
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user transactions
router.get('/:id/transactions', async (req, res) => {
  try {
    const transactions = await Transaction.getByUser(req.params.id);
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
