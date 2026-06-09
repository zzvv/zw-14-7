import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useRecruit } from '../context/RecruitContext'
import { Plus, Search, Filter } from 'lucide-react'

const statusOptions = [
  { value: '', label: '全部状态' },
  { value: '待进行', label: '待进行' },
  { value: '已完成', label: '已完成' },
  { value: '已取消', label: '已取消' },
]

const statusBadge = {
  待进行: 'bg-blue-100 text-blue-700',
  已完成: 'bg-emerald-100 text-emerald-700',
  已取消: 'bg-gray-100 text-gray-700',
}

function formatDate(d) {
  if (!d) return '-'
  const date = new Date(d)
  if (isNaN(date.getTime())) return '-'
  return date.toLocaleString('zh-CN')
}

export default function InterviewList() {
  const navigate = useNavigate()
  const { positions, candidates, interviews, loading, fetchInterviews } = useRecruit()

  const [filters, setFilters] = useState({
    status: '',
    keyword: '',
  })

  useEffect(() => {
    fetchInterviews(filters)
  }, [fetchInterviews])

  const handleFilterChange = (key, value) => {
    const next = { ...filters, [key]: value }
    setFilters(next)
    fetchInterviews(next)
  }

  const getCandidateName = (candidateId) => {
    const c = candidates.find((x) => String(x.id) === String(candidateId))
    return c?.name || '-'
  }

  const getPositionName = (positionId) => {
    const p = positions.find((x) => String(x.id) === String(positionId))
    return p?.name || '-'
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">面试管理</h1>
        <button
          onClick={() => navigate('/interviews/new')}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          安排面试
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索候选人/职位"
              className="rounded-lg border border-gray-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={filters.keyword}
              onChange={(e) => handleFilterChange('keyword', e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <select
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              {statusOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="px-4 py-3 text-left font-medium">候选人</th>
                <th className="px-4 py-3 text-left font-medium">职位</th>
                <th className="px-4 py-3 text-left font-medium">面试阶段</th>
                <th className="px-4 py-3 text-left font-medium">面试时间</th>
                <th className="px-4 py-3 text-left font-medium">地点/链接</th>
                <th className="px-4 py-3 text-left font-medium">状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading && (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                    加载中...
                  </td>
                </tr>
              )}
              {!loading && interviews.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                    暂无面试
                  </td>
                </tr>
              )}
              {!loading &&
                interviews.map((iv) => (
                  <tr key={iv.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900 font-medium">
                      {getCandidateName(iv.candidateId)}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {getPositionName(iv.positionId)}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{iv.stage || '-'}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {formatDate(iv.scheduledAt)}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {iv.meetingLink ? (
                        <a
                          href={iv.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-600 hover:underline"
                        >
                          {iv.location || '会议链接'}
                        </a>
                      ) : (
                        iv.location || '-'
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          statusBadge[iv.status] || 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {iv.status || '待进行'}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
