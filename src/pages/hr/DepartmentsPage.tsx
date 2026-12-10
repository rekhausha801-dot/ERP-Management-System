import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Building2,
  Plus,
  Users,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit2,
  Trash2,
  Search,
  Filter,
  CheckCircle2,
  PauseCircle,
  MapPin,
  Building,
  DollarSign,
  Briefcase,
  X,
  UserCheck,
  Calendar,
  Loader2,
} from 'lucide-react';
import { Modal, Form, Input, Select, Tag, Tooltip, Spin, App } from 'antd';
import { departmentService, DepartmentItem } from '../../services/departmentService';
import { branchService } from '../../services/branchService';
import apiClient from '../../services/apiClient';

export type { DepartmentItem };

export const DepartmentsPage: React.FC = () => {
  const { message, modal } = App.useApp();
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');
  const [branchFilter, setBranchFilter] = useState('All Branches');

  // Branch and Employee options from backend
  const [branches, setBranches] = useState<{ id: string; name: string; location: string }[]>([]);
  const [employees, setEmployees] = useState<{ id: string; name: string; email: string }[]>([]);

  // Modals
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<DepartmentItem | null>(null);
  const [viewingDept, setViewingDept] = useState<DepartmentItem | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  // Form
  const [form] = Form.useForm();

  // Load real departments from backend
  const fetchDepartments = useCallback(async () => {
    try {
      setLoading(true);
      const res = await departmentService.getAll();
      const list = res.data || [];
      const mapped: DepartmentItem[] = list.map((d: any) => ({
        id: d.id,
        code: d.departmentCode || d.code || '',
        name: d.departmentName || d.name || '',
        company: d.company || 'Sri Thillai Traders',
        companyId: d.companyId,
        branch: d.branch || 'All Branches',
        branchId: d.branchId,
        head: d.departmentHead || d.head || 'Not Assigned',
        headEmail: d.headEmail || '',
        headPhone: d.headPhone || '',
        staffCount: d.totalStaff ?? d.staffCount ?? 0,
        budget: d.budgetFormatted || `₹${Number(d.monthlyBudget || 0).toLocaleString('en-IN')}`,
        numericBudget: Number(d.monthlyBudget || d.numericBudget || 0),
        description: d.description || '',
        status: (d.status === 'ACTIVE' || d.status === 'Active') ? 'Active' : 'Inactive',
        createdDate: d.createdDate || (d.createdAt ? d.createdAt.split('T')[0] : ''),
        employees: d.employees || [],
      }));
      setDepartments(mapped);
    } catch (err: any) {
      console.error('Failed to load departments', err);
      message.error(err.response?.data?.message || 'Failed to fetch departments from server');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch branches & employees for dropdown selections
  useEffect(() => {
    fetchDepartments();

    // Fetch live branches
    branchService.getAll({ limit: 100 })
      .then((res) => {
        const bList = (res.data || []).map((b: any) => ({
          id: b.id,
          name: b.name || b.branchName,
          location: b.location,
        }));
        setBranches(bList);
      })
      .catch(() => {});

    // Fetch live employees
    apiClient.get('/employees', { params: { limit: 100 } })
      .then((res: any) => {
        const empList = (res.data?.data || []).map((e: any) => ({
          id: e.id,
          name: `${e.firstName || ''} ${e.lastName || ''}`.trim(),
          email: e.email,
        }));
        setEmployees(empList);
      })
      .catch(() => {});
  }, [fetchDepartments]);

  // Filtered list
  const filteredDepartments = useMemo(() => {
    return departments.filter((d) => {
      const matchSearch =
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (d.head || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchStatus = statusFilter === 'All' || d.status === statusFilter;
      const matchBranch = branchFilter === 'All Branches' || d.branch === branchFilter;
      return matchSearch && matchStatus && matchBranch;
    });
  }, [departments, searchTerm, statusFilter, branchFilter]);

  // Open Add
  const handleOpenAdd = () => {
    setEditingDept(null);
    let nextNum = departments.length + 1;
    let nextCode = `DEP-${String(nextNum).padStart(2, '0')}`;
    while (departments.some((d) => d.code === nextCode)) {
      nextNum++;
      nextCode = `DEP-${String(nextNum).padStart(2, '0')}`;
    }

    form.setFieldsValue({
      code: nextCode,
      name: '',
      company: 'Sri Thillai Traders',
      branchId: branches[0]?.id || undefined,
      departmentHeadName: employees[0]?.name || 'Rekha',
      budget: '1000000',
      description: '',
      status: 'Active',
    });
    setIsAddEditModalOpen(true);
  };

  // Open Edit
  const handleOpenEdit = (dept: DepartmentItem) => {
    setEditingDept(dept);
    form.setFieldsValue({
      code: dept.code,
      name: dept.name,
      company: dept.company,
      branchId: dept.branchId || undefined,
      departmentHeadName: dept.head !== 'Not Assigned' ? dept.head : (employees[0]?.name || ''),
      budget: dept.numericBudget.toString(),
      description: dept.description,
      status: dept.status,
    });
    setIsAddEditModalOpen(true);
  };

  // Open View with live details & employee list
  const handleOpenView = async (dept: DepartmentItem) => {
    try {
      setViewingDept(dept);
      const details = await departmentService.getById(dept.id);
      if (details) {
        setViewingDept({
          ...dept,
          name: details.departmentName || details.name || dept.name,
          code: details.departmentCode || details.code || dept.code,
          head: details.departmentHead || details.head || dept.head,
          headEmail: details.headEmail || dept.headEmail,
          headPhone: details.headPhone || dept.headPhone,
          description: details.description || dept.description,
          staffCount: details.totalStaff ?? dept.staffCount,
          employees: (details.employees || []).map((emp: any) => ({
            id: emp.employeeCode || emp.id,
            name: emp.name,
            role: emp.designation || 'Staff Member',
            email: emp.email,
            status: emp.status || 'Active',
          })),
        });
      }
    } catch {
      // Keep initial view state if getById has issue
    }
  };

  // Save Add/Edit
  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const numBudget = Number(values.budget) || 0;
      setModalLoading(true);

      if (editingDept) {
        await departmentService.update(editingDept.id, {
          departmentName: values.name,
          branchId: values.branchId,
          departmentHeadName: values.departmentHeadName,
          monthlyBudget: numBudget,
          description: values.description,
          status: values.status === 'Active' ? 'ACTIVE' : 'INACTIVE',
        });
        message.success(`Department "${values.name}" updated successfully!`);
      } else {
        await departmentService.create({
          departmentName: values.name,
          branchId: values.branchId,
          departmentHeadName: values.departmentHeadName,
          monthlyBudget: numBudget,
          description: values.description,
          status: values.status === 'Active' ? 'ACTIVE' : 'INACTIVE',
        });
        message.success(`Department "${values.name}" created successfully!`);
      }
      setIsAddEditModalOpen(false);
      fetchDepartments();
    } catch (err: any) {
      if (err.errorFields) return; // Antd validation
      message.error(err.response?.data?.message || 'Failed to save department');
    } finally {
      setModalLoading(false);
    }
  };

  // Delete
  const handleDelete = (dept: DepartmentItem) => {
    modal.confirm({
      title: 'Delete Department',
      content: `Are you sure you want to remove "${dept.name}" (${dept.code})? Historical records will be safely preserved.`,
      okText: 'Delete Department',
      okType: 'danger',
      cancelText: 'Cancel',
      centered: true,
      onOk: async () => {
        try {
          await departmentService.delete(dept.id);
          message.success(`Department "${dept.name}" deleted successfully.`);
          fetchDepartments();
        } catch (err: any) {
          message.error(err.response?.data?.message || 'Failed to delete department');
        }
      },
    });
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#F8F9FD', minHeight: '100vh' }}>
      {/* 1. HERO HEADER BANNER */}
      <div
        style={{
          background: 'linear-gradient(135deg, #F5F1FD 0%, #EDE7FB 100%)',
          borderRadius: 20,
          padding: '24px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          border: '1px solid #E4DAF8',
          marginBottom: 20,
          boxShadow: '0 2px 10px rgba(107, 33, 168, 0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 14px rgba(76, 29, 149, 0.3)',
            }}
          >
            <Building2 size={26} strokeWidth={2.2} />
          </div>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', margin: 0, letterSpacing: '-0.3px' }}>
              Departments
            </h1>
            <p style={{ fontSize: 13, color: '#6B7280', margin: '4px 0 0' }}>
              Manage business organizational departments, functional units, and branch assignments.
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenAdd}
          style={{
            background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 24,
            fontWeight: 800,
            height: 42,
            padding: '0 24px',
            boxShadow: '0 4px 14px rgba(76, 29, 149, 0.3)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-1px)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
        >
          <Plus size={16} />
          + Add Department
        </button>
      </div>

      {/* 2. SUMMARY KPI STATS CARDS */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
          marginBottom: 20,
        }}
      >
        {/* Card 1: Total Units */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FAF7FF 0%, #F5F0FF 100%)',
            border: '1px solid rgba(124, 58, 237, 0.25)',
            borderRadius: 16,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                backgroundColor: '#EDE9FE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4C1D95',
              }}
            >
              <Building2 size={20} />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280' }}>Total Departments</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#4C1D95', marginTop: 2 }}>
                {departments.length}
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Active */}
        <div
          style={{
            background: 'linear-gradient(135deg, #F8FFF9 0%, #EEFDF3 100%)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            borderRadius: 16,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                backgroundColor: '#DCFCE7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#10B981',
              }}
            >
              <CheckCircle2 size={20} />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280' }}>Active Units</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#059669', marginTop: 2 }}>
                {departments.filter((d) => d.status === 'Active').length}
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Total Staff */}
        <div
          style={{
            background: 'linear-gradient(135deg, #F8FAFF 0%, #F0F6FF 100%)',
            border: '1px solid rgba(59, 130, 246, 0.25)',
            borderRadius: 16,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                backgroundColor: '#DBEAFE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2563EB',
              }}
            >
              <Users size={20} />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280' }}>Assigned Personnel</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#1D4ED8', marginTop: 2 }}>
                {departments.reduce((acc, curr) => acc + curr.staffCount, 0)}
              </div>
            </div>
          </div>
        </div>

        {/* Card 4: Total Monthly Budget */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FFFDF8 0%, #FFF5EB 100%)',
            border: '1px solid rgba(245, 158, 11, 0.25)',
            borderRadius: 16,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                backgroundColor: '#FFE8CC',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#D97706',
              }}
            >
              <DollarSign size={20} />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280' }}>Total Monthly Budget</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#D97706', marginTop: 2 }}>
                ₹{(departments.reduce((acc, curr) => acc + curr.numericBudget, 0) / 100000).toFixed(1)} L
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. SEARCH & FILTERS BAR */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 16,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 280 }}>
          {/* Search Box */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '8px 14px',
              gap: 8,
              width: 320,
            }}
          >
            <Search size={16} color="#94A3B8" />
            <input
              type="text"
              placeholder="Search by Department Name or Code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                fontSize: 13,
                color: '#1E293B',
                width: '100%',
                backgroundColor: 'transparent',
              }}
            />
          </div>

          {/* Branch Filter */}
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '8px 14px',
              fontSize: 13,
              color: '#334155',
              cursor: 'pointer',
              outline: 'none',
              fontWeight: 500,
            }}
          >
            <option value="All Branches">All Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.name}>{b.name}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '8px 14px',
              fontSize: 13,
              color: '#334155',
              cursor: 'pointer',
              outline: 'none',
              fontWeight: 500,
            }}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          {(searchTerm || statusFilter !== 'All' || branchFilter !== 'All Branches') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('All');
                setBranchFilter('All Branches');
              }}
              style={{
                background: '#FAF5FF',
                border: '1px solid #E9D5FF',
                color: '#4C1D95',
                borderRadius: 12,
                padding: '8px 14px',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* 4. DEPARTMENT DATA TABLE */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
          marginBottom: 20,
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr
                style={{
                  background: 'linear-gradient(90deg, #4C1D95 0%, #3B0764 100%)',
                  color: '#FFFFFF',
                }}
              >
                <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  DEPARTMENT CODE
                </th>
                <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  DEPARTMENT NAME
                </th>
                <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  BRANCH
                </th>
                <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  DEPARTMENT HEAD
                </th>
                <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  TOTAL STAFF
                </th>
                <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  MONTHLY BUDGET
                </th>
                <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  STATUS
                </th>
                <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'center' }}>
                  ACTIONS
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredDepartments.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: 40, textAlign: 'center', color: '#9CA3AF' }}>
                    <Building2 size={36} color="#CBD5E1" style={{ margin: '0 auto 8px' }} />
                    <p style={{ margin: 0, fontWeight: 600 }}>No departments matching your criteria.</p>
                  </td>
                </tr>
              ) : (
                filteredDepartments.map((dept, idx) => {
                  const isActive = dept.status === 'Active';
                  return (
                    <tr
                      key={dept.code}
                      style={{
                        borderBottom: '1px solid #F3F4F6',
                        backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                        transition: 'background-color 0.15s',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F5F3FF')}
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE')
                      }
                    >
                      {/* Code */}
                      <td style={{ padding: '16px 20px' }}>
                        <span
                          style={{
                            backgroundColor: '#F3E8FF',
                            color: '#4C1D95',
                            fontWeight: 800,
                            fontSize: 12,
                            padding: '4px 12px',
                            borderRadius: 14,
                            display: 'inline-block',
                          }}
                        >
                          {dept.code}
                        </span>
                      </td>

                      {/* Name */}
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ fontWeight: 700, color: '#1F2937', fontSize: 13.5 }}>
                          {dept.name}
                        </div>
                        <div style={{ fontSize: 11.5, color: '#9CA3AF', marginTop: 2 }}>
                          {dept.description.slice(0, 48)}...
                        </div>
                      </td>

                      {/* Branch */}
                      <td style={{ padding: '16px 20px', fontSize: 12.5, color: '#4B5563', fontWeight: 600 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <MapPin size={13} color="#7C3AED" />
                          {dept.branch}
                        </span>
                      </td>

                      {/* Head */}
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: '50%',
                              backgroundColor: '#EDE9FE',
                              color: '#4C1D95',
                              fontSize: 11,
                              fontWeight: 800,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            {(dept.head || 'D').charAt(0)}
                          </div>
                          <span style={{ color: '#1F2937', fontSize: 13, fontWeight: 700 }}>
                            {dept.head || 'Not Assigned'}
                          </span>
                        </div>
                      </td>

                      {/* Staff */}
                      <td style={{ padding: '16px 20px', fontWeight: 700, color: '#111827', fontSize: 13 }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            backgroundColor: '#EFF6FF',
                            color: '#1D4ED8',
                            padding: '3px 10px',
                            borderRadius: 12,
                            fontSize: 11.5,
                            fontWeight: 700,
                          }}
                        >
                          <Users size={12} />
                          {dept.staffCount} Members
                        </span>
                      </td>

                      {/* Budget */}
                      <td style={{ padding: '16px 20px', fontWeight: 800, color: '#4C1D95', fontSize: 13.5 }}>
                        {dept.budget}
                      </td>

                      {/* Status */}
                      <td style={{ padding: '16px 20px' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            backgroundColor: isActive ? '#ECFDF5' : '#F1F5F9',
                            color: isActive ? '#15803D' : '#64748B',
                            padding: '3px 10px',
                            borderRadius: 16,
                            fontSize: 11,
                            fontWeight: 700,
                          }}
                        >
                          <span
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: '50%',
                              backgroundColor: isActive ? '#16A34A' : '#94A3B8',
                            }}
                          />
                          {dept.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          {/* View */}
                          <Tooltip title="View Department Personnel & Details">
                            <button
                              onClick={() => handleOpenView(dept)}
                              style={{
                                backgroundColor: '#FAF5FF',
                                border: '1px solid #E9D5FF',
                                color: '#4C1D95',
                                padding: '5px 10px',
                                borderRadius: 10,
                                fontSize: 12,
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                              }}
                            >
                              <Eye size={13} /> View
                            </button>
                          </Tooltip>

                          {/* Edit */}
                          <Tooltip title="Edit Department Details">
                            <button
                              onClick={() => handleOpenEdit(dept)}
                              style={{
                                backgroundColor: '#F8FAFC',
                                border: '1px solid #E2E8F0',
                                color: '#475569',
                                padding: '5px 8px',
                                borderRadius: 10,
                                cursor: 'pointer',
                              }}
                            >
                              <Edit2 size={13} />
                            </button>
                          </Tooltip>

                          {/* Delete */}
                          <Tooltip title="Remove Department">
                            <button
                              onClick={() => handleDelete(dept)}
                              style={{
                                backgroundColor: '#FEF2F2',
                                border: '1px solid #FEE2E2',
                                color: '#DC2626',
                                padding: '5px 8px',
                                borderRadius: 10,
                                cursor: 'pointer',
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </Tooltip>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. FOOTER & PAGINATION */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 12.5,
          color: '#6B7280',
          padding: '0 8px',
        }}
      >
        <span>
          Showing <b>{filteredDepartments.length}</b> of <b>{departments.length}</b> departments
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            style={{
              border: '1px solid #E5E7EB',
              background: '#FFFFFF',
              borderRadius: 8,
              padding: '5px 7px',
              color: '#9CA3AF',
              cursor: 'not-allowed',
            }}
          >
            <ChevronLeft size={14} />
          </button>
          <span
            style={{
              backgroundColor: '#4C1D95',
              color: '#FFFFFF',
              borderRadius: 8,
              width: 26,
              height: 26,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              fontWeight: 800,
            }}
          >
            1
          </span>
          <button
            style={{
              border: '1px solid #E5E7EB',
              background: '#FFFFFF',
              borderRadius: 8,
              padding: '5px 7px',
              color: '#9CA3AF',
              cursor: 'not-allowed',
            }}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* MODAL: ADD / EDIT DEPARTMENT                             */}
      {/* ======================================================== */}
      <Modal
        open={isAddEditModalOpen}
        onCancel={() => setIsAddEditModalOpen(false)}
        footer={null}
        destroyOnHidden
        centered
        width={540}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: '#FAF5FF',
                border: '1px solid #E9D5FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4C1D95',
              }}
            >
              <Building2 size={16} />
            </div>
            <span style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
              {editingDept ? 'Edit Department' : 'Add New Department'}
            </span>
          </div>
        }
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12 }}>
            <Form.Item
              name="code"
              label={<span style={{ fontWeight: 600, fontSize: 12 }}>Department Code *</span>}
              rules={[{ required: true, message: 'Please enter department code' }]}
            >
              <Input placeholder="DEP-01" readOnly style={{ backgroundColor: '#F8FAFC', fontWeight: 700 }} />
            </Form.Item>

            <Form.Item
              name="name"
              label={<span style={{ fontWeight: 600, fontSize: 12 }}>Department Name *</span>}
              rules={[{ required: true, message: 'Please enter department name' }]}
            >
              <Input placeholder="e.g. Field Engineering" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="company"
              label={<span style={{ fontWeight: 600, fontSize: 12 }}>Company Name</span>}
            >
              <Input readOnly style={{ backgroundColor: '#F8FAFC' }} />
            </Form.Item>

            <Form.Item
              name="branchId"
              label={<span style={{ fontWeight: 600, fontSize: 12 }}>Assigned Branch</span>}
            >
              <Select
                placeholder="Select Branch"
                allowClear
                options={branches.map((b) => ({ value: b.id, label: `${b.name} (${b.location})` }))}
              />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="departmentHeadName"
              label={<span style={{ fontWeight: 600, fontSize: 12 }}>Department Head</span>}
            >
              <Select
                placeholder="Select Head"
                allowClear
                options={employees.map((e) => ({ value: e.name, label: `${e.name} (${e.email})` }))}
              />
            </Form.Item>

            <Form.Item
              name="budget"
              label={<span style={{ fontWeight: 600, fontSize: 12 }}>Monthly Budget (₹) *</span>}
              rules={[{ required: true, message: 'Enter monthly budget' }]}
            >
              <Input type="number" placeholder="1000000" prefix="₹" />
            </Form.Item>
          </div>

          <Form.Item
            name="description"
            label={<span style={{ fontWeight: 600, fontSize: 12 }}>Department Description</span>}
          >
            <Input.TextArea rows={3} placeholder="Brief explanation of functional responsibilities..." />
          </Form.Item>

          <Form.Item
            name="status"
            label={<span style={{ fontWeight: 600, fontSize: 12 }}>Department Status *</span>}
            rules={[{ required: true }]}
          >
            <Select
              options={[
                { value: 'Active', label: 'Active - Open for Employee Assignment' },
                { value: 'Inactive', label: 'Inactive - Suspended Unit' },
              ]}
            />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <button
              type="button"
              onClick={() => setIsAddEditModalOpen(false)}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 12,
                padding: '9px 18px',
                fontSize: 13,
                fontWeight: 600,
                color: '#64748B',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              style={{
                background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: 12,
                padding: '9px 24px',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(76, 29, 149, 0.28)',
              }}
            >
              Save Department
            </button>
          </div>
        </Form>
      </Modal>

      {/* ======================================================== */}
      {/* MODAL: VIEW DEPARTMENT DETAILS                           */}
      {/* ======================================================== */}
      <Modal
        open={!!viewingDept}
        onCancel={() => setViewingDept(null)}
        footer={null}
        destroyOnHidden
        centered
        width={650}
        title={
          viewingDept && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  backgroundColor: '#FAF5FF',
                  border: '1px solid #E9D5FF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4C1D95',
                }}
              >
                <Building2 size={20} />
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
                  {viewingDept.name}
                </div>
                <div style={{ fontSize: 11.5, color: '#6B7280' }}>
                  Functional Unit Profile • {viewingDept.code}
                </div>
              </div>
            </div>
          )
        }
      >
        {viewingDept && (
          <div style={{ marginTop: 16 }}>
            {/* Top Overview Cards */}
            <div
              style={{
                backgroundColor: '#FAF9FE',
                borderRadius: 14,
                padding: '16px 20px',
                border: '1px solid #EDE9FE',
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
                <div>
                  <span style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                    Assigned Branch
                  </span>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1F2937', marginTop: 2 }}>
                    📍 {viewingDept.branch}
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                    Operating Company
                  </span>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1F2937', marginTop: 2 }}>
                    🏢 {viewingDept.company}
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                    Department Head
                  </span>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#4C1D95', marginTop: 2 }}>
                    👤 {viewingDept.head}
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                    Monthly Operating Budget
                  </span>
                  <div style={{ fontSize: 14, fontWeight: 900, color: '#059669', marginTop: 2 }}>
                    💰 {viewingDept.budget} / month
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px dashed #DDD6FE' }}>
                <span style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                  Mandate & Description
                </span>
                <p style={{ fontSize: 12.5, color: '#374151', margin: '4px 0 0', lineHeight: 1.5 }}>
                  {viewingDept.description}
                </p>
              </div>
            </div>

            {/* Department Personnel Sub-Table */}
            <div style={{ marginBottom: 16 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 10,
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 800, color: '#1E1B4B' }}>
                  Department Staff ({(viewingDept.employees || []).length} members shown)
                </span>
                <Tag color="purple">{viewingDept.status}</Tag>
              </div>

              <div
                style={{
                  border: '1px solid #E5E7EB',
                  borderRadius: 12,
                  overflow: 'hidden',
                }}
              >
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E5E7EB' }}>
                      <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700, color: '#475569' }}>EMP ID</th>
                      <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700, color: '#475569' }}>Name</th>
                      <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700, color: '#475569' }}>Role</th>
                      <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700, color: '#475569' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(viewingDept.employees || []).length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ padding: '16px', textAlign: 'center', color: '#94A3B8' }}>
                          No employees currently assigned to this department
                        </td>
                      </tr>
                    ) : (
                      (viewingDept.employees || []).map((emp) => (
                        <tr key={emp.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '8px 12px', fontWeight: 700, color: '#4C1D95' }}>{emp.id}</td>
                          <td style={{ padding: '8px 12px', fontWeight: 600, color: '#1E293B' }}>{emp.name}</td>
                          <td style={{ padding: '8px 12px', color: '#64748B' }}>{emp.role}</td>
                          <td style={{ padding: '8px 12px' }}>
                            <Tag color="green">{emp.status}</Tag>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <button
                onClick={() => setViewingDept(null)}
                style={{
                  backgroundColor: '#4C1D95',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: 10,
                  padding: '8px 20px',
                  fontSize: 13,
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
    </div>
  );
};

export default DepartmentsPage;
