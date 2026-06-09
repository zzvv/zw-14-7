const mongoose = require('mongoose');

const positionSchema = new mongoose.Schema({
  positionNo: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  department: { type: String, required: true },
  headcount: { type: Number, required: true, min: 1 },
  salaryMin: { type: Number, required: true },
  salaryMax: { type: Number, required: true },
  currency: { type: String, default: 'CNY' },
  education: { type: String, enum: ['大专', '本科', '硕士', '博士', '不限'], required: true },
  experienceMin: { type: Number, default: 0 },
  experienceMax: { type: Number, default: 20 },
  skills: [{ type: String }],
  urgency: { type: String, enum: ['普通', '紧急', '非常紧急'], default: '普通' },
  status: { type: String, enum: ['草稿', '已发布', '已关闭'], default: '草稿' },
  description: { type: String },
  requirements: { type: String },
  location: { type: String },
  publishDate: { type: Date },
  closeDate: { type: Date },
  hiringManager: { type: String },
  sourceChannel: { type: String, enum: ['官网', 'BOSS直聘', '智联招聘', '猎聘', '拉勾网', '内推', '猎头', '其他'], default: '官网' }
}, { timestamps: true });

module.exports = mongoose.model('Position', positionSchema);
