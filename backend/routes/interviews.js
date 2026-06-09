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
    const { dimensions, overallEvaluation, recommendation } = req.body;

    if (!dimensions || !Array.isArray(dimensions) || dimensions.length === 0) {
      return res.status(400).json({ success: false, message: '请填写各维度评价' });
    }

    const totalWeight = dimensions.reduce((sum, d) => sum + (Number(d.weight) || 0), 0);
    if (Math.abs(totalWeight - 1) > 0.001) {
      return res.status(400).json({
        success: false,
        message: `各维度权重之和必须等于1，当前为${totalWeight.toFixed(2)}`
      });
    }

    for (const d of dimensions) {
      if (!d.name || d.name.trim() === '') {
        return res.status(400).json({ success: false, message: '所有维度必须填写名称' });
      }
      const score = Number(d.score);
      if (isNaN(score) || score < 1 || score > 5) {
        return res.status(400).json({ success: false, message: `维度「${d.name}」的分数必须在1-5之间` });
      }
      const weight = Number(d.weight);
      if (isNaN(weight) || weight <= 0 || weight > 1) {
        return res.status(400).json({ success: false, message: `维度「${d.name}」的权重必须在(0,1]之间` });
      }
    }

    const calculatedScore = dimensions.reduce((sum, d) => {
      return sum + (Number(d.score) || 0) * (Number(d.weight) || 0);
    }, 0);

    const roundedScore = Math.round(calculatedScore * 100) / 100;

    const doc = await Interview.findByIdAndUpdate(req.params.id, {
      dimensions,
      overallScore: roundedScore,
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
