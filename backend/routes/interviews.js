const express = require('express');
const router = express.Router();
const Interview = require('../models/Interview');

router.get('/', async (req, res) => {
  try {
    const { candidateId, positionId, status, keyword } = req.query;
    const filter = {};
    if (candidateId) filter.candidateId = candidateId;
    if (positionId) filter.positionId = positionId;
    if (status) filter.status = status;
    if (keyword) {
      filter.$or = [
        { candidateName: { $regex: keyword, $options: 'i' } },
        { interviewNo: { $regex: keyword, $options: 'i' } }
      ];
    }
    const list = await Interview.find(filter).sort({ scheduledAt: -1 });
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const doc = await Interview.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: '面试不存在' });
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const doc = new Interview(req.body);
    doc.notified = true;
    await doc.save();
    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const doc = await Interview.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!doc) return res.status(404).json({ success: false, message: '面试不存在' });
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.post('/:id/submit-evaluation', async (req, res) => {
  try {
    const { dimensions, overallScore, overallEvaluation, recommendation } = req.body;
    const doc = await Interview.findByIdAndUpdate(req.params.id, {
      dimensions,
      overallScore,
      overallEvaluation,
      recommendation,
      status: '已完成',
      completedAt: new Date()
    }, { new: true });
    if (!doc) return res.status(404).json({ success: false, message: '面试不存在' });
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Interview.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
