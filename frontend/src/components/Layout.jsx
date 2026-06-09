import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, Briefcase, Users, CalendarDays, BookOpen } from 'lucide-react'

const navItems = [
  { path: '/', label: '仪表盘', icon: LayoutDashboard },
  { path: '/positions', label: '职位管理', icon: Briefcase },
  { path: '/candidates', label: '候选人', icon: Users },
  { path: '/interviews', label: '面试安排', icon: CalendarDays },
  { path: '/talent-pool', label: '人才库', icon: BookOpen },
]

export default function Layout() {
  const location = useLocation()

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-lg font-bold">智聘 ATS</h1>
          <p className="text-xs text-slate-400 mt-1">招聘管理系统</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => {
            const active = location.pathname === item.path || location.pathname.startsWith(item.path + '/')
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active ? 'bg-primary-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            )
          })}
        </nav>
        <div className="p-4 border-t border-slate-700 text-xs text-slate-500">
          ATS v1.0
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}

import { Outlet } from 'react-router-dom'
