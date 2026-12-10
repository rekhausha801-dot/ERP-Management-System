import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  Tabs,
  Row,
  Col,
  DatePicker,
  TimePicker,
  Switch,
  Tag,
  Tooltip,
  message,
} from 'antd';
import {
  Clock,
  CheckCircle,
  AlertTriangle,
  Download,
  Calendar,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
  Search,
  Filter,
  Coffee,
  Settings,
  Plus,
  Edit,
  UserCheck,
  Check,
  XCircle,
  HelpCircle,
  Utensils,
  MapPin,
  Building,
} from 'lucide-react';
import dayjs from 'dayjs';
import { attendanceService, AttendanceRecordResponse } from '../../services/attendanceService';
import { employeeService } from '../../services/employeeService';
import branchService from '../../services/branchService';
import { departmentService } from '../../services/departmentService';

// ==========================================
// Types & Interfaces
// ==========================================
export type LunchBreakStatus = 'Not Started' | 'On Lunch Break' | 'Completed' | 'Missed Punch';
export type BreakType = 'Paid' | 'Unpaid';

export interface LunchBreakConfig {
  companyStartTime: string; // e.g. "13:00"
  companyEndTime: string;   // e.g. "14:00"
  defaultDurationMinutes: number; // 60
  breakType: BreakType;
  branchSettings: {
    branchName: string;
    startTime: string;
    endTime: string;
    durationMinutes: number;
    breakType: BreakType;
  }[];
}

export interface AttendanceRecordUI {
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  branch: string;
  date: string;
  punchIn: string | null;          // ISO or "HH:mm"
  lunchBreakOut: string | null;    // Lunch Start
  lunchBreakIn: string | null;     // Lunch End
  punchOut: string | null;         // Shift End
  breakDurationMinutes: number;    // Calculated
  breakType: BreakType;
  totalWorkingHours: number;       // (PunchOut - PunchIn) - unpaid break
  standardHours: number;           // Usually 8.0 hrs
  status: 'PRESENT' | 'LATE' | 'ABSENT' | 'ON_LEAVE' | 'HALF_DAY';
  lunchStatus: LunchBreakStatus;
  overtimeHours: number;           // Actual - Standard
  notes?: string;
  isManual?: boolean;
}

