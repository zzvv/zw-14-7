const express = require('express');
const router = express.Router();
const Candidate = require('../models/Candidate');
const TalentPool = require('../models/TalentPool');

const STAGES = ['简历筛选', '电话初筛', '一面', '二面', 'HR面', '录用审批', '发Offer', '入职'];

router.get('/', async (req, res) => {
  try {
    const { positionId, currentStage, flowStatus, source, keyword } = req.query;
    const filter = {};
    if (positionId) filter.positionId = positionId;
    if (currentStage) filter.currentStage = currentStage;
    if (flowStatus) filter.flowStatus = flowStatus;
    if (source) filter.source = source;
    if (keyword) {
      filter.$or = [
        { name: { $regex: keyword, $options: 'i' } },
        { phone: { $regex: keyword, $options: 'i' } },
        { currentCompany: { $regex: keyword, $options: 'i' } },
        { candidateNo: { $regex: keyword, $options: 'i' } }
      ];
    }
    const list = await Candidate.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const doc = await Candidate.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: '候选人不存在' });
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const doc = new Candidate(req.body);
    doc.flowHistory = [{
      stage: '简历筛选',
      status: '待处理',
      enteredAt: new Date()
    }];
    await doc.save();
    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const doc = await Candidate.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!doc) return res.status(404).json({ success: false, message: '候选人不存在' });
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Candidate.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 推进到下一阶段
router.post('/:id/advance', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) return res.status(404).json({ success: false, message: '候选人不存在' });
    if (candidate.flowStatus !== '进行中') return res.status(400).json({ success: false, message: '当前流程已结束' });

    const currentIdx = STAGES.indexOf(candidate.currentStage);
    if (currentIdx === -1 || currentIdx >= STAGES.length - 1) {
      return res.status(400).json({ success: false, message: '已到达最终阶段' });
    }

    const now = new Date();
    candidate.flowHistory[currentIdx].status = '通过';
    candidate.flowHistory[currentIdx].completedAt = now;
    candidate.flowHistory[currentIdx].operator = req.body.operator || '系统';

    const nextStage = STAGES[currentIdx + 1];
    candidate.flowHistory.push({
      stage: nextStage,
      status: '待处理',
      enteredAt: now,
      operator: req.body.operator || '系统'
    });
    candidate.currentStage = nextStage;

    if (nextStage === '入职') {
      candidate.flowStatus = '已录用';
    }

    await candidate.save();
    res.json({ success: true, data: candidate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 回退到上一阶段
router.post('/:id/rollback', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) return res.status(404).json({ success: false, message: '候选人不存在' });
    if (candidate.flowStatus !== '进行中') return res.status(400).json({ success: false, message: '当前流程已结束' });

    const currentIdx = STAGES.indexOf(candidate.currentStage);
    if (currentIdx <= 0) {
      return res.status(400).json({ success: false, message: '已处于初始阶段' });
    }

    candidate.flowHistory.pop();
    const prevIdx = currentIdx - 1;
    candidate.flowHistory[prevIdx].status = '待处理';
    candidate.flowHistory[prevIdx].completedAt = undefined;
    candidate.currentStage = STAGES[prevIdx];

    await candidate.save();
    res.json({ success: true, data: candidate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 淘汰
router.post('/:id/reject', async (req, res) => {
  try {
    const { reason, operator, moveToPool } = req.body;
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) return res.status(404).json({ success: false, message: '候选人不存在' });

    const currentIdx = STAGES.indexOf(candidate.currentStage);
    if (currentIdx !== -1) {
      candidate.flowHistory[currentIdx].status = '淘汰';
      candidate.flowHistory[currentIdx].completedAt = new Date();
      candidate.flowHistory[currentIdx].rejectReason = reason;
      candidate.flowHistory[currentIdx].operator = operator || '系统';
    }
    candidate.flowStatus = moveToPool ? '人才库' : '已淘汰';
    candidate.currentStage = '已淘汰';

    if (moveToPool) {
      candidate.isInTalentPool = true;
      candidate.talentPoolAddedAt = new Date();

      await TalentPool.findOneAndUpdate(
        { candidateId: candidate._id },
        {
          candidateId: candidate._id,
          name: candidate.name,
          phone: candidate.phone,
          email: candidate.email,
          currentCompany: candidate.currentCompany,
          currentPosition: candidate.currentPosition,
          skills: candidate.skills,
          experienceYears: candidate.experienceYears,
          expectedSalaryMin: candidate.expectedSalaryMin,
          expectedSalaryMax: candidate.expectedSalaryMax,
          education: candidate.education,
          tags: candidate.tags,
          originalPositionId: candidate.positionId,
          originalPositionName: candidate.positionName,
          rejectStage: candidate.currentStage,
          rejectReason: reason,
          addedAt: new Date(),
          status: '未联系'
        },
        { upsert: true, new: true }
      );
    }

    await candidate.save();
    res.json({ success: true, data: candidate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
