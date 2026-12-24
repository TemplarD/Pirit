import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './authMiddleware'
import Login from './Login'
import App from './App'

/**
 * Защищённая оболочка: проверяет сессию и рендерит основную админку (App).
 * Разделы (товары, услуги, заявки, заказы, SEO, навигация, настройки, аналитика)
 * описаны в App.tsx — это единственный источник списка ресурсов.
 */
function ProtectedAdmin() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          fontSize: '18px',
        }}
      >
        <div>🔄 Загрузка админ-панели...</div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <App />
}

export default function AppWithAuth() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/*" element={<ProtectedAdmin />} />
      </Routes>
    </Router>
  )
}
