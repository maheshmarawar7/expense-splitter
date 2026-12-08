import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { groupAPI } from '../api';
import { Users, Plus, Search, ChevronRight } from 'lucide-react';

/**
 * Groups - page to view all user groups and create new ones.
 * Shows list of groups with invite codes and member counts.
 */
export default function Groups() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadGroups();
  }, [user?.id]);

  const loadGroups = async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const res = await groupAPI.getUserGroups(user.id);
      setGroups(res.data.data || []);
    } catch (err) {
      console.error('Error loading groups:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredGroups = groups.filter((g) =>
    g.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateGroup = () => {
    navigate('/groups'); // Same page, we'll show create form below
  };

  if (loading) {
    return (
      <div className="min-h-[600px] flex flex-col items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mb-4"></div>
        <p className="text-gray-500">Loading groups...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark">Groups</h1>
          <p className="text-gray-500">
            Manage your roommate groups and shared expenses
          </p>
        </div>
        <button
          onClick={() => navigate('/groups/create')}
          className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-lg font-medium hover:bg-primaryDark transition-colors shadow-sm"
        >
          <Plus size={18} /> Create Group
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search groups..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
        />
      </div>

      {/* Create Group Form */}
      {window.location.pathname === '/groups/create' && (
        <CreateGroupForm onSuccess={loadGroups} userId={user.id} />
      )}

      {/* Groups List */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        {filteredGroups.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Users size={48} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-dark">No groups found</h3>
            <p className="text-gray-500">
              {searchTerm ? 'Try adjusting your search' : "You haven't joined any groups yet."}
            </p>
            {!searchTerm && (
              <button
                onClick={handleCreateGroup}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primaryDark"
              >
                <Plus size={14} /> Create your first group
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredGroups.map((group) => (
              <div
                key={group.id}
                className="px-6 py-4 flex items-center justify-between group hover:bg-gray-50 cursor-pointer"
                onClick={() => navigate(`/groups/${group.id}`)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                    <Users size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-dark">{group.name}</h3>
                    <p className="text-xs text-gray-500">
                      {group.description || 'No description'}
                    </p>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded mt-1 inline-block">
                      Invite: {group.inviteCode}
                    </span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * CreateGroupForm - inline form for creating a new group
 */
function CreateGroupForm({ onSuccess, userId }) {
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await groupAPI.create({ ...formData, createdBy: userId });
      onSuccess();
      // Reset form and redirect
      setFormData({ name: '', description: '' });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to create group'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow border border-gray-200 p-6 mb-6">
      <h3 className="text-lg font-semibold text-dark mb-4">Create New Group</h3>
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Group Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={(e) =>
              setFormData({ ...formData, name: e.target.value })
            }
            placeholder="e.g., Roommates 2024"
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description (optional)
          </label>
          <input
            type="text"
            name="description"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            placeholder="e.g., Flat expenses for 3 roommates"
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary hover:bg-primaryDark disabled:bg-gray-300 text-white font-semibold py-2.5 rounded-lg transition-colors"
        >
          {loading ? 'Creating...' : 'Create Group'}
        </button>
        <button
          type="button"
          onClick={() => {
            window.history.pushState({}, '', '/groups');
            onSuccess();
          }}
          className="w-full mt-2 text-sm text-gray-500 hover:text-gray-700"
        >
          Cancel
        </button>
      </form>
    </div>
  );
}
