import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import axios from 'axios'

const API_BASE = '/api'
const InterviewerAuthContext = createContext()

const STORAGE_KEY = 'interviewer_auth'

export const InterviewerAuthProvider = ({ children }) => {
  const [interviewer, setInterviewer] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        setInterviewer(JSON.parse(stored))
      } catch (e) {
        localStorage.removeItem(STORAGE_KEY)
      }
    }
  }, [])

  const login = useCallback(async (email, password) => {
    setLoading(true)
    try {
      const res = await axios.post(`${API_BASE}/interviewers/login`, { email, password })
      if (res.data.success) {
        setInterviewer(res.data.data)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(res.data.data))
      }
      return res.data
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    setInterviewer(null)
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  return (
    <InterviewerAuthContext.Provider value={{ interviewer, loading, login, logout }}>
      {children}
    </InterviewerAuthContext.Provider>
  )
}

export const useInterviewerAuth = () => useContext(InterviewerAuthContext)
