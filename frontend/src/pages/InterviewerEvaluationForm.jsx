import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useInterviewerAuth } from '../context/InterviewerAuthContext'
import {
  ArrowLeft,
  Star,
  Plus,
  Trash2,
  User,
  Briefcase,
  CalendarDays,
  Clock,
  AlertCircle,
  CheckCircle2,
  Save
} from 'lucide-react'

const API_BASE = '/api'

const DEFAULT_DIMENSIONS = [
  { name: '专业技能', score: 3, weight: 0.3 },
  { name: '沟通表达', score: 3, weight: 0.2 },
  { name: '逻辑思维', score: 3, weight: 0.2 },
  { name: '团队协作', score: 3, weight: 0.15 },
  { name: '文化匹配', score: 3, weight: 0.15 }
]

const RECOMMENDATION_OPTIONS = [
  { value: '强烈推荐', label: '强烈推荐', color: 'bg-emerald-100 text-emerald-700 border-emerald-300' },
  { value: '推荐', label: '推荐', color: 'bg-blue-100 text-blue-700 border-blue-300' },
  { value: '一般', label: '一般', color: 'bg-gray-100 text-gray-700 border-gray-300' },
  { value: '不推荐', label: '不推荐', color: 'bg-rose-100 text-rose-700 border-rose-300' }
]

function formatDateTime(d) {
  if (!d) return '-'
  const date = new Date(d)
  if (isNaN(date.getTime())) return '-'
  return date.toLocaleString('zh-CN')
}

function ScoreInput({ value, onChange }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i)}
          className="p-0.5 transition-transform hover:scale-110"
        >
          <Star
            size={24}
            className={i <= value ? 'fill-amber-400 text-amber-400' : 'text-gray-300 hover:text-amber-200'}
          />
        </button>
      ))}
      <span className="ml-2 text-sm font-semibold text-gray-700 w-6 text-center">{value}</span>
    </div>
  )
}

