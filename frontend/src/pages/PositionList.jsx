import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useRecruit } from '../context/RecruitContext'
import {
  Search,
  Plus,
  Eye,
  Pencil,
  XCircle,
  Filter,
} from 'lucide-react'

const statusOptions = [
  { value: '', label: '全部状态' },
  { value: 'open', label: '开放' },
  { value: 'closed', label: '已关闭' },
  { value: 'paused', label: '暂停' },
]

const urgencyOptions = [
  { value: '', label: '全部紧急度' },
  { value: 'high', label: '高' },
  { value: 'medium', label: '中' },
  { value: 'low', label: '低' },
]

const urgencyBadge = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-green-100 text-green-700',
}

const statusBadge = {
  open: 'bg-emerald-100 text-emerald-700',
  closed: 'bg-gray-100 text-gray-700',
  paused: 'bg-yellow-100 text-yellow-700',
}

export default function PositionList() {
  const navigate = useNavigate()
  const { positions, loading, fetchPositions } = useRecruit()

  const [filters, setFilters] = useState({
    status: '',
    department: '',
    urgency: '',
    keyword: '',
  })

  useEffect(() => {
    fetchPositions(filters)
  }, [fetchPositions])

  const handleFilterChange = (key, value) => {
    const next = { ...filters, [key]: value }
    setFilters(next)
    fetchPositions(next)
  }

  const departments = Array.from(
    new Set(positions.map((p) => p.department).filter(Boolean))
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">职位管理</h1>
        <button
          onClick={() => navigate('/positions/new')}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          新增职位
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索职位名称/编号"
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

            <select
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={filters.urgency}
              onChange={(e) => handleFilterChange('urgency', e.target.value)}
            >
              {urgencyOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            <select
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={filters.department}
              onChange={(e) => handleFilterChange('department', e.target.value)}
            >
              <option value="">全部部门</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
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
                <th className="px-4 py-3 text-left font-medium">职位编号</th>
                <th className="px-4 py-3 text-left font-medium">职位名称</th>
                <th className="px-4 py-3 text-left font-medium">部门</th>
                <th className="px-4 py-3 text-left font-medium">招聘人数</th>
                <th className="px-4 py-3 text-left font-medium">薪资范围</th>
                <th className="px-4 py-3 text-left font-medium">学历要求</th>
                <th className="px-4 py-3 text-left font-medium">紧急度</th>
                <th className="px-4 py-3 text-left font-medium">状态</th>
                <th className="px-4 py-3 text-left font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading && (
                <tr>
                  <td colSpan={9} className="px-4 py-6 text-center text-gray-500">
                    加载中...
                  </td>
                </tr>
              )}
              {!loading && positions.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-6 text-center text-gray-500">
                    暂无职位
                  </td>
                </tr>
              )}
              {!loading &&
                positions.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900">{p.positionNo}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{p.name}</td>
                    <td className="px-4 py-3 text-gray-600">{p.department}</td>
                    <td className="px-4 py-3 text-gray-600">{p.headcount}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {p.salaryMin != null && p.salaryMax != null
                        ? `${p.salaryMin} - ${p.salaryMax}`
                        : '-'}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{p.education || '-'}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          urgencyBadge[p.urgency] || 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {p.urgency === 'high'
                          ? '高'
                          : p.urgency === 'medium'
                          ? '中'
                          : p.urgency === 'low'
                          ? '低'
                          : p.urgency || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          statusBadge[p.status] || 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {p.status === 'open'
                          ? '开放'
                          : p.status === 'closed'
                          ? '已关闭'
                          : p.status === 'paused'
                          ? '暂停'
                          : p.status || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          title="查看"
                          className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          title="编辑"
                          className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          title="关闭"
                          className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                        >
                          <XCircle className="h-4 w-4" />
                        </button>
                      </div>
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
