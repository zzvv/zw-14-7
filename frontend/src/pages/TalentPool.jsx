import { useState, useEffect } from 'react'
import { useRecruit } from '../context/RecruitContext'
import { Search, Filter, Mail, RefreshCw, AlertTriangle, Briefcase, Tag } from 'lucide-react'

const statusOptions = [
  { value: '', label: '全部状态' },
  { value: 'available', label: '可联系' },
  { value: 'contacted', label: '已联系' },
  { value: 'unavailable', label: '暂不可用' },
]

const statusBadge = {
  available: 'bg-emerald-100 text-emerald-700',
  contacted: 'bg-blue-100 text-blue-700',
  unavailable: 'bg-gray-100 text-gray-700',
}

function isOlderThanSixMonths(dateStr) {
  if (!dateStr) return false
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return false
  const sixMonthsAgo = new Date()
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)
  return d < sixMonthsAgo
}

function formatDate(d) {
  if (!d) return '-'
  const date = new Date(d)
  if (isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('zh-CN')
}

export default function TalentPool() {
  const { talents, loading, fetchTalents } = useRecruit()

  const [filters, setFilters] = useState({
    skills: '',
    experienceMin: '',
    experienceMax: '',
    salaryMin: '',
    salaryMax: '',
    status: '',
    keyword: '',
  })

  useEffect(() => {
    fetchTalents(filters)
  }, [fetchTalents])

  const handleFilterChange = (key, value) => {
    const next = { ...filters, [key]: value }
    setFilters(next)
    fetchTalents(next)
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">人才库</h1>

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索姓名/技能"
              className="rounded-lg border border-gray-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={filters.keyword}
              onChange={(e) => handleFilterChange('keyword', e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="技能"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={filters.skills}
              onChange={(e) => handleFilterChange('skills', e.target.value)}
            />
            <input
              type="number"
              placeholder="最低经验"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-24"
              value={filters.experienceMin}
              onChange={(e) => handleFilterChange('experienceMin', e.target.value)}
            />
            <input
              type="number"
              placeholder="最高经验"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-24"
              value={filters.experienceMax}
              onChange={(e) => handleFilterChange('experienceMax', e.target.value)}
            />
            <input
              type="number"
              placeholder="最低薪资"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-24"
              value={filters.salaryMin}
              onChange={(e) => handleFilterChange('salaryMin', e.target.value)}
            />
            <input
              type="number"
              placeholder="最高薪资"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-24"
              value={filters.salaryMax}
              onChange={(e) => handleFilterChange('salaryMax', e.target.value)}
            />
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

      {loading && <div className="text-sm text-gray-500">加载中...</div>}

      {!loading && talents.length === 0 && (
        <div className="text-sm text-gray-500">暂无人才库数据</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {!loading &&
          talents.map((t) => {
            const old = isOlderThanSixMonths(t.addedAt)
            return (
              <div
                key={t.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-gray-900">
                      {t.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      添加于 {formatDate(t.addedAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {old && (
                      <span
                        title="超过6个月未更新"
                        className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700"
                      >
                        <AlertTriangle className="h-3 w-3" />
                        长期未更新
                      </span>
                    )}
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        statusBadge[t.status] || 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {t.status === 'available'
                        ? '可联系'
                        : t.status === 'contacted'
                        ? '已联系'
                        : t.status === 'unavailable'
                        ? '暂不可用'
                        : t.status || '-'}
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-gray-400" />
                    <span>
                      {t.experience != null ? `${t.experience} 年经验` : '-'} ·{' '}
                      {t.expectedSalary || '-'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-gray-400" />
                    <span>原职位：{t.originalPosition || '-'}</span>
                  </div>
                  {t.rejectStage && (
                    <div className="text-xs text-rose-600">
                      淘汰阶段：{t.rejectStage}
                      {t.rejectReason ? ` · ${t.rejectReason}` : ''}
                    </div>
                  )}
                </div>

                {Array.isArray(t.skills) && t.skills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {t.skills.map((s, i) => (
                      <span
                        key={i}
                        className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex items-center gap-2">
                  <button className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100">
                    <Mail className="h-3.5 w-3.5" />
                    联系
                  </button>
                  <button className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100">
                    <RefreshCw className="h-3.5 w-3.5" />
                    激活
                  </button>
                </div>
              </div>
            )
          })}
      </div>
    </div>
  )
}
