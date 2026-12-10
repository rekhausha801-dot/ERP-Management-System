import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  ArrowLeft,
  Search,
  Filter,
  FileSpreadsheet,
  FileText,
  Plus,
  Eye,
  Edit2,
  Trash2,
  CheckCircle2,
  PauseCircle,
  MapPin,
  TrendingUp,
  TrendingDown,
  X,
  Phone,
  Mail,
  Calendar,
  Building,
  ChevronRight,
} from 'lucide-react';
import { Modal, Spin, App } from 'antd';
import branchService, { BranchItem, BranchSummary } from '../../services/branchService';

export const BranchManagementPage: React.FC = () => {
  const { message, modal } = App.useApp();
  const navigate = useNavigate();
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<BranchSummary>({
    totalBranches: 0,
    activeBranches: 0,
    inactiveBranches: 0,
    headOffice: 'Chennai',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [locationFilter, setLocationFilter] = useState('All Locations');

  // Modal states
  const [viewBranch, setViewBranch] = useState<BranchItem | null>(null);
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<BranchItem | null>(null);

  // Form states
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState('BRANCH');
  const [formManager, setFormManager] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formStatus, setFormStatus] = useState<'Active' | 'Inactive'>('Active');

  const fetchBranches = useCallback(async () => {
    try {
      setLoading(true);
      const [listRes, summaryRes] = await Promise.all([
        branchService.getAll({
          search: searchTerm || undefined,
          status: statusFilter !== 'All Status' ? statusFilter : undefined,
          location: locationFilter !== 'All Locations' ? locationFilter : undefined,
        }),
        branchService.getSummary(),
      ]);
      setBranches(listRes.data);
      if (summaryRes) {
        setSummary(summaryRes);
      }
    } catch (err: any) {
      console.error('Error fetching branches:', err);
      message.error(err.response?.data?.message || 'Failed to load branch records');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, statusFilter, locationFilter]);

  useEffect(() => {
    fetchBranches();
  }, [fetchBranches]);

  const filteredBranches = branches;

  const handleOpenAdd = () => {
    setEditingBranch(null);
    let nextNum = branches.length + 1;
    let nextCode = `BR-${String(nextNum).padStart(3, '0')}`;
    while (branches.some((b) => b.code?.toLowerCase() === nextCode.toLowerCase())) {
      nextNum++;
      nextCode = `BR-${String(nextNum).padStart(3, '0')}`;
    }
    setFormCode(nextCode);
    setFormName('');
    setFormType('BRANCH');
    setFormManager('Suresh R');
    setFormLocation('');
    setFormAddress('');
    setFormPhone('');
    setFormEmail('');
    setFormStatus('Active');
    setIsAddEditModalOpen(true);
  };

  const handleOpenEdit = (b: BranchItem) => {
    setEditingBranch(b);
    setFormCode(b.code);
    setFormName(b.name);
    setFormType(b.branchType || 'BRANCH');
    setFormManager(b.manager || 'Suresh R');
    setFormLocation(b.location);
    setFormAddress(b.address || '');
    setFormPhone(b.phone);
    setFormEmail(b.email);
    setFormStatus(b.status);
    setIsAddEditModalOpen(true);
  };

  const handleSaveBranch = async () => {
    if (!formName.trim()) {
      message.error('Please enter branch name');
      return;
    }
    if (!formLocation.trim()) {
      message.error('Please enter branch location');
      return;
    }

    try {
      if (editingBranch) {
        await branchService.update(editingBranch.id, {
          branchName: formName,
          branchType: formType,
          location: formLocation,
          address: formAddress,
          contactNumber: formPhone,
          email: formEmail,
          branchManagerName: formManager,
          status: formStatus,
        });
        message.success(`Branch ${formName} updated successfully!`);
      } else {
        await branchService.create({
          branchCode: formCode,
          branchName: formName,
          branchType: formType,
          location: formLocation,
          address: formAddress,
          contactNumber: formPhone,
          email: formEmail,
          branchManagerName: formManager,
          status: formStatus,
        });
        message.success(`Branch ${formName} created successfully!`);
      }
      setIsAddEditModalOpen(false);
      fetchBranches();
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Failed to save branch');
    }
  };

  const handleDelete = (id: string, name: string) => {
    modal.confirm({
      title: 'Deactivate / Remove Branch',
      content: `Are you sure you want to deactivate branch "${name}"? Historical records will be safely preserved.`,
      okText: 'Deactivate',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await branchService.delete(id);
          message.success('Branch deactivated successfully.');
          fetchBranches();
        } catch (err: any) {
          message.error(err.response?.data?.message || 'Failed to delete branch');
        }
      },
    });
  };

  return (
    <div
      style={{
        padding: '24px',
        backgroundColor: '#F8FAFC',
        minHeight: '100vh',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      }}
    >
      {/* 1. HERO HEADER BANNER */}
      <div
        style={{
          position: 'relative',
          background: 'linear-gradient(135deg, #F3EEFD 0%, #EBE4FB 100%)',
          borderRadius: '20px',
          padding: '24px 28px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          border: '1px solid #E4DAF8',
          boxShadow: '0 2px 10px rgba(114, 46, 209, 0.04)',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', zIndex: 1 }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(91, 33, 182, 0.28)',
            }}
          >
            <Building2 size={26} color="#ffffff" strokeWidth={2.2} />
          </div>
          <div>
            <h1
              style={{
                fontSize: '22px',
                fontWeight: 700,
                color: '#1E1B4B',
                margin: '0 0 4px 0',
                letterSpacing: '-0.3px',
              }}
            >
              Branch Management
            </h1>
            <p
              style={{
                fontSize: '13px',
                color: '#64748B',
                margin: 0,
                fontWeight: 400,
              }}
            >
              Manage branch details, operational status, and related information.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/app/dashboard')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: '#ffffff',
            color: '#1E1B4B',
            border: '1px solid #E2E8F0',
            borderRadius: '24px',
            padding: '9px 18px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
            transition: 'all 0.2s',
            zIndex: 1,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#ffffff')}
        >
          <ArrowLeft size={15} />
          Back to Dashboard
        </button>
      </div>

      {/* 2. TOP 4 KPI CARDS (Soft Pill KPI Design) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
          marginBottom: '20px',
        }}
      >
        {/* KPI 1: Total Branches (Soft Purple Tint) */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FAF7FF 0%, #F5EEFD 100%)',
            border: '1px solid rgba(124, 58, 237, 0.25)',
            borderRadius: 20,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(124, 58, 237, 0.06)',
            minHeight: 84,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: '#EDE9FE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4C1D95',
                flexShrink: 0,
              }}
            >
              <Building2 size={22} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.2 }}>
                Total Branches
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#4C1D95', lineHeight: 1.1, marginTop: 4 }}>
                {summary.totalBranches}
              </div>
            </div>
          </div>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              backgroundColor: 'rgba(124, 58, 237, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4C1D95',
              flexShrink: 0,
            }}
          >
            <ChevronRight size={16} />
          </div>
        </div>

        {/* KPI 2: Active Branches (Soft Emerald Tint) */}
        <div
          style={{
            background: 'linear-gradient(135deg, #F8FFF9 0%, #EEFDF3 100%)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            borderRadius: 20,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(16, 185, 129, 0.06)',
            minHeight: 84,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: '#DCFCE7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#10B981',
                flexShrink: 0,
              }}
            >
              <CheckCircle2 size={22} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.2 }}>
                Active Branches
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#059669', lineHeight: 1.1, marginTop: 4 }}>
                {summary.activeBranches}
              </div>
            </div>
          </div>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              backgroundColor: 'rgba(16, 185, 129, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#10B981',
              flexShrink: 0,
            }}
          >
            <ChevronRight size={16} />
          </div>
        </div>

        {/* KPI 3: Inactive Branches (Soft Amber / Warning Tint) */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FFFDF8 0%, #FFF5EB 100%)',
            border: '1px solid rgba(245, 158, 11, 0.25)',
            borderRadius: 20,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(245, 158, 11, 0.06)',
            minHeight: 84,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: '#FFE8CC',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#D97706',
                flexShrink: 0,
              }}
            >
              <PauseCircle size={22} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.2 }}>
                Inactive Branches
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#D97706', lineHeight: 1.1, marginTop: 4 }}>
                {summary.inactiveBranches}
              </div>
            </div>
          </div>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              backgroundColor: 'rgba(245, 158, 11, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#D97706',
              flexShrink: 0,
            }}
          >
            <ChevronRight size={16} />
          </div>
        </div>

        {/* KPI 4: Head Office (Soft Sky Blue Tint) */}
        <div
          style={{
            background: 'linear-gradient(135deg, #F8FAFF 0%, #F0F6FF 100%)',
            border: '1px solid rgba(59, 130, 246, 0.25)',
            borderRadius: 20,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(59, 130, 246, 0.06)',
            minHeight: 84,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: '#DBEAFE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2563EB',
                flexShrink: 0,
              }}
            >
              <MapPin size={22} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.2 }}>
                Head Office
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#1D4ED8', lineHeight: 1.1, marginTop: 4 }}>
                {summary.headOffice}
              </div>
            </div>
          </div>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              backgroundColor: 'rgba(59, 130, 246, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#2563EB',
              flexShrink: 0,
            }}
          >
            <ChevronRight size={16} />
          </div>
        </div>
      </div>

      {/* 3. SEARCH, FILTERS & ACTION BAR */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '18px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: '320px' }}>
          {/* Search box */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#ffffff',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '9px 14px',
              gap: '8px',
              width: '320px',
            }}
          >
            <Search size={16} color="#94A3B8" />
            <input
              type="text"
              placeholder="Search by Branch Name or Code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                fontSize: '13px',
                color: '#1E293B',
                width: '100%',
                backgroundColor: 'transparent',
              }}
            />
          </div>

          {/* Status Dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '9px 14px',
              fontSize: '13px',
              color: '#334155',
              cursor: 'pointer',
              outline: 'none',
              fontWeight: 500,
            }}
          >
            <option value="All Status">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          {/* Locations Dropdown */}
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '9px 14px',
              fontSize: '13px',
              color: '#334155',
              cursor: 'pointer',
              outline: 'none',
              fontWeight: 500,
            }}
          >
            <option value="All Locations">All Locations</option>
            <option value="Chennai">Chennai</option>
            <option value="Coimbatore">Coimbatore</option>
            <option value="Madurai">Madurai</option>
            <option value="Tiruchirappalli">Tiruchirappalli</option>
          </select>

          {/* Purple Filter Button */}
          <button
            onClick={() => {
              setSearchTerm('');
              setStatusFilter('All Status');
              setLocationFilter('All Locations');
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#4C1D95',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              padding: '9px 18px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(91, 33, 182, 0.25)',
            }}
          >
            <Filter size={14} />
            Filter
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Export Excel */}
          <button
            onClick={() => message.success('Branches exported to Excel successfully!')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#ffffff',
              color: '#1E293B',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '9px 16px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <FileSpreadsheet size={15} color="#16A34A" />
            Export Excel
          </button>

          {/* Export PDF */}
          <button
            onClick={() => message.success('Branches exported to PDF successfully!')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#ffffff',
              color: '#1E293B',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '9px 16px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <FileText size={15} color="#DC2626" />
            Export PDF
          </button>

          {/* + Add Branch Button */}
          <button
            onClick={handleOpenAdd}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#4C1D95',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              padding: '9px 20px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 4px 10px rgba(91, 33, 182, 0.28)',
            }}
          >
            <Plus size={16} />
            + Add Branch
          </button>
        </div>
      </div>

      {/* 4. BRANCHES DATA TABLE */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
          overflow: 'hidden',
          marginBottom: '20px',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr
                style={{
                  background: 'linear-gradient(90deg, #4C1D95 0%, #3B0764 100%)',
                  color: '#ffffff',
                }}
              >
                <th style={{ padding: '16px 18px', fontSize: '11px', fontWeight: 800, color: '#ffffff', letterSpacing: '0.6px', textTransform: 'uppercase', width: '48px' }}>
                  #
                </th>
                <th style={{ padding: '16px 18px', fontSize: '11px', fontWeight: 800, color: '#ffffff', letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  BRANCH CODE
                </th>
                <th style={{ padding: '16px 18px', fontSize: '11px', fontWeight: 800, color: '#ffffff', letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  BRANCH NAME
                </th>
                <th style={{ padding: '16px 18px', fontSize: '11px', fontWeight: 800, color: '#ffffff', letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  BRANCH MANAGER
                </th>
                <th style={{ padding: '16px 18px', fontSize: '11px', fontWeight: 800, color: '#ffffff', letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  LOCATION
                </th>
                <th style={{ padding: '16px 18px', fontSize: '11px', fontWeight: 800, color: '#ffffff', letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  CONTACT NUMBER
                </th>
                <th style={{ padding: '16px 18px', fontSize: '11px', fontWeight: 800, color: '#ffffff', letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  EMAIL
                </th>
                <th style={{ padding: '16px 18px', fontSize: '11px', fontWeight: 800, color: '#ffffff', letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  STATUS
                </th>
                <th style={{ padding: '16px 18px', fontSize: '11px', fontWeight: 800, color: '#ffffff', letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  CREATED ON
                </th>
                <th style={{ padding: '16px 18px', fontSize: '11px', fontWeight: 800, color: '#ffffff', letterSpacing: '0.6px', textTransform: 'uppercase', textAlign: 'center' }}>
                  ACTIONS
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredBranches.map((item, idx) => {
                const isActive = item.status === 'Active';
                return (
                  <tr
                    key={item.id}
                    style={{
                      borderBottom: idx === filteredBranches.length - 1 ? 'none' : '1px solid #F1F5F9',
                      transition: 'background-color 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FBFBFF')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    {/* Index */}
                    <td style={{ padding: '16px 18px', fontSize: '13px', color: '#64748B', fontWeight: 500 }}>
                      {idx + 1}
                    </td>

                    {/* Branch Code */}
                    <td style={{ padding: '16px 18px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          backgroundColor: '#F5F3FF',
                          color: '#4C1D95',
                          fontWeight: 700,
                          fontSize: '12px',
                          padding: '3px 8px',
                          borderRadius: '6px',
                        }}
                      >
                        {item.code}
                      </span>
                    </td>

                    {/* Branch Name */}
                    <td style={{ padding: '16px 18px', fontSize: '13px', fontWeight: 600, color: '#1E293B' }}>
                      {item.name}
                    </td>

                    {/* Branch Manager */}
                    <td style={{ padding: '16px 18px', fontSize: '13px', fontWeight: 600, color: '#4C1D95' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          backgroundColor: '#F5F3FF',
                          padding: '4px 10px',
                          borderRadius: '8px',
                          border: '1px solid #EDE9FE',
                        }}
                      >
                        <span
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: '50%',
                            backgroundColor: '#4C1D95',
                            color: '#FFFFFF',
                            fontSize: 10,
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {(item.manager || 'S').charAt(0)}
                        </span>
                        {item.manager || 'Suresh'}
                      </span>
                    </td>

                    {/* Location */}
                    <td style={{ padding: '16px 18px', fontSize: '13px', color: '#475569' }}>
                      {item.location}
                    </td>

                    {/* Phone */}
                    <td style={{ padding: '16px 18px', fontSize: '13px', color: '#475569', fontWeight: 500 }}>
                      {item.phone}
                    </td>

                    {/* Email */}
                    <td style={{ padding: '16px 18px', fontSize: '13px', color: '#475569' }}>
                      {item.email}
                    </td>

                    {/* Status Pill */}
                    <td style={{ padding: '16px 18px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          backgroundColor: isActive ? '#ECFDF5' : '#F1F5F9',
                          color: isActive ? '#15803D' : '#64748B',
                          padding: '4px 10px',
                          borderRadius: '16px',
                          fontSize: '12px',
                          fontWeight: 600,
                        }}
                      >
                        <span
                          style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            backgroundColor: isActive ? '#16A34A' : '#94A3B8',
                          }}
                        />
                        {item.status}
                      </span>
                    </td>

                    {/* Created On */}
                    <td style={{ padding: '16px 18px', fontSize: '13px', color: '#475569' }}>
                      {item.createdOn}
                    </td>

                    {/* Action Buttons: View, Edit, Delete */}
                    <td style={{ padding: '16px 18px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        {/* View */}
                        <button
                          onClick={() => setViewBranch(item)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            backgroundColor: '#ffffff',
                            border: '1px solid #E2E8F0',
                            borderRadius: '8px',
                            padding: '5px 9px',
                            fontSize: '12px',
                            fontWeight: 600,
                            color: '#3B82F6',
                            cursor: 'pointer',
                          }}
                        >
                          <Eye size={13} />
                          View
                        </button>

                        {/* Edit */}
                        <button
                          onClick={() => handleOpenEdit(item)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            backgroundColor: '#ffffff',
                            border: '1px solid #E2E8F0',
                            borderRadius: '8px',
                            padding: '5px 9px',
                            fontSize: '12px',
                            fontWeight: 600,
                            color: '#475569',
                            cursor: 'pointer',
                          }}
                        >
                          <Edit2 size={13} />
                          Edit
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(item.id, item.name)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            backgroundColor: '#ffffff',
                            border: '1px solid #FECACA',
                            borderRadius: '8px',
                            padding: '5px 9px',
                            fontSize: '12px',
                            fontWeight: 600,
                            color: '#EF4444',
                            cursor: 'pointer',
                          }}
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. FOOTER PAGINATION */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 4px',
        }}
      >
        <div style={{ fontSize: '13px', color: '#64748B', fontWeight: 500 }}>
          Showing 1 to {filteredBranches.length} of {branches.length} branches
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            disabled
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#ffffff',
              color: '#94A3B8',
              cursor: 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
            }}
          >
            &lt;
          </button>
          <button
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#4C1D95',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            1
          </button>
          <button
            disabled
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#ffffff',
              color: '#94A3B8',
              cursor: 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
            }}
          >
            &gt;
          </button>
        </div>
      </div>

      {/* MODAL: VIEW BRANCH */}
      <Modal
        open={!!viewBranch}
        onCancel={() => setViewBranch(null)}
        footer={null}
        title={null}
        centered
        width={460}
      >
        {viewBranch && (
          <div style={{ padding: '8px 0' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '16px',
                borderBottom: '1px solid #F1F5F9',
                paddingBottom: '12px',
              }}
            >
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: '#EDE9FE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Building2 size={24} color="#4C1D95" />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#1E293B' }}>
                  {viewBranch.name}
                </h3>
                <span
                  style={{
                    backgroundColor: '#F5F3FF',
                    color: '#4C1D95',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 6px',
                    borderRadius: '4px',
                  }}
                >
                  {viewBranch.code}
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', fontSize: '13px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Building size={16} color="#64748B" />
                <span style={{ color: '#64748B' }}>Branch Manager:</span>
                <span style={{ fontWeight: 700, color: '#4C1D95' }}>{viewBranch.manager || 'Suresh R'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <MapPin size={16} color="#64748B" />
                <span style={{ color: '#64748B' }}>Location:</span>
                <span style={{ fontWeight: 600, color: '#1E293B' }}>{viewBranch.location}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Phone size={16} color="#64748B" />
                <span style={{ color: '#64748B' }}>Contact:</span>
                <span style={{ fontWeight: 600, color: '#1E293B' }}>{viewBranch.phone}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Mail size={16} color="#64748B" />
                <span style={{ color: '#64748B' }}>Email:</span>
                <span style={{ fontWeight: 600, color: '#1E293B' }}>{viewBranch.email}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Calendar size={16} color="#64748B" />
                <span style={{ color: '#64748B' }}>Created On:</span>
                <span style={{ fontWeight: 600, color: '#1E293B' }}>{viewBranch.createdOn}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ color: '#64748B' }}>Status:</span>
                <span
                  style={{
                    backgroundColor: viewBranch.status === 'Active' ? '#ECFDF5' : '#F1F5F9',
                    color: viewBranch.status === 'Active' ? '#15803D' : '#64748B',
                    padding: '3px 8px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 600,
                  }}
                >
                  ● {viewBranch.status}
                </span>
              </div>
            </div>

            <div style={{ marginTop: '20px', textAlign: 'right' }}>
              <button
                onClick={() => setViewBranch(null)}
                style={{
                  backgroundColor: '#4C1D95',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '8px 18px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL: ADD / EDIT BRANCH */}
      <Modal
        open={isAddEditModalOpen}
        onCancel={() => setIsAddEditModalOpen(false)}
        footer={null}
        centered
        width={500}
        title={
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#1E1B4B' }}>
            {editingBranch ? 'Edit Branch' : 'Add New Branch'}
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
              Branch Code
            </label>
            <input
              type="text"
              value={formCode}
              onChange={(e) => setFormCode(e.target.value)}
              style={{
                width: '100%',
                border: '1px solid #CBD5E1',
                borderRadius: '8px',
                padding: '8px 12px',
                fontSize: '13px',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
              Branch Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Salem Branch"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              style={{
                width: '100%',
                border: '1px solid #CBD5E1',
                borderRadius: '8px',
                padding: '8px 12px',
                fontSize: '13px',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
              Branch Manager
            </label>
            <input
              type="text"
              placeholder="e.g. Suresh R"
              value={formManager}
              onChange={(e) => setFormManager(e.target.value)}
              style={{
                width: '100%',
                border: '1px solid #CBD5E1',
                borderRadius: '8px',
                padding: '8px 12px',
                fontSize: '13px',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
              Location
            </label>
            <input
              type="text"
              placeholder="e.g. Salem, Tamil Nadu"
              value={formLocation}
              onChange={(e) => setFormLocation(e.target.value)}
              style={{
                width: '100%',
                border: '1px solid #CBD5E1',
                borderRadius: '8px',
                padding: '8px 12px',
                fontSize: '13px',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                Contact Number
              </label>
              <input
                type="text"
                placeholder="+91 98765 00000"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                style={{
                  width: '100%',
                  border: '1px solid #CBD5E1',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  fontSize: '13px',
                  outline: 'none',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                Email
              </label>
              <input
                type="email"
                placeholder="branch@pqr.com"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                style={{
                  width: '100%',
                  border: '1px solid #CBD5E1',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  fontSize: '13px',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
              Status
            </label>
            <select
              value={formStatus}
              onChange={(e) => setFormStatus(e.target.value as 'Active' | 'Inactive')}
              style={{
                width: '100%',
                border: '1px solid #CBD5E1',
                borderRadius: '8px',
                padding: '8px 12px',
                fontSize: '13px',
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '12px' }}>
            <button
              onClick={() => setIsAddEditModalOpen(false)}
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                padding: '8px 16px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#64748B',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSaveBranch}
              style={{
                backgroundColor: '#4C1D95',
                border: 'none',
                borderRadius: '10px',
                padding: '8px 20px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#ffffff',
                cursor: 'pointer',
              }}
            >
              Save Branch
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
export default BranchManagementPage;

