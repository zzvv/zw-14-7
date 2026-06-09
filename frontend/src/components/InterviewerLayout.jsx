import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom'
import { useInterviewerAuth } from '../context/InterviewerAuthContext'
import {
  LayoutDashboard,
  CalendarDays,
  FileCheck2,
  ClipboardList,
  LogOut,
  User
} from 'lucide-react'

const navItems = [
  { path: '/interviewer/dashboard', label: '工作台', icon: LayoutDashboard },
]

export default function InterviewerLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { interviewer, logout } = useInterviewerAuth()

  const handleLogout = () => {
    logout()
    navigate('/interviewer/login')
  }

  if (!interviewer) {
    navigate('/interviewer/login')
    return null
  }

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-lg font-bold">面试官工作台</h1>
          <p className="text-xs text-slate-400 mt-1">智聘 ATS</p>
        </div>

        <div className="p-4 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center">
              <User className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium">{interviewer.name}</p>
              <p className="text-xs text-slate-400">{interviewer.title || '面试官'}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => {
            const active = location.pathname === item.path || location.pathname.startsWith(item.path + '/')
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 w-full transition-colors"
          >
            <LogOut size={18} />
            退出登录
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-auto bg-gray-50">
        <Outlet />
      </main>
    </div>
  )
}
