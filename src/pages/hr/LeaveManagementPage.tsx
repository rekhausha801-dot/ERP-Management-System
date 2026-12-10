import React, { useState } from 'react';
import { Card, Table, Button, Tag, Space, Typography, Modal, Form, Input, Select, Tabs, Row, Col, Statistic, DatePicker, message, Tooltip } from 'antd';
import { Calendar, CheckCircle, Clock, AlertTriangle, Download, Plus, FileText, UserCheck, ChevronRight } from 'lucide-react';
import { PageHeader } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { employeeService } from '../../services/employeeService';
import {
  leaveService,
  LeaveRequestItem,
  LeaveBalanceItem,
  HolidayItem,
  LeavePolicyType,
} from '../../services/leaveService';

const { RangePicker } = DatePicker;

// Initial Leave Requests matching screenshot
const INITIAL_LEAVE_REQUESTS: LeaveRequestItem[] = [
  {
    id: 'lr-101',
    requestId: 'LR-101',
    employeeId: 'emp-002',
    empName: 'Dinesh V.',
    employeeName: 'Dinesh V.',
    employeeCode: 'EMP-002',
    department: 'Service',
    branch: 'Chennai Branch',
    leaveType: 'Casual Leave',
    startDate: '2026-11-16',
    endDate: '2026-11-17',
    days: 2,
    reason: 'Family emergency / personal commitment',
    status: 'Approved',
    appliedOn: '2026-11-14',
    adminRemarks: 'Approved as per team coverage',
  },
  {
    id: 'lr-102',
    requestId: 'LR-102',
    employeeId: 'emp-003',
    empName: 'Vikram Seth',
    employeeName: 'Vikram Seth',
    employeeCode: 'EMP-003',
    department: 'Support',
    branch: 'Coimbatore Branch',
    leaveType: 'Earned Leave',
    startDate: '2026-11-20',
    endDate: '2026-11-24',
    days: 5,
    reason: 'Annual travel vacation',
    status: 'Pending',
    appliedOn: '2026-11-15',
  },
  {
    id: 'lr-103',
    requestId: 'LR-103',
    employeeId: 'emp-001',
    empName: 'Ramesh Kumar',
    employeeName: 'Ramesh Kumar',
    employeeCode: 'EMP-001',
    department: 'Service',
    branch: 'Chennai Branch',
    leaveType: 'Sick Leave',
    startDate: '2026-11-12',
    endDate: '2026-11-13',
    days: 2,
    reason: 'Seasonal fever / medical rest',
    status: 'Approved',
    appliedOn: '2026-11-12',
    adminRemarks: 'Doctor medical prescription provided',
  },
  {
    id: 'lr-104',
    requestId: 'LR-104',
    employeeId: 'emp-005',
    empName: 'Priya M',
    employeeName: 'Priya M',
    employeeCode: 'EMP-005',
    department: 'Service',
    branch: 'Chennai Branch',
    leaveType: 'Casual Leave',
    startDate: '2026-11-28',
    endDate: '2026-11-28',
    days: 1,
    reason: 'Bank work & official document renewal',
    status: 'Pending',
    appliedOn: '2026-11-25',
  },
];