function OverallScoreDisplay({ score, isValid }) {
  const scoreColor =
    score >= 4 ? 'text-emerald-600' :
    score >= 3 ? 'text-blue-600' :
    score >= 2 ? 'text-amber-600' :
    'text-rose-600'

  return (
    <div className={`rounded-xl p-5 ${isValid ? 'bg-gradient-to-br from-indigo-50 to-blue-50' : 'bg-gray-50'} border border-gray-200`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">加权总分</p>
          <p className={`mt-1 text-5xl font-bold ${isValid ? scoreColor : 'text-gray-400'}`}>
            {isValid ? score.toFixed(2) : '--'}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map(i => (
            <Star
              key={i}
              size={20}
              className={isValid && i <= Math.round(score) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function InterviewerEvaluationForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { interviewer } = useInterviewerAuth()

  const [interview, setInterview] = useState(null)
  const [candidate, setCandidate] = useState(null)
  const [position, setPosition] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const [dimensions, setDimensions] = useState(DEFAULT_DIMENSIONS.map(d => ({ ...d })))
  const [overallEvaluation, setOverallEvaluation] = useState('')
  const [recommendation, setRecommendation] = useState('一般')

  useEffect(() => {
    if (!interviewer) {
      navigate('/interviewer/login')
      return
    }
    loadInterview()
  }, [id, interviewer])

  const loadInterview = async () => {
    setLoading(true)
    try {
      const res = await axios.get(`${API_BASE}/interviews/${id}`)
      const iv = res.data.data
      setInterview(iv)

      if (iv.candidateId) {
        try {
          const cRes = await axios.get(`${API_BASE}/candidates/${iv.candidateId}`)
          setCandidate(cRes.data.data)
        } catch (e) { /* ignore */ }
      }
      if (iv.positionId) {
        try {
          const pRes = await axios.get(`${API_BASE}/positions/${iv.positionId}`)
          setPosition(pRes.data.data)
        } catch (e) { /* ignore */ }
      }

      if (iv.dimensions && iv.dimensions.length > 0) {
        setDimensions(iv.dimensions.map(d => ({ ...d })))
      }
      if (iv.overallEvaluation) setOverallEvaluation(iv.overallEvaluation)
      if (iv.recommendation) setRecommendation(iv.recommendation)
    } catch (err) {
      console.error(err)
      setError('加载面试信息失败')
    } finally {
      setLoading(false)
    }
  }

  const totalWeight = useMemo(() => {
    return dimensions.reduce((sum, d) => sum + (Number(d.weight) || 0), 0)
  }, [dimensions])

  const weightValid = useMemo(() => {
    return Math.abs(totalWeight - 1) < 0.001
  }, [totalWeight])

  const weightedScore = useMemo(() => {
    return dimensions.reduce((sum, d) => {
      return sum + (Number(d.score) || 0) * (Number(d.weight) || 0)
    }, 0)
  }, [dimensions])

  const allScoresValid = useMemo(() => {
    return dimensions.every(d => {
      const s = Number(d.score)
      const w = Number(d.weight)
      return d.name && d.name.trim() && !isNaN(s) && s >= 1 && s <= 5 && !isNaN(w) && w > 0 && w <= 1
    })
  }, [dimensions])

  const handleDimensionChange = (idx, field, value) => {
    setDimensions(prev => {
      const next = [...prev]
      next[idx] = { ...next[idx], [field]: value }
      return next
    })
    setError('')
    setSuccessMsg('')
  }

  const addDimension = () => {
    setDimensions(prev => [...prev, { name: '', score: 3, weight: 0 }])
  }

  const removeDimension = (idx) => {
    if (dimensions.length <= 1) {
      setError('至少保留一个评价维度')
      return
    }
    setDimensions(prev => prev.filter((_, i) => i !== idx))
  }

  const autoBalanceWeights = () => {
    const count = dimensions.length
    const avg = Number((1 / count).toFixed(2))
    const remainder = Number((1 - avg * (count - 1)).toFixed(2))
    setDimensions(prev => prev.map((d, i) => ({
      ...d,
      weight: i === count - 1 ? remainder : avg
    })))
    setError('')
    setSuccessMsg('已自动平均分配权重')
    setTimeout(() => setSuccessMsg(''), 2000)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')

    if (!allScoresValid) {
      setError('请检查所有维度：名称必填，分数1-5，权重0-1之间')
      return
    }
    if (!weightValid) {
      setError(`各维度权重之和必须等于1，当前为 ${totalWeight.toFixed(2)}`)
      return
    }
    if (!overallEvaluation.trim()) {
      setError('请填写综合评价')
      return
    }

    setSaving(true)
    try {
      const res = await axios.post(`${API_BASE}/interviews/${id}/submit-evaluation`, {
        dimensions,
        overallEvaluation: overallEvaluation.trim(),
        recommendation
      })
      if (res.data.success) {
        setSuccessMsg('评价提交成功！')
        setTimeout(() => navigate('/interviewer/dashboard'), 1000)
      } else {
        setError(res.data.message || '提交失败')
      }
    } catch (err) {
      setError(err.response?.data?.message || '提交失败，请稍后重试')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">面试评价</h1>
        </div>
        <div className="py-16 text-center text-sm text-gray-500">加载中...</div>
      </div>
    )
  }

  if (!interview) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">面试评价</h1>
        </div>
        <div className="py-16 text-center text-sm text-gray-500">未找到面试信息</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">面试评价</h1>
          <p className="text-sm text-gray-500 mt-0.5">编号：{interview.interviewNo || id}</p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-indigo-50 p-2.5">
              <User className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">候选人</p>
              <p className="text-sm font-semibold text-gray-900 mt-0.5">
                {candidate?.name || interview.candidateName || '-'}
              </p>
              {candidate?.candidateNo && (
                <p className="text-xs text-gray-500">{candidate.candidateNo}</p>
              )}
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-amber-50 p-2.5">
              <Briefcase className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">应聘职位</p>
              <p className="text-sm font-semibold text-gray-900 mt-0.5">
                {position?.name || interview.positionName || '-'}
              </p>
              {position?.department && (
                <p className="text-xs text-gray-500">{position.department}</p>
              )}
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-emerald-50 p-2.5">
              <CalendarDays className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">面试时间</p>
              <p className="text-sm font-semibold text-gray-900 mt-0.5">{formatDateTime(interview.scheduledAt)}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-rose-50 p-2.5">
              <Clock className="h-5 w-5 text-rose-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">面试阶段 / 类型</p>
              <p className="text-sm font-semibold text-gray-900 mt-0.5">
                {interview.stage || '-'} · {interview.type || '-'}
              </p>
              {interview.duration && <p className="text-xs text-gray-500">时长：{interview.duration} 分钟</p>}
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-gray-900">维度评分</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={autoBalanceWeights}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                平均分配权重
              </button>
              <button
                type="button"
                onClick={addDimension}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
              >
                <Plus size={14} />
                添加维度
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-12 gap-3 px-3 py-2 text-xs font-medium text-gray-500 bg-gray-50 rounded-lg">
              <div className="col-span-4">维度名称</div>
              <div className="col-span-4">评分（1-5分）</div>
              <div className="col-span-2">权重</div>
              <div className="col-span-1 text-center">加权得分</div>
              <div className="col-span-1"></div>
            </div>

            {dimensions.map((dim, idx) => {
              const dimWeightedScore = (Number(dim.score) || 0) * (Number(dim.weight) || 0)
              return (
                <div key={idx} className="grid grid-cols-12 gap-3 items-center px-3 py-2 border border-gray-100 rounded-lg hover:border-gray-200">
                  <div className="col-span-4">
                    <input
                      type="text"
                      value={dim.name}
                      onChange={(e) => handleDimensionChange(idx, 'name', e.target.value)}
                      placeholder="例如：专业技能"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="col-span-4">
                    <ScoreInput
                      value={Number(dim.score) || 0}
                      onChange={(v) => handleDimensionChange(idx, 'score', v)}
                    />
                  </div>
                  <div className="col-span-2">
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="1"
                        value={dim.weight}
                        onChange={(e) => handleDimensionChange(idx, 'weight', e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                      <span className="text-sm text-gray-500">({(Number(dim.weight) * 100).toFixed(0)}%)</span>
                    </div>
                  </div>
                  <div className="col-span-1 text-center">
                    <span className="text-sm font-semibold text-indigo-600">{dimWeightedScore.toFixed(2)}</span>
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeDimension(idx)}
                      className="rounded-lg p-1.5 text-gray-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              )
            })}

            <div className="grid grid-cols-12 gap-3 items-center px-3 py-3 bg-indigo-50/50 rounded-lg border border-indigo-100">
              <div className="col-span-4 text-sm font-semibold text-gray-900">合计</div>
              <div className="col-span-4"></div>
              <div className="col-span-2">
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold ${weightValid ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {totalWeight.toFixed(2)}
                  </span>
                  {!weightValid && (
                    <span className="text-xs text-rose-600">（应为 1.00）</span>
                  )}
                  {weightValid && (
                    <CheckCircle2 size={16} className="text-emerald-600" />
                  )}
                </div>
              </div>
              <div className="col-span-3"></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <OverallScoreDisplay score={weightedScore} isValid={weightValid && allScoresValid} />

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500 mb-3">推荐结论</p>
            <div className="grid grid-cols-2 gap-2">
              {RECOMMENDATION_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRecommendation(opt.value)}
                  className={`rounded-lg px-4 py-3 text-sm font-medium border-2 transition-all ${
                    recommendation === opt.value
                      ? opt.color + ' border-current'
                      : 'bg-gray-50 text-gray-500 border-transparent hover:bg-gray-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-900">综合评价</h2>
            <span className="text-xs text-gray-400">{overallEvaluation.length} 字</span>
          </div>
          <textarea
            rows={6}
            value={overallEvaluation}
            onChange={(e) => setOverallEvaluation(e.target.value)}
            placeholder="请详细描述候选人的优势、不足以及整体评价..."
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
          />
        </div>

        {(error || successMsg) && (
          <div className={`rounded-xl px-5 py-3.5 flex items-center gap-2.5 ${
            error ? 'bg-rose-50 border border-rose-200' : 'bg-emerald-50 border border-emerald-200'
          }`}>
            {error ? (
              <AlertCircle size={18} className="text-rose-600 shrink-0" />
            ) : (
              <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
            )}
            <span className={`text-sm font-medium ${error ? 'text-rose-700' : 'text-emerald-700'}`}>
              {error || successMsg}
            </span>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={saving || !weightValid || !allScoresValid}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Save size={16} />
            {saving ? '提交中...' : '提交评价'}
          </button>
        </div>
      </form>
    </div>
  )
}