export const AttendanceManagementPage: React.FC = () => {
  // State
  const [records, setRecords] = useState<AttendanceRecordUI[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 10;
  const [loading, setLoading] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Filters State
  const [activeTab, setActiveTab] = useState<string>('daily');
  const [searchText, setSearchText] = useState<string>('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('All Departments');
  const [branchFilter, setBranchFilter] = useState<string>('All Branches');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');
  const [dateFilter, setDateFilter] = useState<string | null>(null);

  // Lunch Break Configuration State
  const [lunchConfig, setLunchConfig] = useState<LunchBreakConfig>({
    companyStartTime: '13:00',
    companyEndTime: '14:00',
    defaultDurationMinutes: 60,
    breakType: 'Unpaid',
    branchSettings: [
      {
        branchName: 'Chennai Branch',
        startTime: '13:00',
        endTime: '14:00',
        durationMinutes: 60,
        breakType: 'Unpaid',
      },
      {
        branchName: 'Coimbatore Branch',
        startTime: '13:15',
        endTime: '14:15',
        durationMinutes: 60,
        breakType: 'Unpaid',
      },
      {
        branchName: 'Madurai Branch',
        startTime: '12:45',
        endTime: '13:45',
        durationMinutes: 60,
        breakType: 'Unpaid',
      },
      {
        branchName: 'Vellore Branch',
        startTime: '13:00',
        endTime: '14:00',
        durationMinutes: 60,
        breakType: 'Unpaid',
      },
    ],
  });

  // Modals State
  const [isManualPunchModalOpen, setIsManualPunchModalOpen] = useState<boolean>(false);
  const [isLunchSettingsModalOpen, setIsLunchSettingsModalOpen] = useState<boolean>(false);
  const [selectedRecordForDetail, setSelectedRecordForDetail] = useState<AttendanceRecordUI | null>(null);
  const [editingRecord, setEditingRecord] = useState<AttendanceRecordUI | null>(null);

  // Form Instances
  const [punchForm] = Form.useForm();
  const [settingsForm] = Form.useForm();
  const [editForm] = Form.useForm();

  // Load Real Data from Backend if available, merging with real employees
  const loadBackendData = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const [attRes, empRes] = await Promise.all([
        attendanceService.getAllAdmin({ limit: 100 }).catch(() => null),
        employeeService.getAll({ limit: 100 }).catch(() => null),
      ]);

      const liveAttMap = new Map<string, any>();
      if (attRes && attRes.items && attRes.items.length > 0) {
        const todayStrCheck = dayjs().format('YYYY-MM-DD');
        attRes.items.forEach((r: any) => {
          const isToday = r.date && r.date.split('T')[0] === todayStrCheck;
          if (r.employeeId && (!liveAttMap.has(r.employeeId) || isToday)) {
            liveAttMap.set(r.employeeId, r);
          }
          if (r.employee?.employeeCode && (!liveAttMap.has(r.employee.employeeCode) || isToday)) {
            liveAttMap.set(r.employee.employeeCode, r);
          }
        });
      }

      const realEmployees = empRes?.items || [];

      if (realEmployees.length > 0) {
        const todayStr = dayjs().format('YYYY-MM-DD');

        // Sort employees by employeeCode or ID ascending: EMP-001, EMP-002, ...
        const sortedEmployees = [...realEmployees].sort((a: any, b: any) => {
          const codeA = a.employeeCode || a.employeeId || '';
          const codeB = b.employeeCode || b.employeeId || '';
          return codeA.localeCompare(codeB, undefined, { numeric: true });
        });

        const activeEmpRecords: AttendanceRecordUI[] = sortedEmployees.map((emp: any, idx: number) => {
          const code = emp.employeeCode || emp.employeeId || `EMP${String(idx + 1).padStart(3, '0')}`;
          const name = emp.fullName || `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || 'Employee';
          const dept = typeof emp.department === 'string' ? emp.department : (emp.department?.name || emp.departmentName || 'Service');
          const branch = typeof emp.branch === 'string' ? emp.branch : (emp.branch?.name || emp.branch?.branchName || emp.branchName || 'Chennai');

          // Match by exact employeeId or employeeCode
          const attRecord = liveAttMap.get(emp.id) || (liveAttMap.get(code)?.employeeId === emp.id ? liveAttMap.get(code) : null);

          const punchIn = attRecord?.checkIn ? dayjs(attRecord.checkIn).format('HH:mm') : null;
          const punchOut = attRecord?.checkOut ? dayjs(attRecord.checkOut).format('HH:mm') : null;

          // Check if employee has lunch break
          let lunchOut: string | null = null;
          let lunchIn: string | null = null;
          let breakMins = 0;
          let lunchStatus: LunchBreakStatus = 'Not Started';

          // If current logged-in employee today has lunch in local storage
          const savedLunch = localStorage.getItem(`lunch_break_${todayStr}`);
          if (savedLunch && (name.toLowerCase().includes('rekha') || code === 'EMP-004')) {
            try {
              const parsed = JSON.parse(savedLunch);
              if (parsed.lunchBreakOutTime && parsed.lunchBreakOutTime !== '--:--') {
                lunchOut = parsed.lunchBreakOutTime;
              }
              if (parsed.lunchBreakInTime && parsed.lunchBreakInTime !== '--:--') {
                lunchIn = parsed.lunchBreakInTime;
              }
              if (parsed.lunchDurationMinutes) breakMins = parsed.lunchDurationMinutes;
              if (parsed.lunchStatus) lunchStatus = parsed.lunchStatus;
            } catch (e) {
              console.error(e);
            }
          }

          const hasWorked = !!(punchIn && punchOut);
          let workHours = attRecord?.workHours ? Number(attRecord.workHours) : hasWorked ? 8.0 : 0;
          const recordDateStr = attRecord?.date ? attRecord.date.split('T')[0] : todayStr;
          if (!attRecord?.workHours && attRecord?.checkIn && !attRecord?.checkOut && recordDateStr === todayStr) {
            const diffMins = Math.max(0, Math.floor((Date.now() - new Date(attRecord.checkIn).getTime()) / 60000) - breakMins);
            workHours = Number((diffMins / 60).toFixed(2));
          }
          const overtime = attRecord?.overtime ? Number(attRecord.overtime) : Math.max(0, workHours - 8.0);

          return {
            id: attRecord?.id || `att-${emp.id}`,
            employeeId: emp.id,
            employeeCode: code,
            employeeName: name,
            department: dept,
            branch,
            date: attRecord?.date ? attRecord.date.split('T')[0] : todayStr,
            punchIn: punchIn,
            lunchBreakOut: lunchOut,
            lunchBreakIn: lunchIn,
            punchOut: punchOut,
            breakDurationMinutes: breakMins,
            breakType: 'Unpaid',
            totalWorkingHours: workHours,
            standardHours: 8.0,
            status: (() => {
              if (attRecord?.checkIn) {
                const d = new Date(attRecord.checkIn);
                const mins = d.getHours() * 60 + d.getMinutes();
                if (mins > 13 * 60 + 30) return 'HALF_DAY';
                if (mins > 9 * 60 + 40) return 'LATE';
                return 'PRESENT';
              }
              return attRecord?.status || 'ABSENT';
            })(),
            lunchStatus,
            overtimeHours: Number(overtime.toFixed(2)),
            notes: attRecord?.notes || (punchIn ? 'Biometric record' : 'Not punched today'),
          };
        });

        setRecords(activeEmpRecords);
      }
    } catch (err) {
      console.warn('Backend live attendance fetch fallback to local store');
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBackendData();
  }, [loadBackendData]);

  // Dynamic Dropdown Lists
  const departmentOptions = useMemo(() => {
    const list = Array.from(new Set(records.map((r) => r.department).filter(Boolean)));
    return ['All Departments', ...list];
  }, [records]);

  const branchOptions = useMemo(() => {
    const list = Array.from(new Set(records.map((r) => r.branch).filter(Boolean)));
    return ['All Branches', ...list];
  }, [records]);

  // Calculation Engine: Punch In, Lunch Out, Lunch In, Punch Out -> Actual Working Hours & Overtime
  const calculateWorkAndOvertime = (
    punchInStr: string | null,
    lunchOutStr: string | null,
    lunchInStr: string | null,
    punchOutStr: string | null,
    breakType: BreakType = 'Unpaid',
    standardHours: number = 8.0
  ) => {
    if (!punchInStr || !punchOutStr) {
      return { totalWorkingHours: 0, breakMinutes: 0, overtimeHours: 0, lunchStatus: 'Not Started' as LunchBreakStatus };
    }

    const today = dayjs().format('YYYY-MM-DD');
    const inTime = dayjs(`${today} ${punchInStr}`);
    const outTime = dayjs(`${today} ${punchOutStr}`);

    // Break calculation
    let breakMinutes = 0;
    let lunchStatus: LunchBreakStatus = 'Not Started';

    if (lunchOutStr && lunchInStr) {
      const bOut = dayjs(`${today} ${lunchOutStr}`);
      const bIn = dayjs(`${today} ${lunchInStr}`);
      breakMinutes = Math.max(0, bIn.diff(bOut, 'minute'));
      lunchStatus = 'Completed';
    } else if (lunchOutStr && !lunchInStr) {
      lunchStatus = 'On Lunch Break';
      breakMinutes = 60; // assumed default pending in-punch
    } else if (!lunchOutStr && punchOutStr) {
      lunchStatus = 'Missed Punch';
      breakMinutes = 0;
    }

    // Gross hours
    const grossMinutes = Math.max(0, outTime.diff(inTime, 'minute'));
    const deduction = breakType === 'Unpaid' ? breakMinutes : 0;
    const netMinutes = Math.max(0, grossMinutes - deduction);
    const totalWorkingHours = Number((netMinutes / 60).toFixed(2));
    const overtimeHours = Number(Math.max(0, totalWorkingHours - standardHours).toFixed(2));

    return {
      totalWorkingHours,
      breakMinutes,
      overtimeHours,
      lunchStatus,
    };
  };

  // 1. Dashboard Metric Counters
  const metrics = useMemo(() => {
    const total = records.length;
    const present = records.filter((r) => r.status === 'PRESENT' || r.status === 'LATE').length;
    const late = records.filter((r) => r.status === 'LATE').length;
    const absent = records.filter((r) => r.status === 'ABSENT').length;
    const onLeave = records.filter((r) => r.status === 'ON_LEAVE').length;
    const halfDay = records.filter((r) => r.status === 'HALF_DAY').length;
    const onLunch = records.filter((r) => r.lunchStatus === 'On Lunch Break').length;
    const overtimeCount = records.filter((r) => r.overtimeHours > 0).length;

    return {
      total,
      present,
      late,
      absent,
      onLeave,
      halfDay,
      onLunch,
      overtimeCount,
    };
  }, [records]);

  // Tab Filtering & Query Filtering
  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      // Tab Filtering
      if (activeTab === 'late' && r.status !== 'LATE') return false;
      if (activeTab === 'absent' && r.status !== 'ABSENT') return false;
      if (activeTab === 'overtime' && r.overtimeHours <= 0) return false;
      if (activeTab === 'lunch' && r.lunchStatus !== 'On Lunch Break' && r.lunchStatus !== 'Completed') {
        if (activeTab === 'lunch' && r.lunchStatus === 'Missed Punch') return true;
        if (activeTab === 'lunch') return false;
      }

      // Department Filter
      if (departmentFilter !== 'All Departments' && r.department !== departmentFilter) {
        return false;
      }

      // Branch Filter
      if (branchFilter !== 'All Branches' && r.branch !== branchFilter) {
        return false;
      }

      // Status Filter
      if (statusFilter !== 'All Status') {
        if (statusFilter === 'Present' && r.status !== 'PRESENT' && r.status !== 'LATE') return false;
        if (statusFilter === 'Late' && r.status !== 'LATE') return false;
        if (statusFilter === 'Absent' && r.status !== 'ABSENT') return false;
        if (statusFilter === 'On Leave' && r.status !== 'ON_LEAVE') return false;
        if (statusFilter === 'Half Day' && r.status !== 'HALF_DAY') return false;
      }

      // Date Filter
      if (dateFilter && r.date !== dateFilter) {
        return false;
      }

      // Search Filter (Code, Name, Department, Branch)
      if (searchText.trim()) {
        const query = searchText.toLowerCase();
        const matchCode = r.employeeCode.toLowerCase().includes(query);
        const matchName = r.employeeName.toLowerCase().includes(query);
        const matchDept = r.department.toLowerCase().includes(query);
        const matchBranch = r.branch.toLowerCase().includes(query);
        if (!matchCode && !matchName && !matchDept && !matchBranch) {
          return false;
        }
      }

      return true;
    });
  }, [records, activeTab, departmentFilter, branchFilter, statusFilter, dateFilter, searchText]);

  // Pagination slice
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, currentPage]);

  const totalPages = Math.ceil(filteredRecords.length / pageSize) || 1;

  // Manual Punch Submission (Admin Can Add/Correct Punch In, Lunch Out, Lunch In, Punch Out)
  const handleSaveManualPunch = async (values: any) => {
    try {
      const punchInStr = values.punchIn ? dayjs(values.punchIn).format('HH:mm') : null;
      const lunchOutStr = values.lunchBreakOut ? dayjs(values.lunchBreakOut).format('HH:mm') : null;
      const lunchInStr = values.lunchBreakIn ? dayjs(values.lunchBreakIn).format('HH:mm') : null;
      const punchOutStr = values.punchOut ? dayjs(values.punchOut).format('HH:mm') : null;
      const dateStr = values.date ? dayjs(values.date).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');

      const { totalWorkingHours, breakMinutes, overtimeHours, lunchStatus } = calculateWorkAndOvertime(
        punchInStr,
        lunchOutStr,
        lunchInStr,
        punchOutStr,
        values.breakType || 'Unpaid',
        8.0
      );

      let computedStatus: 'PRESENT' | 'LATE' | 'ABSENT' | 'ON_LEAVE' | 'HALF_DAY' = values.status || 'PRESENT';
      if (punchInStr) {
        const inHour = parseInt(punchInStr.split(':')[0], 10);
        const inMin = parseInt(punchInStr.split(':')[1], 10);
        if (inHour > 9 || (inHour === 9 && inMin > 30)) {
          computedStatus = 'LATE';
        }
      }

      if (editingRecord) {
        // Update existing record
        setRecords((prev) =>
          prev.map((r) =>
            r.id === editingRecord.id
              ? {
                ...r,
                date: dateStr,
                punchIn: punchInStr,
                lunchBreakOut: lunchOutStr,
                lunchBreakIn: lunchInStr,
                punchOut: punchOutStr,
                breakDurationMinutes: breakMinutes,
                breakType: values.breakType || r.breakType,
                totalWorkingHours,
                overtimeHours,
                status: computedStatus,
                lunchStatus,
                notes: values.notes || r.notes,
                isManual: true,
              }
              : r
          )
        );
        message.success(`Attendance and Lunch punches updated for ${editingRecord.employeeName}`);
      } else {
        // Create new manual record
        const newRecord: AttendanceRecordUI = {
          id: `manual-${Date.now()}`,
          employeeId: `emp-${Date.now()}`,
          employeeCode: values.employeeCode || `EMP-00${records.length + 1}`,
          employeeName: values.employeeName || 'Staff Member',
          department: values.department || 'Service',
          branch: values.branch || 'Chennai Branch',
          date: dateStr,
          punchIn: punchInStr,
          lunchBreakOut: lunchOutStr,
          lunchBreakIn: lunchInStr,
          punchOut: punchOutStr,
          breakDurationMinutes: breakMinutes,
          breakType: values.breakType || 'Unpaid',
          totalWorkingHours,
          standardHours: 8.0,
          status: computedStatus,
          lunchStatus,
          overtimeHours,
          notes: values.notes || 'Admin manual punch recorded',
          isManual: true,
        };
        setRecords((prev) => [newRecord, ...prev]);
        message.success(`Manual attendance logged for ${newRecord.employeeName}`);
      }

      setIsManualPunchModalOpen(false);
      setEditingRecord(null);
      punchForm.resetFields();
    } catch (err: any) {
      message.error(err.message || 'Failed to record manual punch');
    }
  };

  // Lunch Settings Submission
  const handleSaveLunchSettings = (values: any) => {
    setLunchConfig((prev) => ({
      ...prev,
      companyStartTime: values.companyStartTime ? dayjs(values.companyStartTime).format('HH:mm') : prev.companyStartTime,
      companyEndTime: values.companyEndTime ? dayjs(values.companyEndTime).format('HH:mm') : prev.companyEndTime,
      defaultDurationMinutes: Number(values.defaultDurationMinutes) || 60,
      breakType: values.breakType || 'Unpaid',
    }));
    message.success('Company & Branch Lunch Break settings updated successfully!');
    setIsLunchSettingsModalOpen(false);
  };

  // Open Edit Modal for a Record
  const handleOpenEdit = (record: AttendanceRecordUI) => {
    setEditingRecord(record);
    punchForm.setFieldsValue({
      employeeCode: record.employeeCode,
      employeeName: record.employeeName,
      department: record.department,
      branch: record.branch,
      date: dayjs(record.date),
      punchIn: record.punchIn ? dayjs(`2026-01-01 ${record.punchIn}`) : null,
      lunchBreakOut: record.lunchBreakOut ? dayjs(`2026-01-01 ${record.lunchBreakOut}`) : null,
      lunchBreakIn: record.lunchBreakIn ? dayjs(`2026-01-01 ${record.lunchBreakIn}`) : null,
      punchOut: record.punchOut ? dayjs(`2026-01-01 ${record.punchOut}`) : null,
      breakType: record.breakType,
      status: record.status,
      notes: record.notes,
    });
    setIsManualPunchModalOpen(true);
  };

  // Open Add Manual Punch Modal
  const handleOpenAddManual = () => {
    setEditingRecord(null);
    punchForm.resetFields();
    punchForm.setFieldsValue({
      date: dayjs(),
      breakType: lunchConfig.breakType,
      status: 'PRESENT',
      branch: 'Chennai Branch',
      department: 'Service',
    });
    setIsManualPunchModalOpen(true);
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'Employee ID',
      'Employee Name',
      'Department',
      'Branch',
      'Date',
      'Punch In',
      'Lunch Break Out',
      'Lunch Break In',
      'Punch Out',
      'Total Break (mins)',
      'Total Working Hours',
      'Status',
      'Lunch Status',
      'Overtime (hrs)',
    ];

    const rows = filteredRecords.map((r) => [
      `"${r.employeeCode}"`,
      `"${r.employeeName}"`,
      `"${r.department}"`,
      `"${r.branch}"`,
      `"${r.date}"`,
      `"${r.punchIn || '--:--'}"`,
      `"${r.lunchBreakOut || '--:--'}"`,
      `"${r.lunchBreakIn || '--:--'}"`,
      `"${r.punchOut || '--:--'}"`,
      `"${r.breakDurationMinutes}"`,
      `"${r.totalWorkingHours}"`,
      `"${r.status}"`,
      `"${r.lunchStatus}"`,
      `"${r.overtimeHours}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Attendance_LunchBreak_Report_${dayjs().format('YYYY-MM-DD')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('Attendance & Lunch Break Report exported successfully!');
  };

  // Lunch Break Status Badge Styling
  const renderLunchBadge = (status: LunchBreakStatus) => {
    switch (status) {
      case 'Completed':
        return (
          <span
            style={{
              backgroundColor: '#ECFDF5',
              color: '#059669',
              fontWeight: 800,
              fontSize: 11,
              padding: '3px 10px',
              borderRadius: 12,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#059669' }} />
            Completed
          </span>
        );
      case 'On Lunch Break':
        return (
          <span
            style={{
              backgroundColor: '#FEF3C7',
              color: '#D97706',
              fontWeight: 800,
              fontSize: 11,
              padding: '3px 10px',
              borderRadius: 12,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#D97706' }} />
            On Lunch Break
          </span>
        );
      case 'Missed Punch':
        return (
          <span
            style={{
              backgroundColor: '#FEE2E2',
              color: '#DC2626',
              fontWeight: 800,
              fontSize: 11,
              padding: '3px 10px',
              borderRadius: 12,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#DC2626' }} />
            Missed Punch
          </span>
        );
      default:
        return (
          <span
            style={{
              backgroundColor: '#F3F4F6',
              color: '#6B7280',
              fontWeight: 700,
              fontSize: 11,
              padding: '3px 10px',
              borderRadius: 12,
            }}
          >
            Not Started
          </span>
        );
    }
  };

  // Attendance Status Badge
  const renderAttendanceBadge = (status: string) => {
    let bg = '#F3F4F6';
    let color = '#6B7280';
    let label = status;

    if (status === 'PRESENT') {
      bg = '#ECFDF5';
      color = '#059669';
      label = 'Present';
    } else if (status === 'LATE') {
      bg = '#FFFBEB';
      color = '#D97706';
      label = 'Late';
    } else if (status === 'HALF_DAY') {
      bg = '#FEF3C7';
      color = '#B45309';
      label = 'Half Day';
    } else if (status === 'ABSENT') {
      bg = '#FEF2F2';
      color = '#DC2626';
      label = 'Absent';
    } else if (status === 'ON_LEAVE') {
      bg = '#EDE9FE';
      color = '#7C3AED';
      label = 'On Leave';
    }

    return (
      <span
        style={{
          backgroundColor: bg,
          color,
          fontWeight: 800,
          fontSize: 11,
          padding: '3px 12px',
          borderRadius: 14,
          display: 'inline-block',
        }}
      >
        {label}
      </span>
    );
  };

  return (
    <div
      style={{
        padding: '24px',
        backgroundColor: '#F8F9FD',
        minHeight: '100vh',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* ======================================================== */}
      {/* 1. PAGE HEADER                                           */}
      {/* ======================================================== */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 20,
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 22,
              fontWeight: 900,
              color: '#1E1B4B',
              margin: 0,
              letterSpacing: '-0.3px',
              lineHeight: 1.2,
            }}
          >
            Attendance & Lunch Break Management
          </h1>
          <p style={{ fontSize: 12, color: '#6B7280', margin: '4px 0 0' }}>
            Live biometric punch monitoring, automated unpaid lunch break deduction, and overtime computation.
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {/* Refresh Button */}
          <button
            onClick={() => {
              loadBackendData();
              message.success('Attendance records refreshed!');
            }}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: 12,
              padding: '8px 14px',
              fontSize: 12,
              fontWeight: 700,
              color: '#4C1D95',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            }}
          >
            <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>

          {/* Export Report */}
          <button
            onClick={handleExportCSV}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: 12,
              padding: '8px 16px',
              fontSize: 12,
              fontWeight: 700,
              color: '#374151',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            }}
          >
            <Download size={14} /> Export Report
          </button>

          {/* Lunch Break Settings Button */}
          <button
            onClick={() => {
              settingsForm.setFieldsValue({
                companyStartTime: dayjs(`2026-01-01 ${lunchConfig.companyStartTime}`),
                companyEndTime: dayjs(`2026-01-01 ${lunchConfig.companyEndTime}`),
                defaultDurationMinutes: lunchConfig.defaultDurationMinutes,
                breakType: lunchConfig.breakType,
              });
              setIsLunchSettingsModalOpen(true);
            }}
            style={{
              backgroundColor: '#FAF5FF',
              border: '1px solid #DDD6FE',
              borderRadius: 12,
              padding: '8px 16px',
              fontSize: 12,
              fontWeight: 700,
              color: '#6D28D9',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Utensils size={14} color="#7C3AED" /> Lunch Settings
          </button>

          {/* Manual Punch In Button */}
          <button
            onClick={handleOpenAddManual}
            style={{
              background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 12,
              padding: '8px 20px',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 4px 12px rgba(76, 29, 149, 0.3)',
            }}
          >
            <Clock size={14} /> + Manual Punch
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. DASHBOARD KPI CARDS (6 CARDS)                         */}
      {/* ======================================================== */}
      <Row gutter={[14, 14]} style={{ marginBottom: 20 }}>
        {/* Card 1: Present Today */}
        <Col xs={24} sm={12} md={8} lg={4}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F8FFF9 0%, #EEFDF3 100%)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              borderRadius: 18,
              padding: '14px 16px',
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.05)',
              minHeight: 82,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#065F46' }}>Present Today</div>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  backgroundColor: '#DCFCE7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#10B981',
                }}
              >
                <CheckCircle size={16} />
              </div>
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#059669', marginTop: 4 }}>
              {metrics.present}
            </div>
          </div>
        </Col>

        {/* Card 2: Late Arrivals */}
        <Col xs={24} sm={12} md={8} lg={4}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FFFDF8 0%, #FFF5EB 100%)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              borderRadius: 18,
              padding: '14px 16px',
              boxShadow: '0 4px 14px rgba(245, 158, 11, 0.05)',
              minHeight: 82,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#92400E' }}>Late Arrivals</div>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  backgroundColor: '#FFE8CC',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#D97706',
                }}
              >
                <AlertTriangle size={16} />
              </div>
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#D97706', marginTop: 4 }}>
              {metrics.late}
            </div>
          </div>
        </Col>

        {/* Card 3: Absentees */}
        <Col xs={24} sm={12} md={8} lg={4}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FFF9F9 0%, #FEF2F2 100%)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              borderRadius: 18,
              padding: '14px 16px',
              boxShadow: '0 4px 14px rgba(239, 68, 68, 0.05)',
              minHeight: 82,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#991B1B' }}>Absentees</div>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  backgroundColor: '#FEE2E2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#DC2626',
                }}
              >
                <ShieldAlert size={16} />
              </div>
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#DC2626', marginTop: 4 }}>
              {metrics.absent}
            </div>
          </div>
        </Col>

        {/* Card 4: On Leave */}
        <Col xs={24} sm={12} md={8} lg={4}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FAF7FF 0%, #F3E8FF 100%)',
              border: '1px solid rgba(124, 58, 237, 0.25)',
              borderRadius: 18,
              padding: '14px 16px',
              boxShadow: '0 4px 14px rgba(124, 58, 237, 0.05)',
              minHeight: 82,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#5B21B6' }}>On Leave</div>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  backgroundColor: '#EDE9FE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#7C3AED',
                }}
              >
                <Calendar size={16} />
              </div>
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#6D28D9', marginTop: 4 }}>
              {metrics.onLeave}
            </div>
          </div>
        </Col>

        {/* Card 5: Half Day */}
        <Col xs={24} sm={12} md={8} lg={4}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FEFCE8 0%, #FEF9C3 100%)',
              border: '1px solid rgba(202, 138, 4, 0.25)',
              borderRadius: 18,
              padding: '14px 16px',
              boxShadow: '0 4px 14px rgba(202, 138, 4, 0.05)',
              minHeight: 82,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#854D0E' }}>Half Day</div>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  backgroundColor: '#FEF08A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#CA8A04',
                }}
              >
                <Clock size={16} />
              </div>
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#A16207', marginTop: 4 }}>
              {metrics.halfDay}
            </div>
          </div>
        </Col>

        {/* Card 6: Total Employees */}
        <Col xs={24} sm={12} md={8} lg={4}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FFFFFF 0%, #F5F3FF 100%)',
              border: '1px solid #DDD6FE',
              borderRadius: 18,
              padding: '14px 16px',
              boxShadow: '0 4px 14px rgba(76, 29, 149, 0.06)',
              minHeight: 82,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#4C1D95' }}>Total Employees</div>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  backgroundColor: '#EDE9FE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4C1D95',
                }}
              >
                <UserCheck size={16} />
              </div>
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#4C1D95', marginTop: 4 }}>
              {metrics.total}
            </div>
          </div>
        </Col>
      </Row>

      {/* ======================================================== */}
      {/* 3. MAIN TABLE CARD WITH FILTERS & 5 TABS                */}
      {/* ======================================================== */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.04)',
          padding: '20px 24px',
        }}
      >
        {/* Filters Bar: Search, Department, Branch, Status, Date */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 18, alignItems: 'center' }}>
          <Input
            prefix={<Search size={15} color="#9CA3AF" />}
            placeholder="Search by Employee ID, Name or Role"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 260, borderRadius: 10, height: 38 }}
            allowClear
          />

          <Select
            placeholder="Department"
            value={departmentFilter}
            onChange={setDepartmentFilter}
            style={{ width: 160, height: 38 }}
            options={departmentOptions.map((d) => ({ value: d, label: d }))}
          />

          <Select
            placeholder="Branch"
            value={branchFilter}
            onChange={setBranchFilter}
            style={{ width: 160, height: 38 }}
            options={branchOptions.map((b) => ({ value: b, label: b }))}
          />

          <Select
            placeholder="Attendance Status"
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 150, height: 38 }}
            options={[
              { value: 'All Status', label: 'All Statuses' },
              { value: 'Present', label: 'Present' },
              { value: 'Late', label: 'Late Arrival' },
              { value: 'Half Day', label: 'Half Day' },
              { value: 'Absent', label: 'Absent' },
              { value: 'On Leave', label: 'On Leave' },
            ]}
          />

          <DatePicker
            placeholder="Filter Date"
            value={dateFilter ? dayjs(dateFilter) : null}
            onChange={(d, dateStr) => setDateFilter(dateStr ? String(dateStr) : null)}
            style={{ width: 140, borderRadius: 10, height: 38 }}
          />

          {(searchText || departmentFilter !== 'All Departments' || branchFilter !== 'All Branches' || statusFilter !== 'All Status' || dateFilter) && (
            <button
              onClick={() => {
                setSearchText('');
                setDepartmentFilter('All Departments');
                setBranchFilter('All Branches');
                setStatusFilter('All Status');
                setDateFilter(null);
              }}
              style={{
                background: '#F1F5F9',
                border: 'none',
                borderRadius: 8,
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 600,
                color: '#475569',
                cursor: 'pointer',
              }}
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* 5 Distinct Navigation Tabs */}
        <div style={{ borderBottom: '1px solid #F3F4F6', marginBottom: 18 }}>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              { key: 'daily', label: 'Daily Attendance' },
              { key: 'late', label: `Late Arrivals (${metrics.late})` },
              { key: 'absent', label: `Absentees (${metrics.absent})` },
              { key: 'overtime', label: `Overtime Tracking (${metrics.overtimeCount})` },
              { key: 'lunch', label: `Lunch Break Tracking (${metrics.onLunch} on break)` },
            ]}
          />
        </div>

        {/* ======================================================== */}
        {/* 4. ATTENDANCE & LUNCH BREAK DATA TABLE                   */}
        {/* ======================================================== */}
        <div
          style={{
            borderRadius: 18,
            overflow: 'hidden',
            border: '1px solid #ECE8F6',
            boxShadow: '0 2px 12px rgba(84, 33, 168, 0.03)',
          }}
        >
          <div style={{ overflowX: 'auto', width: '100%' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                  <th style={{ padding: '14px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    EMP ID
                  </th>
                  <th style={{ padding: '14px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    EMPLOYEE NAME
                  </th>
                  <th style={{ padding: '14px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    DEPARTMENT
                  </th>
                  <th style={{ padding: '14px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    DATE
                  </th>
                  <th style={{ padding: '14px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    PUNCH IN
                  </th>
                  <th style={{ padding: '14px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    LUNCH OUT
                  </th>
                  <th style={{ padding: '14px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    LUNCH IN
                  </th>
                  <th style={{ padding: '14px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    PUNCH OUT
                  </th>
                  <th style={{ padding: '14px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    TOTAL BREAK
                  </th>
                  <th style={{ padding: '14px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    WORKING HRS
                  </th>
                  <th style={{ padding: '14px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    STATUS
                  </th>
                  <th style={{ padding: '14px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    OVERTIME
                  </th>
                  <th style={{ padding: '14px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', textAlign: 'center' }}>
                    ACTIONS
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedRecords.length === 0 ? (
                  <tr>
                    <td colSpan={13} style={{ textAlign: 'center', padding: '32px', color: '#6B7280' }}>
                      No attendance or lunch break records found matching your filters.
                    </td>
                  </tr>
                ) : (
                  paginatedRecords.map((item, index) => (
                    <tr
                      key={item.id}
                      style={{
                        borderBottom: '1px solid #F3F4F6',
                        backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                        transition: 'background-color 0.2s',
                      }}
                    >
                      {/* Employee ID */}
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            backgroundColor: '#F3E8FF',
                            color: '#4C1D95',
                            fontWeight: 800,
                            fontSize: 12,
                            padding: '4px 10px',
                            borderRadius: 12,
                            display: 'inline-block',
                          }}
                        >
                          {item.employeeCode}
                        </span>
                      </td>

                      {/* Employee Name */}
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                          {item.employeeName}
                        </div>
                        <div style={{ fontSize: 11, color: '#6B7280' }}>
                          {item.branch}
                        </div>
                      </td>

                      {/* Department */}
                      <td style={{ padding: '14px 16px', color: '#4B5563', fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {item.department}
                      </td>

                      {/* Date */}
                      <td style={{ padding: '14px 16px', color: '#6B7280', fontSize: 12, whiteSpace: 'nowrap' }}>
                        {item.date}
                      </td>

                      {/* Punch In */}
                      <td style={{ padding: '14px 16px', color: '#1E1B4B', fontWeight: 700, fontSize: 12.5, whiteSpace: 'nowrap' }}>
                        {item.punchIn || '--:--'}
                      </td>

                      {/* Lunch Break Out */}
                      <td style={{ padding: '14px 16px', color: '#B45309', fontWeight: 600, fontSize: 12, whiteSpace: 'nowrap' }}>
                        {item.lunchBreakOut || '--:--'}
                      </td>

                      {/* Lunch Break In */}
                      <td style={{ padding: '14px 16px', color: '#047857', fontWeight: 600, fontSize: 12, whiteSpace: 'nowrap' }}>
                        {item.lunchBreakIn || '--:--'}
                      </td>

                      {/* Punch Out */}
                      <td style={{ padding: '14px 16px', color: '#4B5563', fontSize: 12.5, whiteSpace: 'nowrap' }}>
                        {item.punchOut || '--:--'}
                      </td>

                      {/* Total Break */}
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <span
                            style={{
                              backgroundColor: item.breakDurationMinutes > 60 ? '#FEF2F2' : '#F3F4F6',
                              color: item.breakDurationMinutes > 60 ? '#DC2626' : '#374151',
                              fontWeight: 700,
                              fontSize: 11.5,
                              padding: '2px 8px',
                              borderRadius: 8,
                              display: 'inline-block',
                              width: 'fit-content',
                            }}
                          >
                            {item.breakDurationMinutes > 0 ? `${item.breakDurationMinutes} mins` : '-'}
                          </span>
                          <span style={{ fontSize: 10, color: '#9CA3AF' }}>({item.breakType})</span>
                        </div>
                      </td>

                      {/* Total Working Hours */}
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                        <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                          {item.totalWorkingHours > 0 ? `${item.totalWorkingHours} hrs` : '--:--'}
                        </span>
                      </td>

                      {/* Status */}
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                        {renderAttendanceBadge(item.status)}
                      </td>

                      {/* Overtime */}
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                        {item.overtimeHours > 0 ? (
                          <span
                            style={{
                              backgroundColor: '#F3E8FF',
                              color: '#6D28D9',
                              fontWeight: 800,
                              fontSize: 11,
                              padding: '3px 8px',
                              borderRadius: 10,
                            }}
                          >
                            +{item.overtimeHours} hrs
                          </span>
                        ) : (
                          <span style={{ color: '#9CA3AF', fontSize: 12 }}>-</span>
                        )}
                      </td>

                      {/* Actions: View & Correct / Manual Punch */}
                      <td style={{ padding: '14px 16px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <button
                            onClick={() => setSelectedRecordForDetail(item)}
                            title="View Full Attendance Details"
                            style={{
                              background: '#F1F5F9',
                              border: 'none',
                              borderRadius: 8,
                              padding: '5px 8px',
                              cursor: 'pointer',
                              color: '#475569',
                            }}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(item)}
                            title="Correct Punch or Lunch Times"
                            style={{
                              background: '#EDE9FE',
                              border: 'none',
                              borderRadius: 8,
                              padding: '5px 10px',
                              cursor: 'pointer',
                              color: '#6D28D9',
                              fontSize: 11.5,
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <Edit size={12} /> Correct
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Pagination */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 12,
            color: '#6B7280',
            marginTop: 16,
            paddingTop: 12,
          }}
        >
          <span>
            Showing {paginatedRecords.length} of {filteredRecords.length} records (Page {currentPage} of {totalPages})
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              style={{
                border: '1px solid #E5E7EB',
                background: '#FFFFFF',
                borderRadius: 8,
                padding: '4px 8px',
                color: currentPage <= 1 ? '#D1D5DB' : '#374151',
                cursor: currentPage <= 1 ? 'not-allowed' : 'pointer',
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
                fontSize: 11.5,
                fontWeight: 800,
              }}
            >
              {currentPage}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              style={{
                border: '1px solid #E5E7EB',
                background: '#FFFFFF',
                borderRadius: 8,
                padding: '4px 8px',
                color: currentPage >= totalPages ? '#D1D5DB' : '#374151',
                cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer',
              }}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 5. MODAL: VIEW FULL ATTENDANCE & LUNCH BREAK DETAILS     */}
      {/* ======================================================== */}
      <Modal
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
              <Clock size={16} />
            </div>
            <span style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
              Attendance & Lunch Break Details
            </span>
          </div>
        }
        open={!!selectedRecordForDetail}
        onCancel={() => setSelectedRecordForDetail(null)}
        footer={null}
        destroyOnHidden
        width={580}
      >
        {selectedRecordForDetail && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 13, paddingTop: 14 }}>
            {/* Employee Profile Header */}
            <div
              style={{
                backgroundColor: '#FAF5FF',
                padding: '14px 16px',
                borderRadius: 12,
                border: '1px solid #E9D5FF',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#1E1B4B' }}>
                  {selectedRecordForDetail.employeeName}
                </div>
                <div style={{ fontSize: 12, color: '#6D28D9' }}>
                  {selectedRecordForDetail.employeeCode} &bull; {selectedRecordForDetail.department} &bull; {selectedRecordForDetail.branch}
                </div>
              </div>
              <div>{renderAttendanceBadge(selectedRecordForDetail.status)}</div>
            </div>

            {/* Time Punches Breakdown */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 10,
                textAlign: 'center',
              }}
            >
              <div style={{ backgroundColor: '#F8FAFC', padding: 10, borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Punch In</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#0F172A', marginTop: 4 }}>
                  {selectedRecordForDetail.punchIn || '--:--'}
                </div>
              </div>
              <div style={{ backgroundColor: '#FFFBEB', padding: 10, borderRadius: 10, border: '1px solid #FDE68A' }}>
                <div style={{ fontSize: 11, color: '#B45309', fontWeight: 600 }}>Lunch Out</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#B45309', marginTop: 4 }}>
                  {selectedRecordForDetail.lunchBreakOut || '--:--'}
                </div>
              </div>
              <div style={{ backgroundColor: '#ECFDF5', padding: 10, borderRadius: 10, border: '1px solid #A7F3D0' }}>
                <div style={{ fontSize: 11, color: '#047857', fontWeight: 600 }}>Lunch In</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#047857', marginTop: 4 }}>
                  {selectedRecordForDetail.lunchBreakIn || '--:--'}
                </div>
              </div>
              <div style={{ backgroundColor: '#F8FAFC', padding: 10, borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Punch Out</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#0F172A', marginTop: 4 }}>
                  {selectedRecordForDetail.punchOut || '--:--'}
                </div>
              </div>
            </div>

            {/* Lunch Details & Calculations */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, backgroundColor: '#FFFFFF', padding: 12, borderRadius: 10, border: '1px solid #F1F5F9' }}>
              <div>
                <span style={{ color: '#64748B', fontSize: 12 }}>Lunch Break Status:</span>
                <div style={{ marginTop: 2 }}>{renderLunchBadge(selectedRecordForDetail.lunchStatus)}</div>
              </div>
              <div>
                <span style={{ color: '#64748B', fontSize: 12 }}>Break Duration:</span>
                <div style={{ fontWeight: 800, color: '#1E1B4B', marginTop: 2 }}>
                  {selectedRecordForDetail.breakDurationMinutes} Minutes ({selectedRecordForDetail.breakType})
                </div>
              </div>
              <div>
                <span style={{ color: '#64748B', fontSize: 12 }}>Actual Working Hours:</span>
                <div style={{ fontWeight: 800, color: '#10B981', fontSize: 14, marginTop: 2 }}>
                  {selectedRecordForDetail.totalWorkingHours} Hours
                </div>
              </div>
              <div>
                <span style={{ color: '#64748B', fontSize: 12 }}>Overtime (Above 8 Hrs):</span>
                <div style={{ fontWeight: 800, color: '#6D28D9', fontSize: 14, marginTop: 2 }}>
                  {selectedRecordForDetail.overtimeHours > 0 ? `+${selectedRecordForDetail.overtimeHours} Hours` : '0 Hours'}
                </div>
              </div>
            </div>

            {/* Notes / Source */}
            <div style={{ backgroundColor: '#F8FAFC', padding: 12, borderRadius: 8, fontSize: 12, color: '#475569' }}>
              <strong>Log Notes:</strong> {selectedRecordForDetail.notes || 'Biometric attendance capture system'}
            </div>

            {/* Close Button */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
              <button
                type="button"
                onClick={() => setSelectedRecordForDetail(null)}
                style={{
                  padding: '8px 20px',
                  backgroundColor: '#4C1D95',
                  color: '#FFFFFF',
                  borderRadius: 10,
                  border: 'none',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* ======================================================== */}
      {/* 6. MODAL: MANUAL PUNCH & LUNCH CORRECTION (ADMIN)        */}
      {/* ======================================================== */}
      <Modal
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
              <Edit size={16} />
            </div>
            <span style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
              {editingRecord ? `Correct Attendance: ${editingRecord.employeeName}` : 'Add Manual Attendance Punch'}
            </span>
          </div>
        }
        open={isManualPunchModalOpen}
        onCancel={() => {
          setIsManualPunchModalOpen(false);
          setEditingRecord(null);
        }}
        footer={null}
        destroyOnHidden
        width={620}
      >
        <Form form={punchForm} layout="vertical" onFinish={handleSaveManualPunch} style={{ paddingTop: 14 }}>
          {/* Employee & Date Selection */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="employeeName"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Employee Name *</span>}
              rules={[{ required: true, message: 'Please enter employee name' }]}
            >
              <Input placeholder="e.g. Ramesh Kumar" />
            </Form.Item>
            <Form.Item
              name="employeeCode"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Employee Code *</span>}
              rules={[{ required: true, message: 'Please enter employee code' }]}
            >
              <Input placeholder="e.g. EMP-001" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <Form.Item
              name="department"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Department</span>}
            >
              <Select options={departmentOptions.filter((d) => d !== 'All Departments').map((d) => ({ value: d, label: d }))} />
            </Form.Item>
            <Form.Item
              name="branch"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Branch Office</span>}
            >
              <Select options={branchOptions.filter((b) => b !== 'All Branches').map((b) => ({ value: b, label: b }))} />
            </Form.Item>
            <Form.Item
              name="date"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Date *</span>}
              rules={[{ required: true, message: 'Select date' }]}
            >
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </div>

          {/* Time Punches Grid */}
          <div
            style={{
              backgroundColor: '#FAF5FF',
              padding: 14,
              borderRadius: 12,
              border: '1px solid #E9D5FF',
              marginBottom: 14,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, color: '#4C1D95', marginBottom: 10 }}>
              Shift Punches & Lunch Break Interval
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item
                name="punchIn"
                label={<span style={{ fontWeight: 600, fontSize: 12 }}>Punch In Time</span>}
              >
                <TimePicker format="HH:mm" style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item
                name="lunchBreakOut"
                label={<span style={{ fontWeight: 600, fontSize: 12 }}>Lunch Break Out (Start)</span>}
              >
                <TimePicker format="HH:mm" style={{ width: '100%' }} />
              </Form.Item>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item
                name="lunchBreakIn"
                label={<span style={{ fontWeight: 600, fontSize: 12 }}>Lunch Break In (End)</span>}
              >
                <TimePicker format="HH:mm" style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item
                name="punchOut"
                label={<span style={{ fontWeight: 600, fontSize: 12 }}>Punch Out Time</span>}
              >
                <TimePicker format="HH:mm" style={{ width: '100%' }} />
              </Form.Item>
            </div>
          </div>

          {/* Break Type & Status */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="breakType"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Lunch Break Type</span>}
            >
              <Select
                options={[
                  { value: 'Unpaid', label: 'Unpaid (Deducted from Shift Working Hours)' },
                  { value: 'Paid', label: 'Paid (Included in Shift Working Hours)' },
                ]}
              />
            </Form.Item>
            <Form.Item
              name="status"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Attendance Status</span>}
            >
              <Select
                options={[
                  { value: 'PRESENT', label: 'Present' },
                  { value: 'LATE', label: 'Late Arrival' },
                  { value: 'HALF_DAY', label: 'Half Day' },
                  { value: 'ABSENT', label: 'Absent' },
                  { value: 'ON_LEAVE', label: 'On Leave' },
                ]}
              />
            </Form.Item>
          </div>

          {/* Notes */}
          <Form.Item
            name="notes"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Punch Regularization Reason / Remarks</span>}
          >
            <Input.TextArea rows={2} placeholder="Explain why manual correction or punch was performed..." />
          </Form.Item>

          {/* Footer Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <button
              type="button"
              onClick={() => {
                setIsManualPunchModalOpen(false);
                setEditingRecord(null);
              }}
              style={{
                padding: '8px 18px',
                backgroundColor: '#F1F5F9',
                border: 'none',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 600,
                color: '#475569',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: '8px 22px',
                backgroundColor: '#4C1D95',
                border: 'none',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 700,
                color: '#FFFFFF',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(76, 29, 149, 0.25)',
              }}
            >
              {editingRecord ? 'Save Correction' : 'Log Attendance'}
            </button>
          </div>
        </Form>
      </Modal>

      {/* ======================================================== */}
      {/* 7. MODAL: LUNCH BREAK SETTINGS (ADMIN CONFIGURATION)     */}
      {/* ======================================================== */}
      <Modal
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
              <Utensils size={16} />
            </div>
            <span style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
              Company & Branch Lunch Break Policy Settings
            </span>
          </div>
        }
        open={isLunchSettingsModalOpen}
        onCancel={() => setIsLunchSettingsModalOpen(false)}
        footer={null}
        destroyOnHidden
        width={680}
      >
        <Form form={settingsForm} layout="vertical" onFinish={handleSaveLunchSettings} style={{ paddingTop: 14 }}>
          {/* Company-Wide Settings */}
          <div
            style={{
              backgroundColor: '#FAF5FF',
              padding: '16px',
              borderRadius: 12,
              border: '1px solid #E9D5FF',
              marginBottom: 16,
            }}
          >
            <div style={{ fontSize: 13.5, fontWeight: 800, color: '#4C1D95', marginBottom: 12 }}>
              Default Company Lunch Break Policy
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <Form.Item
                name="companyStartTime"
                label={<span style={{ fontWeight: 700, fontSize: 12 }}>Default Lunch Start Time</span>}
                rules={[{ required: true }]}
              >
                <TimePicker format="HH:mm" style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item
                name="companyEndTime"
                label={<span style={{ fontWeight: 700, fontSize: 12 }}>Default Lunch End Time</span>}
                rules={[{ required: true }]}
              >
                <TimePicker format="HH:mm" style={{ width: '100%' }} />
              </Form.Item>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <Form.Item
                name="defaultDurationMinutes"
                label={<span style={{ fontWeight: 700, fontSize: 12 }}>Default Break Duration (Minutes)</span>}
                rules={[{ required: true }]}
              >
                <Input type="number" placeholder="60" />
              </Form.Item>
              <Form.Item
                name="breakType"
                label={<span style={{ fontWeight: 700, fontSize: 12 }}>Break Deduction Policy</span>}
                rules={[{ required: true }]}
              >
                <Select
                  options={[
                    { value: 'Unpaid', label: 'Unpaid (Subtract break minutes from net work hours)' },
                    { value: 'Paid', label: 'Paid (Include break minutes in total shift work hours)' },
                  ]}
                />
              </Form.Item>
            </div>
          </div>

          {/* Branch Specific Table Preview */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#1E1B4B', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Building size={15} color="#4C1D95" />
              <span>Branch-Specific Lunch Timings</span>
            </div>
            <div style={{ border: '1px solid #E2E8F0', borderRadius: 10, overflow: 'hidden' }}>
              <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                  <tr>
                    <th style={{ padding: '8px 12px', fontWeight: 700, color: '#475569' }}>Branch</th>
                    <th style={{ padding: '8px 12px', fontWeight: 700, color: '#475569' }}>Lunch Window</th>
                    <th style={{ padding: '8px 12px', fontWeight: 700, color: '#475569' }}>Duration</th>
                    <th style={{ padding: '8px 12px', fontWeight: 700, color: '#475569' }}>Type</th>
                  </tr>
                </thead>
                <tbody>
                  {lunchConfig.branchSettings.map((b, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '8px 12px', fontWeight: 600, color: '#1E1B4B' }}>{b.branchName}</td>
                      <td style={{ padding: '8px 12px', color: '#64748B' }}>{b.startTime} - {b.endTime}</td>
                      <td style={{ padding: '8px 12px', color: '#64748B' }}>{b.durationMinutes} mins</td>
                      <td style={{ padding: '8px 12px' }}>
                        <Tag color={b.breakType === 'Unpaid' ? 'orange' : 'green'}>{b.breakType}</Tag>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Calculation Guidelines Alert */}
          <div
            style={{
              backgroundColor: '#EFF6FF',
              border: '1px solid #BFDBFE',
              borderRadius: 10,
              padding: '12px 14px',
              fontSize: 12,
              color: '#1E40AF',
              lineHeight: 1.5,
              marginBottom: 16,
            }}
          >
            <strong>Attendance Engine Rule:</strong> Actual Working Hours = (Punch Out - Punch In) - (Unpaid Lunch Break Duration).
            Overtime is automatically credited when Actual Working Hours exceed standard company shift duration (8.00 hours).
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button
              type="button"
              onClick={() => setIsLunchSettingsModalOpen(false)}
              style={{
                padding: '8px 18px',
                backgroundColor: '#F1F5F9',
                border: 'none',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 600,
                color: '#475569',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: '8px 22px',
                backgroundColor: '#4C1D95',
                border: 'none',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 700,
                color: '#FFFFFF',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(76, 29, 149, 0.25)',
              }}
            >
              Save Configuration
            </button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default AttendanceManagementPage;