// Initial Leave Balances
const INITIAL_LEAVE_BALANCES: LeaveBalanceItem[] = [
  {
    key: '1',
    employeeId: 'EMP-001',
    employeeName: 'Ramesh Kumar',
    department: 'Service',
    branch: 'Chennai Branch',
    casualLeave: 9,
    casualTotal: 12,
    sickLeave: 6,
    sickTotal: 8,
    earnedLeave: 14,
    earnedTotal: 18,
    usedLeaves: 9,
    remainingBalance: 29,
    totalQuota: 38,
  },
  {
    key: '2',
    employeeId: 'EMP-002',
    employeeName: 'Dinesh V',
    department: 'Service',
    branch: 'Chennai Branch',
    casualLeave: 7,
    casualTotal: 12,
    sickLeave: 8,
    sickTotal: 8,
    earnedLeave: 12,
    earnedTotal: 18,
    usedLeaves: 11,
    remainingBalance: 27,
    totalQuota: 38,
  },
  {
    key: '3',
    employeeId: 'EMP-003',
    employeeName: 'Suresh R',
    department: 'Support',
    branch: 'Coimbatore Branch',
    casualLeave: 10,
    casualTotal: 12,
    sickLeave: 5,
    sickTotal: 8,
    earnedLeave: 16,
    earnedTotal: 18,
    usedLeaves: 7,
    remainingBalance: 31,
    totalQuota: 38,
  },
  {
    key: '4',
    employeeId: 'EMP-004',
    employeeName: 'Rekha',
    department: 'Service',
    branch: 'Vellore Branch',
    casualLeave: 11,
    casualTotal: 12,
    sickLeave: 7,
    sickTotal: 8,
    earnedLeave: 17,
    earnedTotal: 18,
    usedLeaves: 3,
    remainingBalance: 35,
    totalQuota: 38,
  },
  {
    key: '5',
    employeeId: 'EMP-005',
    employeeName: 'Priya M',
    department: 'Service',
    branch: 'Chennai Branch',
    casualLeave: 8,
    casualTotal: 12,
    sickLeave: 6,
    sickTotal: 8,
    earnedLeave: 15,
    earnedTotal: 18,
    usedLeaves: 9,
    remainingBalance: 29,
    totalQuota: 38,
  },
  {
    key: '6',
    employeeId: 'EMP-006',
    employeeName: 'vinusha n',
    department: 'Support',
    branch: 'Head Office',
    casualLeave: 12,
    casualTotal: 12,
    sickLeave: 8,
    sickTotal: 8,
    earnedLeave: 18,
    earnedTotal: 18,
    usedLeaves: 0,
    remainingBalance: 38,
    totalQuota: 38,
  },
];

// Initial Holiday Calendar
const INITIAL_HOLIDAYS: HolidayItem[] = [
  {
    id: 'hol-1',
    name: 'Tamil New Year & Ambedkar Jayanti',
    date: '2026-04-14',
    day: 'Tuesday',
    type: 'Public',
    applicableBranch: 'All Branches',
    description: 'Regional State & Cultural Holiday',
    status: 'Active',
  },
  {
    id: 'hol-2',
    name: 'May Day (Labor Day)',
    date: '2026-05-01',
    day: 'Friday',
    type: 'Company',
    applicableBranch: 'All Branches',
    description: 'International Workers Memorial Day',
    status: 'Active',
  },
  {
    id: 'hol-3',
    name: 'Independence Day',
    date: '2026-08-15',
    day: 'Saturday',
    type: 'Public',
    applicableBranch: 'All Branches',
    description: 'National Public Holiday',
    status: 'Active',
  },
  {
    id: 'hol-4',
    name: 'Ayudha Pooja & Vijayadashami',
    date: '2026-10-20',
    day: 'Tuesday',
    type: 'Public',
    applicableBranch: 'All Branches',
    description: 'Traditional Workshop Machine Worship & Celebration',
    status: 'Active',
  },
  {
    id: 'hol-5',
    name: 'Deepavali Festive Holiday',
    date: '2026-11-08',
    day: 'Sunday',
    type: 'Public',
    applicableBranch: 'All Branches',
    description: 'Festival of Lights Celebration',
    status: 'Active',
  },
  {
    id: 'hol-6',
    name: 'Christmas Eve & Day',
    date: '2026-12-25',
    day: 'Friday',
    type: 'Public',
    applicableBranch: 'All Branches',
    description: 'National Public Holiday',
    status: 'Active',
  },
];

