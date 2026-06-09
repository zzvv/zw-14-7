import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useInterviewerAuth } from '../context/InterviewerAuthContext'
import {
  CalendarDays,
  FileCheck2,
  ClipboardList,
  Eye,
  Edit3,
  Clock,
  MapPin,
  Video,
  Phone,
  Star,
  User,
  Briefcase,
  Mail,
  Building2,
  GraduationCap,
  Banknote,
  Tag,
  X,
  ChevronRight,
  TrendingUp
} from 'lucide-react'

const API_BASE = '/api'

const TABS = [
  { key: 'today', label: '今日待面试', icon: CalendarDays },
  { key: 'pending', label: '待提交评价', icon: FileCheck2 },
  { key: 'completed', label: '已完成记录', icon: ClipboardList }
]

function formatDateTime(d) {
  if (!d) return '-'
  const date = new Date(d)
  if (isNaN(date.getTime())) return '-'
  return date.toLocaleString('zh-CN')
}

function formatTime(d) {
  if (!d) return '-'
  const date = new Date(d)
  if (isNaN(date.getTime())) return '-'
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

const statusBadgeMap = {
  '待面试': 'bg-blue-100 text-blue-700',
  '已完成': 'bg-emerald-100 text-emerald-700',
  '已取消': 'bg-gray-100 text-gray-700',
  '已改期': 'bg-amber-100 text-amber-700'
}

const recommendationMap = {
  '强烈推荐': 'bg-emerald-100 text-emerald-700',
  '推荐': 'bg-blue-100 text-blue-700',
  '一般': 'bg-gray-100 text-gray-700',
  '不推荐': 'bg-rose-100 text-rose-700'
}

function ScoreStars({ score }) {
  if (!score) return <span className="text-gray-400 text-sm">-</span>
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={14}
          className={i <= Math.round(score) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}
        />
      ))}
      <span className="ml-1 text-sm font-medium text-gray-700">{score.toFixed(2)}</span>
    </div>
  )
}

