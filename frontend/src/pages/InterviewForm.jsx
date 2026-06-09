import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useRecruit } from '../context/RecruitContext'
import { ArrowLeft, Plus, X } from 'lucide-react'

const stageOptions = [
  { value: '', label: '请选择' },
  { value: '简历筛选', label: '简历筛选' },
  { value: '初试', label: '初试' },
  { value: '复试', label: '复试' },
  { value: 'HR面', label: 'HR面' },
  { value: 'Offer', label: 'Offer' },
]

const typeOptions = [
  { value: '', label: '请选择' },
  { value: '现场', label: '现场' },
  { value: '视频', label: '视频' },
  { value: '电话', label: '电话' },
]

export default function InterviewForm() {
  const navigate = useNavigate()
  const { positions, candidates, interviewers, createInterview } = useRecruit()

  const [form, setForm] = useState({
    candidateId: '',
    positionId: '',
    stage: '',
    interviewers: [{ interviewerId: '', name: '', email: '' }],
    scheduledAt: '',
    duration: '',
    location: '',
    meetingLink: '',
    type: '',
  })

  const [saving, setSaving] = useState(false)

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleInterviewerChange = (idx, field, value) => {
    setForm((prev) => {
      const next = [...prev.interviewers]
      if (field === 'interviewerId') {
        const selected = interviewers.find(i => i._id === value)
        if (selected) {
          next[idx] = {
            interviewerId: selected._id,
            name: selected.name,
            email: selected.email
          }
        } else {
          next[idx] = { ...next[idx], interviewerId: value }
        }
      } else {
        next[idx] = { ...next[idx], [field]: value }
      }
      return { ...prev, interviewers: next }
    })
  }

  const addInterviewer = () => {
    setForm((prev) => ({
      ...prev,
      interviewers: [...prev.interviewers, { interviewerId: '', name: '', email: '' }],
    }))
  }

  const removeInterviewer = (idx) => {
    setForm((prev) => ({
      ...prev,
      interviewers: prev.interviewers.filter((_, i) => i !== idx),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.candidateId || !form.positionId || !form.stage || !form.scheduledAt) {
      alert('请填写必填项')
      return
    }
    setSaving(true)
    try {
      const payload = {
        ...form,
        duration: form.duration === '' ? null : Number(form.duration),
        interviewers: form.interviewers.filter((i) => i.interviewerId || i.name || i.email),
      }
      await createInterview(payload)
      navigate(-1)
    } catch (err) {
      console.error(err)
      alert('保存失败，请检查输入')
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500'

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">安排面试</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              候选人 <span className="text-red-500">*</span>
            </label>
            <select
              required
              className={inputClass}
              value={form.candidateId}
              onChange={(e) => handleChange('candidateId', e.target.value)}
            >
              <option value="">请选择</option>
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.candidateNo})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              职位 <span className="text-red-500">*</span>
            </label>
            <select
              required
              className={inputClass}
              value={form.positionId}
              onChange={(e) => handleChange('positionId', e.target.value)}
            >
              <option value="">请选择</option>
              {positions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              面试阶段 <span className="text-red-500">*</span>
            </label>
            <select
              required
              className={inputClass}
              value={form.stage}
              onChange={(e) => handleChange('stage', e.target.value)}
            >
              {stageOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              面试类型
            </label>
            <select
              className={inputClass}
              value={form.type}
              onChange={(e) => handleChange('type', e.target.value)}
            >
              {typeOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              面试时间 <span className="text-red-500">*</span>
            </label>
            <input
              type="datetime-local"
              required
              className={inputClass}
              value={form.scheduledAt}
              onChange={(e) => handleChange('scheduledAt', e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              时长（分钟）
            </label>
            <input
              type="number"
              min={1}
              className={inputClass}
              value={form.duration}
              onChange={(e) => handleChange('duration', e.target.value)}
              placeholder="60"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              面试地点
            </label>
            <input
              className={inputClass}
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="例如：会议室 A"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              会议链接
            </label>
            <input
              className={inputClass}
              value={form.meetingLink}
              onChange={(e) => handleChange('meetingLink', e.target.value)}
              placeholder="https://..."
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">
              面试官
            </label>
            <button
              type="button"
              onClick={addInterviewer}
              className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200"
            >
              <Plus className="h-3 w-3" />
              添加面试官
            </button>
          </div>
          <div className="space-y-2">
            {form.interviewers.map((interviewer, idx) => (
              <div key={idx} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <select
                  className={inputClass + ' flex-1'}
                  value={interviewer.interviewerId}
                  onChange={(e) =>
                    handleInterviewerChange(idx, 'interviewerId', e.target.value)
                  }
                >
                  <option value="">选择面试官（优先）</option>
                  {interviewers.map((iv) => (
                    <option key={iv._id} value={iv._id}>
                      {iv.name}（{iv.title || '面试官'}{iv.department ? ' - ' + iv.department : ''}）
                    </option>
                  ))}
                </select>
                {!interviewer.interviewerId && (
                  <>
                    <input
                      className={inputClass + ' flex-1'}
                      placeholder="或手动输入姓名"
                      value={interviewer.name}
                      onChange={(e) =>
                        handleInterviewerChange(idx, 'name', e.target.value)
                      }
                    />
                    <input
                      className={inputClass + ' flex-1'}
                      placeholder="或手动输入邮箱"
                      value={interviewer.email}
                      onChange={(e) =>
                        handleInterviewerChange(idx, 'email', e.target.value)
                      }
                    />
                  </>
                )}
                {form.interviewers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeInterviewer(idx)}
                    className="rounded p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 self-stretch"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? '保存中...' : '保存'}
          </button>
        </div>
      </form>
    </div>
  )
}
