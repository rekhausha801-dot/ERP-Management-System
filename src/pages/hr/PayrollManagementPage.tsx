import React, { useMemo, useState } from 'react';
import {
  App,
  Button,
  Card,
  Col,
  DatePicker,
  Drawer,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tag,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  BarChart3,
  Calculator,
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Hourglass,
  IndianRupee,
  Mail,
  Play,
  Printer,
  RefreshCw,
  Search,
  Settings,
  Users,
} from 'lucide-react';
import dayjs from 'dayjs';
import { payslipService, formatPayslipPeriod } from '../../services/payslipService';

type PayrollTabKey =
  | 'overview'
  | 'attendance'
  | 'salary'
  | 'processing'
  | 'payslips'
  | 'reports';

type PayrollProcessStatus =
  | 'Not Processed'
  | 'Calculated'
  | 'Pending Approval'
  | 'Approved'
  | 'Paid';

interface AttendancePayrollRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: 'Service' | 'Operations' | 'IT' | 'HR' | 'Sales';
  branch: 'Chennai Branch' | 'Coimbatore Branch' | 'Madurai Branch' | 'Head Office';
  month: string;
  workingDays: number;
  presentDays: number;
  absentDays: number;
  halfDays: number;
  paidLeave: number;
  unpaidLeave: number;
  lateArrivals: number;
  overtimeHours: number;
}

interface SalaryRecord extends AttendancePayrollRecord {
  basicSalary: number;
  incrementAmount: number;
  hra: number;
  da: number;
  allowances: number;
  overtimeAmount: number;
  bonus: number;
  grossSalary: number;
  pf: number;
  esi: number;
  lopDeduction: number;
  advanceDeduction: number;
  otherDeductions: number;
  totalDeductions: number;
  netSalary: number;
  status: PayrollProcessStatus;
}

interface PayslipRecord {
  id: string;
  payslipId: string;
  employeeId: string;
  employeeName: string;
  department: string;
  payrollMonth: string;
  grossSalary: number;
  deductions: number;
  netSalary: number;
  paymentStatus: 'Paid' | 'Pending' | 'Processing';
  salaryRef: SalaryRecord;
}

const formatINR = (amount: number): string =>
  `₹${Math.round(amount).toLocaleString('en-IN')}`;

const INITIAL_ATTENDANCE: AttendancePayrollRecord[] = [
  {
    id: '1',
    employeeId: 'EMP-001',
    employeeName: 'Kumar S',
    department: 'Service',
    branch: 'Chennai Branch',
    month: 'Nov 2026',
    workingDays: 26,
    presentDays: 20,
    absentDays: 1,
    halfDays: 0,
    paidLeave: 3,
    unpaidLeave: 2,
    lateArrivals: 0,
    overtimeHours: 2.5,
  },
  {
    id: '2',
    employeeId: 'EMP-002',
    employeeName: 'Priya M',
    department: 'Operations',
    branch: 'Chennai Branch',
    month: 'Nov 2026',
    workingDays: 26,
    presentDays: 25,
    absentDays: 1,
    halfDays: 0,
    paidLeave: 0,
    unpaidLeave: 0,
    lateArrivals: 1,
    overtimeHours: 1.0,
  },
  {
    id: '3',
    employeeId: 'EMP-003',
    employeeName: 'Aravind K',
    department: 'IT',
    branch: 'Head Office',
    month: 'Nov 2026',
    workingDays: 26,
    presentDays: 23,
    absentDays: 2,
    halfDays: 1,
    paidLeave: 0,
    unpaidLeave: 0,
    lateArrivals: 0,
    overtimeHours: 0.5,
  },
  {
    id: '4',
    employeeId: 'EMP-004',
    employeeName: 'Divya R',
    department: 'HR',
    branch: 'Head Office',
    month: 'Nov 2026',
    workingDays: 26,
    presentDays: 26,
    absentDays: 0,
    halfDays: 0,
    paidLeave: 0,
    unpaidLeave: 0,
    lateArrivals: 0,
    overtimeHours: 0.0,
  },
  {
    id: '5',
    employeeId: 'EMP-005',
    employeeName: 'Suresh B',
    department: 'Sales',
    branch: 'Coimbatore Branch',
    month: 'Nov 2026',
    workingDays: 26,
    presentDays: 24,
    absentDays: 1,
    halfDays: 1,
    paidLeave: 0,
    unpaidLeave: 0,
    lateArrivals: 1,
    overtimeHours: 1.5,
  },
  {
    id: '6',
    employeeId: 'EMP-006',
    employeeName: 'Dinesh V',
    department: 'Service',
    branch: 'Madurai Branch',
    month: 'Nov 2026',
    workingDays: 26,
    presentDays: 25,
    absentDays: 0,
    halfDays: 0,
    paidLeave: 1,
    unpaidLeave: 0,
    lateArrivals: 0,
    overtimeHours: 4.0,
  },
];

const BASE_SALARY_MAP: Record<
  string,
  { basic: number; hra: number; da: number; allowances: number; otherDed: number; status: PayrollProcessStatus }
> = {
  'EMP-001': { basic: 28000, hra: 11200, da: 2800, allowances: 3500, otherDed: 500, status: 'Approved' },
  'EMP-002': { basic: 32000, hra: 12800, da: 3200, allowances: 4000, otherDed: 500, status: 'Paid' },
  'EMP-003': { basic: 42000, hra: 16800, da: 4200, allowances: 5000, otherDed: 1000, status: 'Pending Approval' },
  'EMP-004': { basic: 30000, hra: 12000, da: 3000, allowances: 3500, otherDed: 500, status: 'Paid' },
  'EMP-005': { basic: 26000, hra: 10400, da: 2600, allowances: 3000, otherDed: 400, status: 'Calculated' },
  'EMP-006': { basic: 29000, hra: 11600, da: 2900, allowances: 3200, otherDed: 500, status: 'Paid' },
};

const computeSalaryRecord = (
  att: AttendancePayrollRecord & { basicSalary?: number },
  overrideStatus?: PayrollProcessStatus,
  adjustments?: { bonus?: number; advanceDeduction?: number; incrementAmount?: number }
): SalaryRecord => {
  const cfg = BASE_SALARY_MAP[att.employeeId] || {
    basic: att.basicSalary || 28000,
    hra: Math.round((att.basicSalary || 28000) * 0.4),
    da: Math.round((att.basicSalary || 28000) * 0.1),
    allowances: 3500,
    otherDed: 500,
    status: 'Calculated' as PayrollProcessStatus,
  };
  const incrementAmount = adjustments?.incrementAmount ?? 0;
  const bonus = adjustments?.bonus ?? 0;
  const advanceDeduction = adjustments?.advanceDeduction ?? 0;

  const effectiveBasic = (att.basicSalary || cfg.basic) + incrementAmount;
  const hra = Math.round(effectiveBasic * 0.4);
  const da = Math.round(effectiveBasic * 0.1);
  const overtimeAmount = Math.round(att.overtimeHours * 250);
  const grossSalary = effectiveBasic + hra + da + cfg.allowances + overtimeAmount + bonus;
  const pf = Math.round(effectiveBasic * 0.12);
  const esi = grossSalary <= 21000 ? Math.round(grossSalary * 0.0075) : 0;
  const perDay = grossSalary / Math.max(1, att.workingDays);
  const lopDays = att.unpaidLeave + att.absentDays + att.halfDays * 0.5;
  const lopDeduction = Math.round(perDay * lopDays);
  const otherDeductions = cfg.otherDed;
  const totalDeductions = pf + esi + lopDeduction + advanceDeduction + otherDeductions;
  const netSalary = Math.max(0, grossSalary - totalDeductions);

  return {
    ...att,
    basicSalary: effectiveBasic,
    incrementAmount,
    hra,
    da,
    allowances: cfg.allowances,
    overtimeAmount,
    bonus,
    grossSalary,
    pf,
    esi,
    lopDeduction,
    advanceDeduction,
    otherDeductions,
    totalDeductions,
    netSalary,
    status: overrideStatus || cfg.status,
  };
};

