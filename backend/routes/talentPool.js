const express = require('express');
const router = express.Router();
const TalentPool = require('../models/TalentPool');

router.get('/', async (req, res) => {
  try {
    const { skills, experienceMin, experienceMax, salaryMin, salaryMax, status, keyword } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (experienceMin || experienceMax) {
      filter.experienceYears = {};
      if (experienceMin) filter.experienceYears.$gte = Number(experienceMin);
      if (experienceMax) filter.experienceYears.$lte = Number(experienceMax);
    }
    if (salaryMin || salaryMax) {
      filter.expectedSalaryMin = {};
      if (salaryMin) filter.expectedSalaryMin.$gte = Number(salaryMin);
      if (salaryMax) filter.expectedSalaryMin.$lte = Number(salaryMax);
    }
    if (skills) {
      filter.skills = { $in: skills.split(',') };
    }
    if (keyword) {
      filter.$or = [
        { name: { $regex: keyword, $options: 'i' } },
        { currentCompany: { $regex: keyword, $options: 'i' } },
        { currentPosition: { $regex: keyword, $options: 'i' } }
      ];
    }
    const list = await TalentPool.find(filter).sort({ addedAt: -1 });
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/:id/contact', async (req, res) => {
  try {
    const doc = await TalentPool.findByIdAndUpdate(req.params.id, {
      lastContactAt: new Date(),
      status: '已联系'
    }, { new: true });
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/:id/activate', async (req, res) => {
  try {
    const doc = await TalentPool.findByIdAndUpdate(req.params.id, {
      lastContactAt: new Date(),
      status: '已激活'
    }, { new: true });
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
