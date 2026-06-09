import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useRecruit } from '../context/RecruitContext'
import { Search, Plus, Eye, Filter } from 'lucide-react'

const stageOptions = [
  { value: '', label: '全部阶段' },
  { value: '简历筛选', label: '简历筛选' },
  { value: '初试', label: '初试' },
  { value: '复试', label: '复试' },
  { value: 'HR面', label: 'HR面' },
  { value: 'Offer', label: 'Offer' },
  { value: '入职', label: '入职' },
]

const flowStatusOptions = [
  { value: '', label: '全部状态' },
  { value: 'active', label: '进行中' },
  { value: 'rejected', label: '已淘汰' },
  { value: 'hired', label: '已录用' },
]

const sourceOptions = [
  { value: '', label: '全部来源' },
  { value: '猎头', label: '猎头' },
  { value: '内推', label: '内推' },
  { value: '招聘网站', label: '招聘网站' },
  { value: '官网', label: '官网' },
  { value: '社招', label: '社招' },
]

const stageBadge = {
  简历筛选: 'bg-gray-100 text-gray-700',
  初试: 'bg-blue-100 text-blue-700',
  复试: 'bg-indigo-100 text-indigo-700',
  HR面: 'bg-purple-100 text-purple-700',
  Offer: 'bg-amber-100 text-amber-700',
  入职: 'bg-emerald-100 text-emerald-700',
}

const flowStatusBadge = {
  active: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-rose-100 text-rose-700',
  hired: 'bg-indigo-100 text-indigo-700',
}

export default function CandidateList() {
  const navigate = useNavigate()
  const { positions, candidates, loading, fetchCandidates } = useRecruit()

  const [filters, setFilters] = useState({
    positionId: '',
    currentStage: '',
    flowStatus: '',
    source: '',
    keyword: '',
  })

  useEffect(() => {
    fetchCandidates(filters)
  }, [fetchCandidates])

  const handleFilterChange = (key, value) => {
    const next = { ...filters, [key]: value }
    setFilters(next)
    fetchCandidates(next)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">候选人管理</h1>
        <button
          onClick={() => navigate('/candidates/new')}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          新增候选人
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索姓名/电话/编号"
              className="rounded-lg border border-gray-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={filters.keyword}
              onChange={(e) => handleFilterChange('keyword', e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <select
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={filters.positionId}
              onChange={(e) => handleFilterChange('positionId', e.target.value)}
            >
              <option value="">全部职位</option>
              {positions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <select
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={filters.currentStage}
              onChange={(e) => handleFilterChange('currentStage', e.target.value)}
            >
              {stageOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            <select
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={filters.flowStatus}
              onChange={(e) => handleFilterChange('flowStatus', e.target.value)}
            >
              {flowStatusOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            <select
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={filters.source}
              onChange={(e) => handleFilterChange('source', e.target.value)}
            >
              {sourceOptions.map((o) => (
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
                <th className="px-4 py-3 text-left font-medium">候选人编号</th>
                <th className="px-4 py-3 text-left font-medium">姓名</th>
                <th className="px-4 py-3 text-left font-medium">电话</th>
                <th className="px-4 py-3 text-left font-medium">当前公司/职位</th>
                <th className="px-4 py-3 text-left font-medium">当前阶段</th>
                <th className="px-4 py-3 text-left font-medium">流程状态</th>
                <th className="px-4 py-3 text-left font-medium">来源</th>
                <th className="px-4 py-3 text-left font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading && (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-gray-500">
                    加载中...
                  </td>
                </tr>
              )}
              {!loading && candidates.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-gray-500">
                    暂无候选人
                  </td>
                </tr>
              )}
              {!loading &&
                candidates.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900">{c.candidateNo}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{c.name}</td>
                    <td className="px-4 py-3 text-gray-600">{c.phone}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {c.currentCompany || '-'} / {c.currentPosition || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          stageBadge[c.currentStage] || 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {c.currentStage || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          flowStatusBadge[c.flowStatus] || 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {c.flowStatus === 'active'
                          ? '进行中'
                          : c.flowStatus === 'rejected'
                          ? '已淘汰'
                          : c.flowStatus === 'hired'
                          ? '已录用'
                          : c.flowStatus || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{c.source || '-'}</td>
                    <td className="px-4 py-3">
                      <button
                        title="查看详情"
                        onClick={() => navigate(`/candidates/${c.id}`)}
                        className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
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
