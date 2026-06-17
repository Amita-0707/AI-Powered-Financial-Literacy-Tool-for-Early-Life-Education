import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import useAuthStore from './store/authStore';
import useThemeStore from './store/themeStore';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Layout from './components/Layout';
import Modules from './pages/Modules';
import ModuleDetail from './pages/ModuleDetail';
import Chatbot from './pages/Chatbot';
import Quizzes from './pages/Quizzes';
import Quiz from './pages/Quiz';
import Simulation from './pages/Simulation';
import Progress from './pages/Progress';
import AdminDashboard from './pages/AdminDashboard';
import AdminModules from './pages/AdminModules';
import AdminQuestions from './pages/AdminQuestions';
import AdminUsers from './pages/AdminUsers';
import AdminScenarios from './pages/AdminScenarios';

const ProtectedRoute = ({ children, role }) => {
  const { isAuthenticated, user } = useAuthStore();
  
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} />;
  }
  
  return children;
};

function App() {
  const { initTheme } = useThemeStore();
  const { user } = useAuthStore();
  
  useEffect(() => {
    initTheme();
  }, []);

  const getHomeRedirect = () => {
    if (!user) return <Landing />;
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} />;
  };

  const getAuthRedirect = (component) => {
    if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} />;
    return component;
  };

  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={getHomeRedirect()} />
        <Route path="/login" element={getAuthRedirect(<Login />)} />
        <Route path="/register" element={getAuthRedirect(<Register />)} />
        
        <Route path="/dashboard" element={
          <ProtectedRoute role="student">
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/modules" element={
          <ProtectedRoute role="student">
            <Modules />
          </ProtectedRoute>
        } />

        <Route path="/modules/:id" element={
          <ProtectedRoute role="student">
            <ModuleDetail />
          </ProtectedRoute>
        } />

        <Route path="/chatbot" element={
          <ProtectedRoute role="student">
            <Chatbot />
          </ProtectedRoute>
        } />

        <Route path="/quizzes" element={
          <ProtectedRoute role="student">
            <Quizzes />
          </ProtectedRoute>
        } />

        <Route path="/quiz/:topic" element={
          <ProtectedRoute role="student">
            <Quiz />
          </ProtectedRoute>
        } />

        <Route path="/simulation" element={
          <ProtectedRoute role="student">
            <Simulation />
          </ProtectedRoute>
        } />

        <Route path="/progress" element={
          <ProtectedRoute role="student">
            <Progress />
          </ProtectedRoute>
        } />

        <Route path="/admin" element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        } />

        <Route path="/admin/modules" element={
          <ProtectedRoute role="admin">
            <AdminModules />
          </ProtectedRoute>
        } />

        <Route path="/admin/questions" element={
          <ProtectedRoute role="admin">
            <AdminQuestions />
          </ProtectedRoute>
        } />

        <Route path="/admin/users" element={
          <ProtectedRoute role="admin">
            <AdminUsers />
          </ProtectedRoute>
        } />

        <Route path="/admin/scenarios" element={
          <ProtectedRoute role="admin">
            <AdminScenarios />
          </ProtectedRoute>
        } />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
