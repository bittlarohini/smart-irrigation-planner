const express = require('express');
const router = express.Router();
const Soil = require('../models/Soil');

// Get all soil types
router.get('/', async (req, res) => {
  try {
    const soils = await Soil.find();
    res.json({ success: true, data: soils });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get single soil type
router.get('/:id', async (req, res) => {
  try {
    const soil = await Soil.findById(req.params.id);
    if (!soil) return res.status(404).json({ success: false, message: 'Soil type not found' });
    res.json({ success: true, data: soil });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
