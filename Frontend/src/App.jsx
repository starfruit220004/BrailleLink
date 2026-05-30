import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout';

// Pages
import Dashboard from './pages/dashboard';
import Learners from './pages/learners';
import Performance from './pages/performance';
import Lessons from './pages/lessons';
import Analytics from './pages/analytics';
import Schedules from './pages/schedules';
import Attendance from './pages/attendance';

// Auth
import Login from './authentication/login';
import Signup from './authentication/signup';
import ForgotPassword from './authentication/ForgotPassword';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="learners" element={<Learners />} />
            <Route path="performance" element={<Performance />} />
            <Route path="lessons" element={<Lessons />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="schedules" element={<Schedules />} />
            <Route path="attendance" element={<Attendance />} />
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
