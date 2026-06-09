import { Routes, Route } from 'react-router-dom'
import { RecruitProvider } from './context/RecruitContext'
import { InterviewerAuthProvider } from './context/InterviewerAuthContext'
import Layout from './components/Layout'
import InterviewerLayout from './components/InterviewerLayout'
import Dashboard from './pages/Dashboard'
import PositionList from './pages/PositionList'
import PositionForm from './pages/PositionForm'
import CandidateList from './pages/CandidateList'
import CandidateDetail from './pages/CandidateDetail'
import InterviewList from './pages/InterviewList'
import InterviewForm from './pages/InterviewForm'
import TalentPool from './pages/TalentPool'
import InterviewerLogin from './pages/InterviewerLogin'
import InterviewerDashboard from './pages/InterviewerDashboard'
import InterviewerEvaluationForm from './pages/InterviewerEvaluationForm'

function App() {
  return (
    <RecruitProvider>
      <InterviewerAuthProvider>
        <Routes>
          <Route path="/interviewer/login" element={<InterviewerLogin />} />
          <Route path="/interviewer" element={<InterviewerLayout />}>
            <Route index element={<InterviewerDashboard />} />
            <Route path="dashboard" element={<InterviewerDashboard />} />
            <Route path="evaluate/:id" element={<InterviewerEvaluationForm />} />
          </Route>

          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="positions" element={<PositionList />} />
            <Route path="positions/new" element={<PositionForm />} />
            <Route path="candidates" element={<CandidateList />} />
            <Route path="candidates/:id" element={<CandidateDetail />} />
            <Route path="interviews" element={<InterviewList />} />
            <Route path="interviews/new" element={<InterviewForm />} />
            <Route path="talent-pool" element={<TalentPool />} />
          </Route>
        </Routes>
      </InterviewerAuthProvider>
    </RecruitProvider>
  )
}

export default App
