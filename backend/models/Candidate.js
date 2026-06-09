const mongoose = require('mongoose');

const flowStageSchema = new mongoose.Schema({
  stage: { type: String, required: true },
  status: { type: String, enum: ['待处理', '通过', '淘汰'], default: '待处理' },
  enteredAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
  operator: { type: String },
  rejectReason: { type: String },
  remark: { type: String }
}, { _id: true });

const candidateSchema = new mongoose.Schema({
  candidateNo: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  gender: { type: String, enum: ['男', '女'] },
  age: { type: Number },
  currentCompany: { type: String },
  currentPosition: { type: String },
  education: { type: String, enum: ['大专', '本科', '硕士', '博士'] },
  experienceYears: { type: Number, default: 0 },
  expectedSalaryMin: { type: Number },
  expectedSalaryMax: { type: Number },
  availability: { type: String, enum: ['随时到岗', '一周内', '一个月内', '需协商'] },
  skills: [{ type: String }],
  source: { type: String, enum: ['官网投递', 'BOSS直聘', '智联招聘', '猎聘', '拉勾网', '内推', '猎头', '人才库激活', '其他'], default: '官网投递' },
  referrer: { type: String },
  resumeUrl: { type: String },
  currentStage: { type: String, default: '简历筛选' },
  flowStatus: { type: String, enum: ['进行中', '已录用', '已淘汰', '人才库'], default: '进行中' },
  flowHistory: [flowStageSchema],
  positionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Position', required: true },
  positionName: { type: String },
  tags: [{ type: String }],
  isInTalentPool: { type: Boolean, default: false },
  talentPoolAddedAt: { type: Date },
  talentPoolExpiryReminder: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Candidate', candidateSchema);
