import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar/Sidebar";
import UserTable from "../../components/UserTable/UserTable";
import adminService from "../../services/AdminService";
import { useAuth } from "../../context/AdminAuthContext";
import { toast } from "react-toastify"; // ✅ ADD THIS
import "./ManageUsers.css";

const ManageUsers = () => {
  const [tenants, setTenants] = useState([]);
  const [landlords, setLandlords] = useState([]);
  const [filteredTenants, setFilteredTenants] = useState([]);
  const [filteredLandlords, setFilteredLandlords] = useState([]);
  const [searchInput, setSearchInput] = useState(""); // immediate input
  const [search, setSearch] = useState(""); // debounced value used for filtering
  const [statusFilter, setStatusFilter] = useState("all");
  const [nameSort, setNameSort] = useState("none"); // none | asc | desc
  const [statusSort, setStatusSort] = useState("none"); // none | asc | desc
  const [tenantPage, setTenantPage] = useState(1);
  const [landlordPage, setLandlordPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState(null);
  const { token, logout, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!token) {
      setError('Not authenticated');
      setLoading(false);
      return;
    }

  const fetchUsers = async () => {
      try {
    const users = await adminService.getUsers();
    if (!users) throw new Error('No data returned');

        if (!Array.isArray(users)) {
          throw new Error('Invalid data format');
        }

  const t = users.filter(user => user.role === 'tenant');
  const l = users.filter(user => user.role === 'landlord');
  setTenants(t);
  setLandlords(l);
  setFilteredTenants(t);
  setFilteredLandlords(l);
        setError(null);
      } catch (error) {
        const status = error.response?.status;
        console.error('ManageUsers fetch error status=', status, 'data=', error.response?.data, 'message=', error.message);
        if (status === 401) {
          setError('Session expired. Please login again.');
          logout();
        } else if (status === 403) {
          setError('Access denied (403). Your account may not be admin.');
        } else {
          setError(error.response?.data?.message || 'Failed to load users.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [token, logout]);

  // Debounce search input
  useEffect(()=>{
    const id = setTimeout(()=> setSearch(searchInput.trim()), 350);
    return ()=> clearTimeout(id);
  }, [searchInput]);

  // Derived filter/sort
  useEffect(()=>{
    const apply = (list) => {
      let out = [...list];
      if (search.trim()) {
        const q = search.toLowerCase();
        out = out.filter(u => (u.fullName || u.username || '').toLowerCase().includes(q) || (u.email||'').toLowerCase().includes(q));
      }
      if (statusFilter !== 'all') {
        out = out.filter(u => u.status === statusFilter);
      }
      if (nameSort !== 'none') {
        out.sort((a,b)=>{
          const A = (a.fullName || a.username || '').toLowerCase();
          const B = (b.fullName || b.username || '').toLowerCase();
            if (A < B) return nameSort === 'asc' ? -1 : 1;
            if (A > B) return nameSort === 'asc' ? 1 : -1;
            return 0;
        });
      }
      if (statusSort !== 'none') {
        out.sort((a,b)=>{
          const order = a.status.localeCompare(b.status);
          return statusSort === 'asc' ? order : -order;
        });
      }
      return out;
    };
    setFilteredTenants(apply(tenants));
    setFilteredLandlords(apply(landlords));
  }, [search, statusFilter, nameSort, statusSort, tenants, landlords]);

  const toggleNameSort = () => {
    setNameSort(s => s === 'none' ? 'asc' : s === 'asc' ? 'desc' : 'none');
  };

  const toggleStatusSort = () => {
    setStatusSort(s => s === 'none' ? 'asc' : s === 'asc' ? 'desc' : 'none');
  };

  // Adjust pages when filters change
  useEffect(()=>{
    setTenantPage(1);
    setLandlordPage(1);
  }, [search, statusFilter, nameSort, statusSort, pageSize]);

  // Pagination slices
  const paginate = (list, page) => {
    const start = (page-1)*pageSize;
    return list.slice(start, start + pageSize);
  };
  const tenantTotalPages = Math.max(1, Math.ceil(filteredTenants.length / pageSize));
  const landlordTotalPages = Math.max(1, Math.ceil(filteredLandlords.length / pageSize));
  const paginatedTenants = paginate(filteredTenants, Math.min(tenantPage, tenantTotalPages));
  const paginatedLandlords = paginate(filteredLandlords, Math.min(landlordPage, landlordTotalPages));

  const handleBan = async (userId, userType) => {
    try {
      const user = [...tenants, ...landlords].find(u => u._id === userId);
      const isBanned = user.status === 'banned';

      if (isBanned) {
        await adminService.unbanUser(userId, token);
        toast.success("User unbanned successfully");
      } else {
        await adminService.banUser(userId, token);
        toast.success("User banned and logged out from all devices");
      }

      // Update the state
      if (userType === 'tenant') {
  setTenants(tenants.map(u =>
          u._id === userId ? { ...u, status: isBanned ? 'active' : 'banned' } : u
        ));
      } else {
  setLandlords(landlords.map(u =>
          u._id === userId ? { ...u, status: isBanned ? 'active' : 'banned' } : u
        ));
      }
    } catch (error) {
      console.error('Error updating user status:', error);
      setError('Failed to update user status');
      toast.error('Failed to update user status');
    }
  };

  const handleDelete = async (userId, userType) => {
    try {
      await adminService.deleteUser(userId, token);

      if (userType === 'tenant') {
  setTenants(tenants.filter(u => u._id !== userId));
      } else {
  setLandlords(landlords.filter(u => u._id !== userId));
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      setError('Failed to delete user');
    }
  };

  if (authLoading) {
    return <div>Loading authentication...</div>;
  }

  if (loading) {
    return <div>Loading users...</div>;
  }

  return (
    <div className={`manage-users-container ${sidebarOpen ? 'sidebar-visible' : ''}`}>
      <div className="mu-mobile-bar">
        <button className="mu-menu-btn" onClick={()=>setSidebarOpen(o=>!o)}>{sidebarOpen ? '✕' : '☰'}</button>
        <span className="mu-mobile-title">Manage Users</span>
      </div>
      <Sidebar />
      <div className="manage-users" onClick={()=> sidebarOpen && setSidebarOpen(false)}>
        <div className="mu-controls">
          <div className="mu-search-wrap">
            <input
              type="text"
              placeholder="Search name or email..."
              value={searchInput}
              onChange={e=>setSearchInput(e.target.value)}
            />
          </div>
          <div className="mu-filters">
            <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="banned">Banned</option>
            </select>
            <button type="button" className="sort-btn" onClick={toggleNameSort}>Name {nameSort === 'none' ? '' : nameSort === 'asc' ? '↑' : '↓'}</button>
            <button type="button" className="sort-btn alt" onClick={toggleStatusSort}>Status {statusSort === 'none' ? '' : statusSort === 'asc' ? '↑' : '↓'}</button>
            <select value={pageSize} onChange={e=>setPageSize(Number(e.target.value))} className="page-size-select">
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>
        <h2>Manage Users</h2>
        {error && <div className="error-message">{error}</div>}

        <h3>Tenants ({filteredTenants.length})</h3>
        <UserTable
          users={paginatedTenants}
          onBan={handleBan}
          onDelete={handleDelete}
          userType="tenant"
          loading={loading}
        />
        <div className="pagination-bar">
          <button disabled={tenantPage===1} onClick={()=>setTenantPage(p=>Math.max(1,p-1))}>Prev</button>
          <span>Page {tenantPage} / {tenantTotalPages}</span>
          <button disabled={tenantPage===tenantTotalPages} onClick={()=>setTenantPage(p=>Math.min(tenantTotalPages,p+1))}>Next</button>
        </div>

        <h3>Landlords ({filteredLandlords.length})</h3>
        <UserTable
          users={paginatedLandlords}
          onBan={handleBan}
          onDelete={handleDelete}
          userType="landlord"
          loading={loading}
        />
        <div className="pagination-bar">
          <button disabled={landlordPage===1} onClick={()=>setLandlordPage(p=>Math.max(1,p-1))}>Prev</button>
          <span>Page {landlordPage} / {landlordTotalPages}</span>
          <button disabled={landlordPage===landlordTotalPages} onClick={()=>setLandlordPage(p=>Math.min(landlordTotalPages,p+1))}>Next</button>
        </div>
      </div>
    </div>
  );
};

export default ManageUsers;