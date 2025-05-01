const express = require('express');
const router = express.Router();
const Settings = require('../models/settingsModel');

// Get all settings
router.get('/', async (req, res) => {
  try {
    const settings = await Settings.getAll();
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get a specific setting
router.get('/:key', async (req, res) => {
  try {
    const value = await Settings.get(req.params.key);
    if (value === null) {
      return res.status(404).json({ error: 'Setting not found' });
    }
    res.json({ [req.params.key]: value });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a setting
router.put('/:key', async (req, res) => {
  try {
    const { value } = req.body;
    if (value === undefined) {
      return res.status(400).json({ error: 'Value is required' });
    }
    
    const result = await Settings.set(req.params.key, value);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
