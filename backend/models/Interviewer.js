const mongoose = require('mongoose');

const interviewerSchema = new mongoose.Schema({
  interviewerNo: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String },
  department: { type: String },
  title: { type: String },
  avatar: { type: String },
  status: { type: String, enum: ['在职', '离职'], default: '在职' }
}, { timestamps: true });

module.exports = mongoose.model('Interviewer', interviewerSchema);
