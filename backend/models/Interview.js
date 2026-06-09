const mongoose = require('mongoose');

const dimensionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  score: { type: Number, min: 1, max: 5 },
  weight: { type: Number, default: 1 }
}, { _id: false });

const interviewSchema = new mongoose.Schema({
  interviewNo: { type: String, required: true, unique: true },
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },
  candidateName: { type: String },
  positionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Position', required: true },
  positionName: { type: String },
  stage: { type: String, required: true },
  interviewers: [{
    interviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Interviewer' },
    name: String,
    email: String
  }],
  scheduledAt: { type: Date, required: true },
  duration: { type: Number, default: 60 },
  location: { type: String },
  meetingLink: { type: String },
  type: { type: String, enum: ['现场', '视频', '电话'], default: '现场' },
  status: { type: String, enum: ['待面试', '已完成', '已取消', '已改期'], default: '待面试' },
  dimensions: [dimensionSchema],
  overallScore: { type: Number, min: 1, max: 5 },
  overallEvaluation: { type: String },
  recommendation: { type: String, enum: ['强烈推荐', '推荐', '一般', '不推荐'], default: '一般' },
  completedAt: { type: Date },
  notified: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Interview', interviewSchema);