// Initial Leave Policy Types
const INITIAL_POLICIES: LeavePolicyType[] = [
  {
    id: 'pol-1',
    code: 'CL',
    name: 'Casual Leave (CL)',
    annualAllocation: 12,
    maxConsecutiveDays: 3,
    carryForward: 'No',
    maxCarryForward: 0,
    paidUnpaid: 'Paid',
    encashable: 'No',
    description: 'Short notice personal matters, urgent family tasks, or appointments.',
    status: 'Active',
  },
  {
    id: 'pol-2',
    code: 'SL',
    name: 'Sick Leave (SL)',
    annualAllocation: 8,
    maxConsecutiveDays: 5,
    carryForward: 'Yes',
    maxCarryForward: 15,
    paidUnpaid: 'Paid',
    encashable: 'No',
    description: 'Medical sickness recovery. Doctor certificate mandatory for > 2 days.',
    status: 'Active',
  },
  {
    id: 'pol-3',
    code: 'EL',
    name: 'Earned Leave (EL)',
    annualAllocation: 18,
    maxConsecutiveDays: 14,
    carryForward: 'Yes',
    maxCarryForward: 45,
    paidUnpaid: 'Paid',
    encashable: 'Yes',
    description: 'Annual planned vacation or long rest. Requires 7 days prior supervisor notice.',
    status: 'Active',
  },
  {
    id: 'pol-4',
    code: 'ML',
    name: 'Maternity Leave',
    annualAllocation: 182,
    maxConsecutiveDays: 182,
    carryForward: 'No',
    maxCarryForward: 0,
    paidUnpaid: 'Paid',
    encashable: 'No',
    description: 'Statutory 26 weeks paid leave for expectant female staff as per Maternity Act.',
    status: 'Active',
  },
  {
    id: 'pol-5',
    code: 'PL',
    name: 'Paternity Leave',
    annualAllocation: 5,
    maxConsecutiveDays: 5,
    carryForward: 'No',
    maxCarryForward: 0,
    paidUnpaid: 'Paid',
    encashable: 'No',
    description: 'Support leave for new fathers upon newborn delivery.',
    status: 'Active',
  },
  {
    id: 'pol-6',
    code: 'COMP',
    name: 'Compensatory Off',
    annualAllocation: 6,
    maxConsecutiveDays: 2,
    carryForward: 'No',
    maxCarryForward: 0,
    paidUnpaid: 'Paid',
    encashable: 'No',
    description: 'Awarded for approved emergency weekend shifts or holiday field duty.',
    status: 'Active',
  },
  {
    id: 'pol-7',
    code: 'LOP',
    name: 'Unpaid Leave (Loss of Pay)',
    annualAllocation: 30,
    maxConsecutiveDays: 30,
    carryForward: 'No',
    maxCarryForward: 0,
    paidUnpaid: 'Unpaid',
    encashable: 'No',
    description: 'Extended leave after exhausting paid balances, subject to management approval.',
    status: 'Active',
  },
];

