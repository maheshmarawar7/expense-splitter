import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Groups from './pages/Groups';
import GroupDetails from './pages/GroupDetails';
import AddExpense from './pages/AddExpense';
import BalanceSheet from './pages/BalanceSheet';

/**
 * App - main application component with routing.
 *
 * Routes:
 *   /login          - Login page (public)
 *   /register       - Register page (public)
 *   /dashboard      - Dashboard (protected)
 *   /groups         - Groups list (protected)
 *   /groups/:id     - Group details (protected)
 *   /expenses/add   - Add expense (protected)
 *   /balances       - Balance sheet (protected)
 */
export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="pt-16 pb-8">
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/groups" element={<Groups />} />
              <Route path="/groups/:groupId" element={<GroupDetails />} />
              <Route path="/expenses/add" element={<AddExpense />} />
              <Route path="/balances" element={<BalanceSheet />} />
            </Route>
          </Routes>
        </main>
      </div>
    </AuthProvider>
  );
}
