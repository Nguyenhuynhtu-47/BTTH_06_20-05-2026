import { createContext, useContext, useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { logout as logoutAction } from '../../store/authSlice'
import { fetchProfile } from '../../store/profileSlice'

const AuthContext = createContext(null)

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}

export function AuthProvider({ children }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { token, user } = useSelector((state) => state.auth)
  const { data: profile, loading, error } = useSelector(
    (state) => state.profile,
  )

  useEffect(() => {
    if (!token) return
    if (!profile || (user && profile.id !== user.id)) {
      dispatch(fetchProfile())
    }
  }, [dispatch, token, profile, user])

  const refreshProfile = () => dispatch(fetchProfile())

  const logout = () => {
    dispatch(logoutAction())
    navigate('/login', { replace: true })
  }

  const value = useMemo(
    () => ({
      token,
      user,
      profile,
      loading,
      error,
      refreshProfile,
      logout,
    }),
    [token, user, profile, loading, error],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
