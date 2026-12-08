import { useState, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  balanceAPI,
  groupAPI,
} from '../api';
import {
  DollarSign,
  Users,
  ChevronLeft,
  ArrowRight,
  Clock,
  SendHorizontal,
  Wallet,
} from 'lucide-react';

/**
 * BalanceSheet - page showing who owes money to whom and settlement suggestions.
 * Calculates net balances for all group members and suggests payments to settle debts.
 *
 * Example:
 *   Rahul pays ₹1200, Amit pays ₹600, Mahesh pays ₹0. Total = ₹1800.
 *   Equal share = ₹600 each.
 *   Balances: Rahul +₹600, Amit ₹0, Mahesh -₹600.
 *   Settlement: Mahesh pays Rahul ₹600.
 */
export default function BalanceSheet() {
  const { groupId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [balances, setBalances] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedMemberId, setSelectedMemberId] = useState(null);

  useEffect(() => {
    loadBalanceData();
  }, [groupId, user?.id]);

  const loadBalanceData = async () => {
    if (!groupId) return;

    try {
      setLoading(true);

      // Fetch group details
      const groupRes = await groupAPI.getById(groupId);
      setGroup(groupRes.data.data);

      // Fetch total expenses
      const totalRes = await balanceAPI.getTotalExpenses(groupId);
      setTotalExpenses(Number(totalRes.data.data?.total || 0));

      // Fetch settlement suggestions
      const settlementRes = await balanceAPI.getSettlementSuggestions(groupId);
      setSettlements(settlementRes.data.data || []);

      // Calculate individual balances for each member
      const membersRes = await groupAPI.getMembers(groupId);
      const members = membersRes.data.data || [];

      const memberBalances = await Promise.all(
        members.map(async (member) => {
          const balanceRes = await balanceAPI.getUserBalance(
            member.userId,
            groupId
          );
          return balanceRes.data.data;
        })
      );

      setBalances(memberBalances);
    } catch (err) {
      console.error('Error loading balance:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[600px] flex flex-col items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mb-4"></div>
        <p className="text-gray-500">Loading balance sheet...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(`/groups/${groupId}`)}
            className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-dark">
              Balance Sheet - {group?.name}
            </h1>
            <p className="text-sm text-gray-500">
              Total expenses: ₹{totalExpenses.toLocaleString()}
            </p>
          </div>
        </div>
        <Link
          to="/dashboard"
          className="text-sm font-medium text-primary hover:text-primaryDark flex items-center gap-1"
        >
          <ArrowRight size={14} /> Back to Dashboard
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <SummaryCard
          title="Total Expenses"
          value={`₹${totalExpenses.toLocaleString()}`}
          icon={<DollarSign className="w-5 h-5 text-primary" />}
          color="bg-blue-50"
        />
        <SummaryCard
          title="My Balance"
          value={
            balances.find((b) => b.userId === user?.id)?.netBalance >= 0
              ? `+₹${balances.find((b) => b.userId === user?.id)?.netBalance?.toLocaleString() || 0}`
              : `-₹${Math.abs(balances.find((b) => b.userId === user?.id)?.netBalance || 0).toLocaleString()}`
          }
          icon={
            balances.find((b) => b.userId === user?.id)?.netBalance >= 0
              ? <Wallet className="w-5 h-5 text-green-600" />
              : <SendHorizontal className="w-5 h-5 text-red-600" />
          }
          color={
            balances.find((b) => b.userId === user?.id)?.netBalance >= 0
              ? 'bg-green-50'
              : 'bg-red-50'
          }
        />
        <SummaryCard
          title="Settlements"
          value={settlements.length}
          icon={<Users className="w-5 h-5 text-emerald-600" />}
          color="bg-emerald-50"
        />
      </div>

      {/* Member Balances */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-dark">Member Balances</h2>
          <p className="text-sm text-gray-500 mt-1">
            Positive = others owe you • Negative = you owe others
          </p>
        </div>
        <div className="divide-y divide-gray-200">
          {balances.map((b) => {
            const isMe = b.userId === user?.id;
            const isPositive = b.netBalance >= 0;
            return (
              <div
                key={b.userId}
                className="px-6 py-4 flex items-center justify-between group hover:bg-gray-50 cursor-pointer"
                onClick={() => setSelectedMemberId(b.userId)}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${
                      isPositive
                        ? 'bg-green-100 text-green-600'
                        : b.netBalance === 0
                        ? 'bg-gray-100 text-gray-500'
                        : 'bg-red-100 text-red-600'
                    }`}
                  >
                    {b.fullName?.charAt(0) || b.username?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-dark">
                      {b.fullName || b.username}
                    </h3>
                    <p className="text-xs text-gray-500">
                      Paid: ₹{b.totalPaid.toLocaleString()} •
                      Owes: ₹{b.totalOwed.toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className={`text-right ${isMe ? 'font-bold' : ''}`}>
                  <span
                    className={`text-sm font-semibold ${
                      isPositive
                        ? 'text-green-600'
                        : b.netBalance === 0
                        ? 'text-gray-500'
                        : 'text-red-600'
                    }`}
                  >
                    {isPositive ? '+' : b.netBalance === 0 ? '' : '-'}
                    ₹{Math.abs(b.netBalance).toLocaleString()}
                  </span>
                  {isMe && (
                    <span className="text-xs text-gray-400 ml-1 block mt-0.5">
                      You
                    </span>
                  )}
                </div>
              </div>
            );
          })}
          {balances.length === 0 && (
            <div className="px-6 py-8 text-center text-gray-500">
              <p>No members found</p>
            </div>
          )}
        </div>
      </div>

      {/* Settlement Suggestions */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-dark">Settlement Suggestions</h2>
            <p className="text-sm text-gray-500 mt-1">
              Who should pay whom to settle all debts
            </p>
          </div>
          {settlements.length > 0 && (
            <button
              onClick={() => navigate('/dashboard')}
              className="text-xs font-medium text-primary hover:text-primaryDark px-3 py-1.5 rounded-lg border border-primary/20 bg-primary/5"
            >
              Mark all settled
            </button>
          )}
        </div>

        {settlements.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Wallet size={48} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-dark">All settled! ✅</h3>
            <p className="text-gray-500">
              No outstanding balances. Everyone is even.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {settlements.map((s, index) => (
              <div key={index} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs font-medium">
                      {index + 1}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-dark">
                        {s.fromName} pays
                      </p>
                      <p className="text-xs text-gray-500">to {s.toName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-red-600">
                      ₹{s.amount.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Selected Member Detail */}
      {selectedMemberId && (
        <MemberDetailModal
          member={balances.find((b) => b.userId === selectedMemberId)}
          onClose={() => setSelectedMemberId(null)}
        />
      )}
    </div>
  );
}

/**
 * SummaryCard - small summary statistic card
 */
function SummaryCard({ title, value, icon, color }) {
  return (
    <div className={`${color} rounded-xl p-6`}>
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className="w-8 h-8 rounded-lg bg-white/30 flex items-center justify-center">
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold text-dark">{value}</p>
    </div>
  );
}

/**
 * MemberDetailModal - shows detailed balance for a selected member
 */
function MemberDetailModal({ member, onClose }) {
  if (!member) return null;

  const isPositive = member.netBalance >= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 mx-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-dark">
            {member.fullName || member.username}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <span className="text-2xl">×</span>
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg bg-gray-50">
            <span className="text-sm text-gray-500">Total Paid</span>
            <span className="text-sm font-semibold text-dark">
              ₹{member.totalPaid.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between p-4 rounded-lg bg-gray-50">
            <span className="text-sm text-gray-500">Total Owes</span>
            <span className="text-sm font-semibold text-dark">
              ₹{member.totalOwed.toLocaleString()}
            </span>
          </div>
          <div
            className={`p-4 rounded-lg font-bold text-center ${
              isPositive
                ? 'bg-green-50 text-green-700 border border-green-100'
                : member.netBalance === 0
                ? 'bg-gray-50 text-gray-600 border border-gray-100'
                : 'bg-red-50 text-red-700 border border-red-100'
            }`}
          >
            {isPositive ? 'Others owe you' : member.netBalance === 0 ? 'You are settled' : 'You owe others'}
            <br />
            {isPositive
              ? `+₹${member.netBalance.toLocaleString()}`
              : member.netBalance === 0
              ? '₹0'
              : `-₹${Math.abs(member.netBalance).toLocaleString()}`}
          </div>

          <div className="pt-4">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
              How it's calculated
            </p>
            <p className="text-sm text-gray-600">
              Net Balance = Total Paid - Total Owes<br />
              Positive amount means others should pay you.<br />
              Negative amount means you should pay others.
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full bg-primary hover:bg-primaryDark text-white font-semibold py-2.5 rounded-lg transition-colors"
        >
          Done
        </button>
      </div>
    </div>
  );
}
