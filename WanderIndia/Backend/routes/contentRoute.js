const express = require('express');
const SiteContent = require('../models/SiteContent');

const router = express.Router();

router.get('/home', async (req, res) => {
  try {
    const content = await SiteContent.find({
      active: true,
      type: { $in: ['slider', 'spotlight-video', 'genz-section'] },
      $or: [
        { rightsStatus: { $in: ['verified', 'owner-provided'] } },
        { rightsStatus: { $exists: false } },
        { type: { $in: ['slider'] } }
      ]
    }).sort({ type: 1, sortOrder: 1, createdAt: -1 }).lean();

    const visible = content.filter(item => {
      const publicMedia = ['spotlight-video', 'genz-section', 'slider'].includes(item.type);
      if (!publicMedia) return true;
      if (!item.image && !item.url) return false;
      if (!item.sourceUrl && (item.image || item.url)) return false;
      if (item.rightsStatus && !['verified', 'owner-provided'].includes(item.rightsStatus)) return false;
      return true;
    });

    res.json(visible);
  } catch (error) {
    console.error('Homepage content error:', error.message);
    res.status(500).json({ message: 'Could not load homepage content.' });
  }
});

module.exports = router;
