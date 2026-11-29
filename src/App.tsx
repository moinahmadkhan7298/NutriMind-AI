import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import FoodLibrary from './pages/FoodLibrary';
import DietPlanner from './pages/DietPlanner';
import RiskAnalysis from './pages/RiskAnalysis';
import Profile from './pages/Profile';
import { AuthProvider } from './hooks/useAuth';
import AIAssistant from './components/AIAssistant';
import { ProtectedRoute } from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  return (
    <Router>
      <ErrorBoundary>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            
            <Route path="/library" element={
              <ProtectedRoute>
                <FoodLibrary />
              </ProtectedRoute>
            } />
            
            <Route path="/planner" element={
              <ProtectedRoute>
                <DietPlanner />
              </ProtectedRoute>
            } />
            
            <Route path="/risks" element={
              <ProtectedRoute>
                <RiskAnalysis />
              </ProtectedRoute>
            } />
            
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />

            {/* Catch all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <AIAssistant />
        </AuthProvider>
      </ErrorBoundary>
    </Router>
  );
}

export default App;
