import React, { useState, useEffect, useMemo } from 'react';
import {
  Card,
  Tabs,
  Row,
  Col,
  Button,
  Tag,
  Space,
  Modal,
  Drawer,
  Form,
  Input,
  Select,
  DatePicker,
  Progress,
  App,
  Tooltip,
  Switch,
  Upload,
} from 'antd';
import {
  Clock,
  CheckCircle,
  Calendar as CalendarIcon,
  Download,
  Plus,
  Eye,
  Check,
  X,
  Search,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  UploadCloud,
  FileText,
  AlertCircle,
  Building,
  User,
  ShieldAlert,
} from 'lucide-react';
import dayjs from 'dayjs';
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
  const { user } = useAuth();
  const { message } = App.useApp();

  // Active Tab
  const [activeTab, setActiveTab] = useState<string>('requests');

  // Master Data States
  const [requests, setRequests] = useState<LeaveRequestItem[]>([]);
  const [balances, setBalances] = useState<LeaveBalanceItem[]>([]);
  const [holidays, setHolidays] = useState<HolidayItem[]>([]);
  const [policies, setPolicies] = useState<LeavePolicyType[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [dashboardSummary, setDashboardSummary] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Filter States - Tab 1
  const [searchEmployee, setSearchEmployee] = useState<string>('');
  const [filterLeaveType, setFilterLeaveType] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterDateRange, setFilterDateRange] = useState<any>(null);

  // Filter States - Tab 2
  const [balanceSearch, setBalanceSearch] = useState<string>('');
  const [balanceDeptFilter, setBalanceDeptFilter] = useState<string>('All');
  const [balanceBranchFilter, setBalanceBranchFilter] = useState<string>('All');
  const [balanceYear, setBalanceYear] = useState<string>('2026');

  // Calendar State - Tab 3
  const [calendarMonth, setCalendarMonth] = useState<dayjs.Dayjs>(dayjs());

  // Modals & Drawers
  const [isApplyDrawerOpen, setIsApplyDrawerOpen] = useState<boolean>(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequestItem | null>(null);

  const [isActionModalOpen, setIsActionModalOpen] = useState<boolean>(false);
  const [actionType, setActionType] = useState<'Approve' | 'Reject'>('Approve');
  const [actionItem, setActionItem] = useState<LeaveRequestItem | null>(null);
  const [adminRemarks, setAdminRemarks] = useState<string>('');

  const [isHolidayModalOpen, setIsHolidayModalOpen] = useState<boolean>(false);
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState<boolean>(false);
  const [editingPolicy, setEditingPolicy] = useState<LeavePolicyType | null>(null);

  // Forms
  const [applyForm] = Form.useForm();
  const [holidayForm] = Form.useForm();
  const [policyForm] = Form.useForm();

  // Load Real Data from Backend
  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [reqList, sumData, balList, holList, typeList] = await Promise.all([
        leaveService.getLeaveRequests(),
        leaveService.getAdminSummary(),
        leaveService.getStaffBalances(parseInt(balanceYear, 10)),
        leaveService.getHolidays(),
        leaveService.getLeaveTypes(),
      ]);

      if (Array.isArray(reqList)) setRequests(reqList);
      if (sumData) setDashboardSummary(sumData);
      if (Array.isArray(balList)) setBalances(balList);
      if (Array.isArray(holList)) setHolidays(holList);
      if (Array.isArray(typeList)) setPolicies(typeList);
    } catch {
      // Handled silently
    } finally {
      setLoading(false);
    }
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

  // Handle Apply Leave Form Submit
  const handleApplySubmit = async (values: any) => {
    const dates = values.dates;
    const fromStr = dates ? dates[0].format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');
    const toStr = dates ? dates[1].format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');
    const totalDays = dates ? dates[1].diff(dates[0], 'day') + 1 : 1;

    const availablePolicies = policies.length > 0 ? policies : await leaveService.getLeaveTypes();
    if (availablePolicies.length > 0 && policies.length === 0) {
      setPolicies(availablePolicies);
    }

    const inputType = String(values.leaveType || '').trim().toLowerCase();
    const matchedPolicy = availablePolicies.find(
      (p) =>
        p.id === values.leaveType ||
        p.name.toLowerCase() === inputType ||
        p.code.toLowerCase() === inputType
    );
    const leaveTypeId = matchedPolicy?.id || availablePolicies[0]?.id;

    if (!leaveTypeId) {
      message.error('Please configure or select a valid leave type');
      return;
    }

    const resolvedEmployeeId =
      employees.find(
        (e) =>
          e.id === values.employeeId ||
          e.empId === values.employeeId ||
          e.employeeCode === values.employeeId
      )?.id ||
      employees[0]?.id ||
      values.employeeId;

    try {
      await leaveService.applyLeave({
        employeeId: resolvedEmployeeId,
        leaveTypeId,
        startDate: fromStr,
        endDate: toStr,
        totalDays: values.halfDay ? 0.5 : totalDays,
        isHalfDay: !!values.halfDay,
        halfDaySession: values.halfDaySession,
        reason: values.reason,
        contactNumber: values.contactNumber,
      });

      message.success(`Leave application submitted successfully!`);
      setIsApplyDrawerOpen(false);
      applyForm.resetFields();
      fetchAllData();
    } catch (err: any) {
      message.error(err.message || 'Failed to submit leave');
    }
  };

  // Handle Add Holiday Submit
  const handleAddHolidaySubmit = async (values: any) => {
    try {
      await leaveService.createHoliday({
        name: values.name,
        date: values.date.format('YYYY-MM-DD'),
        type: values.type,
        applicableBranch: values.applicableBranch || 'All Branches',
        description: values.description || '',
        status: 'Active',
      });
      message.success(`Holiday "${values.name}" added to company calendar!`);
      setIsHolidayModalOpen(false);
      holidayForm.resetFields();
      fetchAllData();
    } catch (err: any) {
      message.error(err.message || 'Failed to add holiday');
    }
  };

  // Handle Save Policy Submit
  const handleSavePolicySubmit = async (values: any) => {
    try {
      if (editingPolicy) {
        await leaveService.updateLeaveType(editingPolicy.id, {
          name: values.name,
          code: values.code,
          daysAllowed: Number(values.annualAllocation),
          maxConsecutiveDays: Number(values.maxConsecutiveDays),
          isCarryForward: values.carryForward === 'Yes',
          isPaid: values.paidUnpaid === 'Paid',
          description: values.description || '',
        });
        message.success(`Leave policy "${values.name}" updated!`);
      } else {
        await leaveService.createLeaveType({
          code: values.code.toUpperCase(),
          name: values.name,
          daysAllowed: Number(values.annualAllocation),
          maxConsecutiveDays: Number(values.maxConsecutiveDays),
          isCarryForward: values.carryForward === 'Yes',
          isPaid: values.paidUnpaid === 'Paid',
          description: values.description || '',
        });
        message.success(`New leave type "${values.name}" created!`);
      }

      setIsPolicyModalOpen(false);
      setEditingPolicy(null);
      policyForm.resetFields();
      fetchAllData();
    } catch (err: any) {
      message.error(err.message || 'Failed to save leave policy');
    }
  };

  // Export CSV Handler
  const handleExportCSV = () => {
    const header = 'Request ID,Employee,Department,Leave Type,Start Date,End Date,Days,Reason,Status\n';
    const rows = filteredRequests
      .map(
        (r) =>
          `"${r.requestId || r.id}","${r.empName}","${r.department || 'Service'}","${r.leaveType}","${r.startDate}","${r.endDate}",${r.days},"${r.reason}","${r.status}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leave_requests_${dayjs().format('YYYY-MM-DD')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    message.success('Leave requests exported successfully!');
  };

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
                  color: '#4C1D95',
                }}
              >
                <CalendarIcon size={20} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', marginBottom: 2 }}>
                  Upcoming Holidays
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#4C1D95', lineHeight: 1 }}>
                  {upcomingHolidaysCount}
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
                color: '#4C1D95',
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

        {/* ========================================================
            TAB 1: LEAVE REQUESTS & APPROVALS
        ======================================================== */}
        {activeTab === 'requests' && (
          <div>
            {/* Filter Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 16,
                backgroundColor: '#F8FAFC',
                padding: '12px 16px',
                borderRadius: 14,
                border: '1px solid #E2E8F0',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <Input
                  prefix={<Search size={15} color="#94A3B8" />}
                  placeholder="Search employee / reason..."
                  value={searchEmployee}
                  onChange={(e) => setSearchEmployee(e.target.value)}
                  style={{ width: 220, borderRadius: 10 }}
                  allowClear
                />

                <Select
                  value={filterLeaveType}
                  onChange={setFilterLeaveType}
                  style={{ width: 160 }}
                  options={[
                    { value: 'All', label: 'All Leave Types' },
                    { value: 'Casual Leave', label: 'Casual Leave' },
                    { value: 'Sick Leave', label: 'Sick Leave' },
                    { value: 'Earned Leave', label: 'Earned Leave' },
                    { value: 'Maternity Leave', label: 'Maternity Leave' },
                  ]}
                />

                <Select
                  value={filterStatus}
                  onChange={setFilterStatus}
                  style={{ width: 140 }}
                  options={[
                    { value: 'All', label: 'All Statuses' },
                    { value: 'Pending', label: 'Pending' },
                    { value: 'Approved', label: 'Approved' },
                    { value: 'Rejected', label: 'Rejected' },
                  ]}
                />

                <RangePicker
                  style={{ borderRadius: 10 }}
                  onChange={(dates) => setFilterDateRange(dates)}
                />
              </div>
            </div>

            {/* Table */}
            <div
              style={{
                borderRadius: 20,
                backgroundColor: '#FFFFFF',
                border: '1px solid #ECE8F6',
                boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
                overflow: 'hidden',
              }}
            >
              <div style={{ overflowX: 'auto', width: '100%' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                      <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        REQUEST ID
                      </th>
                      <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        EMPLOYEE
                      </th>
                      <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        LEAVE TYPE
                      </th>
                      <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        DATES
                      </th>
                      <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        DAYS
                      </th>
                      <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        REASON
                      </th>
                      <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        STATUS
                      </th>
                      <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                        ACTIONS
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRequests.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ padding: '30px', textAlign: 'center', color: '#94A3B8' }}>
                          No leave requests found matching filters.
                        </td>
                      </tr>
                    ) : (
                      filteredRequests.map((r, index) => (
                        <tr
                          key={r.id}
                          style={{
                            borderBottom: '1px solid #F3F4F6',
                            backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                            transition: 'background-color 0.2s',
                          }}
                        >
                          {/* Request ID */}
                          <td style={{ padding: '14px 18px' }}>
                            <span
                              style={{
                                backgroundColor: '#F3E8FF',
                                color: '#4C1D95',
                                fontWeight: 800,
                                fontSize: 12,
                                padding: '4px 12px',
                                borderRadius: 14,
                                display: 'inline-block',
                                letterSpacing: '0.2px',
                              }}
                            >
                              {r.requestId || r.id}
                            </span>
                          </td>

                          {/* Employee */}
                          <td style={{ padding: '14px 18px' }}>
                            <div style={{ fontWeight: 800, color: '#1F2937', fontSize: 13 }}>
                              {r.empName}
                            </div>
                            <div style={{ fontSize: 11, color: '#64748B' }}>
                              {r.department} • {r.branch || 'Chennai'}
                            </div>
                          </td>

                          {/* Leave Type */}
                          <td style={{ padding: '14px 18px' }}>
                            <span
                              style={{
                                backgroundColor: '#EFF6FF',
                                color: '#2563EB',
                                fontSize: 12,
                                fontWeight: 700,
                                padding: '3px 10px',
                                borderRadius: 12,
                              }}
                            >
                              {r.leaveType}
                            </span>
                          </td>

                          {/* Dates */}
                          <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12, fontWeight: 500 }}>
                            {r.startDate} to {r.endDate}
                          </td>

                          {/* Days */}
                          <td style={{ padding: '14px 18px' }}>
                            <span
                              style={{
                                backgroundColor: '#F3E8FF',
                                color: '#4C1D95',
                                fontSize: 12,
                                fontWeight: 700,
                                padding: '3px 10px',
                                borderRadius: 12,
                              }}
                            >
                              {r.days} Day(s)
                            </span>
                          </td>

                          {/* Reason */}
                          <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12, maxWidth: 220 }}>
                            <Tooltip title={r.reason}>
                              <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {r.reason}
                              </div>
                            </Tooltip>
                          </td>

                          {/* Status */}
                          <td style={{ padding: '14px 18px' }}>
                            {r.status === 'Approved' ? (
                              <span
                                style={{
                                  backgroundColor: '#ECFDF5',
                                  color: '#10B981',
                                  fontWeight: 800,
                                  fontSize: 11,
                                  padding: '3px 12px',
                                  borderRadius: 14,
                                  display: 'inline-block',
                                }}
                              >
                                Approved
                              </span>
                            ) : r.status === 'Pending' ? (
                              <span
                                style={{
                                  backgroundColor: '#FFFBEB',
                                  color: '#F59E0B',
                                  fontWeight: 800,
                                  fontSize: 11,
                                  padding: '3px 12px',
                                  borderRadius: 14,
                                  display: 'inline-block',
                                }}
                              >
                                Pending
                              </span>
                            ) : (
                              <span
                                style={{
                                  backgroundColor: '#FEF2F2',
                                  color: '#EF4444',
                                  fontWeight: 800,
                                  fontSize: 11,
                                  padding: '3px 12px',
                                  borderRadius: 14,
                                  display: 'inline-block',
                                }}
                              >
                                Rejected
                              </span>
                            )}
                          </td>

                          {/* Actions */}
                          <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                              <button
                                onClick={() => {
                                  setSelectedRequest(r);
                                  setIsDetailModalOpen(true);
                                }}
                                style={{
                                  backgroundColor: '#F8FAFC',
                                  border: '1px solid #E2E8F0',
                                  borderRadius: 10,
                                  padding: '5px 10px',
                                  fontSize: 11,
                                  fontWeight: 600,
                                  color: '#475569',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 4,
                                }}
                              >
                                <Eye size={13} />
                                <span>View</span>
                              </button>

                              {r.status === 'Pending' ? (
                                <>
                                  <button
                                    onClick={() => openActionModal(r, 'Approve')}
                                    style={{
                                      background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
                                      color: '#FFFFFF',
                                      border: 'none',
                                      borderRadius: 10,
                                      padding: '5px 12px',
                                      fontSize: 11,
                                      fontWeight: 800,
                                      cursor: 'pointer',
                                      boxShadow: '0 2px 6px rgba(76, 29, 149, 0.25)',
                                    }}
                                  >
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => openActionModal(r, 'Reject')}
                                    style={{
                                      backgroundColor: '#FFF1F2',
                                      border: '1px solid #FECDD3',
                                      color: '#E11D48',
                                      borderRadius: 10,
                                      padding: '5px 12px',
                                      fontSize: 11,
                                      fontWeight: 700,
                                      cursor: 'pointer',
                                    }}
                                  >
                                    Reject
                                  </button>
                                </>
                              ) : (
                                <span style={{ fontSize: 11.5, color: '#9CA3AF', fontWeight: 600, padding: '0 6px' }}>
                                  Completed
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 2: LEAVE BALANCES BY STAFF
        ======================================================== */}
        {activeTab === 'balances' && (
          <div>
            {/* Filter Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 16,
                backgroundColor: '#F8FAFC',
                padding: '12px 16px',
                borderRadius: 14,
                border: '1px solid #E2E8F0',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <Input
                  prefix={<Search size={15} color="#94A3B8" />}
                  placeholder="Search staff..."
                  value={balanceSearch}
                  onChange={(e) => setBalanceSearch(e.target.value)}
                  style={{ width: 220, borderRadius: 10 }}
                  allowClear
                />
                <Select
                  value={balanceDeptFilter}
                  onChange={setBalanceDeptFilter}
                  style={{ width: 150 }}
                  options={[
                    { value: 'All', label: 'All Departments' },
                    { value: 'Service', label: 'Service' },
                    { value: 'Support', label: 'Support' },
                  ]}
                />
                <Select
                  value={balanceBranchFilter}
                  onChange={setBalanceBranchFilter}
                  style={{ width: 160 }}
                  options={[
                    { value: 'All', label: 'All Branches' },
                    { value: 'Chennai Branch', label: 'Chennai Branch' },
                    { value: 'Coimbatore Branch', label: 'Coimbatore Branch' },
                    { value: 'Vellore Branch', label: 'Vellore Branch' },
                    { value: 'Head Office', label: 'Head Office' },
                  ]}
                />
                <Select
                  value={balanceYear}
                  onChange={setBalanceYear}
                  style={{ width: 110 }}
                  options={[
                    { value: '2026', label: '2026' },
                    { value: '2025', label: '2025' },
                  ]}
                />
              </div>

              <div style={{ fontSize: 12.5, color: '#64748B', fontWeight: 600 }}>
                Showing {filteredBalances.length} Staff Balances
              </div>
            </div>

            {/* Balances Table */}
            <div
              style={{
                borderRadius: 20,
                backgroundColor: '#FFFFFF',
                border: '1px solid #ECE8F6',
                boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
                overflow: 'hidden',
              }}
            >
              <div style={{ overflowX: 'auto', width: '100%' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        EMPLOYEE ID
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        EMPLOYEE NAME
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        DEPARTMENT
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        CASUAL LEAVE (CL)
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        SICK LEAVE (SL)
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        EARNED LEAVE (EL)
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        USED LEAVES
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        REMAINING BALANCE
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBalances.map((row, idx) => {
                      const percentLeft = Math.round((row.remainingBalance / row.totalQuota) * 100);
                      return (
                        <tr
                          key={row.key}
                          style={{
                            borderBottom: '1px solid #F3F4F6',
                            backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                          }}
                        >
                          <td style={{ padding: '16px 20px' }}>
                            <span
                              style={{
                                backgroundColor: '#F3E8FF',
                                color: '#4C1D95',
                                fontWeight: 800,
                                fontSize: 12,
                                padding: '3px 10px',
                                borderRadius: 12,
                              }}
                            >
                              {row.employeeId}
                            </span>
                          </td>
                          <td style={{ padding: '16px 20px', fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                            {row.employeeName}
                          </td>
                          <td style={{ padding: '16px 20px', color: '#4B5563', fontSize: 12.5 }}>
                            {row.department} • <span style={{ color: '#64748B' }}>{row.branch}</span>
                          </td>
                          <td style={{ padding: '16px 20px', color: '#4B5563', fontWeight: 700 }}>
                            {row.casualLeave} / {row.casualTotal}
                          </td>
                          <td style={{ padding: '16px 20px', color: '#4B5563', fontWeight: 700 }}>
                            {row.sickLeave} / {row.sickTotal}
                          </td>
                          <td style={{ padding: '16px 20px', color: '#4B5563', fontWeight: 700 }}>
                            {row.earnedLeave} / {row.earnedTotal}
                          </td>
                          <td style={{ padding: '16px 20px', color: '#DC2626', fontWeight: 700 }}>
                            {row.usedLeaves} Days
                          </td>
                          <td style={{ padding: '16px 20px', minWidth: 180 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <span
                                style={{
                                  display: 'inline-block',
                                  backgroundColor: '#DCFCE7',
                                  color: '#15803D',
                                  padding: '3px 10px',
                                  borderRadius: 12,
                                  fontSize: 12,
                                  fontWeight: 800,
                                  minWidth: 70,
                                  textAlign: 'center',
                                }}
                              >
                                {row.remainingBalance} Days
                              </span>
                              <div style={{ flex: 1 }}>
                                <Progress
                                  percent={percentLeft}
                                  size="small"
                                  strokeColor="#10B981"
                                  showInfo={false}
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 3: COMPANY HOLIDAY CALENDAR
        ======================================================== */}
        {activeTab === 'holidays' && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 20,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Button
                  icon={<ChevronLeft size={16} />}
                  onClick={() => setCalendarMonth(calendarMonth.subtract(1, 'month'))}
                  style={{ borderRadius: 8 }}
                />
                <span style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
                  {calendarMonth.format('MMMM YYYY')}
                </span>
                <Button
                  icon={<ChevronRight size={16} />}
                  onClick={() => setCalendarMonth(calendarMonth.add(1, 'month'))}
                  style={{ borderRadius: 8 }}
                />
                <Button
                  onClick={() => setCalendarMonth(dayjs())}
                  style={{ borderRadius: 8, fontWeight: 700, color: '#4C1D95' }}
                >
                  Today
                </Button>
              </div>

              <Button
                type="primary"
                icon={<Plus size={15} />}
                onClick={() => {
                  holidayForm.resetFields();
                  setIsHolidayModalOpen(true);
                }}
                style={{
                  backgroundColor: '#4C1D95',
                  borderColor: '#4C1D95',
                  borderRadius: 10,
                  fontWeight: 700,
                }}
              >
                + Add Holiday
              </Button>
            </div>

            {/* Holidays List / Table */}
            <div
              style={{
                borderRadius: 20,
                backgroundColor: '#FFFFFF',
                border: '1px solid #ECE8F6',
                boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
                overflow: 'hidden',
              }}
            >
              <div style={{ overflowX: 'auto', width: '100%' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        DATE
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        DAY
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        HOLIDAY NAME
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        TYPE
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        APPLICABLE BRANCH
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        DESCRIPTION
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {holidays.map((h, idx) => (
                      <tr
                        key={h.id}
                        style={{
                          borderBottom: '1px solid #F3F4F6',
                          backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                        }}
                      >
                        <td style={{ padding: '16px 20px', fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                          {h.date}
                        </td>
                        <td style={{ padding: '16px 20px', color: '#4B5563', fontSize: 12.5 }}>
                          {h.day}
                        </td>
                        <td style={{ padding: '16px 20px', fontWeight: 800, color: '#4C1D95', fontSize: 13.5 }}>
                          {h.name}
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          <span
                            style={{
                              backgroundColor: h.type === 'Public' ? '#EFF6FF' : '#F3E8FF',
                              color: h.type === 'Public' ? '#2563EB' : '#7C3AED',
                              padding: '3px 10px',
                              borderRadius: 12,
                              fontSize: 11.5,
                              fontWeight: 700,
                            }}
                          >
                            {h.type}
                          </span>
                        </td>
                        <td style={{ padding: '16px 20px', color: '#334155', fontSize: 12.5 }}>
                          {h.applicableBranch}
                        </td>
                        <td style={{ padding: '16px 20px', color: '#64748B', fontSize: 12 }}>
                          {h.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 4: LEAVE POLICIES & TYPES
        ======================================================== */}
        {activeTab === 'policies' && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 20,
              }}
            >
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
                  Company Leave Types & Policy Rules
                </div>
                <div style={{ fontSize: 12.5, color: '#64748B' }}>
                  Define annual allocation quotas, carry forward parameters, and paid/unpaid conditions.
                </div>
              </div>

              <Button
                type="primary"
                icon={<Plus size={15} />}
                onClick={() => {
                  setEditingPolicy(null);
                  policyForm.resetFields();
                  setIsPolicyModalOpen(true);
                }}
                style={{
                  backgroundColor: '#4C1D95',
                  borderColor: '#4C1D95',
                  borderRadius: 10,
                  fontWeight: 700,
                }}
              >
                + Add Leave Type
              </Button>
            </div>

            {/* Policies Table */}
            <div
              style={{
                borderRadius: 20,
                backgroundColor: '#FFFFFF',
                border: '1px solid #ECE8F6',
                boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
                overflow: 'hidden',
              }}
            >
              <div style={{ overflowX: 'auto', width: '100%' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        CODE
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        LEAVE NAME
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        ANNUAL ALLOCATION
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        MAX CONSECUTIVE
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        CARRY FORWARD
                      </th>
                      <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        TYPE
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
                    {policies.map((p, idx) => (
                      <tr
                        key={p.id}
                        style={{
                          borderBottom: '1px solid #F3F4F6',
                          backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                        }}
                      >
                        <td style={{ padding: '16px 20px' }}>
                          <span
                            style={{
                              backgroundColor: '#F3E8FF',
                              color: '#4C1D95',
                              fontWeight: 800,
                              fontSize: 12,
                              padding: '3px 10px',
                              borderRadius: 12,
                            }}
                          >
                            {p.code}
                          </span>
                        </td>
                        <td style={{ padding: '16px 20px', fontWeight: 800, color: '#1E1B4B', fontSize: 13.5 }}>
                          {p.name}
                        </td>
                        <td style={{ padding: '16px 20px', fontWeight: 700, color: '#0F172A' }}>
                          {p.annualAllocation} Days / Year
                        </td>
                        <td style={{ padding: '16px 20px', color: '#475569' }}>
                          {p.maxConsecutiveDays} Days
                        </td>
                        <td style={{ padding: '16px 20px', color: '#475569' }}>
                          {p.carryForward === 'Yes' ? `Yes (Up to ${p.maxCarryForward || 15})` : 'No'}
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          <span
                            style={{
                              backgroundColor: p.paidUnpaid === 'Paid' ? '#DCFCE7' : '#FEE2E2',
                              color: p.paidUnpaid === 'Paid' ? '#15803D' : '#B91C1C',
                              padding: '3px 10px',
                              borderRadius: 12,
                              fontSize: 11,
                              fontWeight: 800,
                            }}
                          >
                            {p.paidUnpaid}
                          </span>
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          <span
                            style={{
                              backgroundColor: '#ECFDF5',
                              color: '#10B981',
                              fontWeight: 800,
                              fontSize: 11,
                              padding: '2px 8px',
                              borderRadius: 10,
                            }}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                          <Button
                            size="small"
                            onClick={() => {
                              setEditingPolicy(p);
                              policyForm.setFieldsValue(p);
                              setIsPolicyModalOpen(true);
                            }}
                            style={{ borderRadius: 8, fontWeight: 600 }}
                          >
                            Edit Policy
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* ========================================================
          MODAL 1: VIEW LEAVE DETAILS
      ======================================================== */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: '#FAF5FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4C1D95',
              }}
            >
              <FileText size={18} />
            </div>
            <span style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
              Leave Request Details ({selectedRequest?.requestId || selectedRequest?.id})
            </span>
          </div>
        }
        open={isDetailModalOpen}
        onCancel={() => setIsDetailModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsDetailModalOpen(false)} style={{ borderRadius: 8 }}>
            Close
          </Button>,
        ]}
        centered
        width={580}
      >
        {selectedRequest && (
          <div style={{ marginTop: 14 }}>
            <div
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: 14,
                padding: '16px 20px',
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, fontSize: 13 }}>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: 11.5 }}>Employee</span>
                  <span style={{ fontWeight: 800, color: '#1E293B' }}>{selectedRequest.empName}</span>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: 11.5 }}>Department</span>
                  <span style={{ fontWeight: 700, color: '#1E293B' }}>{selectedRequest.department || 'Service'}</span>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: 11.5 }}>Leave Type</span>
                  <span style={{ fontWeight: 700, color: '#2563EB' }}>{selectedRequest.leaveType}</span>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: 11.5 }}>Duration</span>
                  <span style={{ fontWeight: 800, color: '#4C1D95' }}>{selectedRequest.days} Day(s)</span>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: 11.5 }}>Date Range</span>
                  <span style={{ fontWeight: 600, color: '#334155' }}>
                    {selectedRequest.startDate} to {selectedRequest.endDate}
                  </span>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: 11.5 }}>Current Status</span>
                  <Tag
                    color={
                      selectedRequest.status === 'Approved'
                        ? 'green'
                        : selectedRequest.status === 'Pending'
                        ? 'gold'
                        : 'red'
                    }
                  >
                    {selectedRequest.status}
                  </Tag>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 4 }}>
                Reason for Leave
              </div>
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  padding: '10px 14px',
                  borderRadius: 10,
                  color: '#1E293B',
                  fontSize: 13,
                }}
              >
                {selectedRequest.reason}
              </div>
            </div>

            {selectedRequest.adminRemarks && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 4 }}>
                  Admin Remarks
                </div>
                <div
                  style={{
                    backgroundColor: '#FAF5FF',
                    border: '1px solid #E9D5FF',
                    padding: '10px 14px',
                    borderRadius: 10,
                    color: '#4C1D95',
                    fontSize: 12.5,
                  }}
                >
                  {selectedRequest.adminRemarks}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ========================================================
          MODAL 2: APPROVE / REJECT CONFIRMATION
      ======================================================== */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {actionType === 'Approve' ? (
              <CheckCircle size={20} color="#10B981" />
            ) : (
              <ShieldAlert size={20} color="#EF4444" />
            )}
            <span style={{ fontSize: 16, fontWeight: 800 }}>
              {actionType === 'Approve' ? 'Approve Leave Request' : 'Reject Leave Request'}
            </span>
          </div>
        }
        open={isActionModalOpen}
        onCancel={() => setIsActionModalOpen(false)}
        onOk={handleConfirmAction}
        okText={actionType === 'Approve' ? 'Confirm Approval' : 'Confirm Rejection'}
        okButtonProps={{
          style: {
            backgroundColor: actionType === 'Approve' ? '#10B981' : '#EF4444',
            borderColor: actionType === 'Approve' ? '#10B981' : '#EF4444',
            borderRadius: 8,
          },
        }}
        centered
        width={480}
      >
        {actionItem && (
          <div style={{ marginTop: 12 }}>
            <p style={{ fontSize: 13.5, color: '#334155' }}>
              Are you sure you want to {actionType.toLowerCase()} the leave request for{' '}
              <strong>{actionItem.empName}</strong> ({actionItem.days} days, {actionItem.startDate} to{' '}
              {actionItem.endDate})?
            </p>

            <div style={{ marginTop: 14 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: '#475569' }}>
                Admin Remarks (Optional)
              </label>
              <Input.TextArea
                rows={3}
                placeholder={`Provide reason or instructions for ${actionType.toLowerCase()}ing...`}
                value={adminRemarks}
                onChange={(e) => setAdminRemarks(e.target.value)}
                style={{ borderRadius: 8 }}
              />
            </div>
          </div>
        )}
      </Modal>

      {/* ========================================================
          DRAWER: APPLY LEAVE (+ Apply Leave)
      ======================================================== */}
      <Drawer
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: '#FAF5FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4C1D95',
              }}
            >
              <CalendarIcon size={18} />
            </div>
            <span style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
              Apply For Leave
            </span>
          </div>
        }
        open={isApplyDrawerOpen}
        onClose={() => setIsApplyDrawerOpen(false)}
        size={520}
      >
        <Form form={applyForm} layout="vertical" onFinish={handleApplySubmit}>
          {/* Employee Selection */}
          <Form.Item
            name="employeeId"
            label={<span style={{ fontWeight: 700, fontSize: 12.5 }}>Employee *</span>}
            initialValue={employees[0]?.id || user?.id || 'EMP-004'}
            rules={[{ required: true, message: 'Please select employee' }]}
          >
            <Select
              showSearch
              placeholder="Select employee"
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              options={
                employees.length > 0
                  ? employees.map((e) => ({
                      value: e.id,
                      label: `${e.empId || e.employeeId || e.employeeCode || 'EMP'} - ${e.name || e.fullName || e.firstName || 'Employee'} (${typeof e.department === 'string' ? e.department : (e.department?.name || 'Service')})`,
                    }))
                  : [
                      { value: 'EMP-004', label: 'EMP-004 - Rekha (Service)' },
                      { value: 'EMP-001', label: 'EMP-001 - Ramesh Kumar (Service)' },
                      { value: 'EMP-002', label: 'EMP-002 - Dinesh V (Service)' },
                      { value: 'EMP-003', label: 'EMP-003 - Suresh R (Support)' },
                    ]
              }
            />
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

export default LeaveManagementPage;
