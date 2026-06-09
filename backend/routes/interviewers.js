const express = require('express');
const router = express.Router();
const Interviewer = require('../models/Interviewer');
const Interview = require('../models/Interview');
const Candidate = require('../models/Candidate');
const Position = require('../models/Position');

function buildInterviewerFilter(interviewer) {
  return {
    $or: [
      { 'interviewers.email': interviewer.email },
      { 'interviewers.name': interviewer.name }
    ]
  };
}

async function enrichInterview(iv) {
  const candidate = iv.candidateId ? await Candidate.findById(iv.candidateId) : null;
  const position = iv.positionId ? await Position.findById(iv.positionId) : null;
  return {
    ...iv.toObject(),
    candidate: candidate ? candidate.toObject() : null,
    position: position ? position.toObject() : null
  };
}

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
    const interviewer = await Interviewer.findById(interviewerId);
    if (!interviewer) return res.status(404).json({ success: false, message: '面试官不存在' });

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const filter = {
      ...buildInterviewerFilter(interviewer),
      scheduledAt: { $gte: startOfDay, $lte: endOfDay },
      status: '待面试'
    };

    const list = await Interview.find(filter).sort({ scheduledAt: 1 });
    const enriched = await Promise.all(list.map(enrichInterview));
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

    const now = new Date();
    const all = await Interview.find({
      ...buildInterviewerFilter(interviewer),
      scheduledAt: { $lt: now }
    }).sort({ scheduledAt: -1 });

    const filtered = all.filter(iv => {
      const hasEvaluation = iv.dimensions && iv.dimensions.length > 0 && iv.overallScore;
      return !hasEvaluation;
    });

    const enriched = await Promise.all(filtered.map(enrichInterview));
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
      ...buildInterviewerFilter(interviewer),
      status: '已完成'
    }).sort({ completedAt: -1 });

    const enriched = await Promise.all(list.map(enrichInterview));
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

    const filter = buildInterviewerFilter(interviewer);
    const totalCount = await Interview.countDocuments(filter);

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const todayCount = await Interview.countDocuments({
      ...filter,
      scheduledAt: { $gte: startOfDay, $lte: endOfDay },
      status: '待面试'
    });

    const completedCount = await Interview.countDocuments({
      ...filter,
      status: '已完成'
    });

    const now = new Date();
    const pastInterviews = await Interview.find({
      ...filter,
      scheduledAt: { $lt: now }
    });
    const pendingCount = pastInterviews.filter(iv => {
      const hasEvaluation = iv.dimensions && iv.dimensions.length > 0 && iv.overallScore;
      return !hasEvaluation;
    }).length;

    res.json({
      success: true,
      data: { todayCount, pendingCount, completedCount, totalCount }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:interviewerId/interview-detail/:interviewId', async (req, res) => {
  try {
    const { interviewerId, interviewId } = req.params;
    const interviewer = await Interviewer.findById(interviewerId);
    if (!interviewer) return res.status(404).json({ success: false, message: '面试官不存在' });

    const interview = await Interview.findById(interviewId);
    if (!interview) return res.status(404).json({ success: false, message: '面试不存在' });

    const isMine = interview.interviewers && interview.interviewers.some(i =>
      i.email === interviewer.email || i.name === interviewer.name
    );
    if (!isMine) {
      return res.status(403).json({ success: false, message: '无权限查看此面试' });
    }

    const enriched = await enrichInterview(interview);
    res.json({ success: true, data: enriched });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/:interviewerId/submit-evaluation/:interviewId', async (req, res) => {
  try {
    const { interviewerId, interviewId } = req.params;
    const { dimensions, overallEvaluation, recommendation } = req.body;

    const interviewer = await Interviewer.findById(interviewerId);
    if (!interviewer) return res.status(404).json({ success: false, message: '面试官不存在' });

    const interview = await Interview.findById(interviewId);
    if (!interview) return res.status(404).json({ success: false, message: '面试不存在' });

    const isMine = interview.interviewers && interview.interviewers.some(i =>
      i.email === interviewer.email || i.name === interviewer.name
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
