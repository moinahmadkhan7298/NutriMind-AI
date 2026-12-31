import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import FoodLibrary from './pages/FoodLibrary';
import DietPlanner from './pages/DietPlanner';
import RiskAnalysis from './pages/RiskAnalysis';
import Profile from './pages/Profile';
import SeniorCare from './pages/SeniorCare';
import { AuthProvider } from './hooks/useAuth';
import { ThemeProvider } from './hooks/useTheme';
import { LanguageProvider } from './hooks/useLanguage';
import SayaarAgent from './components/AIAssistant';
import { ProtectedRoute } from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import { GradientWave } from '@/components/ui/gradient-wave';

// SAYAAR Nutrition Agent & Vision Scanner (active on authenticated workspace routes)
function AssistantGate() {
  const { pathname } = useLocation();
  if (pathname === '/') return null;
  return <SayaarAgent />;
}

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Router>
        <ErrorBoundary>
          <AuthProvider>
            <GradientWave />
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/food-library"
                element={
                  <ProtectedRoute>
                    <FoodLibrary />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/library"
                element={
                  <ProtectedRoute>
                    <FoodLibrary />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/diet-planner"
                element={
                  <ProtectedRoute>
                    <DietPlanner />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/planner"
                element={
                  <ProtectedRoute>
                    <DietPlanner />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/risk-analysis"
                element={
                  <ProtectedRoute>
                    <RiskAnalysis />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/risks"
                element={
                  <ProtectedRoute>
                    <RiskAnalysis />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/senior-nutrition"
                element={
                  <ProtectedRoute>
                    <SeniorCare />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seniors"
                element={
                  <ProtectedRoute>
                    <SeniorCare />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile initialTab="profile" />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Profile initialTab="settings" />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <AssistantGate />
          </AuthProvider>
        </ErrorBoundary>
      </Router>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
