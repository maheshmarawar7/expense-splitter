import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { expenseAPI, groupAPI } from '../api';
import { CreditCard, Plus, ArrowLeft, Clock, Users } from 'lucide-react';

/**
 * AddExpense - standalone page to add a new expense to a group.
 * User selects group, enters description, amount, and who paid.
 * Expense is split equally among all group members automatically.
 */
export default function AddExpense() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Step state: 1 = select group, 2 = enter expense details
  const [step, setStep] = useState(1);
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [members, setMembers] = useState([]);

  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    paidBy: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadGroups();
  }, [user?.id]);

  const loadGroups = async () => {
    if (!user?.id) return;
    try {
      const res = await groupAPI.getUserGroups(user.id);
      setGroups(res.data.data || []);
    } catch (err) {
      console.error('Error loading groups:', err);
    }
  };

  const loadMembers = async (groupId) => {
    try {
      const res = await groupAPI.getMembers(groupId);
      setMembers(res.data.data || []);
    } catch (err) {
      console.error('Error loading members:', err);
    }
  };

  const handleGroupSelect = (groupId) => {
    const group = groups.find((g) => g.id === groupId);
    setSelectedGroup(group);
    loadMembers(groupId);
    setStep(2);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await expenseAPI.add({
        groupId: selectedGroup.id,
        description: formData.description,
        amount: formData.amount,
        paidBy: Number(formData.paidBy),
      });
      navigate(`/groups/${selectedGroup.id}`);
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

  // Step 1: Select Group
  if (step === 1) {
    return (
      <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 mb-8">
          <Link
            to="/dashboard"
            className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
          >
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-2xl font-bold text-dark">Add Expense</h1>
        </div>

        <div className="bg-white rounded-xl shadow border border-gray-200 p-8">
          <h2 className="text-lg font-semibold text-dark mb-6">Select Group</h2>
          <p className="text-gray-500 mb-6">
            Choose which group this expense belongs to. The expense will be split equally among all members.
          </p>

          {groups.length === 0 ? (
            <div className="text-center py-12">
              <Users size={48} className="mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-dark">No groups found</h3>
              <p className="text-gray-500">
                You need to create or join a group before adding expenses.
              </p>
              <Link
                to="/groups"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primaryDark"
              >
                <Plus size={14} /> Go to Groups
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {groups.map((group) => (
                <button
                  key={group.id}
                  onClick={() => handleGroupSelect(group.id)}
                  className="w-full flex items-center justify-between px-6 py-4 rounded-lg border border-gray-200 bg-white hover:border-primary hover:bg-blue-50 transition-colors text-left"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-dark">
                      {group.name}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {group.description || 'No description'} •
                      Invite: {group.inviteCode}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-primary">
                    Select →
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Step 2: Enter Expense Details
  return (
    <div className="max-w-xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 mb-8">
        <Link
          to="/groups"
          className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-dark">Add Expense</h1>
      </div>

      <div className="bg-white rounded-xl shadow border border-gray-200 p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
            2
          </div>
          <div>
            <h2 className="text-lg font-semibold text-dark">
              {selectedGroup?.name}
            </h2>
            <p className="text-xs text-gray-500">
              {members.length} members • Equal split
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-100 rounded-lg text-red-700 text-sm flex items-center gap-2">
            <span className="w-5 h-5 text-red-500">!</span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Expense Description
            </label>
            <input
              type="text"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="e.g., Electricity bill, Groceries, Dinner"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Total Amount (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">₹</span>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                placeholder="0.00"
                step="0.01"
                min="0"
                className="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                required
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Will be split equally among {members.length} members
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Paid By (User ID)
            </label>
            <div className="relative">
              <Users size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="number"
                name="paidBy"
                value={formData.paidBy}
                onChange={handleChange}
                placeholder="Enter user ID"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                required
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="text-xs font-medium text-gray-600">Members:</span>
              {members.map((m) => (
                <span
                  key={m.userId}
                  className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
                >
                  #{m.userId}
                </span>
              ))}
            </div>
          </div>

          {/* Split preview */}
          {formData.amount && members.length > 0 && (
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Share per person ({members.length} members):
                </span>
                <span className="text-sm font-bold text-blue-700">
                  ₹{(Number(formData.amount) / members.length).toFixed(2)}
                </span>
              </div>
            </div>
          )}

          <div className="pt-4 flex gap-3">
            <Link
              to="/groups"
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium text-center hover:bg-gray-50 transition-colors"
            >
              Cancel
            </Link>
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
