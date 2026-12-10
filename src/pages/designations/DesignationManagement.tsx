import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Briefcase, Plus } from 'lucide-react';
import { App } from 'antd';
import { DesignationSummaryCards } from './components/DesignationSummaryCards';
import { DesignationFilters } from './components/DesignationFilters';
import { DesignationTable } from './components/DesignationTable';
import { DesignationForm } from './components/DesignationForm';
import { DesignationDetails } from './components/DesignationDetails';
import { DesignationItem, DesignationLevel, CompanyStructure } from './types/designation.types';
import designationService, { DesignationSummaryResponse } from '../../services/designationService';
import branchService from '../../services/branchService';
import { departmentService } from '../../services/departmentService';

export const DesignationManagement: React.FC = () => {
  const { message, modal } = App.useApp();
  const [designations, setDesignations] = useState<DesignationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<DesignationSummaryResponse>({
    totalDesignations: 0,
    activeDesignations: 0,
    totalDepartments: 0,
    assignedEmployees: 0,
  });

  // Dynamic Structure from Database
  const [companyStructure, setCompanyStructure] = useState<CompanyStructure[]>([]);

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [companyFilter, setCompanyFilter] = useState('All Companies');
  const [branchFilter, setBranchFilter] = useState('All Branches');
  const [departmentFilter, setDepartmentFilter] = useState('All Departments');
  const [levelFilter, setLevelFilter] = useState('All Levels');
  const [statusFilter, setStatusFilter] = useState('All Status');

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DesignationItem | null>(null);
  const [viewingItem, setViewingItem] = useState<DesignationItem | null>(null);

  // Fetch real designations from backend
  const fetchDesignations = useCallback(async () => {
    try {
      setLoading(true);
      const [listRes, summaryRes] = await Promise.all([
        designationService.getAll({ limit: 100 }),
        designationService.getSummary().catch(() => null),
      ]);

      const items: DesignationItem[] = (listRes.data || []).map((d: any) => ({
        id: d.id,
        code: d.designationCode || d.code || '',
        name: d.designationName || d.name || '',
        companyName: d.companyName || 'Sri Thillai Traders',
        branchName: d.branchName || 'All Branches',
        departmentName: d.departmentName || 'General Operations',
        level: d.level || 'Mid-Level',
        description: d.description || '',
        totalEmployees: d.totalEmployees || 0,
        status: (d.status === 'ACTIVE' || d.status === 'Active') ? 'Active' : 'Inactive',
        createdAt: d.createdDate || (d.createdAt ? d.createdAt.split('T')[0] : ''),
        employees: d.employees || [],
      }));

      setDesignations(items);
      if (summaryRes) {
        setSummary(summaryRes);
      }
    } catch (err: any) {
      console.error('Failed to fetch designations', err);
      message.error(err.response?.data?.message || 'Failed to load designations from database');
    } finally {
      setLoading(false);
    }
  }, [message]);

  // Fetch live Company -> Branch -> Department structure
  useEffect(() => {
    fetchDesignations();

    Promise.all([
      branchService.getAll({ limit: 100 }).catch(() => ({ data: [] })),
      departmentService.getAll({ limit: 100 }).catch(() => ({ data: [] })),
    ]).then(([branchesRes, deptsRes]) => {
      const bList = branchesRes.data || [];
      const dList = deptsRes.data || [];

      const companyName = 'Sri Thillai Traders';
      const structure: CompanyStructure = {
        id: 'comp-01',
        name: companyName,
        branches: bList.map((b: any) => {
          const matchingDepts = dList
            .filter((d: any) => !d.branchId || d.branchId === b.id)
            .map((d: any) => ({
              id: d.id,
              name: d.departmentName || d.name,
            }));
          return {
            id: b.id,
            name: b.name || b.branchName,
            departments: matchingDepts.length > 0 ? matchingDepts : [
              { id: 'dept-gen', name: 'Service Operations' },
              { id: 'dept-qa', name: 'Quality Assurance' },
              { id: 'dept-fe', name: 'Field Engineering' },
            ],
          };
        }),
      };

      setCompanyStructure([structure]);
    });
  }, [fetchDesignations]);

  // Filter options derived from live database
  const companyOptions = useMemo(
    () => Array.from(new Set(designations.map((d) => d.companyName).filter(Boolean))),
    [designations]
  );

  const branchOptions = useMemo(
    () => Array.from(new Set(designations.map((d) => d.branchName).filter(Boolean))),
    [designations]
  );

  const departmentOptions = useMemo(
    () => Array.from(new Set(designations.map((d) => d.departmentName).filter(Boolean))),
    [designations]
  );

  const levelOptions: DesignationLevel[] = [
    'Junior',
    'Mid-Level',
    'Senior',
    'Team Leader',
    'Manager',
    'Head',
  ];

  // Filtered list
  const filteredDesignations = useMemo(() => {
    return designations.filter((d) => {
      const matchesSearch =
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCompany =
        companyFilter === 'All Companies' || d.companyName === companyFilter;

      const matchesBranch =
        branchFilter === 'All Branches' || d.branchName === branchFilter;

      const matchesDept =
        departmentFilter === 'All Departments' || d.departmentName === departmentFilter;

      const matchesLevel =
        levelFilter === 'All Levels' || d.level === levelFilter;

      const matchesStatus =
        statusFilter === 'All Status' || d.status === statusFilter;

      return (
        matchesSearch &&
        matchesCompany &&
        matchesBranch &&
        matchesDept &&
        matchesLevel &&
        matchesStatus
      );
    });
  }, [
    designations,
    searchTerm,
    companyFilter,
    branchFilter,
    departmentFilter,
    levelFilter,
    statusFilter,
  ]);

  // Reset Filters
  const handleResetFilters = () => {
    setSearchTerm('');
    setCompanyFilter('All Companies');
    setBranchFilter('All Branches');
    setDepartmentFilter('All Departments');
    setLevelFilter('All Levels');
    setStatusFilter('All Status');
  };

  // Next Designation Code generator
  const getNextCode = () => {
    let nextNum = designations.length + 1;
    let nextCode = `DES-${String(nextNum).padStart(3, '0')}`;
    while (designations.some((d) => d.code === nextCode)) {
      nextNum++;
      nextCode = `DES-${String(nextNum).padStart(3, '0')}`;
    }
    return nextCode;
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingItem(null);
    setIsFormModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (item: DesignationItem) => {
    setEditingItem(item);
    setIsFormModalOpen(true);
  };

  // Open View Modal (load details + live employees)
  const handleOpenView = async (item: DesignationItem) => {
    setViewingItem(item);
    try {
      const details = await designationService.getById(item.id);
      if (details) {
        setViewingItem({
          ...item,
          name: details.name || item.name,
          code: details.code || item.code,
          companyName: details.companyName || item.companyName,
          branchName: details.branchName || item.branchName,
          departmentName: details.departmentName || item.departmentName,
          level: details.level || item.level,
          description: details.description || item.description,
          totalEmployees: details.totalEmployees ?? item.totalEmployees,
          employees: details.employees || [],
        });
      }
    } catch {
      // keep initial item preview
    }
  };

  // Save (Create or Update)
  const handleSaveForm = async (values: any) => {
    try {
      setLoading(true);
      if (editingItem) {
        await designationService.update(editingItem.id, {
          designationName: values.name,
          branchName: values.branchName,
          departmentName: values.departmentName,
          level: values.level,
          description: values.description,
          status: values.status,
        });
        message.success(`Designation "${values.name}" updated successfully!`);
      } else {
        await designationService.create({
          designationName: values.name,
          branchName: values.branchName,
          departmentName: values.departmentName,
          level: values.level,
          description: values.description,
          status: values.status,
        });
        message.success(`Designation "${values.name}" created successfully!`);
      }
      setIsFormModalOpen(false);
      fetchDesignations();
    } catch (err: any) {
      const respData = err?.response?.data;
      const errorMsg =
        (Array.isArray(respData?.message) ? respData.message.join(', ') : respData?.message) ||
        (Array.isArray(respData?.errors) ? respData.errors.join(', ') : respData?.errors) ||
        err?.message ||
        'Failed to save designation';
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Delete
  const handleDelete = (item: DesignationItem) => {
    modal.confirm({
      title: 'Delete Designation',
      content: `Are you sure you want to remove designation "${item.name}" (${item.code})? It currently has ${item.totalEmployees} assigned employee(s).`,
      okText: 'Delete Designation',
      okType: 'danger',
      cancelText: 'Cancel',
      centered: true,
      onOk: async () => {
        try {
          await designationService.delete(item.id);
          message.success(`Designation "${item.name}" deleted successfully.`);
          fetchDesignations();
        } catch (err: any) {
          message.error(err.response?.data?.message || 'Failed to delete designation');
        }
      },
    });
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#F8F9FD', minHeight: '100vh' }}>
      {/* 1. Header Banner */}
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
            <Briefcase size={26} strokeWidth={2.2} />
          </div>
          <div>
            <h1
              style={{
                fontSize: 22,
                fontWeight: 900,
                color: '#1E1B4B',
                margin: 0,
                letterSpacing: '-0.3px',
              }}
            >
              Designation Management
            </h1>
            <p style={{ fontSize: 13, color: '#6B7280', margin: '4px 0 0' }}>
              Manage employee job titles, designation levels and department assignments.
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
          + Add Designation
        </button>
      </div>

      {/* 2. Dashboard Summary Cards */}
      <DesignationSummaryCards designations={designations} />

      {/* 3. Search and Filters */}
      <DesignationFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        companyFilter={companyFilter}
        onCompanyChange={setCompanyFilter}
        branchFilter={branchFilter}
        onBranchChange={setBranchFilter}
        departmentFilter={departmentFilter}
        onDepartmentChange={setDepartmentFilter}
        levelFilter={levelFilter}
        onLevelChange={setLevelFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        onReset={handleResetFilters}
        companies={companyOptions.length > 0 ? companyOptions : ['Sri Thillai Traders']}
        branches={branchOptions.length > 0 ? branchOptions : ['All Branches']}
        departments={departmentOptions.length > 0 ? departmentOptions : ['General Operations']}
        levels={levelOptions}
      />

      {/* 4. Designation Table */}
      <DesignationTable
        designations={filteredDesignations}
        loading={loading}
        onView={handleOpenView}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
      />

      {/* 5. Footer & Stats Counter */}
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
          Showing <strong style={{ color: '#1E1B4B' }}>{filteredDesignations.length}</strong> of{' '}
          <strong style={{ color: '#1E1B4B' }}>{designations.length}</strong> total designations
        </span>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#9CA3AF' }}>Status: Production Operational</span>
        </div>
      </div>

      {/* 6. Add / Edit Modal */}
      <DesignationForm
        open={isFormModalOpen}
        onCancel={() => setIsFormModalOpen(false)}
        onSave={handleSaveForm}
        editingItem={editingItem}
        companyStructure={companyStructure}
        nextCode={getNextCode()}
      />

      {/* 7. View Details Modal */}
      <DesignationDetails
        open={!!viewingItem}
        onClose={() => setViewingItem(null)}
        designation={viewingItem}
      />
    </div>
  );
};

export default DesignationManagement;