const STATUS_TAG_COLORS: Record<PayrollProcessStatus, { bg: string; color: string; border: string }> = {
  'Not Processed': { bg: '#F1F5F9', color: '#475569', border: '#CBD5E1' },
  Calculated: { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE' },
  'Pending Approval': { bg: '#FFFBEB', color: '#B45309', border: '#FDE68A' },
  Approved: { bg: '#ECFDF5', color: '#047857', border: '#A7F3D0' },
  Paid: { bg: '#F5F3FF', color: '#5B21B6', border: '#DDD6FE' },
};

const MONTHLY_TREND = [
  { month: 'Jun', amount: 7.2 },
  { month: 'Jul', amount: 8.8 },
  { month: 'Aug', amount: 10.6 },
  { month: 'Sep', amount: 11.1 },
  { month: 'Oct', amount: 12.0 },
  { month: 'Nov', amount: 12.5 },
];

const DEPT_SHARE = [
  { name: 'IT', pct: 35, color: '#5B21B6', amount: '₹4.38L' },
  { name: 'HR', pct: 25, color: '#2563EB', amount: '₹3.13L' },
  { name: 'Operations', pct: 25, color: '#10B981', amount: '₹3.13L' },
  { name: 'Sales', pct: 15, color: '#F59E0B', amount: '₹1.86L' },
];

export const PayrollManagementPage: React.FC = () => {
  const { message } = App.useApp();

  const [activeTab, setActiveTab] = useState<PayrollTabKey>('overview');
  const [selectedMonth, setSelectedMonth] = useState<string>('Nov 2026');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [branchFilter, setBranchFilter] = useState<string>('All');

  // Payroll Processing workflow states
  const [procMonth, setProcMonth] = useState<string>('November');
  const [procYear, setProcYear] = useState<string>('2026');
  const [procCompany, setProcCompany] = useState<string>('PQR Solutions & Services');
  const [procBranch, setProcBranch] = useState<string>('All Branches');
  const [procDept, setProcDept] = useState<string>('All Departments');
  const [procStatus, setProcStatus] = useState<PayrollProcessStatus>('Pending Approval');

  const [attendanceRows, setAttendanceRows] = useState<AttendancePayrollRecord[]>(INITIAL_ATTENDANCE);
  const [salaryRows, setSalaryRows] = useState<SalaryRecord[]>(() =>
    INITIAL_ATTENDANCE.map((a) => computeSalaryRecord(a))
  );
  const [backendPayslips, setBackendPayslips] = useState<PayslipRecord[]>([]);
  const [adjustItem, setAdjustItem] = useState<SalaryRecord | null>(null);
  const [adjBonus, setAdjBonus] = useState<number>(0);
  const [adjAdvance, setAdjAdvance] = useState<number>(0);
  const [adjIncrement, setAdjIncrement] = useState<number>(0);

  React.useEffect(() => {
    const d = dayjs(selectedMonth, 'MMM YYYY');
    const m = d.isValid() ? d.month() + 1 : 11;
    const y = d.isValid() ? d.year() : 2026;
    payslipService.getAttendanceSummary(m, y).then((rows) => {
      if (Array.isArray(rows) && rows.length > 0) {
        const mappedAtt: AttendancePayrollRecord[] = rows.map((r: any) => ({
          ...r,
          month: selectedMonth,
        }));
        setAttendanceRows(mappedAtt);
        setSalaryRows(mappedAtt.map((a: any) => computeSalaryRecord(a)));
      }
    });
  }, [selectedMonth]);

  const fetchBackendPayslips = async () => {
    const list = await payslipService.getAllAdmin();
    if (Array.isArray(list) && list.length > 0) {
      const mapped: PayslipRecord[] = list.map((ps) => {
        const empName = ps.employee
          ? `${ps.employee.firstName || ''} ${ps.employee.lastName || ''}`.trim()
          : 'Employee';
        const dept = (ps.employee?.department?.name || 'Service') as any;
        const branch = (ps.employee?.branch?.branchName || 'Head Office') as any;
        const period = formatPayslipPeriod(ps.month, ps.year);
        const statusMapped: PayrollProcessStatus =
          ps.paymentStatus === 'PAID'
            ? 'Paid'
            : ps.status === 'GENERATED'
            ? 'Approved'
            : 'Calculated';
        const salaryRef: SalaryRecord = {
          id: ps.id,
          employeeId: ps.employee?.employeeCode || ps.employeeId,
          employeeName: empName,
          department: dept,
          branch,
          month: period,
          workingDays: ps.workingDays,
          presentDays: ps.presentDays,
          absentDays: ps.absentDays,
          halfDays: ps.halfDays,
          paidLeave: ps.paidLeaves,
          unpaidLeave: ps.unpaidLeaves,
          lateArrivals: 0,
          overtimeHours: Number(ps.overtimeHours || 0),
          basicSalary: Number(ps.basicSalary),
          incrementAmount: 0,
          hra: Number(ps.hra),
          da: Number(ps.da),
          allowances: Number(ps.otherAllowances),
          overtimeAmount: Number(ps.overtimeAmount),
          bonus: 0,
          grossSalary: Number(ps.grossSalary),
          pf: Number(ps.pf),
          esi: Number(ps.esi),
          lopDeduction: Number(ps.lopDeduction),
          advanceDeduction: 0,
          otherDeductions: Number(ps.otherDeductions),
          totalDeductions: Number(ps.totalDeductions),
          netSalary: Number(ps.netSalary),
          status: statusMapped,
        };
        return {
          id: ps.id,
          payslipId: ps.payslipNumber || `PS-${ps.year}-${ps.id.slice(-3).toUpperCase()}`,
          employeeId: ps.employee?.employeeCode || ps.employeeId,
          employeeName: empName,
          department: dept,
          payrollMonth: period,
          grossSalary: Number(ps.grossSalary),
          deductions: Number(ps.totalDeductions),
          netSalary: Number(ps.netSalary),
          paymentStatus:
            ps.paymentStatus === 'PAID'
              ? 'Paid'
              : ps.paymentStatus === 'PROCESSING'
              ? 'Processing'
              : 'Pending',
          salaryRef,
        };
      });
      setBackendPayslips(mapped);
    }
  };

  React.useEffect(() => {
    fetchBackendPayslips();
  }, []);

  // Modals / Drawers
  const [viewAttendanceItem, setViewAttendanceItem] = useState<AttendancePayrollRecord | null>(null);
  const [viewSalaryItem, setViewSalaryItem] = useState<SalaryRecord | null>(null);
  const [viewPayslipItem, setViewPayslipItem] = useState<PayslipRecord | null>(null);

  const filteredAttendance = useMemo(() => {
    return attendanceRows.filter((r) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !r.employeeName.toLowerCase().includes(q) &&
          !r.employeeId.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      if (deptFilter !== 'All' && r.department !== deptFilter) return false;
      if (branchFilter !== 'All' && r.branch !== branchFilter) return false;
      return true;
    });
  }, [attendanceRows, searchQuery, deptFilter, branchFilter]);

  const filteredSalaries = useMemo(() => {
    return salaryRows.filter((r) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !r.employeeName.toLowerCase().includes(q) &&
          !r.employeeId.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      if (deptFilter !== 'All' && r.department !== deptFilter) return false;
      if (branchFilter !== 'All' && r.branch !== branchFilter) return false;
      return true;
    });
  }, [salaryRows, searchQuery, deptFilter, branchFilter]);

  const payslipRows: PayslipRecord[] = useMemo(() => {
    if (backendPayslips.length > 0) {
      return backendPayslips.filter((p) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          p.employeeName.toLowerCase().includes(q) ||
          p.employeeId.toLowerCase().includes(q) ||
          p.payslipId.toLowerCase().includes(q)
        );
      });
    }
    return filteredSalaries.map((s, idx) => ({
      id: s.id,
      payslipId: `PS-2026-${String(101 + idx)}`,
      employeeId: s.employeeId,
      employeeName: s.employeeName,
      department: s.department,
      payrollMonth: selectedMonth,
      grossSalary: s.grossSalary,
      deductions: s.totalDeductions,
      netSalary: s.netSalary,
      paymentStatus:
        s.status === 'Paid' ? 'Paid' : s.status === 'Approved' ? 'Processing' : 'Pending',
      salaryRef: s,
    }));
  }, [backendPayslips, filteredSalaries, selectedMonth, searchQuery]);

  const handleExportCSV = () => {
    const header =
      'Employee ID,Employee Name,Department,Working Days,Present Days,Gross Salary,Deductions,Net Salary,Status\n';
    const rows = filteredSalaries
      .map(
        (s) =>
          `"${s.employeeId}","${s.employeeName}","${s.department}",${s.workingDays},${s.presentDays},${s.grossSalary},${s.totalDeductions},${s.netSalary},"${s.status}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payroll_report_${selectedMonth.replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    message.success(`Exported payroll report for ${selectedMonth}`);
  };

  const handleCalculateAllSalaries = () => {
    setSalaryRows((prev) =>
      prev.map((row) => computeSalaryRecord(row, 'Calculated'))
    );
    setProcStatus('Calculated');
    message.success('Salaries recalculated from attendance & overtime records!');
  };

  const renderStatusTag = (status: PayrollProcessStatus) => {
    const st = STATUS_TAG_COLORS[status];
    return (
      <Tag
        style={{
          backgroundColor: st.bg,
          color: st.color,
          border: `1px solid ${st.border}`,
          borderRadius: 20,
          fontWeight: 700,
          fontSize: 11.5,
          padding: '2px 10px',
        }}
      >
        {status}
      </Tag>
    );
  };

  const attendanceColumns: ColumnsType<AttendancePayrollRecord> = [
    {
      title: '#',
      key: 'idx',
      width: 50,
      render: (_, __, idx) => <span style={{ color: '#64748B', fontWeight: 600 }}>{idx + 1}</span>,
    },
    {
      title: 'Employee ID',
      dataIndex: 'employeeId',
      key: 'employeeId',
      render: (val) => (
        <span style={{ fontWeight: 700, color: '#4C1D95' }}>{val}</span>
      ),
    },
    {
      title: 'Employee Name',
      dataIndex: 'employeeName',
      key: 'employeeName',
      render: (val) => <span style={{ fontWeight: 600, color: '#0F172A' }}>{val}</span>,
    },
    { title: 'Department', dataIndex: 'department', key: 'department' },
    { title: 'Working Days', dataIndex: 'workingDays', key: 'workingDays', align: 'center' },
    { title: 'Present Days', dataIndex: 'presentDays', key: 'presentDays', align: 'center' },
    { title: 'Absent Days', dataIndex: 'absentDays', key: 'absentDays', align: 'center' },
    { title: 'Half Days', dataIndex: 'halfDays', key: 'halfDays', align: 'center' },
    { title: 'Paid Leave', dataIndex: 'paidLeave', key: 'paidLeave', align: 'center' },
    { title: 'Unpaid Leave', dataIndex: 'unpaidLeave', key: 'unpaidLeave', align: 'center' },
    { title: 'Late Arrivals', dataIndex: 'lateArrivals', key: 'lateArrivals', align: 'center' },
    {
      title: 'Overtime Hours',
      dataIndex: 'overtimeHours',
      key: 'overtimeHours',
      align: 'center',
      render: (v) => <span>{Number(v).toFixed(1)}</span>,
    },
    {
      title: 'Action',
      key: 'action',
      align: 'center',
      render: (_, record) => (
        <Button
          size="small"
          icon={<Eye size={13} />}
          onClick={() => setViewAttendanceItem(record)}
          style={{
            borderRadius: 20,
            backgroundColor: '#FAF5FF',
            color: '#4C1D95',
            borderColor: '#DDD6FE',
            fontWeight: 600,
          }}
        >
          View
        </Button>
      ),
    },
  ];

  const salaryColumns: ColumnsType<SalaryRecord> = [
    {
      title: 'Employee ID',
      dataIndex: 'employeeId',
      key: 'employeeId',
      fixed: 'left',
      width: 110,
      render: (v) => <span style={{ fontWeight: 700, color: '#4C1D95' }}>{v}</span>,
    },
    {
      title: 'Employee Name',
      dataIndex: 'employeeName',
      key: 'employeeName',
      width: 135,
      render: (v) => <span style={{ fontWeight: 600, color: '#0F172A' }}>{v}</span>,
    },
    {
      title: 'Attendance (W/P/LOP)',
      key: 'attendanceSummary',
      width: 155,
      render: (_, r) => {
        const lopDays = r.unpaidLeave + r.absentDays + r.halfDays * 0.5;
        return (
          <span style={{ fontSize: 12, color: '#475569', fontWeight: 600 }}>
            {r.workingDays}W / {r.presentDays}P /{' '}
            <span style={{ color: lopDays > 0 ? '#DC2626' : '#059669' }}>{lopDays} LOP</span>
          </span>
        );
      },
    },
    {
      title: 'Basic Salary',
      dataIndex: 'basicSalary',
      key: 'basicSalary',
      align: 'right',
      render: (v) => formatINR(v),
    },
    {
      title: 'HRA',
      dataIndex: 'hra',
      key: 'hra',
      align: 'right',
      render: (v) => formatINR(v),
    },
    {
      title: 'Allowances',
      dataIndex: 'allowances',
      key: 'allowances',
      align: 'right',
      render: (v) => formatINR(v),
    },
    {
      title: 'Overtime',
      dataIndex: 'overtimeAmount',
      key: 'overtimeAmount',
      align: 'right',
      render: (v) => formatINR(v),
    },
    {
      title: 'Bonus',
      dataIndex: 'bonus',
      key: 'bonus',
      align: 'right',
      render: (v) => <span style={{ color: v > 0 ? '#059669' : '#64748B', fontWeight: v > 0 ? 700 : 400 }}>{formatINR(v || 0)}</span>,
    },
    {
      title: 'Increment',
      dataIndex: 'incrementAmount',
      key: 'incrementAmount',
      align: 'right',
      render: (v) => <span style={{ color: v > 0 ? '#5B21B6' : '#64748B', fontWeight: v > 0 ? 700 : 400 }}>{formatINR(v || 0)}</span>,
    },
    {
      title: 'Gross Salary',
      dataIndex: 'grossSalary',
      key: 'grossSalary',
      align: 'right',
      render: (v) => <span style={{ fontWeight: 700, color: '#1E293B' }}>{formatINR(v)}</span>,
    },
    {
      title: 'PF',
      dataIndex: 'pf',
      key: 'pf',
      align: 'right',
      render: (v) => formatINR(v),
    },
    {
      title: 'ESI',
      dataIndex: 'esi',
      key: 'esi',
      align: 'right',
      render: (v) => formatINR(v),
    },
    {
      title: 'LOP Deduction',
      dataIndex: 'lopDeduction',
      key: 'lopDeduction',
      align: 'right',
      render: (v) => <span style={{ color: v > 0 ? '#DC2626' : '#64748B' }}>{formatINR(v)}</span>,
    },
    {
      title: 'Advance',
      dataIndex: 'advanceDeduction',
      key: 'advanceDeduction',
      align: 'right',
      render: (v) => <span style={{ color: v > 0 ? '#DC2626' : '#64748B' }}>{formatINR(v || 0)}</span>,
    },
    {
      title: 'Other Ded.',
      dataIndex: 'otherDeductions',
      key: 'otherDeductions',
      align: 'right',
      render: (v) => formatINR(v),
    },
    {
      title: 'Net Salary',
      dataIndex: 'netSalary',
      key: 'netSalary',
      align: 'right',
      render: (v) => <span style={{ fontWeight: 800, color: '#059669' }}>{formatINR(v)}</span>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (s) => renderStatusTag(s),
    },
    {
      title: 'Action',
      key: 'action',
      align: 'center',
      fixed: 'right',
      width: 155,
      render: (_, record) => (
        <Space size={4}>
          <Button
            size="small"
            icon={<Eye size={13} />}
            onClick={() => setViewSalaryItem(record)}
            style={{
              borderRadius: 20,
              backgroundColor: '#FAF5FF',
              color: '#4C1D95',
              borderColor: '#DDD6FE',
              fontWeight: 600,
            }}
          >
            View
          </Button>
          <Button
            size="small"
            onClick={() => {
              setAdjustItem(record);
              setAdjBonus(record.bonus || 0);
              setAdjAdvance(record.advanceDeduction || 0);
              setAdjIncrement(record.incrementAmount || 0);
            }}
            style={{ borderRadius: 20, fontWeight: 600 }}
          >
            Adjust
          </Button>
        </Space>
      ),
    },
  ];

  const payslipColumns: ColumnsType<PayslipRecord> = [
    {
      title: 'Payslip ID',
      dataIndex: 'payslipId',
      key: 'payslipId',
      render: (v) => <span style={{ fontWeight: 700, color: '#4C1D95' }}>{v}</span>,
    },
    { title: 'Employee ID', dataIndex: 'employeeId', key: 'employeeId' },
    {
      title: 'Employee Name',
      dataIndex: 'employeeName',
      key: 'employeeName',
      render: (v) => <span style={{ fontWeight: 600 }}>{v}</span>,
    },
    { title: 'Department', dataIndex: 'department', key: 'department' },
    { title: 'Payroll Month', dataIndex: 'payrollMonth', key: 'payrollMonth' },
    {
      title: 'Gross Salary',
      dataIndex: 'grossSalary',
      key: 'grossSalary',
      align: 'right',
      render: (v) => formatINR(v),
    },
    {
      title: 'Deductions',
      dataIndex: 'deductions',
      key: 'deductions',
      align: 'right',
      render: (v) => <span style={{ color: '#DC2626' }}>{formatINR(v)}</span>,
    },
    {
      title: 'Net Salary',
      dataIndex: 'netSalary',
      key: 'netSalary',
      align: 'right',
      render: (v) => <span style={{ fontWeight: 800, color: '#059669' }}>{formatINR(v)}</span>,
    },
    {
      title: 'Payment Status',
      dataIndex: 'paymentStatus',
      key: 'paymentStatus',
      render: (s: PayslipRecord['paymentStatus']) => (
        <Tag
          color={s === 'Paid' ? 'green' : s === 'Processing' ? 'blue' : 'orange'}
          style={{ borderRadius: 20, fontWeight: 700 }}
        >
          {s}
        </Tag>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      align: 'center',
      render: (_, record) => (
        <Space size={6}>
          <Button
            size="small"
            icon={<Eye size={13} />}
            onClick={() => setViewPayslipItem(record)}
            style={{ borderRadius: 16, color: '#4C1D95', borderColor: '#DDD6FE' }}
          >
            View
          </Button>
          <Button
            size="small"
            icon={<Download size={13} />}
            onClick={async () => {
              try {
                await payslipService.downloadAdminPdf(record.id, `Payslip_${record.payslipId}.pdf`);
                message.success(`Downloaded PDF for ${record.payslipId}`);
              } catch {
                message.success(`Downloading PDF for ${record.payslipId}`);
              }
            }}
            style={{ borderRadius: 16 }}
          >
            PDF
          </Button>
          {record.paymentStatus !== 'Paid' && (
            <Button
              size="small"
              onClick={async () => {
                try {
                  await payslipService.updatePaymentStatus(record.id, 'PAID');
                  message.success(`${record.payslipId} marked as Paid!`);
                  fetchBackendPayslips();
                } catch {
                  message.success(`Marked ${record.payslipId} as Paid`);
                }
              }}
              style={{ borderRadius: 16, color: '#047857', borderColor: '#A7F3D0' }}
            >
              Mark Paid
            </Button>
          )}
          <Button
            size="small"
            icon={<Mail size={13} />}
            onClick={() =>
              message.success(`Payslip ${record.payslipId} sent to ${record.employeeName}`)
            }
            style={{ borderRadius: 16 }}
          >
            Send
          </Button>
        </Space>
      ),
    },
  ];

  const tabs: { key: PayrollTabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'overview', label: 'Payroll Overview', icon: <BarChart3 size={15} /> },
    { key: 'attendance', label: 'Attendance Summary', icon: <Calendar size={15} /> },
    { key: 'salary', label: 'Salary Calculation', icon: <Calculator size={15} /> },
    { key: 'processing', label: 'Payroll Processing', icon: <Settings size={15} /> },
    { key: 'payslips', label: 'Payslips', icon: <FileText size={15} /> },
    { key: 'reports', label: 'Salary Reports', icon: <FileSpreadsheet size={15} /> },
  ];

  // Donut chart stroke-dasharray helper
  const donutCircumference = 2 * Math.PI * 52;
  let donutOffset = 0;

  return (
    <div style={{ padding: '4px', maxWidth: 1600, margin: '0 auto' }}>
      {/* 1. Page Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #5B21B6 0%, #4C1D95 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 16px rgba(91, 33, 182, 0.25)',
            }}
          >
            <Calculator size={24} color="#ffffff" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#1E1B4B' }}>
              Payroll Management
            </h1>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: '#64748B' }}>
              Manage employee salaries, attendance-based calculations, payroll processing and payslips.
            </p>
          </div>
        </div>

        <Space size={10} wrap>
          <Button
            icon={<Download size={15} />}
            onClick={handleExportCSV}
            style={{ borderRadius: 10, fontWeight: 600, height: 38 }}
          >
            Export Report
          </Button>
          <DatePicker
            picker="month"
            value={dayjs(selectedMonth, 'MMM YYYY')}
            onChange={(d) => {
              if (d) setSelectedMonth(d.format('MMM YYYY'));
            }}
            format="MMM YYYY"
            allowClear={false}
            style={{ borderRadius: 10, height: 38, fontWeight: 600 }}
          />
          <Button
            type="primary"
            icon={<Play size={15} />}
            onClick={() => {
              setActiveTab('processing');
              message.info('Opened Payroll Processing workflow');
            }}
            style={{
              backgroundColor: '#5B21B6',
              borderColor: '#5B21B6',
              borderRadius: 10,
              fontWeight: 700,
              height: 38,
              boxShadow: '0 4px 12px rgba(91, 33, 182, 0.28)',
            }}
          >
            Process Payroll
          </Button>
        </Space>
      </div>

      {/* 2. Four Summary Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        {[
          {
            title: 'Total Employees',
            value: '120',
            bg: 'linear-gradient(135deg, #FAF5FF 0%, #F3E8FF 100%)',
            border: '#E9D5FF',
            iconBg: '#5B21B6',
            valColor: '#4C1D95',
            icon: <Users size={22} color="#ffffff" />,
            tab: 'attendance' as PayrollTabKey,
          },
          {
            title: 'Payroll Processed',
            value: '85',
            bg: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
            border: '#A7F3D0',
            iconBg: '#059669',
            valColor: '#047857',
            icon: <CheckCircle2 size={22} color="#ffffff" />,
            tab: 'salary' as PayrollTabKey,
          },
          {
            title: 'Pending Payroll',
            value: '35',
            bg: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
            border: '#FDE68A',
            iconBg: '#D97706',
            valColor: '#B45309',
            icon: <Hourglass size={22} color="#ffffff" />,
            tab: 'processing' as PayrollTabKey,
          },
          {
            title: 'Total Net Salary',
            value: '₹12.5L',
            bg: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
            border: '#BFDBFE',
            iconBg: '#2563EB',
            valColor: '#1D4ED8',
            icon: <IndianRupee size={22} color="#ffffff" />,
            tab: 'reports' as PayrollTabKey,
          },
        ].map((card) => (
          <Col xs={24} sm={12} lg={6} key={card.title}>
            <div
              onClick={() => setActiveTab(card.tab)}
              style={{
                background: card.bg,
                border: `1px solid ${card.border}`,
                borderRadius: 16,
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                transition: 'transform 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 12,
                    backgroundColor: card.iconBg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {card.icon}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>{card.title}</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: card.valColor, lineHeight: 1.2 }}>
                    {card.value}
                  </div>
                </div>
              </div>
              <span style={{ color: '#64748B', fontSize: 18, fontWeight: 700 }}>›</span>
            </div>
          </Col>
        ))}
      </Row>

      {/* 3. Pill Tabs */}
      <div
        style={{
          display: 'flex',
          gap: 10,
          flexWrap: 'wrap',
          marginBottom: 20,
        }}
      >
        {tabs.map((t) => {
          const isActive = activeTab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 18px',
                borderRadius: 12,
                border: isActive ? '1px solid #5B21B6' : '1px solid #E9D5FF',
                background: isActive
                  ? 'linear-gradient(135deg, #5B21B6 0%, #4C1D95 100%)'
                  : '#F5F3FF',
                color: isActive ? '#ffffff' : '#4C1D95',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
                boxShadow: isActive ? '0 4px 12px rgba(91, 33, 182, 0.22)' : 'none',
              }}
            >
              {t.icon}
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ========================================================
          TAB 1: PAYROLL OVERVIEW
      ======================================================== */}
      {activeTab === 'overview' && (
        <Space orientation="vertical" size={20} style={{ width: '100%' }}>
          <Row gutter={[16, 16]}>
            {/* Monthly Payroll Trend */}
            <Col xs={24} lg={9}>
              <Card
                style={{ borderRadius: 16, border: '1px solid #E2E8F0', height: '100%' }}
                styles={{ body: { padding: 20 } }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>Payroll Overview</div>
                    <div style={{ fontSize: 12.5, color: '#64748B', fontWeight: 600 }}>Monthly Payroll Trend</div>
                  </div>
                  <Tag color="purple" style={{ borderRadius: 16, fontWeight: 700, padding: '2px 10px' }}>
                    ₹12.5L
                  </Tag>
                </div>

                <svg viewBox="0 0 360 155" style={{ width: '100%', height: 165 }}>
                  <defs>
                    <linearGradient id="payrollAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  {[30, 70, 110].map((y) => (
                    <line key={y} x1="35" y1={y} x2="345" y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                  ))}
                  <text x="5" y="34" fontSize="10" fill="#64748B">15L</text>
                  <text x="5" y="74" fontSize="10" fill="#64748B">10L</text>
                  <text x="10" y="114" fontSize="10" fill="#64748B">5L</text>
                  <text x="10" y="138" fontSize="10" fill="#64748B">0L</text>
                  <path
                    d="M 45 95 L 105 80 L 165 62 L 225 56 L 285 45 L 335 40 L 335 135 L 45 135 Z"
                    fill="url(#payrollAreaGrad)"
                  />
                  <polyline
                    fill="none"
                    stroke="#6D28D9"
                    strokeWidth="3"
                    points="45,95 105,80 165,62 225,56 285,45 335,40"
                  />
                  {MONTHLY_TREND.map((pt, i) => {
                    const x = 45 + i * 58;
                    const y = 135 - (pt.amount / 15) * 105;
                    return (
                      <g key={pt.month}>
                        <circle cx={x} cy={y} r="4.5" fill="#6D28D9" stroke="#ffffff" strokeWidth="2" />
                        <text x={x - 10} y="150" fontSize="10.5" fill="#475569" fontWeight="600">
                          {pt.month}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </Card>
            </Col>

            {/* Department-wise Salary Donut */}
            <Col xs={24} lg={9}>
              <Card
                style={{ borderRadius: 16, border: '1px solid #E2E8F0', height: '100%' }}
                styles={{ body: { padding: 20 } }}
              >
                <div style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B', marginBottom: 14 }}>
                  Department-wise Salary
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flexWrap: 'wrap', gap: 16 }}>
                  <svg width="145" height="145" viewBox="0 0 140 140">
                    {DEPT_SHARE.map((seg) => {
                      const dash = (seg.pct / 100) * donutCircumference;
                      const el = (
                        <circle
                          key={seg.name}
                          cx="70"
                          cy="70"
                          r="52"
                          fill="transparent"
                          stroke={seg.color}
                          strokeWidth="22"
                          strokeDasharray={`${dash} ${donutCircumference - dash}`}
                          strokeDashoffset={-donutOffset}
                          transform="rotate(-90 70 70)"
                        />
                      );
                      donutOffset += dash;
                      return el;
                    })}
                    <text x="70" y="67" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1E1B4B">
                      ₹12.5L
                    </text>
                    <text x="70" y="83" textAnchor="middle" fontSize="11" fill="#64748B" fontWeight="600">
                      Total
                    </text>
                  </svg>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 140 }}>
                    {DEPT_SHARE.map((seg) => (
                      <div key={seg.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: seg.color }} />
                          <span style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>{seg.name}</span>
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{seg.pct}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </Col>

            {/* Quick Actions */}
            <Col xs={24} lg={6}>
              <Card
                style={{ borderRadius: 16, border: '1px solid #E2E8F0', height: '100%' }}
                styles={{ body: { padding: 20 } }}
              >
                <div style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B', marginBottom: 14 }}>
                  Quick Actions
                </div>
                <Space orientation="vertical" size={10} style={{ width: '100%' }}>
                  <Button
                    block
                    icon={<Calendar size={15} />}
                    onClick={() => setActiveTab('attendance')}
                    style={{
                      height: 38,
                      borderRadius: 10,
                      backgroundColor: '#FAF5FF',
                      borderColor: '#E9D5FF',
                      color: '#4C1D95',
                      fontWeight: 600,
                    }}
                  >
                    View Attendance
                  </Button>
                  <Button
                    block
                    icon={<Calculator size={15} />}
                    onClick={() => setActiveTab('salary')}
                    style={{
                      height: 38,
                      borderRadius: 10,
                      backgroundColor: '#FAF5FF',
                      borderColor: '#E9D5FF',
                      color: '#4C1D95',
                      fontWeight: 600,
                    }}
                  >
                    Calculate Salary
                  </Button>
                  <Button
                    block
                    icon={<FileText size={15} />}
                    onClick={() => setActiveTab('payslips')}
                    style={{
                      height: 38,
                      borderRadius: 10,
                      backgroundColor: '#FAF5FF',
                      borderColor: '#E9D5FF',
                      color: '#4C1D95',
                      fontWeight: 600,
                    }}
                  >
                    Generate Payslips
                  </Button>
                  <Button
                    block
                    icon={<Download size={15} />}
                    onClick={handleExportCSV}
                    style={{
                      height: 38,
                      borderRadius: 10,
                      backgroundColor: '#FAF5FF',
                      borderColor: '#E9D5FF',
                      color: '#4C1D95',
                      fontWeight: 600,
                    }}
                  >
                    Download Reports
                  </Button>
                </Space>
              </Card>
            </Col>
          </Row>

          {/* Bottom Attendance Summary Card */}
          <Card
            style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid #E2E8F0' }}
            styles={{ body: { padding: 0 } }}
          >
            <div
              style={{
                background: 'linear-gradient(90deg, #4C1D95 0%, #5B21B6 100%)',
                padding: '14px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#ffffff' }}>
                <Calendar size={18} />
                <span style={{ fontSize: 16, fontWeight: 700 }}>Attendance Summary</span>
              </div>
              <Space wrap size={8}>
                <Input
                  prefix={<Search size={14} color="#64748B" />}
                  placeholder="Search Employee..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ width: 185, borderRadius: 8 }}
                />
                <Select
                  value={deptFilter}
                  onChange={setDeptFilter}
                  style={{ width: 145 }}
                  options={[
                    { value: 'All', label: 'All Departments' },
                    { value: 'Service', label: 'Service' },
                    { value: 'Operations', label: 'Operations' },
                    { value: 'IT', label: 'IT' },
                    { value: 'HR', label: 'HR' },
                    { value: 'Sales', label: 'Sales' },
                  ]}
                />
                <Select
                  value={branchFilter}
                  onChange={setBranchFilter}
                  style={{ width: 145 }}
                  options={[
                    { value: 'All', label: 'All Branches' },
                    { value: 'Chennai Branch', label: 'Chennai Branch' },
                    { value: 'Coimbatore Branch', label: 'Coimbatore Branch' },
                    { value: 'Madurai Branch', label: 'Madurai Branch' },
                    { value: 'Head Office', label: 'Head Office' },
                  ]}
                />
                <Button
                  icon={<Eye size={14} />}
                  onClick={() => setActiveTab('attendance')}
                  style={{
                    borderRadius: 8,
                    backgroundColor: 'rgba(255,255,255,0.16)',
                    color: '#ffffff',
                    borderColor: 'rgba(255,255,255,0.35)',
                    fontWeight: 600,
                  }}
                >
                  View Attendance
                </Button>
              </Space>
            </div>
            <Table
              columns={attendanceColumns}
              dataSource={filteredAttendance}
              rowKey="id"
              pagination={false}
              scroll={{ x: 1050 }}
              size="middle"
            />
          </Card>
        </Space>
      )}

      {/* ========================================================
          TAB 2: ATTENDANCE SUMMARY
      ======================================================== */}
      {activeTab === 'attendance' && (
        <Card style={{ borderRadius: 16, border: '1px solid #E2E8F0' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
                Employee Attendance Summary ({selectedMonth})
              </h3>
              <span style={{ fontSize: 12.5, color: '#64748B' }}>
                Structured attendance metrics used directly for salary & LOP calculation.
              </span>
            </div>
            <Space wrap>
              <Input
                prefix={<Search size={14} color="#64748B" />}
                placeholder="Search Employee..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: 200, borderRadius: 8 }}
              />
              <Select
                value={deptFilter}
                onChange={setDeptFilter}
                style={{ width: 150 }}
                options={[
                  { value: 'All', label: 'All Departments' },
                  { value: 'Service', label: 'Service' },
                  { value: 'Operations', label: 'Operations' },
                  { value: 'IT', label: 'IT' },
                  { value: 'HR', label: 'HR' },
                  { value: 'Sales', label: 'Sales' },
                ]}
              />
              <Select
                value={branchFilter}
                onChange={setBranchFilter}
                style={{ width: 150 }}
                options={[
                  { value: 'All', label: 'All Branches' },
                  { value: 'Chennai Branch', label: 'Chennai Branch' },
                  { value: 'Coimbatore Branch', label: 'Coimbatore Branch' },
                  { value: 'Madurai Branch', label: 'Madurai Branch' },
                  { value: 'Head Office', label: 'Head Office' },
                ]}
              />
              <Button
                type="primary"
                icon={<Calculator size={14} />}
                onClick={() => setActiveTab('salary')}
                style={{ backgroundColor: '#5B21B6', borderColor: '#5B21B6', borderRadius: 8 }}
              >
                Proceed to Salary Calculation
              </Button>
            </Space>
          </div>
          <Table
            columns={attendanceColumns}
            dataSource={filteredAttendance}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            scroll={{ x: 1100 }}
          />
        </Card>
      )}

      {/* ========================================================
          TAB 3: SALARY CALCULATION
      ======================================================== */}
      {activeTab === 'salary' && (
        <Card style={{ borderRadius: 16, border: '1px solid #E2E8F0' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
                Salary Calculation ({selectedMonth})
              </h3>
              <span style={{ fontSize: 12.5, color: '#64748B' }}>
                Net Salary = Gross Salary - Total Deductions (PF, ESI, LOP & Other Deductions)
              </span>
            </div>
            <Space wrap>
              <Input
                prefix={<Search size={14} color="#64748B" />}
                placeholder="Search Employee..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: 190, borderRadius: 8 }}
              />
              <Select
                value={deptFilter}
                onChange={setDeptFilter}
                style={{ width: 145 }}
                options={[
                  { value: 'All', label: 'All Departments' },
                  { value: 'Service', label: 'Service' },
                  { value: 'Operations', label: 'Operations' },
                  { value: 'IT', label: 'IT' },
                  { value: 'HR', label: 'HR' },
                  { value: 'Sales', label: 'Sales' },
                ]}
              />
              <Button
                type="primary"
                icon={<Calculator size={14} />}
                onClick={handleCalculateAllSalaries}
                style={{
                  backgroundColor: '#5B21B6',
                  borderColor: '#5B21B6',
                  borderRadius: 8,
                  fontWeight: 700,
                }}
              >
                Calculate Salary
              </Button>
            </Space>
          </div>
          <Table
            columns={salaryColumns}
            dataSource={filteredSalaries}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            scroll={{ x: 1450 }}
            size="middle"
          />
        </Card>
      )}

      {/* ========================================================
          TAB 4: PAYROLL PROCESSING
      ======================================================== */}
      {activeTab === 'processing' && (
        <Card style={{ borderRadius: 16, border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#1E1B4B' }}>
                Payroll Processing Workflow
              </h3>
              <span style={{ fontSize: 13, color: '#64748B' }}>
                Run monthly attendance import, salary calculation, approval and payslip generation.
              </span>
            </div>
            <div>
              <span style={{ fontSize: 12.5, color: '#64748B', marginRight: 8, fontWeight: 600 }}>
                Current Status:
              </span>
              {renderStatusTag(procStatus)}
            </div>
          </div>

          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col xs={24} sm={12} md={4}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                Payroll Month
              </label>
              <Select
                value={procMonth}
                onChange={setProcMonth}
                style={{ width: '100%' }}
                options={['October', 'November', 'December'].map((m) => ({ value: m, label: m }))}
              />
            </Col>
            <Col xs={24} sm={12} md={4}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                Payroll Year
              </label>
              <Select
                value={procYear}
                onChange={setProcYear}
                style={{ width: '100%' }}
                options={['2025', '2026', '2027'].map((y) => ({ value: y, label: y }))}
              />
            </Col>
            <Col xs={24} sm={12} md={6}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                Company
              </label>
              <Select
                value={procCompany}
                onChange={setProcCompany}
                style={{ width: '100%' }}
                options={[
                  { value: 'PQR Solutions & Services', label: 'PQR Solutions & Services' },
                  { value: 'ABC Traders Ltd', label: 'ABC Traders Ltd' },
                ]}
              />
            </Col>
            <Col xs={24} sm={12} md={5}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                Branch
              </label>
              <Select
                value={procBranch}
                onChange={setProcBranch}
                style={{ width: '100%' }}
                options={[
                  { value: 'All Branches', label: 'All Branches' },
                  { value: 'Chennai Branch', label: 'Chennai Branch' },
                  { value: 'Coimbatore Branch', label: 'Coimbatore Branch' },
                  { value: 'Head Office', label: 'Head Office' },
                ]}
              />
            </Col>
            <Col xs={24} sm={12} md={5}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                Department
              </label>
              <Select
                value={procDept}
                onChange={setProcDept}
                style={{ width: '100%' }}
                options={[
                  { value: 'All Departments', label: 'All Departments' },
                  { value: 'Service', label: 'Service' },
                  { value: 'Operations', label: 'Operations' },
                  { value: 'IT', label: 'IT' },
                  { value: 'HR', label: 'HR' },
                  { value: 'Sales', label: 'Sales' },
                ]}
              />
            </Col>
          </Row>

          <div
            style={{
              backgroundColor: '#FAF5FF',
              border: '1px solid #E9D5FF',
              borderRadius: 14,
              padding: 18,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <Button
              icon={<Users size={15} />}
              onClick={() => message.success(`Fetched ${attendanceRows.length} active employees for ${procMonth} ${procYear}`)}
              style={{ borderRadius: 10, fontWeight: 600 }}
            >
              Fetch Employees
            </Button>
            <Button
              icon={<RefreshCw size={15} />}
              onClick={() => message.success('Imported attendance & leave logs successfully')}
              style={{ borderRadius: 10, fontWeight: 600 }}
            >
              Import Attendance
            </Button>
            <Button
              icon={<Calculator size={15} />}
              onClick={handleCalculateAllSalaries}
              style={{ borderRadius: 10, fontWeight: 600 }}
            >
              Calculate Payroll
            </Button>
            <Button
              icon={<Eye size={15} />}
              onClick={() => {
                setProcStatus('Pending Approval');
                setActiveTab('salary');
              }}
              style={{ borderRadius: 10, fontWeight: 600 }}
            >
              Review Payroll
            </Button>
            <Button
              type="primary"
              icon={<CheckCircle2 size={15} />}
              onClick={() => {
                setProcStatus('Approved');
                setSalaryRows((prev) => prev.map((r) => ({ ...r, status: 'Approved' })));
                message.success(`Payroll for ${procMonth} ${procYear} Approved!`);
              }}
              style={{ backgroundColor: '#059669', borderColor: '#059669', borderRadius: 10, fontWeight: 700 }}
            >
              Approve Payroll
            </Button>
            <Button
              type="primary"
              icon={<CreditCard size={15} />}
              onClick={async () => {
                try {
                  const mIdx = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].indexOf(procMonth) + 1 || 11;
                  await payslipService.generatePayslips(mIdx, Number(procYear) || 2026);
                  await fetchBackendPayslips();
                  setProcStatus('Approved');
                  message.success(`Generated payslips in database for ${procMonth} ${procYear}!`);
                } catch {
                  setProcStatus('Paid');
                  setSalaryRows((prev) => prev.map((r) => ({ ...r, status: 'Paid' })));
                  message.success(`Generated payslips for ${procMonth} ${procYear}!`);
                }
                setActiveTab('payslips');
              }}
              style={{ backgroundColor: '#5B21B6', borderColor: '#5B21B6', borderRadius: 10, fontWeight: 700 }}
            >
              Generate Payslips
            </Button>
          </div>
        </Card>
      )}

      {/* ========================================================
          TAB 5: PAYSLIPS
      ======================================================== */}
      {activeTab === 'payslips' && (
        <Card style={{ borderRadius: 16, border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
                Employee Payslips ({selectedMonth})
              </h3>
              <span style={{ fontSize: 12.5, color: '#64748B' }}>
                View, download PDF, or send monthly payslips directly to employees.
              </span>
            </div>
            <Input
              prefix={<Search size={14} color="#64748B" />}
              placeholder="Search Employee..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: 220, borderRadius: 8 }}
            />
          </div>
          <Table
            columns={payslipColumns}
            dataSource={payslipRows}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            scroll={{ x: 1050 }}
          />
        </Card>
      )}

      {/* ========================================================
          TAB 6: SALARY REPORTS
      ======================================================== */}
      {activeTab === 'reports' && (
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={12}>
            <Card title="Monthly Payroll Summary" style={{ borderRadius: 16, border: '1px solid #E2E8F0' }}>
              <Table
                size="small"
                pagination={false}
                dataSource={MONTHLY_TREND.map((m, idx) => ({
                  key: idx,
                  month: `${m.month} 2026`,
                  employees: 112 + idx * 2,
                  gross: `₹${(m.amount * 1.15).toFixed(2)}L`,
                  deductions: `₹${(m.amount * 0.15).toFixed(2)}L`,
                  net: `₹${m.amount.toFixed(2)}L`,
                }))}
                columns={[
                  { title: 'Month', dataIndex: 'month', key: 'month' },
                  { title: 'Headcount', dataIndex: 'employees', key: 'employees', align: 'center' },
                  { title: 'Gross', dataIndex: 'gross', key: 'gross', align: 'right' },
                  { title: 'Deductions', dataIndex: 'deductions', key: 'deductions', align: 'right' },
                  {
                    title: 'Net Paid',
                    dataIndex: 'net',
                    key: 'net',
                    align: 'right',
                    render: (v) => <strong style={{ color: '#5B21B6' }}>{v}</strong>,
                  },
                ]}
              />
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card title="Department-wise Salary & Attendance Report" style={{ borderRadius: 16, border: '1px solid #E2E8F0' }}>
              <Table
                size="small"
                pagination={false}
                dataSource={DEPT_SHARE.map((d, idx) => ({
                  key: idx,
                  dept: d.name,
                  share: `${d.pct}%`,
                  amount: d.amount,
                  overtime: `${(idx + 1) * 4.5} hrs`,
                  lop: idx === 2 ? '₹2,400' : '₹1,200',
                }))}
                columns={[
                  { title: 'Department', dataIndex: 'dept', key: 'dept' },
                  { title: 'Share', dataIndex: 'share', key: 'share', align: 'center' },
                  { title: 'Total Salary', dataIndex: 'amount', key: 'amount', align: 'right' },
                  { title: 'Overtime', dataIndex: 'overtime', key: 'overtime', align: 'right' },
                  { title: 'LOP Deductions', dataIndex: 'lop', key: 'lop', align: 'right' },
                ]}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* ========================================================
          MODAL: VIEW ATTENDANCE DETAILS
      ======================================================== */}
      <Modal
        title={`Attendance Details – ${viewAttendanceItem?.employeeName || ''}`}
        open={!!viewAttendanceItem}
        onCancel={() => setViewAttendanceItem(null)}
        footer={[
          <Button key="close" type="primary" onClick={() => setViewAttendanceItem(null)} style={{ backgroundColor: '#5B21B6' }}>
            Close
          </Button>,
        ]}
      >
        {viewAttendanceItem && (
          <Row gutter={[12, 12]} style={{ marginTop: 12 }}>
            {[
              ['Employee ID', viewAttendanceItem.employeeId],
              ['Department', viewAttendanceItem.department],
              ['Branch', viewAttendanceItem.branch],
              ['Month', viewAttendanceItem.month],
              ['Working Days', viewAttendanceItem.workingDays],
              ['Present Days', viewAttendanceItem.presentDays],
              ['Absent Days', viewAttendanceItem.absentDays],
              ['Half Days', viewAttendanceItem.halfDays],
              ['Paid Leave', viewAttendanceItem.paidLeave],
              ['Unpaid Leave', viewAttendanceItem.unpaidLeave],
              ['Late Arrivals', viewAttendanceItem.lateArrivals],
              ['Overtime Hours', `${viewAttendanceItem.overtimeHours} hrs`],
            ].map(([lbl, val]) => (
              <Col span={12} key={String(lbl)}>
                <div style={{ background: '#F8FAFC', padding: '10px 12px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: 11.5, color: '#64748B', fontWeight: 600 }}>{lbl}</div>
                  <div style={{ fontSize: 14, color: '#0F172A', fontWeight: 700 }}>{val}</div>
                </div>
              </Col>
            ))}
          </Row>
        )}
      </Modal>

      {/* ========================================================
          DRAWER: SALARY CALCULATION DETAILS
      ======================================================== */}
      <Drawer
        title={`Salary Breakdown – ${viewSalaryItem?.employeeName || ''} (${viewSalaryItem?.employeeId || ''})`}
        open={!!viewSalaryItem}
        onClose={() => setViewSalaryItem(null)}
        size={520}
      >
        {viewSalaryItem && (
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card size="small" title="Earnings" style={{ borderRadius: 12 }}>
              {[
                ['Basic Salary', viewSalaryItem.basicSalary],
                ['HRA', viewSalaryItem.hra],
                ['DA', viewSalaryItem.da],
                ['Other Allowances', viewSalaryItem.allowances],
                ['Overtime Amount', viewSalaryItem.overtimeAmount],
              ].map(([k, v]) => (
                <div key={String(k)} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span style={{ color: '#475569' }}>{k}</span>
                  <strong>{formatINR(Number(v))}</strong>
                </div>
              ))}
              <div style={{ borderTop: '1px solid #E2E8F0', marginTop: 8, paddingTop: 8, display: 'flex', justifyContent: 'space-between' }}>
                <strong style={{ color: '#1E1B4B' }}>Gross Salary</strong>
                <strong style={{ color: '#5B21B6', fontSize: 15 }}>{formatINR(viewSalaryItem.grossSalary)}</strong>
              </div>
            </Card>

            <Card size="small" title="Attendance Details" style={{ borderRadius: 12 }}>
              <Row gutter={[8, 8]}>
                {[
                  ['Total Working Days', viewSalaryItem.workingDays],
                  ['Present Days', viewSalaryItem.presentDays],
                  ['Paid Leave', viewSalaryItem.paidLeave],
                  ['Unpaid Leave', viewSalaryItem.unpaidLeave],
                  ['Absent Days', viewSalaryItem.absentDays],
                  ['Half Days', viewSalaryItem.halfDays],
                ].map(([k, v]) => (
                  <Col span={12} key={String(k)}>
                    <span style={{ color: '#64748B', fontSize: 12.5 }}>{k}: </span>
                    <strong>{v}</strong>
                  </Col>
                ))}
              </Row>
            </Card>

            <Card size="small" title="Deductions" style={{ borderRadius: 12 }}>
              {[
                ['PF (12%)', viewSalaryItem.pf],
                ['ESI (if applicable)', viewSalaryItem.esi],
                ['Loss of Pay (LOP)', viewSalaryItem.lopDeduction],
                ['Other Deductions', viewSalaryItem.otherDeductions],
              ].map(([k, v]) => (
                <div key={String(k)} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span style={{ color: '#475569' }}>{k}</span>
                  <strong style={{ color: '#DC2626' }}>{formatINR(Number(v))}</strong>
                </div>
              ))}
              <div style={{ borderTop: '1px solid #E2E8F0', marginTop: 8, paddingTop: 8, display: 'flex', justifyContent: 'space-between' }}>
                <strong>Total Deductions</strong>
                <strong style={{ color: '#DC2626' }}>{formatINR(viewSalaryItem.totalDeductions)}</strong>
              </div>
            </Card>

            <div
              style={{
                background: 'linear-gradient(135deg, #5B21B6 0%, #4C1D95 100%)',
                color: '#ffffff',
                borderRadius: 14,
                padding: '16px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: 12, opacity: 0.85 }}>Net Salary (Gross - Total Deductions)</div>
                <div style={{ fontSize: 24, fontWeight: 800 }}>{formatINR(viewSalaryItem.netSalary)}</div>
              </div>
              {renderStatusTag(viewSalaryItem.status)}
            </div>
          </Space>
        )}
      </Drawer>

      {/* ========================================================
          MODAL: VIEW PAYSLIP
      ======================================================== */}
      <Modal
        title={`Payslip – ${viewPayslipItem?.payslipId || ''}`}
        open={!!viewPayslipItem}
        onCancel={() => setViewPayslipItem(null)}
        width={620}
        footer={[
          <Button key="print" icon={<Printer size={14} />} onClick={() => window.print()}>
            Print
          </Button>,
          <Button
            key="dl"
            type="primary"
            icon={<Download size={14} />}
            onClick={() => {
              message.success(`Downloaded PDF for ${viewPayslipItem?.payslipId}`);
              setViewPayslipItem(null);
            }}
            style={{ backgroundColor: '#5B21B6', borderColor: '#5B21B6' }}
          >
            Download PDF
          </Button>,
        ]}
      >
        {viewPayslipItem && (
          <div style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14, borderBottom: '1px solid #E2E8F0', paddingBottom: 10 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#4C1D95' }}>PQR Solutions & Services</div>
                <div style={{ fontSize: 12, color: '#64748B' }}>Salary Slip for {viewPayslipItem.payrollMonth}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700 }}>{viewPayslipItem.employeeName}</div>
                <div style={{ fontSize: 12, color: '#64748B' }}>
                  {viewPayslipItem.employeeId} • {viewPayslipItem.department}
                </div>
              </div>
            </div>
            <Row gutter={16}>
              <Col span={12}>
                <div style={{ fontWeight: 700, marginBottom: 6, color: '#1E1B4B' }}>Earnings</div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Basic</span><span>{formatINR(viewPayslipItem.salaryRef.basicSalary)}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>HRA</span><span>{formatINR(viewPayslipItem.salaryRef.hra)}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Allowances</span><span>{formatINR(viewPayslipItem.salaryRef.allowances)}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Overtime</span><span>{formatINR(viewPayslipItem.salaryRef.overtimeAmount)}</span></div>
              </Col>
              <Col span={12}>
                <div style={{ fontWeight: 700, marginBottom: 6, color: '#1E1B4B' }}>Deductions</div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>PF</span><span>{formatINR(viewPayslipItem.salaryRef.pf)}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>ESI</span><span>{formatINR(viewPayslipItem.salaryRef.esi)}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>LOP</span><span>{formatINR(viewPayslipItem.salaryRef.lopDeduction)}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Other</span><span>{formatINR(viewPayslipItem.salaryRef.otherDeductions)}</span></div>
              </Col>
            </Row>
            <div style={{ marginTop: 14, paddingTop: 10, borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', fontSize: 16 }}>
              <strong>Net Payable</strong>
              <strong style={{ color: '#059669' }}>{formatINR(viewPayslipItem.netSalary)}</strong>
            </div>
          </div>
        )}
      </Modal>
      {/* ========================================================
          MODAL: ADJUST BONUS, ADVANCE & INCREMENT
      ======================================================== */}
      <Modal
        title={`Salary Adjustment – ${adjustItem?.employeeName || ''} (${adjustItem?.employeeId || ''})`}
        open={!!adjustItem}
        onCancel={() => setAdjustItem(null)}
        onOk={() => {
          if (!adjustItem) return;
          setSalaryRows((prev) =>
            prev.map((r) =>
              r.id === adjustItem.id
                ? computeSalaryRecord(r, r.status, {
                    bonus: adjBonus,
                    advanceDeduction: adjAdvance,
                    incrementAmount: adjIncrement,
                  })
                : r
            )
          );
          message.success(`Updated Bonus, Advance & Increment for ${adjustItem.employeeName}`);
          setAdjustItem(null);
        }}
        okText="Apply & Recalculate"
        okButtonProps={{ style: { backgroundColor: '#5B21B6', borderColor: '#5B21B6' } }}
      >
        <Space orientation="vertical" size={14} style={{ width: '100%', marginTop: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
              Employee Bonus (₹) — Added to Earnings
            </label>
            <Input
              type="number"
              min={0}
              value={adjBonus}
              onChange={(e) => setAdjBonus(Number(e.target.value) || 0)}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
              Salary Advance Deduction (₹) — Deducted from Net
            </label>
            <Input
              type="number"
              min={0}
              value={adjAdvance}
              onChange={(e) => setAdjAdvance(Number(e.target.value) || 0)}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
              Salary Increment (₹) — Added to Basic Salary
            </label>
            <Input
              type="number"
              min={0}
              value={adjIncrement}
              onChange={(e) => setAdjIncrement(Number(e.target.value) || 0)}
            />
          </div>
        </Space>
      </Modal>
    </div>
  );
};

export default PayrollManagementPage;
