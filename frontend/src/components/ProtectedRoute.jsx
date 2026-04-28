import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function ProtectedRoute({ roles, denyRoles, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (denyRoles?.length && user.roles?.some((role) => denyRoles.includes(role))) {
    return <Navigate to="/dashboard" replace />
  }
  if (!roles || roles.length === 0) return children
  const allowed = user.roles?.some((role) => roles.includes(role))
  return allowed ? children : <Navigate to="/dashboard" replace />
}

