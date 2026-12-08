import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  groupAPI,
  expenseAPI,
  balanceAPI,
} from '../api';
import {
  Users,
  Plus,
  CreditCard,
  DollarSign,
  ChevronLeft,
  ArrowRight,
  Clock,
  Menu,
  X,
} from 'lucide-react';

/**
 * GroupDetails - page showing group members, expenses, and options to add expense.
 */
export default function GroupDetails() {
  const { groupId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addExpenseOpen, setAddExpenseOpen] = useState(false);

  useEffect(() => {
    loadGroupData();
  }, [groupId]);

  const loadGroupData = async () => {
    try {
      setLoading(true);
      const [groupRes, membersRes, expensesRes] = await Promise.all([
        groupAPI.getById(groupId),
        groupAPI.getMembers(groupId),
        expenseAPI.getByGroup(groupId),
      ]);
      setGroup(groupRes.data.data);
      setMembers(membersRes.data.data || []);
      setExpenses(expensesRes.data.data || []);
    } catch (err) {
      console.error('Error loading group:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = expenses.reduce(
    (sum, e) => sum + Number(e.amount),
    0
  );

  if (loading) {
    return (
      <div className="min-h-[600px] flex flex-col items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mb-4"></div>
        <p className="text-gray-500">Loading group details...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/groups')}
            className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-dark">{group?.name}</h1>
            <p className="text-sm text-gray-500">
              {members.length} members • Invite: {group?.inviteCode}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setAddExpenseOpen(true)}
            className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-lg font-medium hover:bg-primaryDark transition-colors shadow-sm"
          >
            <Plus size={18} /> Add Expense
          </button>
        </div>
      </div>

      {/* Group Info Card */}
      <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <InfoCard title="Total Expenses" value={`₹${totalAmount.toLocaleString()}`} />
          <InfoCard title="Members" value={members.length} />
          <InfoCard title="Invite Code" value={group?.inviteCode} />
        </div>

        {/* Members List */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-dark">Members</h2>
        </div>
        <div className="space-y-2">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between px-4 py-3 rounded-lg bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-medium">
                  {member.userId?.toString().charAt(0) || 'U'}
                </div>
                <div>
                  <p className="text-sm font-medium text-dark">
                    User {member.userId}
                  </p>
                  <p className="text-xs text-gray-500">
                    Joined {new Date(member.joinedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                Active
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Add Expense Modal */}
      {addExpenseOpen && (
        <AddExpenseModal
          groupId={groupId}
          onClose={() => setAddExpenseOpen(false)}
          onSuccess={loadGroupData}
        />
      )}

      {/* Expenses List */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-dark">Expenses</h2>
          <span className="text-sm font-medium text-primary">
            ₹{totalAmount.toLocaleString()}
          </span>
        </div>

        {expenses.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <CreditCard size={48} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-dark">No expenses yet</h3>
            <p className="text-gray-500">Add your first expense to start tracking</p>
            <button
              onClick={() => setAddExpenseOpen(true)}
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primaryDark"
            >
              <Plus size={14} /> Add Expense
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {expenses.map((expense) => (
              <div key={expense.id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-dark">{expense.description}</h3>
                    <p className="text-xs text-gray-500">
                      <Clock size={12} className="mr-1" />
                      {new Date(expense.createdAt).toLocaleDateString()} • Paid by #{expense.paidBy}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-dark">
                      ₹{expense.amount.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * InfoCard - small info card
 */
function InfoCard({ title, value }) {
  return (
    <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{title}</p>
      <p className="text-lg font-bold text-dark mt-1">{value}</p>
    </div>
  );
}

/**
 * AddExpenseModal - modal dialog for adding a new expense
 */
function AddExpenseModal({ groupId, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    paidBy: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await expenseAPI.add({
        groupId: Number(groupId),
        description: formData.description,
        amount: formData.amount,
        paidBy: Number(formData.paidBy),
      });
      onClose();
      onSuccess();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to add expense'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Modal */}
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 mx-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-dark">Add Expense</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <input
              type="text"
              name="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="e.g., Electricity bill"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">₹</span>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: e.target.value })
                }
                placeholder="0.00"
                step="0.01"
                min="0"
                className="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Paid By (User ID)
            </label>
            <input
              type="number"
              name="paidBy"
              value={formData.paidBy}
              onChange={(e) =>
                setFormData({ ...formData, paidBy: e.target.value })
              }
              placeholder="e.g., 1"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Enter the user ID of the person who paid
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary hover:bg-primaryDark disabled:bg-gray-300 text-white font-semibold py-2.5 rounded-lg transition-colors"
            >
              {loading ? 'Adding...' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
