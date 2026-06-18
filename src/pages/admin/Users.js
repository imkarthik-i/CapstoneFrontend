import { useState, useEffect, useCallback } from 'react';
import { userAPI } from '../../services/api';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import StatusBadge from '../../components/ui/StatusBadge';
import Breadcrumb from '../../components/ui/Breadcrumb';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import { FiEdit2, FiTrash2, FiToggleLeft, FiToggleRight, FiUsers } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editModal, setEditModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editForm, setEditForm] = useState({ username: '', email: '', role: 'ROLE_CUSTOMER' });
  const [saving, setSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await userAPI.getAll();
      const data = Array.isArray(res.data) ? res.data : [];
      setUsers(data);
    } catch (err) {
      setError('Failed to load users');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const handleEdit = (user) => {
    setSelectedUser(user);
    setEditForm({ username: user.username || '', email: user.email || '', role: user.role || 'ROLE_CUSTOMER' });
    setEditModal(true);
  };

  const handleSave = async () => {
    if (!selectedUser) return;
    setSaving(true);
    try {
      await userAPI.update(selectedUser.id || selectedUser.userId, editForm);
      toast.success('User updated successfully');
      setEditModal(false);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedUser) return;
    setSaving(true);
    try {
      await userAPI.delete(selectedUser.id || selectedUser.userId);
      toast.success('User deleted successfully');
      setDeleteConfirm(false);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (user) => {
    try {
      const isActive = user.status !== 'INACTIVE';
      if (isActive) {
        await userAPI.deactivate(user.id || user.userId);
        toast.success('User deactivated');
      } else {
        await userAPI.activate(user.id || user.userId);
        toast.success('User activated');
      }
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to toggle status');
    }
  };

  const columns = [
    { header: 'ID', accessor: 'userId', sortable: true },
    { header: 'Username', accessor: 'username', sortable: true },
    { header: 'Email', accessor: 'email', sortable: true },
    {
      header: 'Role',
      accessor: 'role',
      cell: (row) => <StatusBadge status={row.role} />,
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: (row) => <StatusBadge status={row.status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE'} />,
    },
    {
      header: 'Created',
      accessor: 'createdDate',
      cell: (row) => row.createdDate ? new Date(row.createdDate).toLocaleDateString() : '—',
    },
    {
      header: 'Actions',
      accessor: 'actions',
      cell: (row) => (
        <div className="flex items-center gap-1">
          <button onClick={(e) => { e.stopPropagation(); handleEdit(row); }} className="btn-ghost p-1.5 text-blue-500" title="Edit">
            <FiEdit2 className="h-3.5 w-3.5" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); toggleStatus(row); }} className="btn-ghost p-1.5 text-amber-500" title={row.status === 'INACTIVE' ? 'Activate' : 'Deactivate'}>
            {row.status === 'INACTIVE' ? <FiToggleRight className="h-3.5 w-3.5" /> : <FiToggleLeft className="h-3.5 w-3.5" />}
          </button>
          <button onClick={(e) => { e.stopPropagation(); setSelectedUser(row); setDeleteConfirm(true); }} className="btn-ghost p-1.5 text-red-500" title="Delete">
            <FiTrash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  if (error) return <ErrorState message={error} onRetry={loadUsers} />;

  return (
    <div>
      <Breadcrumb items={[{ label: 'Users' }]} />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white">User Management</h1>
          <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">{users.length} users registered</p>
        </div>
      </div>

      {users.length === 0 && !loading ? (
        <EmptyState icon={FiUsers} title="No users found" message="Users will appear here once they register." />
      ) : (
        <DataTable
          columns={columns}
          data={users}
          loading={loading}
          searchable
          searchPlaceholder="Search users..."
        />
      )}

      <Modal open={editModal} onClose={() => setEditModal(false)} title="Edit User">
        <div className="space-y-4">
          <div>
            <label className="label">Username</label>
            <input type="text" value={editForm.username} onChange={e => setEditForm({ ...editForm, username: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label">Role</label>
            <select value={editForm.role} onChange={e => setEditForm({ ...editForm, role: e.target.value })} className="select-field">
              <option value="ROLE_CUSTOMER">Customer</option>
              <option value="ROLE_ADMIN">Admin</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setEditModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteConfirm}
        onClose={() => setDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete User"
        message={`Are you sure you want to delete "${selectedUser?.username}"? This action cannot be undone.`}
        loading={saving}
      />
    </div>
  );
}
