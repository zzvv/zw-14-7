const mongoose = require('mongoose');

const talentPoolSchema = new mongoose.Schema({
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true, unique: true },
  name: { type: String, required: true },
  phone: { type: String },
  email: { type: String },
  currentCompany: { type: String },
  currentPosition: { type: String },
  skills: [{ type: String }],
  experienceYears: { type: Number },
  expectedSalaryMin: { type: Number },
  expectedSalaryMax: { type: Number },
  education: { type: String },
  tags: [{ type: String }],
  originalPositionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Position' },
  originalPositionName: { type: String },
  rejectStage: { type: String },
  rejectReason: { type: String },
  addedAt: { type: Date, default: Date.now },
  lastContactAt: { type: Date },
  status: { type: String, enum: ['未联系', '已联系', '已激活', '已入职'], default: '未联系' },
  reminderSent: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('TalentPool', talentPoolSchema);
