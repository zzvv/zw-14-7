import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useRecruit } from '../context/RecruitContext'
import { ArrowLeft, Plus, X } from 'lucide-react'

const educationOptions = [
  { value: '', label: '请选择' },
  { value: '大专', label: '大专' },
  { value: '本科', label: '本科' },
  { value: '硕士', label: '硕士' },
  { value: '博士', label: '博士' },
]

const urgencyOptions = [
  { value: '', label: '请选择' },
  { value: 'high', label: '高' },
  { value: 'medium', label: '中' },
  { value: 'low', label: '低' },
]

export default function PositionForm() {
  const navigate = useNavigate()
  const { createPosition } = useRecruit()

  const [form, setForm] = useState({
    positionNo: '',
    name: '',
    department: '',
    headcount: '',
    salaryMin: '',
    salaryMax: '',
    education: '',
    experienceMin: '',
    experienceMax: '',
    skills: [],
    urgency: '',
    description: '',
    requirements: '',
    location: '',
    hiringManager: '',
  })

  const [skillInput, setSkillInput] = useState('')
  const [saving, setSaving] = useState(false)

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const addSkill = () => {
    const s = skillInput.trim()
    if (!s) return
    if (form.skills.includes(s)) return
    setForm((prev) => ({ ...prev, skills: [...prev.skills, s] }))
    setSkillInput('')
  }

  const removeSkill = (idx) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== idx),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...form,
        headcount: Number(form.headcount) || 0,
        salaryMin: form.salaryMin === '' ? null : Number(form.salaryMin),
        salaryMax: form.salaryMax === '' ? null : Number(form.salaryMax),
        experienceMin: form.experienceMin === '' ? null : Number(form.experienceMin),
        experienceMax: form.experienceMax === '' ? null : Number(form.experienceMax),
      }
      await createPosition(payload)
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
        <h1 className="text-2xl font-bold text-gray-900">新增职位</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              职位编号 <span className="text-red-500">*</span>
            </label>
            <input
              required
              className={inputClass}
              value={form.positionNo}
              onChange={(e) => handleChange('positionNo', e.target.value)}
              placeholder="例如：P-2024-001"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              职位名称 <span className="text-red-500">*</span>
            </label>
            <input
              required
              className={inputClass}
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="例如：高级前端工程师"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">部门</label>
            <input
              className={inputClass}
              value={form.department}
              onChange={(e) => handleChange('department', e.target.value)}
              placeholder="例如：技术部"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">招聘人数</label>
            <input
              type="number"
              min={1}
              className={inputClass}
              value={form.headcount}
              onChange={(e) => handleChange('headcount', e.target.value)}
              placeholder="1"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">最低薪资（K）</label>
            <input
              type="number"
              className={inputClass}
              value={form.salaryMin}
              onChange={(e) => handleChange('salaryMin', e.target.value)}
              placeholder="15"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">最高薪资（K）</label>
            <input
              type="number"
              className={inputClass}
              value={form.salaryMax}
              onChange={(e) => handleChange('salaryMax', e.target.value)}
              placeholder="30"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">学历要求</label>
            <select
              className={inputClass}
              value={form.education}
              onChange={(e) => handleChange('education', e.target.value)}
            >
              {educationOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">紧急度</label>
            <select
              className={inputClass}
              value={form.urgency}
              onChange={(e) => handleChange('urgency', e.target.value)}
            >
              {urgencyOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">最低经验（年）</label>
            <input
              type="number"
              min={0}
              className={inputClass}
              value={form.experienceMin}
              onChange={(e) => handleChange('experienceMin', e.target.value)}
              placeholder="1"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">最高经验（年）</label>
            <input
              type="number"
              min={0}
              className={inputClass}
              value={form.experienceMax}
              onChange={(e) => handleChange('experienceMax', e.target.value)}
              placeholder="5"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">工作地点</label>
            <input
              className={inputClass}
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="例如：上海"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">招聘负责人</label>
            <input
              className={inputClass}
              value={form.hiringManager}
              onChange={(e) => handleChange('hiringManager', e.target.value)}
              placeholder="例如：张三"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">技能要求</label>
          <div className="flex items-center gap-2">
            <input
              className={inputClass + ' flex-1'}
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addSkill()
                }
              }}
              placeholder="输入技能后按回车添加"
            />
            <button
              type="button"
              onClick={addSkill}
              className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
            >
              <Plus className="h-4 w-4" />
              添加
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {form.skills.map((s, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
              >
                {s}
                <button
                  type="button"
                  onClick={() => removeSkill(i)}
                  className="rounded-full p-0.5 hover:bg-indigo-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">职位描述</label>
          <textarea
            rows={4}
            className={inputClass}
            value={form.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="描述职位的主要职责..."
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">任职要求</label>
          <textarea
            rows={4}
            className={inputClass}
            value={form.requirements}
            onChange={(e) => handleChange('requirements', e.target.value)}
            placeholder="描述任职的硬性/软性要求..."
          />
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
