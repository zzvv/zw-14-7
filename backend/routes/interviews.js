const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Interview = require('../models/Interview');
const Interviewer = require('../models/Interviewer');

async function enrichInterviewers(list) {
  for (const iv of list) {
    if (Array.isArray(iv.interviewers)) {
      for (const i of iv.interviewers) {
        if (i.interviewerId && !i.name) {
          try {
            const interviewer = await Interviewer.findById(i.interviewerId);
            if (interviewer) {
              i.name = interviewer.name;
              i.email = interviewer.email;
            }
          } catch (e) { /* ignore */ }
        }
      }
    }
  }
  return list;
}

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
    let list = await Interview.find(filter).sort({ scheduledAt: -1 });
    list = await enrichInterviewers(list);
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const doc = await Interview.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: '面试不存在' });
    const list = await enrichInterviewers([doc]);
    res.json({ success: true, data: list[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const body = { ...req.body };
    if (Array.isArray(body.interviewers)) {
      body.interviewers = await Promise.all(body.interviewers.map(async (i) => {
        const result = { name: i.name, email: i.email };
        if (i.interviewerId) {
          try {
            const oid = new mongoose.Types.ObjectId(i.interviewerId);
            result.interviewerId = oid;
            const interviewer = await Interviewer.findById(oid);
            if (interviewer) {
              result.name = result.name || interviewer.name;
              result.email = result.email || interviewer.email;
            }
          } catch (e) { /* ignore */ }
        }
        return result;
      }));
    }
    const doc = new Interview(body);
    doc.notified = true;
    await doc.save();
    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const body = { ...req.body };
    if (Array.isArray(body.interviewers)) {
      body.interviewers = await Promise.all(body.interviewers.map(async (i) => {
        const result = { name: i.name, email: i.email };
        if (i.interviewerId) {
          try {
            const oid = new mongoose.Types.ObjectId(i.interviewerId);
            result.interviewerId = oid;
            const interviewer = await Interviewer.findById(oid);
            if (interviewer) {
              result.name = result.name || interviewer.name;
              result.email = result.email || interviewer.email;
            }
          } catch (e) { /* ignore */ }
        }
        return result;
      }));
    }
    const doc = await Interview.findByIdAndUpdate(req.params.id, body, { new: true });
    if (!doc) return res.status(404).json({ success: false, message: '面试不存在' });
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.post('/:id/submit-evaluation', async (req, res) => {
  try {
    const { dimensions, overallEvaluation, recommendation, interviewerId } = req.body;

    if (!interviewerId) {
      return res.status(400).json({ success: false, message: '缺少面试官身份信息' });
    }

    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ success: false, message: '面试不存在' });

    let oid;
    try {
      oid = new mongoose.Types.ObjectId(interviewerId);
    } catch (e) {
      return res.status(400).json({ success: false, message: '面试官身份无效' });
    }
    const isMine = interview.interviewers && interview.interviewers.some(i =>
      i.interviewerId && String(i.interviewerId) === String(oid)
    );
    if (!isMine) {
      return res.status(403).json({ success: false, message: '你不是本场面试的负责人，无权提交评价' });
    }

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

    interview.dimensions = dimensions;
    interview.overallScore = roundedScore;
    interview.overallEvaluation = overallEvaluation;
    interview.recommendation = recommendation;
    interview.status = '已完成';
    interview.completedAt = new Date();
    await interview.save();

    res.json({ success: true, data: interview });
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