export const LeaveManagementPage: React.FC = () => {
  const [requests, setRequests] = useState<LeaveRequestItem[]>(INITIAL_REQUESTS);
  const [activeTab, setActiveTab] = useState('requests');
  const [isApplyModal, setIsApplyModal] = useState(false);
  const [form] = Form.useForm();

  const handleApplyLeave = (values: any) => {
    const newReq: LeaveRequestItem = {
      key: String(Date.now()),
      id: `LR-${100 + requests.length + 1}`,
      empName: values.empName || 'Janani',
      leaveType: values.leaveType,
      startDate: '2026-11-22',
      endDate: '2026-11-23',
      days: Number(values.days) || 1,
      reason: values.reason,
      status: 'Pending',
      appliedOn: new Date().toISOString().split('T')[0],
    };
    setRequests([newReq, ...requests]);
    message.success('Leave application submitted for approval!');
    setIsApplyModal(false);
    form.resetFields();
  };

  useEffect(() => {
    fetchAllData();
  }, [balanceYear]);

  // Load Real Employees from Database
  useEffect(() => {
    employeeService.getAll({ limit: 100 }).then((res) => {
      if (res && res.items && res.items.length > 0) {
        setEmployees(res.items);
      }
    }).catch(() => {});
  }, []);

  // Summary Metrics calculations
  const pendingApprovalsCount = useMemo(
    () => dashboardSummary?.pendingApprovals ?? requests.filter((r) => r.status === 'Pending').length,
    [dashboardSummary, requests]
  );
  const approvedLeavesCount = useMemo(
    () => dashboardSummary?.approvedLeaves ?? requests.filter((r) => r.status === 'Approved').length,
    [dashboardSummary, requests]
  );
  const casualLeavePool = useMemo(() => {
    return dashboardSummary?.casualLeavePool ?? '12 Days';
  }, [dashboardSummary]);
  const upcomingHolidaysCount = useMemo(() => {
    return dashboardSummary?.upcomingHolidays !== undefined
      ? `${dashboardSummary.upcomingHolidays} Days`
      : `${holidays.filter((h) => dayjs(h.date).isAfter(dayjs())).length || 2} Days`;
  }, [dashboardSummary, holidays]);

  // Tab 1 Filtered List
  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      // Search text
      if (searchEmployee.trim()) {
        const q = searchEmployee.toLowerCase();
        const matchesName = req.empName.toLowerCase().includes(q);
        const matchesId = req.requestId?.toLowerCase().includes(q);
        const matchesReason = req.reason.toLowerCase().includes(q);
        if (!matchesName && !matchesId && !matchesReason) return false;
      }
      // Leave Type
      if (filterLeaveType !== 'All' && req.leaveType !== filterLeaveType) {
        return false;
      }
      // Status
      if (filterStatus !== 'All' && req.status !== filterStatus) {
        return false;
      }
      // Date Range
      if (filterDateRange && filterDateRange[0] && filterDateRange[1]) {
        const from = filterDateRange[0].format('YYYY-MM-DD');
        const to = filterDateRange[1].format('YYYY-MM-DD');
        if (req.startDate < from || req.endDate > to) return false;
      }
      return true;
    });
  }, [requests, searchEmployee, filterLeaveType, filterStatus, filterDateRange]);

  // Tab 2 Filtered Balances
  const filteredBalances = useMemo(() => {
    return balances.filter((b) => {
      if (balanceSearch.trim()) {
        const q = balanceSearch.toLowerCase();
        const matchesName = b.employeeName.toLowerCase().includes(q);
        const matchesId = b.employeeId.toLowerCase().includes(q);
        if (!matchesName && !matchesId) return false;
      }
      if (balanceDeptFilter !== 'All' && b.department !== balanceDeptFilter) return false;
      if (balanceBranchFilter !== 'All' && b.branch !== balanceBranchFilter) return false;
      return true;
    });
  }, [balances, balanceSearch, balanceDeptFilter, balanceBranchFilter]);

  // Handle Approve / Reject Confirmation Modal
  const openActionModal = (item: LeaveRequestItem, type: 'Approve' | 'Reject') => {
    setActionItem(item);
    setActionType(type);
    setAdminRemarks('');
    setIsActionModalOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!actionItem) return;
    try {
      if (actionType === 'Approve') {
        await leaveService.approveLeave(actionItem.id, adminRemarks);
        message.success(`Leave request ${actionItem.requestId || actionItem.id} approved successfully!`);
      } else {
        await leaveService.rejectLeave(actionItem.id, adminRemarks || 'Rejected by administrator', adminRemarks);
        message.success(`Leave request ${actionItem.requestId || actionItem.id} rejected.`);
      }

      setIsActionModalOpen(false);
      setActionItem(null);
      // Refresh real data
      fetchAllData();
    } catch (err: any) {
      message.error(err.message || 'Operation failed');
    }
  };

  const columns = [
    { title: 'Request ID', dataIndex: 'id', key: 'id', width: 90, render: (t: string) => <Text strong style={{ color: '#A855F7' }}>{t}</Text> },
    { title: 'Employee', dataIndex: 'empName', key: 'empName', width: 140, render: (n: string) => <strong>{n}</strong> },
    { title: 'Leave Type', dataIndex: 'leaveType', key: 'leaveType', width: 120, render: (lt: string) => <Tag color="blue">{lt}</Tag> },
    { title: 'Dates', width: 180, render: (_: any, r: LeaveRequestItem) => `${r.startDate} to ${r.endDate}` },
    { title: 'Days', dataIndex: 'days', key: 'days', width: 100, render: (d: number) => <Tag color="purple">{d} Day(s)</Tag> },
    { title: 'Reason', dataIndex: 'reason', key: 'reason', width: 220, ellipsis: true },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (st: string) => <Tag color={st === 'Approved' ? 'green' : st === 'Pending' ? 'gold' : 'red'}>{st}</Tag>,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 160,
      fixed: 'right' as const,
      render: (_: any, r: LeaveRequestItem) => r.status === 'Pending' ? (
        <Space size={6}>
          <Button size="small" type="primary" style={{ backgroundColor: '#4C1D95', borderColor: '#4C1D95', borderRadius: 8 }} onClick={() => handleStatusChange(r.id, 'Approved')}>
            Approve
          </Button>
          <Button size="small" danger style={{ borderRadius: 8 }} onClick={() => handleStatusChange(r.id, 'Rejected')}>
            Reject
          </Button>
        </Space>
      ) : <Text type="secondary" style={{ fontSize: 12 }}>Completed</Text>,
    },
  ];

  return (
    <div style={{ padding: '0 4px', maxWidth: 1600, margin: '0 auto' }}>
      {/* 1. Page Header */}
      <PageHeader
        title="Leave Management"
        subtitle="Employee leave requests, approvals workflow, vacation balances, and company holiday calendar."
        extra={
          <Space size={12}>
            <Button
              icon={<Download size={15} />}
              onClick={handleExportCSV}
              style={{
                borderRadius: 10,
                fontWeight: 600,
                border: '1px solid #E2E8F0',
                color: '#475569',
              }}
            >
              Export Report
            </Button>
            <Button
              type="primary"
              icon={<Plus size={15} />}
              onClick={() => {
                applyForm.resetFields();
                applyForm.setFieldsValue({
                  employeeId: employees[0]?.id || 'EMP-004',
                  leaveType: policies[0]?.id || 'Casual Leave',
                });
                setIsApplyDrawerOpen(true);
              }}
              style={{
                backgroundColor: '#4C1D95',
                borderColor: '#4C1D95',
                borderRadius: 10,
                fontWeight: 700,
                boxShadow: '0 4px 14px rgba(76, 29, 149, 0.25)',
              }}
            >
              + Apply Leave
            </Button>
          </Space>
        }
      />

      {/* 2. Top 4 Metric KPI Cards Matching Screenshot */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        {/* Card 1: Pending Approvals - Orange */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FFFDF8 0%, #FFF5EB 100%)',
              border: '1px solid rgba(245, 158, 11, 0.2)',
              borderRadius: 20,
              padding: '16px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 6px 20px rgba(245, 158, 11, 0.06)',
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
                  color: '#EA580C',
                }}
              >
                <Clock size={20} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', marginBottom: 2 }}>
                  Pending Approvals
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#D97706', lineHeight: 1 }}>
                  {pendingApprovalsCount}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: 'rgba(217, 119, 6, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#D97706',
              }}
            >
              <ChevronRight size={16} />
            </div>
          </div>
        </Col>

        {/* Card 2: Approved Leaves - Green */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F8FFF9 0%, #EEFDF3 100%)',
              border: '1px solid rgba(16, 185, 129, 0.2)',
              borderRadius: 20,
              padding: '16px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 6px 20px rgba(16, 185, 129, 0.06)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: '#10B981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                }}
              >
                <CheckCircle size={22} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', marginBottom: 2 }}>
                  Approved Leaves
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#059669', lineHeight: 1 }}>
                  {approvedLeavesCount}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#059669',
              }}
            >
              <ChevronRight size={16} />
            </div>
          </div>
        </Col>

        {/* Card 3: Casual Leave Pool - Blue */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F9FBFF 0%, #EFF6FF 100%)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              borderRadius: 20,
              padding: '16px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 6px 20px rgba(59, 130, 246, 0.06)',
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
                }}
              >
                <CalendarIcon size={20} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', marginBottom: 2 }}>
                  Casual Leave Pool
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#1E3A8A', lineHeight: 1 }}>
                  {casualLeavePool}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2563EB',
              }}
            >
              <ChevronRight size={16} />
            </div>
          </div>
        </Col>

        {/* Card 4: Upcoming Holidays - Purple */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FCFAFF 0%, #F5F0FF 100%)',
              border: '1px solid rgba(147, 51, 234, 0.2)',
              borderRadius: 20,
              padding: '16px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 6px 20px rgba(147, 51, 234, 0.06)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  backgroundColor: '#F3E8FF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#7C3AED',
                }}
              >
                <CalendarIcon size={20} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', marginBottom: 2 }}>
                  Upcoming Holidays
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#6D28D9', lineHeight: 1 }}>
                  2 Days
                </div>
              </div>
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: 'rgba(124, 58, 237, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#7C3AED',
              }}
            >
              <ChevronRight size={16} />
            </div>
          </div>
        </Col>
      </Row>

      {/* 3. Main Leave Management Card with 4 Tabs */}
      <Card
        variant="borderless"
        style={{
          borderRadius: 24,
          backgroundColor: '#FFFFFF',
          boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.04)',
          border: '1px solid rgba(226, 232, 240, 0.8)',
          padding: '8px 16px 24px 16px',
        }}
      >
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          style={{ marginBottom: 16 }}
          items={[
            { key: 'requests', label: 'Leave Requests & Approvals' },
            { key: 'balances', label: 'Leave Balances by Staff' },
            { key: 'holidays', label: 'Company Holiday Calendar' },
            { key: 'policies', label: 'Leave Policies & Types' },
          ]}
        />

        {activeTab === 'requests' ? (
          <Table dataSource={requests} columns={columns} pagination={{ pageSize: 8 }} scroll={{ x: 900 }} />
        ) : activeTab === 'balances' ? (
          <Table
            dataSource={[
              { key: '1', emp: 'Janani', casual: '8 / 12', sick: '6 / 8', earned: '15 / 18', totalAvail: '29 Days' },
              { key: '2', emp: 'Vikram Seth', casual: '4 / 12', sick: '5 / 8', earned: '10 / 18', totalAvail: '19 Days' },
              { key: '3', emp: 'Murugan K.', casual: '6 / 12', sick: '3 / 8', earned: '12 / 18', totalAvail: '21 Days' },
              { key: '4', emp: 'Ananya Sharma', casual: '9 / 12', sick: '7 / 8', earned: '16 / 18', totalAvail: '32 Days' },
            ]}
            columns={[
              {
                title: 'Employee',
                dataIndex: 'emp',
                key: 'emp',
                render: (t: string) => <strong style={{ color: '#181433', fontWeight: 700 }}>{t}</strong>,
              },
              { title: 'Casual Leave (CL)', dataIndex: 'casual', key: 'casual', render: (val: string) => <span style={{ color: '#4A4660', fontWeight: 500 }}>{val}</span> },
              { title: 'Sick Leave (SL)', dataIndex: 'sick', key: 'sick', render: (val: string) => <span style={{ color: '#4A4660', fontWeight: 500 }}>{val}</span> },
              { title: 'Earned Leave (EL)', dataIndex: 'earned', key: 'earned', render: (val: string) => <span style={{ color: '#4A4660', fontWeight: 500 }}>{val}</span> },
              {
                title: 'Total Available Balance',
                dataIndex: 'totalAvail',
                key: 'totalAvail',
                render: (t: string) => (
                  <span
                    style={{
                      display: 'inline-block',
                      backgroundColor: '#DCFCE7',
                      color: '#15803D',
                      padding: '3px 12px',
                      borderRadius: 14,
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {t}
                  </span>
                ),
              },
            ]}
            pagination={false}
            scroll={{ x: 700 }}
          />
        ) : activeTab === 'holidays' ? (
          <Table
            dataSource={[
              { key: '1', date: '2026-01-26', holiday: 'Republic Day', day: 'Monday', type: 'National Public Holiday' },
              { key: '2', date: '2026-04-14', holiday: 'Tamil New Year & Ambedkar Jayanti', day: 'Tuesday', type: 'Regional State Holiday' },
              { key: '3', date: '2026-05-01', holiday: 'May Day', day: 'Friday', type: 'Commercial Holiday' },
              { key: '4', date: '2026-08-15', holiday: 'Independence Day', day: 'Saturday', type: 'National Public Holiday' },
              { key: '5', date: '2026-10-20', holiday: 'Ayudha Pooja & Vijayadashami', day: 'Tuesday', type: 'Festive Holiday' },
              { key: '6', date: '2026-11-08', holiday: 'Deepavali', day: 'Sunday', type: 'Festive Holiday' },
              { key: '7', date: '2026-12-25', holiday: 'Christmas', day: 'Friday', type: 'National Public Holiday' },
            ]}
            columns={[
              { title: 'Date', dataIndex: 'date', key: 'date', render: (d: string) => <strong>{d}</strong> },
              { title: 'Holiday Occasion', dataIndex: 'holiday', key: 'holiday' },
              { title: 'Day', dataIndex: 'day', key: 'day' },
              { title: 'Type', dataIndex: 'type', key: 'type', render: (t: string) => <Tag color="purple">{t}</Tag> },
            ]}
            pagination={false}
          />
        ) : (
          <div style={{ padding: '16px 0' }}>
            <Table
              dataSource={[
                { key: '1', type: 'Casual Leave (CL)', maxDays: '12 Days / Yr', carryForward: 'No', encashable: 'No', description: 'Urgent personal work, doctor appointments' },
                { key: '2', type: 'Sick / Medical Leave (SL)', maxDays: '8 Days / Yr', carryForward: 'Yes (Up to 15)', encashable: 'No', description: 'Medical recovery, doctor certificate needed for > 2 days' },
                { key: '3', type: 'Earned / Privilege Leave (EL)', maxDays: '18 Days / Yr', carryForward: 'Yes (Up to 45)', encashable: 'Yes (At exit)', description: 'Planned vacations, requires 7 days advance notice' },
                { key: '4', type: 'Maternity Leave', maxDays: '26 Weeks', carryForward: 'No', encashable: 'No', description: 'Statutory maternity support as per maternity benefit act' },
              ]}
              columns={[
                { title: 'Leave Type', dataIndex: 'type', key: 'type', render: (t: string) => <strong>{t}</strong> },
                { title: 'Annual Quota', dataIndex: 'maxDays', key: 'maxDays' },
                { title: 'Carry Forward', dataIndex: 'carryForward', key: 'carryForward' },
                { title: 'Encashable', dataIndex: 'encashable', key: 'encashable' },
                { title: 'Policy Notes', dataIndex: 'description', key: 'description' },
              ]}
              pagination={false}
            />
          </div>
        )}
      </Modal>

      {/* Apply Leave Modal */}
      <Modal title="Apply For Leave" open={isApplyModal} onCancel={() => setIsApplyModal(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleApplyLeave}>
          <Form.Item label="Employee Name" name="empName" initialValue="Janani" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Row gutter={12}>
            <Col span={14}>
              <Form.Item
                name="leaveType"
                label={<span style={{ fontWeight: 700, fontSize: 12.5 }}>Leave Type *</span>}
                initialValue={policies[0]?.id || 'Casual Leave'}
                rules={[{ required: true }]}
              >
                <Select
                  options={
                    policies.length > 0
                      ? policies.map((p) => ({
                          value: p.id,
                          label: `${p.name} (${p.code})`,
                        }))
                      : [
                          { value: 'Casual Leave', label: 'Casual Leave (CL)' },
                          { value: 'Sick Leave', label: 'Sick Leave (SL)' },
                          { value: 'Earned Leave', label: 'Earned Leave (EL)' },
                          { value: 'Maternity Leave', label: 'Maternity Leave' },
                          { value: 'Paternity Leave', label: 'Paternity Leave' },
                          { value: 'Compensatory Off', label: 'Compensatory Off' },
                          { value: 'Unpaid Leave (LOP)', label: 'Unpaid Leave (Loss of Pay)' },
                        ]
                  }
                />
              </Form.Item>
            </Col>

            <Col span={10}>
              <Form.Item
                name="halfDay"
                label={<span style={{ fontWeight: 700, fontSize: 12.5 }}>Half Day?</span>}
                valuePropName="checked"
                initialValue={false}
              >
                <Switch checkedChildren="Yes" unCheckedChildren="No" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="dates"
            label={<span style={{ fontWeight: 700, fontSize: 12.5 }}>Leave Date Range *</span>}
            rules={[{ required: true, message: 'Please select start and end date' }]}
          >
            <RangePicker style={{ width: '100%', borderRadius: 8 }} />
          </Form.Item>

          <Form.Item
            name="contactNumber"
            label={<span style={{ fontWeight: 700, fontSize: 12.5 }}>Emergency Contact Phone</span>}
          >
            <Input placeholder="e.g. +91 98404 00000" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Form.Item
            name="reason"
            label={<span style={{ fontWeight: 700, fontSize: 12.5 }}>Reason for Leave *</span>}
            rules={[{ required: true, message: 'Please describe the reason for your leave' }]}
          >
            <Input.TextArea
              rows={3}
              placeholder="Provide context or explanation for absence..."
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item
            label={<span style={{ fontWeight: 700, fontSize: 12.5 }}>Supporting Document (Optional)</span>}
          >
            <Upload beforeUpload={() => false} maxCount={1}>
              <Button icon={<UploadCloud size={15} />} style={{ borderRadius: 8 }}>
                Select Medical Certificate / Proof
              </Button>
            </Upload>
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
            <Button onClick={() => setIsApplyDrawerOpen(false)} style={{ borderRadius: 8 }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                backgroundColor: '#4C1D95',
                borderColor: '#4C1D95',
                borderRadius: 8,
                fontWeight: 700,
              }}
            >
              Submit Request
            </Button>
          </div>
        </Form>
      </Drawer>

      {/* ========================================================
          MODAL 3: ADD HOLIDAY
      ======================================================== */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CalendarIcon size={18} color="#4C1D95" />
            <span style={{ fontWeight: 800 }}>Add Company Holiday</span>
          </div>
        }
        open={isHolidayModalOpen}
        onCancel={() => setIsHolidayModalOpen(false)}
        footer={null}
        centered
        width={480}
      >
        <Form form={holidayForm} layout="vertical" onFinish={handleAddHolidaySubmit} style={{ marginTop: 14 }}>
          <Form.Item
            name="name"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Holiday Occasion *</span>}
            rules={[{ required: true, message: 'Enter holiday name' }]}
          >
            <Input placeholder="e.g. Diwali / New Year" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="date"
                label={<span style={{ fontWeight: 700, fontSize: 12 }}>Date *</span>}
                rules={[{ required: true }]}
              >
                <DatePicker style={{ width: '100%', borderRadius: 8 }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="type"
                label={<span style={{ fontWeight: 700, fontSize: 12 }}>Holiday Type *</span>}
                initialValue="Public"
                rules={[{ required: true }]}
              >
                <Select
                  options={[
                    { value: 'Public', label: 'Public Holiday' },
                    { value: 'Company', label: 'Company Declared' },
                    { value: 'Optional', label: 'Optional / Restricted' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="applicableBranch"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Applicable Branch</span>}
            initialValue="All Branches"
          >
            <Select
              options={[
                { value: 'All Branches', label: 'All Branches' },
                { value: 'Chennai Branch', label: 'Chennai Branch' },
                { value: 'Coimbatore Branch', label: 'Coimbatore Branch' },
                { value: 'Vellore Branch', label: 'Vellore Branch' },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="description"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Description</span>}
          >
            <Input.TextArea rows={2} placeholder="Brief holiday note..." style={{ borderRadius: 8 }} />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsHolidayModalOpen(false)} style={{ borderRadius: 8 }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ backgroundColor: '#4C1D95', borderColor: '#4C1D95', borderRadius: 8, fontWeight: 700 }}
            >
              Add to Calendar
            </Button>
          </div>
        </Form>
      </Modal>

      {/* ========================================================
          MODAL 4: ADD / EDIT LEAVE POLICY TYPE
      ======================================================== */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldAlert size={18} color="#4C1D95" />
            <span style={{ fontWeight: 800 }}>
              {editingPolicy ? 'Edit Leave Policy' : 'Add New Leave Policy'}
            </span>
          </div>
        }
        open={isPolicyModalOpen}
        onCancel={() => setIsPolicyModalOpen(false)}
        footer={null}
        centered
        width={500}
      >
        <Form form={policyForm} layout="vertical" onFinish={handleSavePolicySubmit} style={{ marginTop: 14 }}>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item
                name="code"
                label={<span style={{ fontWeight: 700, fontSize: 12 }}>Leave Code *</span>}
                rules={[{ required: true }]}
              >
                <Input placeholder="e.g. CL" style={{ borderRadius: 8 }} />
              </Form.Item>
            </Col>
            <Col span={16}>
              <Form.Item
                name="name"
                label={<span style={{ fontWeight: 700, fontSize: 12 }}>Leave Name *</span>}
                rules={[{ required: true }]}
              >
                <Input placeholder="e.g. Casual Leave" style={{ borderRadius: 8 }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="annualAllocation"
                label={<span style={{ fontWeight: 700, fontSize: 12 }}>Annual Quota (Days) *</span>}
                rules={[{ required: true }]}
              >
                <Input type="number" min={1} max={365} style={{ borderRadius: 8 }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="maxConsecutiveDays"
                label={<span style={{ fontWeight: 700, fontSize: 12 }}>Max Consecutive Days</span>}
                initialValue={5}
              >
                <Input type="number" min={1} max={90} style={{ borderRadius: 8 }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="carryForward"
                label={<span style={{ fontWeight: 700, fontSize: 12 }}>Carry Forward?</span>}
                initialValue="No"
              >
                <Select
                  options={[
                    { value: 'No', label: 'No' },
                    { value: 'Yes', label: 'Yes' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="paidUnpaid"
                label={<span style={{ fontWeight: 700, fontSize: 12 }}>Pay Status *</span>}
                initialValue="Paid"
              >
                <Select
                  options={[
                    { value: 'Paid', label: 'Paid Leave' },
                    { value: 'Unpaid', label: 'Unpaid (Loss of Pay)' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Policy Notes & Rules</span>}
          >
            <Input.TextArea rows={2} placeholder="Explain eligibility or prior notice requirements..." style={{ borderRadius: 8 }} />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsPolicyModalOpen(false)} style={{ borderRadius: 8 }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ backgroundColor: '#4C1D95', borderColor: '#4C1D95', borderRadius: 8, fontWeight: 700 }}
            >
              Save Policy
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
