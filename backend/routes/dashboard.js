const express = require('express');
const router = express.Router();
const moment = require('moment');
const Candidate = require('../models/Candidate');
const Position = require('../models/Position');
const Interview = require('../models/Interview');
const TalentPool = require('../models/TalentPool');

router.get('/stats', async (req, res) => {
  try {
    const totalPositions = await Position.countDocuments();
    const openPositions = await Position.countDocuments({ status: '已发布' });
    const totalCandidates = await Candidate.countDocuments();
    const activeCandidates = await Candidate.countDocuments({ flowStatus: '进行中' });
    const hiredCount = await Candidate.countDocuments({ flowStatus: '已录用' });
    const rejectedCount = await Candidate.countDocuments({ flowStatus: '已淘汰' });
    const talentPoolCount = await TalentPool.countDocuments();
    const upcomingInterviews = await Interview.countDocuments({
      scheduledAt: { $gte: new Date(), $lte: moment().add(7, 'days').toDate() },
      status: '待面试'
    });

    res.json({
      success: true,
      data: { totalPositions, openPositions, totalCandidates, activeCandidates, hiredCount, rejectedCount, talentPoolCount, upcomingInterviews }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/funnel', async (req, res) => {
  try {
    const stages = ['简历筛选', '电话初筛', '一面', '二面', 'HR面', '录用审批', '发Offer', '入职'];
    const data = [];
    for (const stage of stages) {
      const count = await Candidate.countDocuments({ currentStage: stage, flowStatus: '进行中' });
      const passed = await Candidate.countDocuments({ 'flowHistory.stage': stage, 'flowHistory.status': '通过' });
      const rejected = await Candidate.countDocuments({ 'flowHistory.stage': stage, 'flowHistory.status': '淘汰' });
      data.push({ stage, count, passed, rejected });
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/position-funnel/:positionId', async (req, res) => {
  try {
    const stages = ['简历筛选', '电话初筛', '一面', '二面', 'HR面', '录用审批', '发Offer', '入职'];
    const data = [];
    for (const stage of stages) {
      const count = await Candidate.countDocuments({ positionId: req.params.positionId, currentStage: stage, flowStatus: '进行中' });
      const passed = await Candidate.countDocuments({ positionId: req.params.positionId, 'flowHistory.stage': stage, 'flowHistory.status': '通过' });
      const rejected = await Candidate.countDocuments({ positionId: req.params.positionId, 'flowHistory.stage': stage, 'flowHistory.status': '淘汰' });
      data.push({ stage, count, passed, rejected });
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/source-effect', async (req, res) => {
  try {
    const sources = ['官网投递', 'BOSS直聘', '智联招聘', '猎聘', '拉勾网', '内推', '猎头', '人才库激活', '其他'];
    const data = [];
    for (const source of sources) {
      const total = await Candidate.countDocuments({ source });
      const hired = await Candidate.countDocuments({ source, flowStatus: '已录用' });
      data.push({ source, total, hired, rate: total > 0 ? Math.round((hired / total) * 1000) / 10 : 0 });
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/avg-cycle', async (req, res) => {
  try {
    const hired = await Candidate.find({ flowStatus: '已录用' });
    let totalDays = 0;
    let count = 0;
    for (const c of hired) {
      if (c.flowHistory.length > 0 && c.flowHistory[0].enteredAt) {
        const lastStage = c.flowHistory[c.flowHistory.length - 1];
        if (lastStage.completedAt) {
          const days = moment(lastStage.completedAt).diff(moment(c.flowHistory[0].enteredAt), 'days');
          totalDays += days;
          count++;
        }
      }
    }
    res.json({ success: true, data: { avgDays: count > 0 ? Math.round(totalDays / count) : 0, count } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