function CandidateModal({ candidate, position, interview, onClose }) {
  if (!interview) return null

  const hasData = candidate || position

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">候选人简历 & 职位要求</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {!hasData && (
            <div className="py-12 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                <User className="h-8 w-8 text-gray-400" />
              </div>
              <p className="text-sm text-gray-500">暂无简历和职位信息</p>
            </div>
          )}
          {candidate && (
            <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-5">
              <div className="flex items-center gap-2 mb-4">
                <User className="h-5 w-5 text-indigo-600" />
                <h4 className="text-base font-semibold text-gray-900">候选人简历</h4>
              </div>

              <div className="flex items-start gap-4 mb-5">
                <div className="w-16 h-16 rounded-2xl bg-indigo-100 flex items-center justify-center shrink-0">
                  <User className="h-8 w-8 text-indigo-600" />
                </div>
                <div className="flex-1">
                  <h5 className="text-xl font-semibold text-gray-900">{candidate.name}</h5>
                  <p className="text-sm text-gray-500 mt-0.5">编号：{candidate.candidateNo || '-'}</p>
                  {Array.isArray(candidate.tags) && candidate.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {candidate.tags.map((t, i) => (
                        <span key={i} className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs text-indigo-700">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {candidate.phone && (
                  <div className="flex items-center gap-2.5 rounded-lg bg-white p-3 border border-gray-100">
                    <Phone className="h-4 w-4 text-gray-400 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500">电话</p>
                      <p className="text-sm font-medium text-gray-900">{candidate.phone}</p>
                    </div>
                  </div>
                )}
                {candidate.email && (
                  <div className="flex items-center gap-2.5 rounded-lg bg-white p-3 border border-gray-100">
                    <Mail className="h-4 w-4 text-gray-400 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500">邮箱</p>
                      <p className="text-sm font-medium text-gray-900">{candidate.email}</p>
                    </div>
                  </div>
                )}
                {candidate.currentCompany && (
                  <div className="flex items-center gap-2.5 rounded-lg bg-white p-3 border border-gray-100">
                    <Building2 className="h-4 w-4 text-gray-400 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500">当前公司</p>
                      <p className="text-sm font-medium text-gray-900">{candidate.currentCompany}</p>
                    </div>
                  </div>
                )}
                {candidate.currentPosition && (
                  <div className="flex items-center gap-2.5 rounded-lg bg-white p-3 border border-gray-100">
                    <Briefcase className="h-4 w-4 text-gray-400 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500">当前职位</p>
                      <p className="text-sm font-medium text-gray-900">{candidate.currentPosition}</p>
                    </div>
                  </div>
                )}
                {candidate.education && (
                  <div className="flex items-center gap-2.5 rounded-lg bg-white p-3 border border-gray-100">
                    <GraduationCap className="h-4 w-4 text-gray-400 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500">学历</p>
                      <p className="text-sm font-medium text-gray-900">{candidate.education}</p>
                    </div>
                  </div>
                )}
                {candidate.experienceYears != null && (
                  <div className="flex items-center gap-2.5 rounded-lg bg-white p-3 border border-gray-100">
                    <Clock className="h-4 w-4 text-gray-400 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500">工作年限</p>
                      <p className="text-sm font-medium text-gray-900">{candidate.experienceYears} 年</p>
                    </div>
                  </div>
                )}
                {(candidate.expectedSalaryMin || candidate.expectedSalaryMax) && (
                  <div className="flex items-center gap-2.5 rounded-lg bg-white p-3 border border-gray-100">
                    <Banknote className="h-4 w-4 text-gray-400 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500">期望薪资</p>
                      <p className="text-sm font-medium text-gray-900">
                        {candidate.expectedSalaryMin || '-'}{candidate.expectedSalaryMax ? ` - ${candidate.expectedSalaryMax}` : ''}
                      </p>
                    </div>
                  </div>
                )}
                {candidate.availability && (
                  <div className="flex items-center gap-2.5 rounded-lg bg-white p-3 border border-gray-100">
                    <Tag className="h-4 w-4 text-gray-400 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500">到岗时间</p>
                      <p className="text-sm font-medium text-gray-900">{candidate.availability}</p>
                    </div>
                  </div>
                )}
              </div>

              {Array.isArray(candidate.skills) && candidate.skills.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs text-gray-500 mb-2">技能标签</p>
                  <div className="flex flex-wrap gap-1.5">
                    {candidate.skills.map((s, i) => (
                      <span key={i} className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {position && (
            <div className="rounded-xl border border-gray-200 bg-amber-50/30 p-5">
              <div className="flex items-center gap-2 mb-4">
                <Briefcase className="h-5 w-5 text-amber-600" />
                <h4 className="text-base font-semibold text-gray-900">职位要求</h4>
              </div>

              <div className="mb-4">
                <h5 className="text-lg font-semibold text-gray-900">{position.name}</h5>
                <p className="text-sm text-gray-500 mt-0.5">
                  编号：{position.positionNo || '-'} · {position.department || '-'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                {position.salaryMin && position.salaryMax && (
                  <div className="rounded-lg bg-white p-3 border border-gray-100">
                    <p className="text-xs text-gray-500">薪资范围</p>
                    <p className="text-sm font-medium text-gray-900">{position.salaryMin} - {position.salaryMax}</p>
                  </div>
                )}
                {position.education && (
                  <div className="rounded-lg bg-white p-3 border border-gray-100">
                    <p className="text-xs text-gray-500">学历要求</p>
                    <p className="text-sm font-medium text-gray-900">{position.education}</p>
                  </div>
                )}
                {(position.experienceMin != null || position.experienceMax != null) && (
                  <div className="rounded-lg bg-white p-3 border border-gray-100">
                    <p className="text-xs text-gray-500">经验要求</p>
                    <p className="text-sm font-medium text-gray-900">
                      {position.experienceMin || 0} - {position.experienceMax || 20} 年
                    </p>
                  </div>
                )}
                {position.location && (
                  <div className="rounded-lg bg-white p-3 border border-gray-100">
                    <p className="text-xs text-gray-500">工作地点</p>
                    <p className="text-sm font-medium text-gray-900">{position.location}</p>
                  </div>
                )}
              </div>

              {Array.isArray(position.skills) && position.skills.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-2">技能要求</p>
                  <div className="flex flex-wrap gap-1.5">
                    {position.skills.map((s, i) => (
                      <span key={i} className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {position.description && (
                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-1.5">职位描述</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{position.description}</p>
                </div>
              )}

              {position.requirements && (
                <div>
                  <p className="text-xs text-gray-500 mb-1.5">任职要求</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{position.requirements}</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-5 border-t border-gray-100 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-lg bg-gray-100 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  )
}

export default function InterviewerDashboard() {
  const navigate = useNavigate()
  const { interviewer } = useInterviewerAuth()

  const [activeTab, setActiveTab] = useState('today')
  const [todayList, setTodayList] = useState([])
  const [pendingList, setPendingList] = useState([])
  const [completedList, setCompletedList] = useState([])
  const [stats, setStats] = useState({ todayCount: 0, pendingCount: 0, completedCount: 0, totalCount: 0 })
  const [loading, setLoading] = useState(false)
  const [modalData, setModalData] = useState(null)

  const fetchData = useCallback(async () => {
    if (!interviewer?._id) return
    setLoading(true)
    try {
      const [todayRes, pendingRes, completedRes, statsRes] = await Promise.all([
        axios.get(`${API_BASE}/interviewers/${interviewer._id}/today-interviews`),
        axios.get(`${API_BASE}/interviewers/${interviewer._id}/pending-evaluations`),
        axios.get(`${API_BASE}/interviewers/${interviewer._id}/completed`),
        axios.get(`${API_BASE}/interviewers/${interviewer._id}/stats`)
      ])
      setTodayList(todayRes.data.data || [])
      setPendingList(pendingRes.data.data || [])
      setCompletedList(completedRes.data.data || [])
      setStats(statsRes.data.data || { todayCount: 0, pendingCount: 0, completedCount: 0, totalCount: 0 })
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [interviewer?._id])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleViewDetail = (interview) => {
    setModalData({
      candidate: interview.candidate,
      position: interview.position,
      interview: interview
    })
  }

  const handleStartEvaluate = (interviewId) => {
    navigate(`/interviewer/evaluate/${interviewId}`)
  }

  const currentList =
    activeTab === 'today' ? todayList :
    activeTab === 'pending' ? pendingList :
    completedList

  const statCards = [
    { title: '今日面试', value: stats.todayCount, icon: CalendarDays, color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: '待提交评价', value: stats.pendingCount, icon: FileCheck2, color: 'text-amber-600', bg: 'bg-amber-50' },
    { title: '已完成面试', value: stats.completedCount, icon: ClipboardList, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { title: '累计面试', value: stats.totalCount, icon: TrendingUp, color: 'text-indigo-600', bg: 'bg-indigo-50' }
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">面试官工作台</h1>
          <p className="text-sm text-gray-500 mt-1">
            你好，{interviewer?.name}，今天是 {new Date().toLocaleDateString('zh-CN')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(card => {
          const Icon = card.icon
          return (
            <div key={card.title} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.title}</p>
                  <p className="mt-1 text-3xl font-semibold text-gray-900">{card.value}</p>
                </div>
                <div className={`rounded-xl ${card.bg} p-3`}>
                  <Icon className={`h-6 w-6 ${card.color}`} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-200">
          {TABS.map(tab => {
            const Icon = tab.icon
            const count =
              tab.key === 'today' ? stats.todayCount :
              tab.key === 'pending' ? stats.pendingCount :
              stats.completedCount
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-6 py-3.5 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.key
                    ? 'border-indigo-600 text-indigo-600 bg-indigo-50/30'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Icon size={18} />
                {tab.label}
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  activeTab === tab.key ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="p-5">
          {loading && (
            <div className="py-12 text-center text-sm text-gray-500">加载中...</div>
          )}

          {!loading && currentList.length === 0 && (
            <div className="py-16 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                {activeTab === 'today' && <CalendarDays className="h-8 w-8 text-gray-400" />}
                {activeTab === 'pending' && <FileCheck2 className="h-8 w-8 text-gray-400" />}
                {activeTab === 'completed' && <ClipboardList className="h-8 w-8 text-gray-400" />}
              </div>
              <p className="text-sm text-gray-500">
                {activeTab === 'today' && '今日暂无面试安排'}
                {activeTab === 'pending' && '暂无待提交的评价'}
                {activeTab === 'completed' && '暂无已完成的面试记录'}
              </p>
            </div>
          )}

          {!loading && currentList.length > 0 && (
            <div className="space-y-3">
              {currentList.map(iv => (
                <div
                  key={iv._id || iv.id}
                  className="rounded-xl border border-gray-200 p-5 hover:border-indigo-300 hover:shadow-sm transition-all"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="text-base font-semibold text-gray-900 truncate">
                          {iv.candidate?.name || iv.candidateName || '未知候选人'}
                        </h3>
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeMap[iv.status] || 'bg-gray-100 text-gray-700'}`}>
                          {iv.status || '待面试'}
                        </span>
                        {iv.recommendation && (
                          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${recommendationMap[iv.recommendation]}`}>
                            {iv.recommendation}
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex items-center gap-4 flex-wrap text-sm text-gray-600">
                        <div className="flex items-center gap-1.5">
                          <Briefcase className="h-4 w-4 text-gray-400" />
                          {iv.position?.name || iv.positionName || '-'}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Tag className="h-4 w-4 text-gray-400" />
                          {iv.stage || '-'}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-4 w-4 text-gray-400" />
                          {activeTab === 'today' ? formatTime(iv.scheduledAt) : formatDateTime(iv.scheduledAt)}
                          {iv.duration && <span className="text-gray-400"> · {iv.duration} 分钟</span>}
                        </div>
                        {iv.type && (
                          <div className="flex items-center gap-1.5">
                            {iv.type === '视频' && <Video className="h-4 w-4 text-gray-400" />}
                            {iv.type === '电话' && <Phone className="h-4 w-4 text-gray-400" />}
                            {iv.type === '现场' && <MapPin className="h-4 w-4 text-gray-400" />}
                            {iv.type}
                          </div>
                        )}
                        {(iv.location || iv.meetingLink) && (
                          <div className="flex items-center gap-1.5">
                            {iv.meetingLink ? (
                              <a href={iv.meetingLink} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                                {iv.location || '会议链接'}
                              </a>
                            ) : (
                              <span>{iv.location}</span>
                            )}
                          </div>
                        )}
                      </div>

                      {iv.dimensions && iv.dimensions.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs text-gray-500">评价维度：</span>
                            {iv.dimensions.map((d, i) => (
                              <span key={i} className="inline-flex items-center gap-1 rounded bg-gray-50 px-2 py-0.5 text-xs text-gray-700">
                                {d.name}
                                <ScoreStars score={d.score} />
                              </span>
                            ))}
                            {iv.overallScore != null && (
                              <div className="ml-auto flex items-center gap-2">
                                <span className="text-xs text-gray-500">总分：</span>
                                <ScoreStars score={iv.overallScore} />
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleViewDetail(iv)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        <Eye size={16} />
                        查看简历
                      </button>
                      {activeTab !== 'completed' && (
                        <button
                          onClick={() => handleStartEvaluate(iv._id || iv.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                        >
                          {activeTab === 'today' ? '开始评价' : '去评价'}
                          <ChevronRight size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <CandidateModal
        candidate={modalData?.candidate}
        position={modalData?.position}
        interview={modalData?.interview}
        onClose={() => setModalData(null)}
      />
    </div>
  )
}
