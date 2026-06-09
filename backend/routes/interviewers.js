const express = require('express');
const router = express.Router();
const Interviewer = require('../models/Interviewer');
const Interview = require('../models/Interview');
const Candidate = require('../models/Candidate');
const Position = require('../models/Position');

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: '请输入邮箱和密码' });
    }
    const interviewer = await Interviewer.findOne({ email });
    if (!interviewer) {
      return res.status(404).json({ success: false, message: '面试官不存在' });
    }
    if (interviewer.password !== password) {
      return res.status(401).json({ success: false, message: '密码错误' });
    }
    if (interviewer.status !== '在职') {
      return res.status(403).json({ success: false, message: '账号已离职，无法登录' });
    }
    const { password: _, ...data } = interviewer.toObject();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const doc = await Interviewer.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: '面试官不存在' });
    const { password: _, ...data } = doc.toObject();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:interviewerId/today-interviews', async (req, res) => {
  try {
    const { interviewerId } = req.params;
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const list = await Interview.find({
      'interviewers.email': { $exists: true },
      scheduledAt: { $gte: startOfDay, $lte: endOfDay },
      status: '待面试'
    }).sort({ scheduledAt: 1 });

    const interviewer = await Interviewer.findById(interviewerId);
    if (!interviewer) return res.status(404).json({ success: false, message: '面试官不存在' });

    const filtered = list.filter(iv =>
      iv.interviewers.some(i => i.email === interviewer.email || i.name === interviewer.name)
    );

    const enriched = await Promise.all(filtered.map(async (iv) => {
      const candidate = await Candidate.findById(iv.candidateId);
      const position = await Position.findById(iv.positionId);
      return {
        ...iv.toObject(),
        candidate: candidate ? candidate.toObject() : null,
        position: position ? position.toObject() : null
      };
    }));

    res.json({ success: true, data: enriched });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:interviewerId/pending-evaluations', async (req, res) => {
  try {
    const { interviewerId } = req.params;
    const interviewer = await Interviewer.findById(interviewerId);
    if (!interviewer) return res.status(404).json({ success: false, message: '面试官不存在' });

    const list = await Interview.find({
      status: { $in: ['待面试', '已完成'] }
    }).sort({ scheduledAt: -1 });

    const filtered = list.filter(iv =>
      iv.interviewers.some(i => i.email === interviewer.email || i.name === interviewer.name)
    ).filter(iv => {
      const hasEvaluation = iv.dimensions && iv.dimensions.length > 0 && iv.overallScore;
      const interviewTimePassed = new Date(iv.scheduledAt) < new Date();
      return interviewTimePassed && !hasEvaluation;
    });

    const enriched = await Promise.all(filtered.map(async (iv) => {
      const candidate = await Candidate.findById(iv.candidateId);
      const position = await Position.findById(iv.positionId);
      return {
        ...iv.toObject(),
        candidate: candidate ? candidate.toObject() : null,
        position: position ? position.toObject() : null
      };
    }));

    res.json({ success: true, data: enriched });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:interviewerId/completed', async (req, res) => {
  try {
    const { interviewerId } = req.params;
    const interviewer = await Interviewer.findById(interviewerId);
    if (!interviewer) return res.status(404).json({ success: false, message: '面试官不存在' });

    const list = await Interview.find({
      status: '已完成'
    }).sort({ completedAt: -1 });

    const filtered = list.filter(iv =>
      iv.interviewers.some(i => i.email === interviewer.email || i.name === interviewer.name)
    );

    const enriched = await Promise.all(filtered.map(async (iv) => {
      const candidate = await Candidate.findById(iv.candidateId);
      const position = await Position.findById(iv.positionId);
      return {
        ...iv.toObject(),
        candidate: candidate ? candidate.toObject() : null,
        position: position ? position.toObject() : null
      };
    }));

    res.json({ success: true, data: enriched });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:interviewerId/stats', async (req, res) => {
  try {
    const { interviewerId } = req.params;
    const interviewer = await Interviewer.findById(interviewerId);
    if (!interviewer) return res.status(404).json({ success: false, message: '面试官不存在' });

    const all = await Interview.find({});
    const mine = all.filter(iv =>
      iv.interviewers.some(i => i.email === interviewer.email || i.name === interviewer.name)
    );

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const todayCount = mine.filter(iv => {
      const t = new Date(iv.scheduledAt);
      return t >= startOfDay && t <= endOfDay && iv.status === '待面试';
    }).length;

    const pendingCount = mine.filter(iv => {
      const hasEvaluation = iv.dimensions && iv.dimensions.length > 0 && iv.overallScore;
      const interviewTimePassed = new Date(iv.scheduledAt) < new Date();
      return interviewTimePassed && !hasEvaluation;
    }).length;

    const completedCount = mine.filter(iv => iv.status === '已完成').length;

    res.json({
      success: true,
      data: {
        todayCount,
        pendingCount,
        completedCount,
        totalCount: mine.length
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/seed', async (req, res) => {
  try {
    const existing = await Interviewer.findOne({ email: 'interviewer@test.com' });
    if (existing) {
      return res.json({ success: true, data: existing, message: '已存在' });
    }
    const doc = new Interviewer({
      interviewerNo: 'IV001',
      name: '张面试官',
      email: 'interviewer@test.com',
      password: '123456',
      phone: '13800138000',
      department: '技术部',
      title: '高级工程师'
    });
    await doc.save();
    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;
