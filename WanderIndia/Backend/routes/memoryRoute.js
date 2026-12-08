const express = require('express');
const TripMemory = require('../models/TripMemory');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const memories = await TripMemory.find({ publicationStatus: 'published', verificationStatus: 'verified' })
      .sort({ tripStart: -1 }).lean();
    memories.forEach(memory => {
      memory.media = (memory.media || []).filter(item => ['verified', 'owner-provided'].includes(item.rightsStatus));
    });
    res.json(memories);
  } catch (error) {
    console.error('Public memories error:', error);
    res.status(500).json({ message: 'Could not load trip memories.' });
  }
});

module.exports = router;
