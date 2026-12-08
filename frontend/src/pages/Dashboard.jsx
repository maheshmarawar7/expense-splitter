import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  groupAPI,
  balanceAPI,
  expenseAPI,
} from '../api';
import {
  DollarSign,
  Users,
  CreditCard,
  ArrowRight,
  ChevronRight,
  Clock,
  Plus,
} from 'lucide-react';

/**
 * Dashboard - main page showing expense summary, balances, and recent activity.
 * Displays total expenses, my payments, amount owed, and group information.
 */
export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalExpenses: 0,
    totalPaid: 0,
    totalOwed: 0,
    netBalance: 0,
  });
  const [groups, setGroups] = useState([]);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, [user?.id]);

  const loadDashboardData = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);

      // Fetch user's groups
      const groupsRes = await groupAPI.getUserGroups(user.id);
      setGroups(groupsRes.data.data || []);

      // Calculate stats from all groups
      let totalExpenses = 0;
      let totalPaid = 0;
      let totalOwed = 0;

      for (const group of groups) {
        // Total expenses for group
        const totalRes = await balanceAPI.getTotalExpenses(group.id);
        totalExpenses += Number(totalRes.data.data?.total || 0);

        // User balance in group
        const balanceRes = await balanceAPI.getUserBalance(user.id, group.id);
        const balance = balanceRes.data.data;
        totalPaid += Number(balance.totalPaid || 0);
        totalOwed += Number(balance.totalOwed || 0);
      }

      setStats({
        totalExpenses,
        totalPaid,
        totalOwed,
        netBalance: totalPaid - totalOwed,
      });

      // Fetch recent expenses from first group (if any)
      if (groups.length > 0) {
        const expensesRes = await expenseAPI.getByGroup(groups[0].id);
        const expenses = expensesRes.data.data || [];
        setRecentExpenses(expenses.slice(0, 5));
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = () => {
    navigate('/groups');
  };

  if (loading) {
    return (
      <div className="min-h-[600px] flex flex-col items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mb-4"></div>
        <p className="text-gray-500">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark">Dashboard</h1>
          <p className="text-gray-500">
            Welcome back, {user?.fullName || user?.username}
          </p>
        </div>
        <Link
          to="/groups"
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primaryDark transition-colors"
        >
          <Plus size={16} /> New Group
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Expenses"
          value={`₹${stats.totalExpenses.toLocaleString()}`}
          icon={<DollarSign className="w-6 h-6" />}
          color="bg-blue-500"
        />
        <StatCard
          title="My Payments"
          value={`₹${stats.totalPaid.toLocaleString()}`}
          icon={<CreditCard className="w-6 h-6" />}
          color="bg-green-500"
        />
        <StatCard
          title="I Owe"
          value={`₹${stats.totalOwed.toLocaleString()}`}
          icon={<DollarSign className="w-6 h-6" />}
          color="bg-orange-500"
        />
        <StatCard
          title="Net Balance"
          value={`₹${stats.netBalance.toLocaleString()}`}
          icon={
            stats.netBalance >= 0 ? (
              <Users className="w-6 h-6" />
            ) : (
              <CreditCard className="w-6 h-6" />
            )
          }
          color={stats.netBalance >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <QuickActionCard
          title="Create Group"
          description="Start a new roommate group"
          icon={<Users className="w-6 h-6 text-primary" />}
          onClick={handleCreateGroup}
        />
        <QuickActionCard
          title="Add Expense"
          description="Split a new expense"
          icon={<Plus className="w-6 h-6 text-green-600" />}
          onClick={() => navigate('/expenses/add')}
        />
        <QuickActionCard
          title="Balance Sheet"
          description="View settlements"
          icon={<DollarSign className="w-6 h-6 text-emerald-600" />}
          onClick={() => navigate('/balances')}
        />
      </div>

      {/* Recent Expenses */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-dark">Recent Expenses</h2>
          <Link
            to="/expenses/add"
            className="text-sm font-medium text-primary hover:text-primaryDark"
          >
            <ArrowRight size={14} className="ml-1" /> View All
          </Link>
        </div>

        {recentExpenses.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-500">
            <Clock className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p>No recent expenses</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {recentExpenses.map((expense) => (
              <div
                key={expense.id}
                className="px-6 py-4 flex items-center justify-between group hover:bg-gray-50"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500">
                    <CreditCard size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-dark">{expense.description}</h3>
                    <p className="text-xs text-gray-500">
                      <Clock size={12} className="mr-1" /> {new Date(expense.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-dark">-₹{expense.amount}</p>
                  <p className="text-xs text-gray-500">Paid by #{expense.paidBy}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Groups Overview */}
      {groups.length > 0 && (
        <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-dark">Your Groups</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {groups.map((group) => (
              <Link
                key={group.id}
                to={`/groups/${group.id}`}
                className="block px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-dark">{group.name}</h3>
                    <p className="text-xs text-gray-500">
                      Invite code: {group.inviteCode}
                    </p>
                  </div>
                  <ChevronRight size={16} className="text-gray-400" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * StatCard - reusable statistic card component
 */
function StatCard({ title, value, icon, color }) {
  return (
    <div className={`bg-white rounded-xl shadow border border-gray-200 p-6`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-dark mt-1">{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center text-white`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

/**
 * QuickActionCard - reusable quick action card
 */
function QuickActionCard({ title, description, icon, onClick }) {
  return (
    <div
      className="bg-white rounded-xl shadow border border-gray-200 p-6 cursor-pointer hover:border-primary transition-colors"
      onClick={onClick}
    >
      <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500 mb-4">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-dark">{title}</h3>
      <p className="text-xs text-gray-500 mt-1">{description}</p>
    </div>
  );
}
