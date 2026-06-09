import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useRecruit } from '../context/RecruitContext'
import {
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  Ban,
  Download,
  Phone,
  Mail,
  Building2,
  Briefcase,
  Clock,
  Banknote,
  Tag,
} from 'lucide-react'

const API_BASE = '/api'

const stageOrder = ['简历筛选', '初试', '复试', 'HR面', 'Offer', '入职']

function formatDate(d) {
  if (!d) return '-'
  const date = new Date(d)
  if (isNaN(date.getTime())) return '-'
  return date.toLocaleString('zh-CN')
}

export default function CandidateDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    candidates,
    interviews,
    fetchCandidates,
    fetchInterviews,
    advanceCandidate,
    rollbackCandidate,
    rejectCandidate,
  } = useRecruit()

  const [candidate, setCandidate] = useState(null)
  const [loading, setLoading] = useState(false)
  const [rejectModalOpen, setRejectModalOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  useEffect(() => {
    const found = candidates.find((c) => String(c.id) === String(id))
    if (found) {
      setCandidate(found)
    } else {
      setLoading(true)
      axios
        .get(`${API_BASE}/candidates/${id}`)
        .then((res) => setCandidate(res.data.data))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false))
    }
  }, [id, candidates])

  useEffect(() => {
    fetchInterviews()
  }, [fetchInterviews])

  const candidateInterviews = useMemo(() => {
    return interviews.filter(
      (iv) => String(iv.candidateId) === String(id)
    )
  }, [interviews, id])

  const handleAdvance = async () => {
    if (!candidate) return
    try {
      await advanceCandidate(candidate.id, '当前操作人')
      await fetchCandidates()
    } catch (err) {
      console.error(err)
      alert('推进失败')
    }
  }

  const handleRollback = async () => {
    if (!candidate) return
    try {
      await rollbackCandidate(candidate.id)
      await fetchCandidates()
    } catch (err) {
      console.error(err)
      alert('回退失败')
    }
  }

  const handleReject = async () => {
    if (!candidate) return
    if (!rejectReason.trim()) {
      alert('请输入淘汰原因')
      return
    }
    try {
      await rejectCandidate(candidate.id, { reason: rejectReason.trim() })
      setRejectModalOpen(false)
      setRejectReason('')
      await fetchCandidates()
    } catch (err) {
      console.error(err)
      alert('淘汰失败')
    }
  }

  const handleExport = () => {
    if (!candidate) return
    const data = {
      candidate,
      interviews: candidateInterviews,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `candidate-${candidate.candidateNo || candidate.id}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const timeline = useMemo(() => {
    if (!candidate || !Array.isArray(candidate.flowHistory)) return []
    return candidate.flowHistory.map((item) => ({
      ...item,
      stageIndex: stageOrder.indexOf(item.stage),
    }))
  }, [candidate])

  if (loading) {
    return (
      <div className="text-sm text-gray-500">加载中...</div>
    )
  }

  if (!candidate) {
    return (
      <div className="text-sm text-gray-500">未找到候选人信息</div>
    )
  }

  const canAdvance =
    candidate.flowStatus === 'active' &&
    stageOrder.indexOf(candidate.currentStage) < stageOrder.length - 1

  const canRollback =
    candidate.flowStatus === 'active' &&
    stageOrder.indexOf(candidate.currentStage) > 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            候选人详情
          </h1>
        </div>
        <button
          onClick={handleExport}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <Download className="h-4 w-4" />
          导出
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-gray-900">
              {candidate.name}
            </h2>
            <p className="text-sm text-gray-500">
              编号：{candidate.candidateNo}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {canAdvance && (
              <button
                onClick={handleAdvance}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                推进到下一阶段
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
            {canRollback && (
              <button
                onClick={handleRollback}
                className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
              >
                <ChevronLeft className="h-4 w-4" />
                回退
              </button>
            )}
            {candidate.flowStatus === 'active' && (
              <button
                onClick={() => setRejectModalOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100"
              >
                <Ban className="h-4 w-4" />
                淘汰
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
            <Phone className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">电话</p>
              <p className="text-sm font-medium text-gray-900">
                {candidate.phone || '-'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
            <Mail className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">邮箱</p>
              <p className="text-sm font-medium text-gray-900">
                {candidate.email || '-'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
            <Building2 className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">当前公司</p>
              <p className="text-sm font-medium text-gray-900">
                {candidate.currentCompany || '-'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
            <Briefcase className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">当前职位</p>
              <p className="text-sm font-medium text-gray-900">
                {candidate.currentPosition || '-'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
            <Clock className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">工作年限</p>
              <p className="text-sm font-medium text-gray-900">
                {candidate.experience != null
                  ? `${candidate.experience} 年`
                  : '-'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
            <Banknote className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">期望薪资</p>
              <p className="text-sm font-medium text-gray-900">
                {candidate.expectedSalary || '-'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
            <Tag className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">到岗时间</p>
              <p className="text-sm font-medium text-gray-900">
                {candidate.availability || '-'}
              </p>
            </div>
          </div>
        </div>

        {Array.isArray(candidate.skills) && candidate.skills.length > 0 && (
          <div className="mt-4">
            <p className="text-xs text-gray-500 mb-2">技能标签</p>
            <div className="flex flex-wrap gap-2">
              {candidate.skills.map((s, i) => (
                <span
                  key={i}
                  className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          招聘流程
        </h3>
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-200" />
          <div className="space-y-6">
            {timeline.map((item, idx) => (
              <div key={idx} className="relative pl-10">
                <div
                  className={`absolute left-2 top-1.5 h-5 w-5 rounded-full border-2 ${
                    item.status === '通过'
                      ? 'border-emerald-500 bg-emerald-500'
                      : item.status === '淘汰'
                      ? 'border-rose-500 bg-rose-500'
                      : 'border-gray-300 bg-white'
                  }`}
                />
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {item.stage}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {formatDate(item.date)} · 操作人：
                      {item.operator || '-'}
                    </p>
                    {item.rejectReason && (
                      <p className="text-xs text-rose-600 mt-1">
                        淘汰原因：{item.rejectReason}
                      </p>
                    )}
                  </div>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      item.status === '通过'
                        ? 'bg-emerald-100 text-emerald-700'
                        : item.status === '淘汰'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {item.status || '待处理'}
                  </span>
                </div>
              </div>
            ))}
            {timeline.length === 0 && (
              <p className="text-sm text-gray-500">暂无流程记录</p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          面试记录
        </h3>
        {candidateInterviews.length === 0 ? (
          <p className="text-sm text-gray-500">暂无面试记录</p>
        ) : (
          <div className="space-y-3">
            {candidateInterviews.map((iv) => (
              <div
                key={iv.id}
                className="rounded-lg border border-gray-100 p-4 hover:bg-gray-50"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {iv.stage} · {iv.type || '面试'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      时间：{formatDate(iv.scheduledAt)} · 时长：
                      {iv.duration || '-'} 分钟
                    </p>
                    {iv.location && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        地点：{iv.location}
                      </p>
                    )}
                    {iv.meetingLink && (
                      <a
                        href={iv.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-indigo-600 hover:underline mt-0.5 inline-block"
                      >
                        会议链接
                      </a>
                    )}
                  </div>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      iv.status === '已完成'
                        ? 'bg-emerald-100 text-emerald-700'
                        : iv.status === '已取消'
                        ? 'bg-gray-100 text-gray-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {iv.status || '待进行'}
                  </span>
                </div>
                {Array.isArray(iv.interviewers) &&
                  iv.interviewers.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {iv.interviewers.map((interviewer, i) => (
                        <span
                          key={i}
                          className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-700"
                        >
                          {typeof interviewer === 'string'
                            ? interviewer
                            : interviewer.name ||
                              interviewer.email ||
                              '-'}
                        </span>
                      ))}
                    </div>
                  )}
              </div>
            ))}
          </div>
        )}
      </div>

      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-900">
              淘汰候选人
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              请输入淘汰原因，此操作不可撤销。
            </p>
            <textarea
              rows={3}
              className="mt-4 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              placeholder="例如：技能不匹配"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div className="mt-4 flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setRejectModalOpen(false)
                  setRejectReason('')
                }}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleReject}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
              >
                确认淘汰
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
