import { Routes, Route } from 'react-router-dom'
import { RecruitProvider } from './context/RecruitContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import PositionList from './pages/PositionList'
import PositionForm from './pages/PositionForm'
import CandidateList from './pages/CandidateList'
import CandidateDetail from './pages/CandidateDetail'
import InterviewList from './pages/InterviewList'
import InterviewForm from './pages/InterviewForm'
import TalentPool from './pages/TalentPool'

function App() {
  return (
    <RecruitProvider>
      <Routes>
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
    </RecruitProvider>
  )
}

export default App
