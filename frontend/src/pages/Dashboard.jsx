import { useEffect } from 'react'
import { useRecruit } from '../context/RecruitContext'
import {
  Briefcase,
  Users,
  UserCheck,
  CalendarDays,
  Database,
  UserX,
} from 'lucide-react'
import {
  ResponsiveContainer,
  FunnelChart,
  Funnel,
  Tooltip,
  LabelList,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

const stageLabels = [
  '简历筛选',
  '初试',
  '复试',
  'HR面',
  'Offer',
  '入职',
]

const stageKeys = [
  'resumeScreen',
  'firstInterview',
  'secondInterview',
  'hrInterview',
  'offer',
  'onboard',
]

function buildFunnelData(stats) {
  if (!stats) return []
  return stageKeys.map((key, i) => ({
    name: stageLabels[i],
    value: stats[key] || 0,
  }))
}

function buildSourceData(stats) {
  if (!stats || !stats.sourceEffect) return []
  return Object.entries(stats.sourceEffect).map(([name, value]) => ({
    name,
    value,
  }))
}

export default function Dashboard() {
  const { stats, loading, fetchStats } = useRecruit()

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  const funnelData = buildFunnelData(stats)
  const sourceData = buildSourceData(stats)

  const cards = [
    {
      title: '开放职位',
      value: stats?.openPositions ?? 0,
      icon: Briefcase,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      title: '活跃候选人',
      value: stats?.activeCandidates ?? 0,
      icon: Users,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      title: '已录用',
      value: stats?.hired ?? 0,
      icon: UserCheck,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
    },
    {
      title: '即将面试',
      value: stats?.upcomingInterviews ?? 0,
      icon: CalendarDays,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      title: '人才库',
      value: stats?.talentPoolCount ?? 0,
      icon: Database,
      color: 'text-cyan-600',
      bg: 'bg-cyan-50',
    },
    {
      title: '已淘汰',
      value: stats?.rejected ?? 0,
      icon: UserX,
      color: 'text-rose-600',
      bg: 'bg-rose-50',
    },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">招聘仪表盘</h1>

      {loading && <div className="text-sm text-gray-500">加载中...</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.title}</p>
                  <p className="mt-1 text-3xl font-semibold text-gray-900">
                    {card.value}
                  </p>
                </div>
                <div className={`rounded-lg ${card.bg} p-3`}>
                  <Icon className={`h-6 w-6 ${card.color}`} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            招聘漏斗
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <FunnelChart>
                <Tooltip
                  formatter={(value) => [`${value} 人`, '数量']}
                />
                <Funnel
                  dataKey="value"
                  data={funnelData}
                  isAnimationActive
                >
                  <LabelList
                    position="inside"
                    fill="#fff"
                    stroke="none"
                    dataKey="name"
                  />
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            渠道效果
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sourceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
