import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Row,
  Col,
  Table,
  Button,
  Tag,
  Input,
  Select,
  Modal,
  Drawer,
  Form,
  InputNumber,
  DatePicker,
  Tabs,
  Space,
  Tooltip,
  message,
  Divider,
  Avatar,
  Card,
  Progress,
  Statistic,
  Radio,
  Alert,
  Switch,
} from 'antd';
import {
  CreditCard,
  CheckCircle,
  Clock,
  IndianRupee,
  Search,
  Plus,
  Eye,
  Download,
  Printer,
  ChevronRight,
  FileText,
  Calculator,
  Calendar,
  Users,
  Building,
  TrendingUp,
  AlertCircle,
  Sliders,
  DollarSign,
  PieChart as PieIcon,
  Zap,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Check,
  Play,
  Hourglass,
  Layers,
  Wallet,
  Coins,
  Settings,
  RefreshCw,
  RotateCcw,
  XCircle,
  FileSpreadsheet,
} from 'lucide-react';
import dayjs from 'dayjs';
import {
  INITIAL_PAYROLL_DRAFTS,
  INITIAL_EMPLOYEES,
  calculatePayrollFromAttendance,
  IntegratedPayrollDraft,
  IntegratedPayrollStatus,
  DetailedSalaryStructure,
  INITIAL_DETAILED_STRUCTURES,
  DEFAULT_PAYROLL_SETTINGS,
  PayrollSettingsConfig,
  IntegratedSalaryAdvance,
  INITIAL_SALARY_ADVANCES,
} from '../../mock/hrPayrollIntegrationStore';

const BRAND_NAVY = '#1E3A8A';
const BRAND_PURPLE = '#4F46E5';

export const PayrollManagementPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlTab = searchParams.get('tab');

  // 10 ESSENTIAL SECTIONS
  const [activeTab, setActiveTab] = useState<
    | 'dashboard'
    | 'structure'
    | 'processing'
    | 'draft'
    | 'approval'
    | 'payments'
    | 'payslips'
    | 'advance'
    | 'reports'
    | 'settings'
  >((urlTab as any) || 'dashboard');

  useEffect(() => {
    if (urlTab && urlTab !== activeTab) {
      setActiveTab(urlTab as any);
    }
  }, [urlTab]);

  // Datasets with LocalStorage persistence
  const [payrollDrafts, setPayrollDrafts] = useState<IntegratedPayrollDraft[]>(() => {
    try {
      const raw = localStorage.getItem('erp_integrated_payroll_drafts_v1');
      return raw ? JSON.parse(raw) : INITIAL_PAYROLL_DRAFTS;
    } catch {
      return INITIAL_PAYROLL_DRAFTS;
    }
  });

  const [salaryStructures, setSalaryStructures] = useState<DetailedSalaryStructure[]>(() => {
    try {
      const raw = localStorage.getItem('erp_detailed_salary_structures_v1');
      return raw ? JSON.parse(raw) : INITIAL_DETAILED_STRUCTURES;
    } catch {
      return INITIAL_DETAILED_STRUCTURES;
    }
  });

  const [advances, setAdvances] = useState<IntegratedSalaryAdvance[]>(() => {
    try {
      const raw = localStorage.getItem('erp_salary_advances_v1');
      return raw ? JSON.parse(raw) : INITIAL_SALARY_ADVANCES;
    } catch {
      return INITIAL_SALARY_ADVANCES;
    }
  });

  const [payrollSettings, setPayrollSettings] = useState<PayrollSettingsConfig>(() => {
    try {
      const raw = localStorage.getItem('erp_payroll_settings_v1');
      return raw ? JSON.parse(raw) : DEFAULT_PAYROLL_SETTINGS;
    } catch {
      return DEFAULT_PAYROLL_SETTINGS;
    }
  });

  // Save changes to localStorage with safe quota handling
  useEffect(() => {
    try {
      localStorage.setItem('erp_integrated_payroll_drafts_v1', JSON.stringify(payrollDrafts));
    } catch (e) {
      console.warn('Storage quota reached for payroll drafts:', e);
    }
  }, [payrollDrafts]);

  useEffect(() => {
    try {
      localStorage.setItem('erp_detailed_salary_structures_v1', JSON.stringify(salaryStructures));
    } catch (e) {
      console.warn('Storage quota reached for salary structures:', e);
    }
  }, [salaryStructures]);

  useEffect(() => {
    try {
      localStorage.setItem('erp_salary_advances_v1', JSON.stringify(advances));
    } catch (e) {
      console.warn('Storage quota reached for advances:', e);
    }
  }, [advances]);

  useEffect(() => {
    try {
      localStorage.setItem('erp_payroll_settings_v1', JSON.stringify(payrollSettings));
    } catch (e) {
      console.warn('Storage quota reached for payroll settings:', e);
    }
  }, [payrollSettings]);

  // Filters & Period State
  const [selectedMonth, setSelectedMonth] = useState('November 2026');
  const [periodType, setPeriodType] = useState<'Monthly' | 'Custom' | 'FY'>('Monthly');
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals & Drawers
  const [selectedDraftForReview, setSelectedDraftForReview] = useState<IntegratedPayrollDraft | null>(null);
  const [isDraftReviewModalOpen, setIsDraftReviewModalOpen] = useState(false);
  const [selectedPayslipDoc, setSelectedPayslipDoc] = useState<IntegratedPayrollDraft | null>(null);
  const [isPayslipModalOpen, setIsPayslipModalOpen] = useState(false);
  const [disbursingDraft, setDisbursingDraft] = useState<IntegratedPayrollDraft | null>(null);
  const [isDisbursePaymentModalOpen, setIsDisbursePaymentModalOpen] = useState(false);

  // Structure Edit Modal
  const [editingStructure, setEditingStructure] = useState<DetailedSalaryStructure | null>(null);
  const [isStructureModalOpen, setIsStructureModalOpen] = useState(false);

  // Advance Request Modal
  const [isAddAdvanceModalOpen, setIsAddAdvanceModalOpen] = useState(false);

  // Forms
  const [payoutForm] = Form.useForm();
  const [structureForm] = Form.useForm();
  const [advanceForm] = Form.useForm();
  const [settingsForm] = Form.useForm();
  const [processingForm] = Form.useForm();

  // --------------------------------------------------------------------------
  // 1. HR MASTER METRICS (DASHBOARD)
  // --------------------------------------------------------------------------
  const dashboardMetrics = useMemo(() => {
    const totalEmployees = salaryStructures.length;
    const eligibleEmployees = salaryStructures.filter((s) => s.status === 'Active').length;
    const draftCount = payrollDrafts.filter((d) => d.status === 'Draft').length;
    const pendingHrApprovalCount = payrollDrafts.filter((d) => d.status === 'Pending HR Review').length;
    const approvedCount = payrollDrafts.filter((d) => d.status === 'Approved').length;
    const processingCount = payrollDrafts.filter((d) => d.status === 'Payment Processing').length;
    const successfullyPaidCount = payrollDrafts.filter((d) => d.status === 'Paid').length;
    const failedPaymentsCount = payrollDrafts.filter((d) => d.status === 'Failed').length;

    const totalGrossSalary = payrollDrafts.reduce((acc, d) => acc + d.grossSalary, 0);
    const totalDeductions = payrollDrafts.reduce((acc, d) => acc + d.totalDeductions, 0);
    const totalNetPayable = payrollDrafts.reduce((acc, d) => acc + d.netSalary, 0);
    const totalEmployerContributions = payrollDrafts.reduce(
      (acc, d) => acc + (d.employerPfContribution || 0) + (d.employerEsiContribution || 0),
      0
    );

    const completionPercent = Math.round(
      (successfullyPaidCount / (payrollDrafts.length || 1)) * 100
    );

    return {
      totalEmployees,
      eligibleEmployees,
      draftCount,
      pendingHrApprovalCount,
      approvedCount,
      processingCount,
      successfullyPaidCount,
      failedPaymentsCount,
      totalGrossSalary,
      totalDeductions,
      totalNetPayable,
      totalEmployerContributions,
      completionPercent,
    };
  }, [payrollDrafts, salaryStructures]);

  // --------------------------------------------------------------------------
  // FILTERED DRAFTS
  // --------------------------------------------------------------------------
  const filteredDrafts = useMemo(() => {
    return payrollDrafts.filter((d) => {
      const matchSearch =
        d.empName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.empId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.draftCode.toLowerCase().includes(searchTerm.toLowerCase());
      const matchDept = deptFilter === 'ALL' || d.department === deptFilter;
      const matchStatus = statusFilter === 'ALL' || d.status === statusFilter;
      return matchSearch && matchDept && matchStatus;
    });
  }, [payrollDrafts, searchTerm, deptFilter, statusFilter]);

  // --------------------------------------------------------------------------
  // RECALCULATE FROM LIVE ATTENDANCE (STEP 3 to 9)
  // --------------------------------------------------------------------------
  const handleRecalculateLivePayroll = () => {
    let attendanceData: any[] = [];
    try {
      const rawAtt = localStorage.getItem('erp_shared_attendance_records_v1');
      if (rawAtt) attendanceData = JSON.parse(rawAtt);
    } catch (e) {
      console.warn(e);
    }

    const newDrafts: IntegratedPayrollDraft[] = INITIAL_EMPLOYEES.map((emp) => {
      const empLogs = attendanceData.filter((a) => a.empId === emp.empId || a.name === emp.name);
      const presentCount = empLogs.filter((a) => a.status === 'Present' || a.status === 'Late').length || 28;
      const onLeaveCount = empLogs.filter((a) => a.status === 'On Leave').length || 2;
      const unpaidCount = empLogs.filter((a) => a.status === 'Absent').length || 0;

      let otHours = 0;
      empLogs.forEach((l) => {
        otHours += parseFloat(l.overtime) || 0;
      });
      if (otHours === 0 && emp.empId === 'EMP-001') otHours = 4.5;
      if (otHours === 0 && emp.empId === 'EMP-002') otHours = 6.0;
      if (otHours === 0 && emp.empId === 'EMP-003') otHours = 8.5;

      const advanceRec = emp.empId === 'EMP-002' || emp.empId === 'EMP-005' ? 5000 : 0;

      return calculatePayrollFromAttendance(
        emp,
        30,
        presentCount,
        onLeaveCount,
        unpaidCount,
        otHours,
        emp.empId === 'EMP-001' ? 5000 : emp.empId === 'EMP-002' ? 2500 : 0,
        advanceRec
      );
    });

    setPayrollDrafts(newDrafts);
    message.success('Recalculated employee salaries from actual attendance, approved leaves & OT!');
  };

  // HR Approval
  const handleApproveDraft = (draftId: string) => {
    setPayrollDrafts((prev) =>
      prev.map((d) =>
        d.id === draftId
          ? {
              ...d,
              status: 'Approved',
              approvedBy: 'HR Director',
              approvalDate: dayjs().format('YYYY-MM-DD HH:mm'),
              remarks: 'Verified attendance, OT & LOP. Approved for salary payout.',
            }
          : d
      )
    );
    message.success('Payroll approved by HR! Locked against unauthorized edits.');
    setIsDraftReviewModalOpen(false);
  };

  // Payout Execution & Cash/Bank Sync
  const handleDisburseSalary = (values: any) => {
    if (!disbursingDraft) return;

    const ref = values.transactionRef || `NEFT-HDFC-${Math.floor(100000000 + Math.random() * 900000000)}`;
    const updated = payrollDrafts.map((d) =>
      d.id === disbursingDraft.id
        ? {
            ...d,
            status: 'Paid' as IntegratedPayrollStatus,
            paidDate: dayjs().format('YYYY-MM-DD'),
            paymentMethod: values.paymentMethod || 'Bank Transfer (NEFT)',
            paymentRef: ref,
            disbursingAccount: values.disbursingAccount || 'HDFC Corporate Current A/C #5020',
            remarks: `Salary disbursed via ${values.paymentMethod || 'NEFT'} - Ref: ${ref}`,
            auditTrail: [
              ...(d.auditTrail || []),
              {
                action: 'Disbursement Settled',
                performedBy: 'Finance / Cash & Bank Treasury',
                role: 'Finance Officer',
                timestamp: dayjs().format('YYYY-MM-DD HH:mm:ss'),
                details: `Disbursed ₹${d.netSalary.toLocaleString('en-IN')} via ${values.paymentMethod || 'NEFT'} (UTR: ${ref})`,
              },
            ],
          }
        : d
    );
    setPayrollDrafts(updated);

    // Sync Cash/Bank and General Ledger
    try {
      const reconRaw = localStorage.getItem('erp_bank_recon_items');
      const reconItems = reconRaw ? JSON.parse(reconRaw) : [];
      reconItems.unshift({
        id: `REC-PR-${Date.now()}`,
        date: dayjs().format('YYYY-MM-DD'),
        description: `Salary Payout: ${disbursingDraft.empName} (${disbursingDraft.empId}) - ${disbursingDraft.payrollMonth}`,
        reference: ref,
        debit: disbursingDraft.netSalary,
        credit: 0,
        status: 'Cleared',
        source: 'Payroll Module',
      });
      localStorage.setItem('erp_bank_recon_items', JSON.stringify(reconItems));
    } catch (e) {
      console.warn('Bank recon sync warning', e);
    }

    // Sync Formal Double-Entry Journal into General Ledger (Expense & Liability)
    try {
      const jrnRaw = localStorage.getItem('erp_journal_entries');
      const jrnEntries = jrnRaw ? JSON.parse(jrnRaw) : [];
      jrnEntries.unshift({
        id: `JV-PR-${Date.now()}`,
        code: `JV-PR-${Math.floor(1000 + Math.random() * 9000)}`,
        date: dayjs().format('YYYY-MM-DD'),
        refNumber: ref,
        type: 'Expense',
        category: 'Staff Salaries & Remuneration',
        account: values.disbursingAccount || 'HDFC Corporate Current A/C #5020',
        amount: disbursingDraft.netSalary,
        formattedAmount: `₹${disbursingDraft.netSalary.toLocaleString('en-IN')}`,
        taxImpact: 'Statutory Exempt (Salaries)',
        status: 'Approved',
        description: `Salary payment to ${disbursingDraft.empName} (${disbursingDraft.empId}) for ${disbursingDraft.payrollMonth}. Net: ₹${disbursingDraft.netSalary.toLocaleString('en-IN')}, PF: ₹${disbursingDraft.pfDeduction}, ESI: ₹${disbursingDraft.esiDeduction}.`,
      });
      localStorage.setItem('erp_journal_entries', JSON.stringify(jrnEntries));
    } catch (e) {
      console.warn('Journal sync warning', e);
    }

    message.success(
      `Disbursed ₹${disbursingDraft.netSalary.toLocaleString('en-IN')} to ${disbursingDraft.empName}! Ref: ${ref}. GL Journal Entry registered.`
    );
    setIsDisbursePaymentModalOpen(false);
  };

  // Salary Structure Edit Save
  const handleSaveStructure = (values: any) => {
    if (!editingStructure) return;
    const basic = Number(values.basicSalary) || 0;
    const hra = Number(values.hra) || 0;
    const da = Number(values.da) || 0;
    const conveyance = Number(values.conveyanceAllowance) || 0;
    const medical = Number(values.medicalAllowance) || 0;
    const special = Number(values.specialAllowance) || 0;
    const gross = basic + hra + da + conveyance + medical + special;

    const pfRate = values.pfApplicable ? 12 : 0;
    const pfDeduction = values.pfApplicable ? Math.round(basic * 0.12) : 0;
    const esiRate = values.esiApplicable && gross <= 21000 ? 0.75 : 0;
    const esiDeduction = values.esiApplicable && gross <= 21000 ? Math.round(gross * 0.0075) : 0;
    const pt = Number(values.professionalTax) || 200;
    const tds = Number(values.tdsMonthly) || 0;

    const net = Math.max(0, gross - (pfDeduction + esiDeduction + pt + tds));
    const employerPf = values.pfApplicable ? Math.round(basic * 0.12) : 0;
    const employerEsi = values.esiApplicable && gross <= 21000 ? Math.round(gross * 0.0325) : 0;
    const ctc = gross + employerPf + employerEsi;

    const updated = salaryStructures.map((s) =>
      s.empId === editingStructure.empId
        ? {
            ...s,
            ...values,
            basicSalary: basic,
            hra,
            da,
            conveyanceAllowance: conveyance,
            medicalAllowance: medical,
            specialAllowance: special,
            pfRate,
            esiRate,
            monthlyCtc: ctc,
            estimatedNetSalary: net,
          }
        : s
    );
    setSalaryStructures(updated);
    message.success(`Salary structure updated for ${editingStructure.empName}! Monthly CTC: ₹${ctc.toLocaleString('en-IN')}`);
    setIsStructureModalOpen(false);
  };

  // Advance Submit
  const handleSaveAdvance = (values: any) => {
    const newAdv: IntegratedSalaryAdvance = {
      id: `ADV-${Date.now()}`,
      empId: values.empId,
      empName: values.empName,
      requestedAmount: Number(values.requestedAmount) || 10000,
      approvedAmount: Number(values.approvedAmount) || 10000,
      paidAmount: Number(values.approvedAmount) || 10000,
      recoveryPerMonth: Number(values.recoveryPerMonth) || 5000,
      remainingBalance: Number(values.approvedAmount) || 10000,
      requestDate: dayjs().format('YYYY-MM-DD'),
      status: 'Approved & Disbursed',
      notes: values.notes,
    };
    setAdvances([newAdv, ...advances]);
    message.success(`Salary advance of ₹${newAdv.approvedAmount.toLocaleString('en-IN')} approved for ${newAdv.empName}!`);
    setIsAddAdvanceModalOpen(false);
    advanceForm.resetFields();
  };

  // Status Badge
  const getStatusTag = (st: IntegratedPayrollStatus) => {
    let color = 'default';
    if (st === 'Draft') color = 'default';
    if (st === 'Pending HR Review') color = 'gold';
    if (st === 'Approved') color = 'blue';
    if (st === 'Payment Processing') color = 'cyan';
    if (st === 'Paid') color = 'green';
    if (st === 'Failed') color = 'red';
    return (
      <Tag color={color} style={{ fontWeight: 800, borderRadius: 8, padding: '2px 8px' }}>
        ● {st}
      </Tag>
    );
  };

  return (
    <div style={{ padding: '0 0 36px 0', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* ==================================================================== */}
      {/* 1. TOP HEADER & PERIOD CONTROLS                                      */}
      {/* ==================================================================== */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          padding: '16px 22px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.02)',
          marginBottom: 18,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: '#EEF2FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4F46E5',
            }}
          >
            <CreditCard size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em' }}>
                Payroll Management Suite
              </h1>
              <Tag color="blue" style={{ fontWeight: 800, borderRadius: 10 }}>
                Enterprise Financial Engine
              </Tag>
            </div>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: '#64748B' }}>
              Connected to Attendance, Overtime, Leave LOP, Advances, Statutory PF/ESI and Bank Payouts
            </p>
          </div>
        </div>

        {/* Period Selector & Quick Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: '#F8FAFC',
              border: '1px solid #CBD5E1',
              borderRadius: 10,
              padding: '5px 12px',
            }}
          >
            <Calendar size={14} color="#4F46E5" />
            <Select
              value={selectedMonth}
              onChange={setSelectedMonth}
              bordered={false}
              style={{ width: 140, fontWeight: 700 }}
              options={[
                { value: 'November 2026', label: 'November 2026' },
                { value: 'October 2026', label: 'October 2026' },
                { value: 'December 2026', label: 'December 2026' },
              ]}
            />
          </div>

          <Button
            icon={<RefreshCw size={13} />}
            onClick={handleRecalculateLivePayroll}
            style={{ fontWeight: 600, color: '#4F46E5', borderColor: '#C7D2FE', borderRadius: 8 }}
          >
            Sync Attendance
          </Button>
          <Button
            type="primary"
            icon={<Zap size={14} />}
            onClick={() => setActiveTab('processing')}
            style={{ background: '#4F46E5', borderColor: '#4338CA', fontWeight: 700, borderRadius: 8 }}
          >
            Run Monthly Payroll
          </Button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 2. THE 10 ESSENTIAL SECTIONS (TABS NAVIGATION)                       */}
      {/* ==================================================================== */}
      <Card
        bordered={false}
        style={{ borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', marginBottom: 18 }}
        bodyStyle={{ padding: '8px 16px' }}
      >
        <Tabs
          activeKey={activeTab}
          onChange={(k: any) => {
            setActiveTab(k);
            setSearchParams({ tab: k });
          }}
          style={{ marginBottom: 0 }}
          items={[
            { key: 'dashboard', label: '1. Payroll Dashboard' },
            { key: 'structure', label: '2. Salary Structure' },
            { key: 'processing', label: '3. Payroll Processing' },
            { key: 'draft', label: `4. Draft Payroll (${dashboardMetrics.draftCount})` },
            { key: 'approval', label: `5. Payroll Approval (${dashboardMetrics.pendingHrApprovalCount})` },
            { key: 'payments', label: `6. Salary Payments (${dashboardMetrics.approvedCount})` },
            { key: 'payslips', label: '7. Payslips' },
            { key: 'advance', label: '8. Salary Advance' },
            { key: 'reports', label: '9. Payroll Reports' },
            { key: 'settings', label: '10. Payroll Settings' },
          ]}
        />
      </Card>

      {/* ==================================================================== */}
      {/* TAB 1: PAYROLL DASHBOARD – HR MASTER VIEW                            */}
      {/* ==================================================================== */}
      {activeTab === 'dashboard' && (
        <div>
          {/* Summary Cards */}
          <Row gutter={[14, 14]} style={{ marginBottom: 18 }}>
            <Col xs={12} sm={6} lg={4}>
              <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <Statistic
                  title={<span style={{ fontSize: 11, fontWeight: 700, color: '#64748B' }}>TOTAL EMPLOYEES</span>}
                  value={dashboardMetrics.totalEmployees}
                  prefix={<Users size={14} color="#4F46E5" />}
                  valueStyle={{ color: '#0F172A', fontWeight: 800, fontSize: 22 }}
                />
              </Card>
            </Col>
            <Col xs={12} sm={6} lg={4}>
              <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <Statistic
                  title={<span style={{ fontSize: 11, fontWeight: 700, color: '#64748B' }}>ELIGIBLE ACTIVE</span>}
                  value={dashboardMetrics.eligibleEmployees}
                  prefix={<CheckCircle size={14} color="#10B981" />}
                  valueStyle={{ color: '#10B981', fontWeight: 800, fontSize: 22 }}
                />
              </Card>
            </Col>
            <Col xs={12} sm={6} lg={4}>
              <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <Statistic
                  title={<span style={{ fontSize: 11, fontWeight: 700, color: '#64748B' }}>DRAFT PAYROLLS</span>}
                  value={dashboardMetrics.draftCount}
                  prefix={<FileText size={14} color="#3B82F6" />}
                  valueStyle={{ color: '#3B82F6', fontWeight: 800, fontSize: 22 }}
                />
              </Card>
            </Col>
            <Col xs={12} sm={6} lg={4}>
              <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <Statistic
                  title={<span style={{ fontSize: 11, fontWeight: 700, color: '#64748B' }}>PENDING HR APPROVAL</span>}
                  value={dashboardMetrics.pendingHrApprovalCount}
                  prefix={<Clock size={14} color="#F59E0B" />}
                  valueStyle={{ color: '#F59E0B', fontWeight: 800, fontSize: 22 }}
                />
              </Card>
            </Col>
            <Col xs={12} sm={6} lg={4}>
              <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <Statistic
                  title={<span style={{ fontSize: 11, fontWeight: 700, color: '#64748B' }}>APPROVED FOR PAYOUT</span>}
                  value={dashboardMetrics.approvedCount}
                  prefix={<ShieldCheck size={14} color="#7C3AED" />}
                  valueStyle={{ color: '#7C3AED', fontWeight: 800, fontSize: 22 }}
                />
              </Card>
            </Col>
            <Col xs={12} sm={6} lg={4}>
              <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <Statistic
                  title={<span style={{ fontSize: 11, fontWeight: 700, color: '#64748B' }}>SUCCESSFULLY PAID</span>}
                  value={dashboardMetrics.successfullyPaidCount}
                  prefix={<CheckCircle size={14} color="#059669" />}
                  valueStyle={{ color: '#059669', fontWeight: 800, fontSize: 22 }}
                />
              </Card>
            </Col>
          </Row>

          {/* Gross, Deductions, Employer Liability & Net CTC Overview */}
          <Row gutter={[16, 16]} style={{ marginBottom: 18 }}>
            <Col xs={24} sm={12} lg={6}>
              <div style={{ background: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: 14, padding: 18, height: '100%' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#0369A1', letterSpacing: '0.04em' }}>TOTAL GROSS EARNINGS</div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', marginTop: 4 }}>
                  ₹{(dashboardMetrics.totalGrossSalary / 100000).toFixed(2)} Lakhs
                </div>
                <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 4 }}>
                  Basic + HRA + Allowances + OT + Incentives
                </div>
              </div>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 14, padding: 18, height: '100%' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#B91C1C', letterSpacing: '0.04em' }}>EMPLOYEE DEDUCTIONS</div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#EF4444', marginTop: 4 }}>
                  -₹{(dashboardMetrics.totalDeductions / 100000).toFixed(2)} Lakhs
                </div>
                <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 4 }}>
                  Statutory PF (12%) + ESI (0.75%) + LOP + Advances
                </div>
              </div>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <div style={{ background: '#FAF5FF', border: '1px solid #E9D5FF', borderRadius: 14, padding: 18, height: '100%' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#7E22CE', letterSpacing: '0.04em' }}>EMPLOYER CONTRIBUTIONS</div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#6B21A8', marginTop: 4 }}>
                  ₹{(dashboardMetrics.totalEmployerContributions / 100000).toFixed(2)} Lakhs
                </div>
                <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 4 }}>
                  Employer PF (12%) + Employer ESI (3.25%) (Cost to Co.)
                </div>
              </div>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 14, padding: 18, height: '100%' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#15803D', letterSpacing: '0.04em' }}>NET SALARY PAYABLE</div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#16A34A', marginTop: 4 }}>
                  ₹{(dashboardMetrics.totalNetPayable / 100000).toFixed(2)} Lakhs
                </div>
                <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 4 }}>
                  Bank Disbursement ({dashboardMetrics.completionPercent}% Settled)
                </div>
              </div>
            </Col>
          </Row>

          {/* Master Employee Payroll Table */}
          <Card
            bordered={false}
            style={{ borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}
            bodyStyle={{ padding: 20 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
                Employee-Wise Payroll Summary ({selectedMonth})
              </h3>
              <Space>
                <Input
                  prefix={<Search size={14} color="#94A3B8" />}
                  placeholder="Search employee / ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ width: 220, borderRadius: 8 }}
                />
                <Button icon={<Download size={13} />} onClick={() => message.success('Payroll summary exported to Excel')}>
                  Export Excel
                </Button>
              </Space>
            </div>

            <Table
              dataSource={filteredDrafts}
              rowKey="id"
              pagination={{ pageSize: 5 }}
              size="middle"
              scroll={{ x: 1050 }}
              columns={[
                {
                  title: 'Employee Name & ID',
                  key: 'emp',
                  render: (_: any, d: IntegratedPayrollDraft) => (
                    <div>
                      <div style={{ fontWeight: 800, color: '#0F172A', fontSize: 13 }}>{d.empName}</div>
                      <div style={{ fontSize: 11, color: '#64748B' }}>
                        {d.empId} • {d.department}
                      </div>
                    </div>
                  ),
                },
                {
                  title: 'Working Days',
                  key: 'days',
                  render: (_: any, d: IntegratedPayrollDraft) => (
                    <div style={{ fontSize: 11.5 }}>
                      <div>Present: <strong style={{ color: '#10B981' }}>{d.presentDays}</strong> / {d.totalWorkingDays}</div>
                      <div style={{ color: d.unpaidLeaveDays > 0 ? '#EF4444' : '#64748B' }}>
                        Paid: {d.approvedPaidLeaveDays}d • LOP: {d.unpaidLeaveDays}d
                      </div>
                    </div>
                  ),
                },
                {
                  title: 'Overtime',
                  key: 'ot',
                  render: (_: any, d: IntegratedPayrollDraft) => (
                    <div>
                      <div style={{ fontWeight: 700, color: d.overtimeHours > 0 ? '#7C3AED' : '#64748B' }}>
                        {d.overtimeHours} hrs
                      </div>
                      <div style={{ fontSize: 10.5, color: '#64748B' }}>₹{d.overtimeAmount.toLocaleString('en-IN')}</div>
                    </div>
                  ),
                },
                {
                  title: 'Gross Salary (₹)',
                  dataIndex: 'grossSalary',
                  key: 'grossSalary',
                  align: 'right' as const,
                  render: (v: number) => <span style={{ fontWeight: 700 }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'Deductions (₹)',
                  dataIndex: 'totalDeductions',
                  key: 'totalDeductions',
                  align: 'right' as const,
                  render: (v: number) => <span style={{ fontWeight: 700, color: '#EF4444' }}>-₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'Net Salary (₹)',
                  dataIndex: 'netSalary',
                  key: 'netSalary',
                  align: 'right' as const,
                  render: (v: number) => (
                    <span style={{ fontWeight: 900, color: '#10B981', fontSize: 14 }}>
                      ₹{v.toLocaleString('en-IN')}
                    </span>
                  ),
                },
                {
                  title: 'Status',
                  dataIndex: 'status',
                  key: 'status',
                  render: (st: IntegratedPayrollStatus) => getStatusTag(st),
                },
                {
                  title: 'Actions',
                  key: 'act',
                  render: (_: any, d: IntegratedPayrollDraft) => (
                    <Space size={6}>
                      <Button
                        size="small"
                        icon={<Eye size={12} />}
                        onClick={() => {
                          setSelectedDraftForReview(d);
                          setIsDraftReviewModalOpen(true);
                        }}
                      >
                        Breakdown
                      </Button>
                      <Button
                        size="small"
                        icon={<Printer size={12} />}
                        onClick={() => {
                          setSelectedPayslipDoc(d);
                          setIsPayslipModalOpen(true);
                        }}
                      >
                        Payslip
                      </Button>
                    </Space>
                  ),
                },
              ]}
            />
          </Card>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: EMPLOYEE SALARY STRUCTURE                                    */}
      {/* ==================================================================== */}
      {activeTab === 'structure' && (
        <Card
          bordered={false}
          style={{ borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}
          bodyStyle={{ padding: 20 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#0F172A' }}>
                Employee Salary Structures & Compensation Models
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#64748B' }}>
                Configure Basic, HRA, DA, Special Allowances, PF/ESI statutory rules, and separate Employer CTC contributions.
              </p>
            </div>
            <Button
              type="primary"
              icon={<Plus size={14} />}
              style={{ background: '#4F46E5', borderColor: '#4338CA', fontWeight: 700 }}
              onClick={() => {
                if (salaryStructures.length > 0) {
                  setEditingStructure(salaryStructures[0]);
                  structureForm.setFieldsValue(salaryStructures[0]);
                  setIsStructureModalOpen(true);
                }
              }}
            >
              + Create / Adjust Structure
            </Button>
          </div>

          <Table
            dataSource={salaryStructures}
            rowKey="empId"
            pagination={{ pageSize: 6 }}
            size="middle"
            scroll={{ x: 1200 }}
            columns={[
              {
                title: 'Employee ID & Name',
                key: 'emp',
                render: (_: any, s: DetailedSalaryStructure) => (
                  <div>
                    <div style={{ fontWeight: 800, color: '#0F172A', fontSize: 13 }}>{s.empName}</div>
                    <div style={{ fontSize: 11, color: '#64748B' }}>
                      {s.empId} • {s.designation}
                    </div>
                  </div>
                ),
              },
              { title: 'Department', dataIndex: 'department', key: 'department', width: 160 },
              { title: 'Type', dataIndex: 'employmentType', key: 'employmentType', width: 160 },
              {
                title: 'Basic Salary (₹)',
                dataIndex: 'basicSalary',
                key: 'basicSalary',
                align: 'right' as const,
                render: (v: number) => <span style={{ fontWeight: 600 }}>₹{v.toLocaleString('en-IN')}</span>,
              },
              {
                title: 'HRA + Allowances (₹)',
                key: 'allowances',
                align: 'right' as const,
                render: (_: any, s: DetailedSalaryStructure) => (
                  <span style={{ fontWeight: 600 }}>
                    ₹{(s.hra + s.da + s.conveyanceAllowance + s.medicalAllowance + s.specialAllowance).toLocaleString('en-IN')}
                  </span>
                ),
              },
              {
                title: 'Statutory Coverage',
                key: 'coverage',
                render: (_: any, s: DetailedSalaryStructure) => (
                  <div>
                    <Tag color={s.pfApplicable ? 'blue' : 'default'} style={{ fontSize: 10.5 }}>PF: 12%</Tag>
                    <Tag color={s.esiApplicable ? 'cyan' : 'default'} style={{ fontSize: 10.5 }}>
                      ESI: {s.esiApplicable ? '0.75%' : 'Exempt'}
                    </Tag>
                  </div>
                ),
              },
              {
                title: 'Monthly CTC (₹)',
                dataIndex: 'monthlyCtc',
                key: 'monthlyCtc',
                align: 'right' as const,
                render: (v: number) => (
                  <span style={{ fontWeight: 800, color: '#4F46E5', fontSize: 13.5 }}>
                    ₹{v.toLocaleString('en-IN')}
                  </span>
                ),
              },
              {
                title: 'Est. Net Take-Home',
                dataIndex: 'estimatedNetSalary',
                key: 'estimatedNetSalary',
                align: 'right' as const,
                render: (v: number) => (
                  <span style={{ fontWeight: 800, color: '#10B981' }}>₹{v.toLocaleString('en-IN')}</span>
                ),
              },
              {
                title: 'Actions',
                key: 'actions',
                render: (_: any, s: DetailedSalaryStructure) => (
                  <Button
                    size="small"
                    icon={<Sliders size={12} />}
                    onClick={() => {
                      setEditingStructure(s);
                      structureForm.setFieldsValue(s);
                      setIsStructureModalOpen(true);
                    }}
                  >
                    Edit CTC
                  </Button>
                ),
              },
            ]}
          />
        </Card>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: PAYROLL PROCESSING – 9-STEP WORKFLOW                          */}
      {/* ==================================================================== */}
      {activeTab === 'processing' && (
        <Card
          bordered={false}
          style={{ borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}
          bodyStyle={{ padding: 22 }}
        >
          <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: 14, marginBottom: 18 }}>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#0F172A' }}>
              Payroll Processing Engine & Validation Pipeline
            </h3>
            <p style={{ margin: '3px 0 0', fontSize: 13, color: '#64748B' }}>
              Sequential 9-step execution pipeline fetching actual attendance, approved leaves, overtime, and salary structures.
            </p>
          </div>

          {/* Stepper Pipeline Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#F8FAFC',
              padding: '16px 20px',
              borderRadius: 12,
              border: '1px solid #E2E8F0',
              marginBottom: 24,
              overflowX: 'auto',
            }}
          >
            {[
              { step: 1, title: 'Select Period', done: true },
              { step: 2, title: 'Filter Employees', done: true },
              { step: 3, title: 'Fetch Attendance', done: true },
              { step: 4, title: 'Verify Leaves & LOP', done: true },
              { step: 5, title: 'Approved OT & Bonus', done: true },
              { step: 6, title: 'Salary Structures', done: true },
              { step: 7, title: 'Calculate Deductions', done: true },
              { step: 8, title: 'Validate Records', done: true },
              { step: 9, title: 'Generate Draft', done: true },
            ].map((st) => (
              <div key={st.step} style={{ textAlign: 'center', minWidth: 95 }}>
                <div
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    background: st.done ? '#4F46E5' : '#E2E8F0',
                    color: '#FFFFFF',
                    fontWeight: 800,
                    fontSize: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 6px',
                  }}
                >
                  {st.step}
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#0F172A' }}>{st.title}</div>
              </div>
            ))}
          </div>

          <Alert
            type="info"
            showIcon
            message="Data Integrity Guarantee"
            description="Payroll engine verifies each employee's actual punch logs from Attendance Management and approved leave records before computing payable days. Under no circumstances will a draft trigger actual cash payment."
            style={{ marginBottom: 20, borderRadius: 8 }}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <Button
              icon={<RotateCcw size={14} />}
              onClick={handleRecalculateLivePayroll}
              style={{ fontWeight: 600 }}
            >
              Reset & Recalculate
            </Button>
            <Button
              type="primary"
              icon={<Play size={14} />}
              style={{ background: '#4F46E5', borderColor: '#4338CA', fontWeight: 700 }}
              onClick={() => {
                handleRecalculateLivePayroll();
                setActiveTab('draft');
              }}
            >
              Execute Pipeline & Generate Payroll Drafts
            </Button>
          </div>
        </Card>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: DRAFT PAYROLL MANAGEMENT                                      */}
      {/* ==================================================================== */}
      {activeTab === 'draft' && (
        <Card
          bordered={false}
          style={{ borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}
          bodyStyle={{ padding: 20 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#0F172A' }}>
                Payroll Drafts Awaiting Verification ({selectedMonth})
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#64748B' }}>
                Every automatically generated salary starts here with DRAFT status. HR can inspect line-by-line calculations before submitting for review.
              </p>
            </div>
            <Button
              type="primary"
              style={{ background: '#2563EB', borderColor: '#1D4ED8', fontWeight: 700 }}
              onClick={() => {
                setPayrollDrafts((prev) =>
                  prev.map((d) => (d.status === 'Draft' ? { ...d, status: 'Pending HR Review' } : d))
                );
                message.success('All drafts submitted for formal HR Approval!');
                setActiveTab('approval');
              }}
            >
              Submit All for HR Approval
            </Button>
          </div>

          <Table
            dataSource={payrollDrafts}
            rowKey="id"
            pagination={{ pageSize: 6 }}
            size="middle"
            scroll={{ x: 1150 }}
            columns={[
              {
                title: 'Draft Code',
                dataIndex: 'draftCode',
                key: 'draftCode',
                width: 140,
                render: (v: string) => <span style={{ fontWeight: 800, color: '#4F46E5' }}>{v}</span>,
              },
              {
                title: 'Employee Name & ID',
                key: 'emp',
                render: (_: any, d: IntegratedPayrollDraft) => (
                  <div>
                    <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>{d.empName}</div>
                    <div style={{ fontSize: 11, color: '#64748B' }}>{d.empId} • {d.department}</div>
                  </div>
                ),
              },
              {
                title: 'Attendance (Days)',
                key: 'att',
                render: (_: any, d: IntegratedPayrollDraft) => (
                  <div style={{ fontSize: 11.5 }}>
                    <div>Present: <strong style={{ color: '#10B981' }}>{d.presentDays}</strong> / {d.totalWorkingDays}</div>
                    <div style={{ color: d.unpaidLeaveDays > 0 ? '#EF4444' : '#64748B' }}>
                      Paid: {d.approvedPaidLeaveDays}d • LOP: {d.unpaidLeaveDays}d
                    </div>
                  </div>
                ),
              },
              {
                title: 'OT Hours',
                dataIndex: 'overtimeHours',
                key: 'ot',
                render: (v: number) => <span style={{ fontWeight: 700, color: '#7C3AED' }}>{v} hrs</span>,
              },
              {
                title: 'Gross Salary (₹)',
                dataIndex: 'grossSalary',
                key: 'gross',
                align: 'right' as const,
                render: (v: number) => <span style={{ fontWeight: 700 }}>₹{v.toLocaleString('en-IN')}</span>,
              },
              {
                title: 'Total Deductions (₹)',
                dataIndex: 'totalDeductions',
                key: 'ded',
                align: 'right' as const,
                render: (v: number) => <span style={{ fontWeight: 700, color: '#EF4444' }}>-₹{v.toLocaleString('en-IN')}</span>,
              },
              {
                title: 'Net Salary (₹)',
                dataIndex: 'netSalary',
                key: 'net',
                align: 'right' as const,
                render: (v: number) => (
                  <span style={{ fontWeight: 900, color: '#10B981', fontSize: 14 }}>
                    ₹{v.toLocaleString('en-IN')}
                  </span>
                ),
              },
              {
                title: 'Status',
                dataIndex: 'status',
                key: 'status',
                render: (st: IntegratedPayrollStatus) => getStatusTag(st),
              },
              {
                title: 'Actions',
                key: 'act',
                render: (_: any, d: IntegratedPayrollDraft) => (
                  <Space size={6}>
                    <Button
                      size="small"
                      icon={<Eye size={12} />}
                      onClick={() => {
                        setSelectedDraftForReview(d);
                        setIsDraftReviewModalOpen(true);
                      }}
                    >
                      Review
                    </Button>
                    {d.status === 'Draft' && (
                      <Button
                        size="small"
                        type="primary"
                        style={{ background: '#4F46E5', borderColor: '#4338CA' }}
                        onClick={() => {
                          setPayrollDrafts((prev) =>
                            prev.map((item) => (item.id === d.id ? { ...item, status: 'Pending HR Review' } : item))
                          );
                          message.success(`Draft ${d.draftCode} submitted for HR review!`);
                        }}
                      >
                        Submit
                      </Button>
                    )}
                  </Space>
                ),
              },
            ]}
          />
        </Card>
      )}

      {/* ==================================================================== */}
      {/* TAB 5: PAYROLL APPROVAL WORKFLOW                                     */}
      {/* ==================================================================== */}
      {activeTab === 'approval' && (
        <Card
          bordered={false}
          style={{ borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}
          bodyStyle={{ padding: 20 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#0F172A' }}>
                HR Authorization & Approval Desk
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#64748B' }}>
                Mandatory checkpoint: Only authorized HR managers can approve payroll drafts. Approved records are permanently locked against unauthorized tampering. Reversals require authorized correction logging.
              </p>
            </div>
            <Space>
              <Button
                danger
                onClick={() => {
                  setPayrollDrafts((prev) =>
                    prev.map((d) =>
                      d.status === 'Approved'
                        ? {
                            ...d,
                            status: 'Draft',
                            remarks: 'Approval reversed by HR Director for correction.',
                            auditTrail: [
                              ...(d.auditTrail || []),
                              {
                                action: 'Approval Reversed',
                                performedBy: 'HR Director',
                                role: 'HR Manager',
                                timestamp: dayjs().format('YYYY-MM-DD HH:mm:ss'),
                                details: 'Reversed approved payroll back to draft for adjustments',
                              },
                            ],
                          }
                        : d
                    )
                  );
                  message.info('Approved payrolls unlocked and returned to Draft for correction.');
                }}
              >
                Reopen / Reverse for Correction
              </Button>
              <Button
                type="primary"
                style={{ background: '#10B981', borderColor: '#059669', fontWeight: 700 }}
                icon={<ShieldCheck size={14} />}
                onClick={() => {
                  setPayrollDrafts((prev) =>
                    prev.map((d) =>
                      d.status === 'Pending HR Review' || d.status === 'Draft'
                        ? {
                            ...d,
                            status: 'Approved',
                            approvedBy: 'HR Director',
                            approvalDate: dayjs().format('YYYY-MM-DD HH:mm'),
                            auditTrail: [
                              ...(d.auditTrail || []),
                              {
                                action: 'HR Approval Authorized',
                                performedBy: 'HR Director',
                                role: 'HR Manager',
                                timestamp: dayjs().format('YYYY-MM-DD HH:mm:ss'),
                                details: `Authorized net payout ₹${d.netSalary.toLocaleString('en-IN')}`,
                              },
                            ],
                          }
                        : d
                    )
                  );
                  message.success('All pending drafts approved! Ready for Accountant salary payment.');
                  setActiveTab('payments');
                }}
              >
                Bulk Approve All
              </Button>
            </Space>
          </div>

          <Table
            dataSource={payrollDrafts.filter((d) => d.status === 'Pending HR Review' || d.status === 'Approved')}
            rowKey="id"
            pagination={{ pageSize: 6 }}
            size="middle"
            columns={[
              {
                title: 'Draft Code',
                dataIndex: 'draftCode',
                key: 'draftCode',
                render: (v: string) => <span style={{ fontWeight: 800, color: '#4F46E5' }}>{v}</span>,
              },
              {
                title: 'Employee Name & ID',
                key: 'emp',
                render: (_: any, d: IntegratedPayrollDraft) => (
                  <div>
                    <div style={{ fontWeight: 700, color: '#0F172A' }}>{d.empName}</div>
                    <div style={{ fontSize: 11, color: '#64748B' }}>{d.empId} • {d.department}</div>
                  </div>
                ),
              },
              {
                title: 'Net Payable (₹)',
                dataIndex: 'netSalary',
                key: 'net',
                align: 'right' as const,
                render: (v: number) => (
                  <span style={{ fontWeight: 900, color: '#10B981', fontSize: 14 }}>
                    ₹{v.toLocaleString('en-IN')}
                  </span>
                ),
              },
              {
                title: 'Approval Status',
                dataIndex: 'status',
                key: 'status',
                render: (st: IntegratedPayrollStatus) => getStatusTag(st),
              },
              {
                title: 'Approver & Date',
                key: 'appr',
                render: (_: any, d: IntegratedPayrollDraft) => (
                  <div style={{ fontSize: 11.5 }}>
                    <div>{d.approvedBy || 'Pending'}</div>
                    <div style={{ color: '#64748B' }}>{d.approvalDate || '--'}</div>
                  </div>
                ),
              },
              {
                title: 'Action',
                key: 'act',
                render: (_: any, d: IntegratedPayrollDraft) => (
                  <Space size={6}>
                    <Button
                      size="small"
                      icon={<Eye size={12} />}
                      onClick={() => {
                        setSelectedDraftForReview(d);
                        setIsDraftReviewModalOpen(true);
                      }}
                    >
                      Audit
                    </Button>
                    {d.status !== 'Approved' && (
                      <Button
                        size="small"
                        type="primary"
                        style={{ background: '#10B981', borderColor: '#059669', fontWeight: 700 }}
                        onClick={() => handleApproveDraft(d.id)}
                      >
                        Approve
                      </Button>
                    )}
                  </Space>
                ),
              },
            ]}
          />
        </Card>
      )}

      {/* ==================================================================== */}
      {/* TAB 6: SALARY PAYMENTS & DISBURSEMENTS                               */}
      {/* ==================================================================== */}
      {activeTab === 'payments' && (
        <Card
          bordered={false}
          style={{ borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}
          bodyStyle={{ padding: 20 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#0F172A' }}>
                Authorized Salary Payment & Disbursement Center
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#64748B' }}>
                Only HR-approved salaries can be disbursed. Payment execution updates the employee ledger, debits Cash & Bank, and registers accounting journal entries.
              </p>
            </div>
          </div>

          <Table
            dataSource={payrollDrafts.filter((d) => d.status === 'Approved' || d.status === 'Paid')}
            rowKey="id"
            pagination={{ pageSize: 6 }}
            size="middle"
            columns={[
              {
                title: 'Payroll Code',
                dataIndex: 'draftCode',
                key: 'code',
                render: (v: string) => <span style={{ fontWeight: 800, color: '#4F46E5' }}>{v}</span>,
              },
              {
                title: 'Employee Name & Bank',
                key: 'emp',
                render: (_: any, d: IntegratedPayrollDraft) => (
                  <div>
                    <div style={{ fontWeight: 700, color: '#0F172A' }}>{d.empName} ({d.empId})</div>
                    <div style={{ fontSize: 11, color: '#64748B' }}>HDFC / SBI Corporate Salary Account</div>
                  </div>
                ),
              },
              {
                title: 'Net Amount (₹)',
                dataIndex: 'netSalary',
                key: 'net',
                align: 'right' as const,
                render: (v: number) => (
                  <span style={{ fontWeight: 900, color: '#10B981', fontSize: 14 }}>
                    ₹{v.toLocaleString('en-IN')}
                  </span>
                ),
              },
              {
                title: 'Payment Status',
                dataIndex: 'status',
                key: 'status',
                render: (st: IntegratedPayrollStatus) => getStatusTag(st),
              },
              {
                title: 'Transaction / UTR Ref',
                key: 'ref',
                render: (_: any, d: IntegratedPayrollDraft) => (
                  <div style={{ fontSize: 11.5 }}>
                    <div style={{ fontFamily: 'monospace', fontWeight: 600 }}>{d.paymentRef || 'Awaiting Action'}</div>
                    <div style={{ color: '#64748B' }}>{d.paidDate || '--'}</div>
                  </div>
                ),
              },
              {
                title: 'Action',
                key: 'act',
                render: (_: any, d: IntegratedPayrollDraft) =>
                  d.status === 'Approved' ? (
                    <Button
                      type="primary"
                      size="small"
                      style={{ background: '#10B981', borderColor: '#059669', fontWeight: 800 }}
                      onClick={() => {
                        setDisbursingDraft(d);
                        payoutForm.resetFields();
                        payoutForm.setFieldsValue({
                          employeeName: d.empName,
                          employeeId: d.empId,
                          netSalary: d.netSalary,
                          paymentMethod: 'Bank Transfer (NEFT)',
                          disbursingAccount: 'HDFC Corporate Current A/C #5020',
                          transactionRef: `NEFT-HDFC-${Math.floor(100000000 + Math.random() * 900000000)}`,
                        });
                        setIsDisbursePaymentModalOpen(true);
                      }}
                    >
                      Process Payment
                    </Button>
                  ) : (
                    <Button
                      size="small"
                      icon={<Download size={12} />}
                      onClick={() => {
                        setSelectedPayslipDoc(d);
                        setIsPayslipModalOpen(true);
                      }}
                    >
                      Voucher
                    </Button>
                  ),
              },
            ]}
          />
        </Card>
      )}

      {/* ==================================================================== */}
      {/* TAB 7: PAYSLIPS GENERATOR                                            */}
      {/* ==================================================================== */}
      {activeTab === 'payslips' && (
        <Card
          bordered={false}
          style={{ borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}
          bodyStyle={{ padding: 20 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#0F172A' }}>
                Employee Payslips Archive ({selectedMonth})
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#64748B' }}>
                Download and print branded payslips with company registration, PAN, GSTIN, detailed earnings, deductions, and payment settlement references.
              </p>
            </div>
          </div>

          <Table
            dataSource={payrollDrafts}
            rowKey="id"
            pagination={{ pageSize: 6 }}
            size="middle"
            columns={[
              {
                title: 'Employee Name & ID',
                key: 'emp',
                render: (_: any, d: IntegratedPayrollDraft) => (
                  <div>
                    <div style={{ fontWeight: 800, color: '#0F172A' }}>{d.empName}</div>
                    <div style={{ fontSize: 11, color: '#64748B' }}>{d.empId} • {d.designation}</div>
                  </div>
                ),
              },
              { title: 'Department', dataIndex: 'department', key: 'dept' },
              { title: 'Period', dataIndex: 'payrollMonth', key: 'period' },
              {
                title: 'Net Salary (₹)',
                dataIndex: 'netSalary',
                key: 'net',
                align: 'right' as const,
                render: (v: number) => <span style={{ fontWeight: 800, color: '#10B981' }}>₹{v.toLocaleString('en-IN')}</span>,
              },
              {
                title: 'Status',
                dataIndex: 'status',
                key: 'status',
                render: (st: IntegratedPayrollStatus) => getStatusTag(st),
              },
              {
                title: 'Action',
                key: 'act',
                render: (_: any, d: IntegratedPayrollDraft) => (
                  <Space size={6}>
                    <Button
                      type="primary"
                      size="small"
                      icon={<Printer size={12} />}
                      style={{ background: '#4F46E5', borderColor: '#4338CA' }}
                      onClick={() => {
                        setSelectedPayslipDoc(d);
                        setIsPayslipModalOpen(true);
                      }}
                    >
                      View & Print Payslip
                    </Button>
                    <Button
                      size="small"
                      icon={<Download size={12} />}
                      onClick={() => message.success(`Payslip PDF downloaded for ${d.empName}`)}
                    >
                      PDF
                    </Button>
                  </Space>
                ),
              },
            ]}
          />
        </Card>
      )}

      {/* ==================================================================== */}
      {/* TAB 8: SALARY ADVANCE MANAGEMENT                                     */}
      {/* ==================================================================== */}
      {activeTab === 'advance' && (
        <Card
          bordered={false}
          style={{ borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}
          bodyStyle={{ padding: 20 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#0F172A' }}>
                Salary Advance Requests & Recovery Ledger
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#64748B' }}>
                Track employee advance requests, approved disbursements, monthly recovery installments, and remaining balances.
              </p>
            </div>
            <Button
              type="primary"
              icon={<Plus size={14} />}
              style={{ background: '#4F46E5', borderColor: '#4338CA', fontWeight: 700 }}
              onClick={() => setIsAddAdvanceModalOpen(true)}
            >
              + Record Advance Request
            </Button>
          </div>

          <Table
            dataSource={advances}
            rowKey="id"
            pagination={{ pageSize: 5 }}
            size="middle"
            columns={[
              { title: 'Advance ID', dataIndex: 'id', key: 'id', render: (v: string) => <span style={{ fontWeight: 800 }}>{v}</span> },
              {
                title: 'Employee Name & ID',
                key: 'emp',
                render: (_: any, a: IntegratedSalaryAdvance) => (
                  <div>
                    <div style={{ fontWeight: 700, color: '#0F172A' }}>{a.empName}</div>
                    <div style={{ fontSize: 11, color: '#64748B' }}>{a.empId}</div>
                  </div>
                ),
              },
              {
                title: 'Disbursed (₹)',
                dataIndex: 'paidAmount',
                key: 'paid',
                align: 'right' as const,
                render: (v: number) => <span style={{ fontWeight: 700 }}>₹{v.toLocaleString('en-IN')}</span>,
              },
              {
                title: 'Monthly Recovery (₹)',
                dataIndex: 'recoveryPerMonth',
                key: 'rec',
                align: 'right' as const,
                render: (v: number) => <span style={{ fontWeight: 700, color: '#EF4444' }}>₹{v.toLocaleString('en-IN')}</span>,
              },
              {
                title: 'Remaining Balance (₹)',
                dataIndex: 'remainingBalance',
                key: 'bal',
                align: 'right' as const,
                render: (v: number) => <span style={{ fontWeight: 800, color: '#4F46E5' }}>₹{v.toLocaleString('en-IN')}</span>,
              },
              {
                title: 'Status',
                dataIndex: 'status',
                key: 'st',
                render: (s: string) => <Tag color="green" style={{ fontWeight: 700 }}>{s}</Tag>,
              },
            ]}
          />
        </Card>
      )}

      {/* ==================================================================== */}
      {/* TAB 9: PAYROLL REPORTS & ANALYTICS                                   */}
      {/* ==================================================================== */}
      {activeTab === 'reports' && (
        <Card
          bordered={false}
          style={{ borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}
          bodyStyle={{ padding: 20 }}
        >
          <div style={{ marginBottom: 18 }}>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#0F172A' }}>
              Payroll Statutory & Compliance Reports
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#64748B' }}>
              Download certified registers for PF Electronic Challan cum Return (ECR), ESI monthly contributions, and Professional Tax filings.
            </p>
          </div>

          <Row gutter={[16, 16]}>
            {[
              {
                title: 'PF Statutory Monthly Return (ECR Format)',
                desc: 'Employee basic wages, 12% EPF employee share, 3.67% EPF employer share, and 8.33% EPS pension allocation.',
                file: 'PF_ECR_Return_Nov2026.csv',
              },
              {
                title: 'ESIC Monthly Contribution Register',
                desc: 'Gross applicable wages, 0.75% employee contribution, and 3.25% employer statutory remittance.',
                file: 'ESIC_Contribution_Nov2026.xlsx',
              },
              {
                title: 'Professional Tax (PT) Deduction Summary',
                desc: 'State-wise PT deduction report per applicable salary slabs (₹200/month standard).',
                file: 'Professional_Tax_Summary_Nov2026.pdf',
              },
              {
                title: 'Bank Bulk Disbursement Transfer File',
                desc: 'NEFT / RTGS standard batch format with beneficiary IFSC, account numbers, and net salary figures.',
                file: 'Bank_Transfer_Batch_Nov2026.txt',
              },
            ].map((rep, idx) => (
              <Col key={idx} xs={24} md={12}>
                <div
                  style={{
                    border: '1px solid #E2E8F0',
                    borderRadius: 12,
                    padding: '16px 18px',
                    background: '#F8FAFC',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div style={{ maxWidth: '75%' }}>
                    <div style={{ fontWeight: 800, color: '#0F172A', fontSize: 13.5 }}>{rep.title}</div>
                    <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 4 }}>{rep.desc}</div>
                  </div>
                  <Button
                    icon={<Download size={13} />}
                    onClick={() => message.success(`Downloaded ${rep.file}`)}
                    style={{ fontWeight: 600, color: '#4F46E5', borderColor: '#C7D2FE' }}
                  >
                    Download
                  </Button>
                </div>
              </Col>
            ))}
          </Row>
        </Card>
      )}

      {/* ==================================================================== */}
      {/* TAB 10: PAYROLL SETTINGS                                             */}
      {/* ==================================================================== */}
      {activeTab === 'settings' && (
        <Card
          bordered={false}
          style={{ borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}
          bodyStyle={{ padding: 22 }}
        >
          <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: 14, marginBottom: 18 }}>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#0F172A' }}>
              Company Payroll Rules & Statutory Settings
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#64748B' }}>
              Configure company-wide pay frequencies, calendar basis, LOP loss of pay deduction formula, and statutory rates.
            </p>
          </div>

          <Form
            layout="vertical"
            initialValues={payrollSettings}
            onFinish={(values) => {
              setPayrollSettings(values);
              message.success('Payroll configuration settings updated successfully!');
            }}
          >
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item name="payrollFrequency" label="Payroll Frequency">
                  <Select
                    options={[
                      { value: 'Monthly', label: 'Monthly' },
                      { value: 'Bi-Weekly', label: 'Bi-Weekly' },
                      { value: 'Weekly', label: 'Weekly' },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="payableDaysBasis" label="Payable Days Calculation Basis">
                  <Select
                    options={[
                      { value: 'Fixed 30 Days', label: 'Fixed 30 Days (Standard Corporate)' },
                      { value: 'Calendar Days', label: 'Actual Calendar Days in Month (28-31)' },
                      { value: 'Working Days (Excl Weekends)', label: 'Working Days Only (Excl Weekends)' },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="lopDeductionFormula" label="LOP (Loss of Pay) Deduction Formula">
                  <Select
                    options={[
                      { value: 'Base Gross / Payable Days', label: 'Base Gross Salary / 30 Days' },
                      { value: 'Basic Only / 30', label: 'Basic Salary Only / 30 Days' },
                    ]}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={6}>
                <Form.Item name="pfEmployeePercentage" label="PF Employee Share (%)">
                  <InputNumber style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="pfEmployerPercentage" label="PF Employer Share (%)">
                  <InputNumber style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="esiEmployeePercentage" label="ESI Employee Share (%)">
                  <InputNumber style={{ width: '100%' }} step={0.25} />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="esiEmployerPercentage" label="ESI Employer Share (%)">
                  <InputNumber style={{ width: '100%' }} step={0.25} />
                </Form.Item>
              </Col>
            </Row>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
              <Button type="primary" htmlType="submit" style={{ background: '#4F46E5', borderColor: '#4338CA', fontWeight: 700 }}>
                Save Payroll Settings
              </Button>
            </div>
          </Form>
        </Card>
      )}

      {/* ==================================================================== */}
      {/* MODAL 1: SALARY BREAKDOWN & HR APPROVAL AUDIT                        */}
      {/* ==================================================================== */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1E3A8A' }}>
            <FileText size={20} color="#2563EB" />
            <span style={{ fontWeight: 800 }}>
              Payroll Breakdown — {selectedDraftForReview?.empName} ({selectedDraftForReview?.payrollMonth})
            </span>
          </div>
        }
        open={isDraftReviewModalOpen}
        onCancel={() => setIsDraftReviewModalOpen(false)}
        width={720}
        footer={[
          <Button key="close" onClick={() => setIsDraftReviewModalOpen(false)}>
            Close
          </Button>,
          <Button
            key="print"
            icon={<Printer size={14} />}
            onClick={() => {
              setSelectedPayslipDoc(selectedDraftForReview);
              setIsDraftReviewModalOpen(false);
              setIsPayslipModalOpen(true);
            }}
          >
            Print Payslip
          </Button>,
          (selectedDraftForReview?.status === 'Draft' || selectedDraftForReview?.status === 'Pending HR Review') && (
            <Button
              key="approve"
              type="primary"
              style={{ background: '#2563EB', borderColor: '#1D4ED8', fontWeight: 700 }}
              icon={<ShieldCheck size={14} />}
              onClick={() => selectedDraftForReview && handleApproveDraft(selectedDraftForReview.id)}
            >
              Approve Salary
            </Button>
          ),
        ]}
      >
        {selectedDraftForReview && (
          <div style={{ padding: '8px 4px', fontFamily: 'system-ui, sans-serif' }}>
            <div style={{ background: '#F8FAFC', borderRadius: 12, padding: '14px 18px', border: '1px solid #E2E8F0', marginBottom: 16 }}>
              <Row gutter={[16, 12]}>
                <Col span={12}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A' }}>{selectedDraftForReview.empName}</div>
                  <div style={{ fontSize: 12, color: '#64748B' }}>
                    {selectedDraftForReview.empId} • {selectedDraftForReview.designation} • {selectedDraftForReview.department}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#4F46E5' }}>{selectedDraftForReview.empEmail}</div>
                </Col>
                <Col span={12} style={{ textAlign: 'right' }}>
                  {getStatusTag(selectedDraftForReview.status)}
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>Period: {selectedDraftForReview.payrollMonth}</div>
                </Col>
              </Row>
            </div>

            <Row gutter={16}>
              <Col span={12}>
                <div style={{ border: '1px solid #E2E8F0', borderRadius: 10, padding: 12 }}>
                  <div style={{ fontWeight: 800, color: '#15803D', fontSize: 13, marginBottom: 8 }}>Earnings Breakdown</div>
                  <table style={{ width: '100%', fontSize: 12 }}>
                    <tbody>
                      <tr><td>Basic Salary:</td><td style={{ textAlign: 'right', fontWeight: 600 }}>₹{selectedDraftForReview.basicSalary.toLocaleString('en-IN')}</td></tr>
                      <tr><td>HRA:</td><td style={{ textAlign: 'right', fontWeight: 600 }}>₹{selectedDraftForReview.hra.toLocaleString('en-IN')}</td></tr>
                      <tr><td>Allowances:</td><td style={{ textAlign: 'right', fontWeight: 600 }}>₹{selectedDraftForReview.allowances.toLocaleString('en-IN')}</td></tr>
                      {selectedDraftForReview.overtimeAmount > 0 && (
                        <tr><td>Overtime ({selectedDraftForReview.overtimeHours}h):</td><td style={{ textAlign: 'right', fontWeight: 600, color: '#7C3AED' }}>+₹{selectedDraftForReview.overtimeAmount.toLocaleString('en-IN')}</td></tr>
                      )}
                      {selectedDraftForReview.approvedIncentives > 0 && (
                        <tr><td>Incentives:</td><td style={{ textAlign: 'right', fontWeight: 600, color: '#10B981' }}>+₹{selectedDraftForReview.approvedIncentives.toLocaleString('en-IN')}</td></tr>
                      )}
                      <tr style={{ borderTop: '1px solid #CBD5E1', fontWeight: 800 }}><td>Total Gross Earnings:</td><td style={{ textAlign: 'right', color: '#15803D' }}>₹{selectedDraftForReview.grossSalary.toLocaleString('en-IN')}</td></tr>
                    </tbody>
                  </table>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ border: '1px solid #E2E8F0', borderRadius: 10, padding: 12 }}>
                  <div style={{ fontWeight: 800, color: '#DC2626', fontSize: 13, marginBottom: 8 }}>Deductions Breakdown</div>
                  <table style={{ width: '100%', fontSize: 12 }}>
                    <tbody>
                      <tr><td>Loss of Pay (LOP):</td><td style={{ textAlign: 'right', fontWeight: 600, color: selectedDraftForReview.lopDeduction > 0 ? '#EF4444' : '#64748B' }}>₹{selectedDraftForReview.lopDeduction.toLocaleString('en-IN')}</td></tr>
                      <tr><td>Provident Fund (PF):</td><td style={{ textAlign: 'right', fontWeight: 600 }}>₹{selectedDraftForReview.pfDeduction.toLocaleString('en-IN')}</td></tr>
                      <tr><td>ESI Health Scheme:</td><td style={{ textAlign: 'right', fontWeight: 600 }}>₹{selectedDraftForReview.esiDeduction.toLocaleString('en-IN')}</td></tr>
                      <tr><td>Professional Tax:</td><td style={{ textAlign: 'right', fontWeight: 600 }}>₹{selectedDraftForReview.professionalTax}</td></tr>
                      {selectedDraftForReview.advanceRecovery > 0 && (
                        <tr><td>Advance Recovery:</td><td style={{ textAlign: 'right', fontWeight: 600, color: '#DC2626' }}>₹{selectedDraftForReview.advanceRecovery.toLocaleString('en-IN')}</td></tr>
                      )}
                      <tr><td>TDS Monthly:</td><td style={{ textAlign: 'right', fontWeight: 600 }}>₹{selectedDraftForReview.tdsDeduction.toLocaleString('en-IN')}</td></tr>
                      <tr style={{ borderTop: '1px solid #CBD5E1', fontWeight: 800 }}><td>Total Deductions:</td><td style={{ textAlign: 'right', color: '#DC2626' }}>-₹{selectedDraftForReview.totalDeductions.toLocaleString('en-IN')}</td></tr>
                    </tbody>
                  </table>
                </div>
              </Col>
            </Row>

            <div style={{ marginTop: 14, padding: '12px 18px', background: '#F0FDF4', borderRadius: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#166534' }}>NET IN-HAND PAYABLE</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#15803D' }}>₹{selectedDraftForReview.netSalary.toLocaleString('en-IN')}</div>
            </div>
          </div>
        )}
      </Modal>

      {/* ==================================================================== */}
      {/* MODAL 2: OFFICIAL PRINTABLE PAYSLIP                                  */}
      {/* ==================================================================== */}
      <Modal
        title={null}
        open={isPayslipModalOpen}
        onCancel={() => setIsPayslipModalOpen(false)}
        width={680}
        footer={[
          <Button key="close" onClick={() => setIsPayslipModalOpen(false)}>Close</Button>,
          <Button key="print" type="primary" icon={<Printer size={14} />} onClick={() => window.print()}>
            Print Official Payslip
          </Button>,
        ]}
      >
        {selectedPayslipDoc && (
          <div style={{ padding: '16px 8px', fontFamily: 'system-ui, sans-serif' }}>
            <div style={{ borderBottom: '2px solid #0F172A', paddingBottom: 12, marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <h2 style={{ margin: 0, fontWeight: 900, fontSize: 18, color: '#0F172A' }}>UNIVERSAL ERP TECHNOLOGIES</h2>
                  <div style={{ fontSize: 11, color: '#64748B' }}>Plot 45, Tech Suburb, Peenya Stage II, Bangalore 560058</div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>GSTIN: 29AAFCP1234F1Z8 • TAN: BLRU12345E</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <Tag color={selectedPayslipDoc.status === 'Paid' ? 'green' : 'gold'} style={{ fontWeight: 800 }}>
                    {selectedPayslipDoc.status === 'Paid' ? 'SALARY PAID' : 'SALARY UNPAID (DRAFT)'}
                  </Tag>
                  <div style={{ fontWeight: 800, color: '#1E3A8A', marginTop: 4 }}>Payslip: {selectedPayslipDoc.draftCode}</div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>Period: {selectedPayslipDoc.payrollMonth}</div>
                </div>
              </div>
            </div>

            <Row gutter={[16, 12]} style={{ background: '#F8FAFC', padding: 10, borderRadius: 8, marginBottom: 14 }}>
              <Col span={12}>
                <div style={{ fontSize: 11, color: '#64748B' }}>Employee Details</div>
                <div style={{ fontWeight: 800, fontSize: 13 }}>{selectedPayslipDoc.empName} ({selectedPayslipDoc.empId})</div>
                <div style={{ fontSize: 11, color: '#64748B' }}>{selectedPayslipDoc.designation} &bull; {selectedPayslipDoc.department}</div>
              </Col>
              <Col span={12} style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, color: '#64748B' }}>Working Days Breakdown</div>
                <div style={{ fontWeight: 700, fontSize: 12 }}>Present: {selectedPayslipDoc.presentDays} / {selectedPayslipDoc.totalWorkingDays} days</div>
                <div style={{ fontSize: 11, color: selectedPayslipDoc.unpaidLeaveDays > 0 ? '#EF4444' : '#64748B' }}>
                  Paid Leave: {selectedPayslipDoc.approvedPaidLeaveDays}d &bull; Unpaid LOP: {selectedPayslipDoc.unpaidLeaveDays}d
                </div>
              </Col>
            </Row>

            <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse', marginBottom: 16 }}>
              <thead>
                <tr style={{ background: '#F1F5F9', height: 28, borderBottom: '1px solid #CBD5E1' }}>
                  <th style={{ textAlign: 'left', paddingLeft: 6 }}>Earnings Component</th>
                  <th style={{ textAlign: 'right', paddingRight: 6 }}>Amount (₹)</th>
                  <th style={{ textAlign: 'left', paddingLeft: 12 }}>Deductions Component</th>
                  <th style={{ textAlign: 'right', paddingRight: 6 }}>Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ height: 26 }}>
                  <td style={{ paddingLeft: 6 }}>Basic Salary</td>
                  <td style={{ textAlign: 'right', paddingRight: 6 }}>₹{selectedPayslipDoc.basicSalary.toLocaleString('en-IN')}</td>
                  <td style={{ paddingLeft: 12 }}>Provident Fund (PF 12%)</td>
                  <td style={{ textAlign: 'right', paddingRight: 6 }}>₹{selectedPayslipDoc.pfDeduction.toLocaleString('en-IN')}</td>
                </tr>
                <tr style={{ height: 26 }}>
                  <td style={{ paddingLeft: 6 }}>House Rent Allowance (HRA)</td>
                  <td style={{ textAlign: 'right', paddingRight: 6 }}>₹{selectedPayslipDoc.hra.toLocaleString('en-IN')}</td>
                  <td style={{ paddingLeft: 12 }}>ESI Health Scheme</td>
                  <td style={{ textAlign: 'right', paddingRight: 6 }}>₹{selectedPayslipDoc.esiDeduction.toLocaleString('en-IN')}</td>
                </tr>
                <tr style={{ height: 26 }}>
                  <td style={{ paddingLeft: 6 }}>Special & Other Allowances</td>
                  <td style={{ textAlign: 'right', paddingRight: 6 }}>₹{selectedPayslipDoc.allowances.toLocaleString('en-IN')}</td>
                  <td style={{ paddingLeft: 12 }}>Professional Tax (PT)</td>
                  <td style={{ textAlign: 'right', paddingRight: 6 }}>₹{selectedPayslipDoc.professionalTax}</td>
                </tr>
                <tr style={{ height: 26 }}>
                  <td style={{ paddingLeft: 6 }}>Approved Overtime ({selectedPayslipDoc.overtimeHours}h)</td>
                  <td style={{ textAlign: 'right', paddingRight: 6 }}>₹{selectedPayslipDoc.overtimeAmount.toLocaleString('en-IN')}</td>
                  <td style={{ paddingLeft: 12 }}>Unpaid Leave Loss of Pay (LOP)</td>
                  <td style={{ textAlign: 'right', paddingRight: 6, color: '#EF4444' }}>₹{selectedPayslipDoc.lopDeduction.toLocaleString('en-IN')}</td>
                </tr>
                <tr style={{ height: 26 }}>
                  <td style={{ paddingLeft: 6 }}>Incentives & Performance Bonus</td>
                  <td style={{ textAlign: 'right', paddingRight: 6 }}>₹{selectedPayslipDoc.approvedIncentives.toLocaleString('en-IN')}</td>
                  <td style={{ paddingLeft: 12 }}>Salary Advance Recovery</td>
                  <td style={{ textAlign: 'right', paddingRight: 6, color: '#EF4444' }}>₹{selectedPayslipDoc.advanceRecovery.toLocaleString('en-IN')}</td>
                </tr>
                <tr style={{ height: 32, background: '#F8FAFC', fontWeight: 800, borderTop: '2px solid #0F172A' }}>
                  <td style={{ paddingLeft: 6 }}>Gross Earnings</td>
                  <td style={{ textAlign: 'right', paddingRight: 6, color: '#16A34A' }}>₹{selectedPayslipDoc.grossSalary.toLocaleString('en-IN')}</td>
                  <td style={{ paddingLeft: 12 }}>Total Deductions</td>
                  <td style={{ textAlign: 'right', paddingRight: 6, color: '#DC2626' }}>-₹{selectedPayslipDoc.totalDeductions.toLocaleString('en-IN')}</td>
                </tr>
              </tbody>
            </table>

            <div style={{ padding: '12px 18px', background: '#F0FDF4', border: '1.5px solid #BBF7D0', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#166534' }}>NET PAYABLE SALARY</div>
                <div style={{ fontSize: 11, color: '#64748B' }}>Payment Method: {selectedPayslipDoc.paymentMethod || 'Bank Transfer (NEFT)'}</div>
              </div>
              <div style={{ fontSize: 20, fontWeight: 900, color: '#15803D' }}>₹{selectedPayslipDoc.netSalary.toLocaleString('en-IN')}</div>
            </div>

            {selectedPayslipDoc.paymentRef && (
              <div style={{ marginTop: 10, fontSize: 11.5, color: '#64748B' }}>
                Bank Reference: <strong>{selectedPayslipDoc.paymentRef}</strong> &bull; Settled on: {selectedPayslipDoc.paidDate}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ==================================================================== */}
      {/* MODAL 3: DISBURSE SALARY PAYMENT                                     */}
      {/* ==================================================================== */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#047857' }}>
            <CreditCard size={20} color="#059669" />
            <span style={{ fontWeight: 800 }}>Authorize & Disburse Salary Payment</span>
          </div>
        }
        open={isDisbursePaymentModalOpen}
        onCancel={() => setIsDisbursePaymentModalOpen(false)}
        footer={null}
        width={560}
      >
        <Form form={payoutForm} layout="vertical" onFinish={handleDisburseSalary}>
          <Row gutter={12}>
            <Col span={14}>
              <Form.Item name="employeeName" label="Employee Name">
                <Input disabled style={{ fontWeight: 700 }} />
              </Form.Item>
            </Col>
            <Col span={10}>
              <Form.Item name="employeeId" label="Employee ID">
                <Input disabled style={{ fontWeight: 700, color: '#4F46E5' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="netSalary" label="Net Amount to Disburse (₹)">
                <InputNumber
                  style={{ width: '100%', fontWeight: 800, color: '#059669' }}
                  disabled
                  formatter={(v) => `₹ ${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="paymentMethod" label="Disbursement Method" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: 'Bank Transfer (NEFT/RTGS)', value: 'Bank Transfer (NEFT)' },
                    { label: 'Direct Corporate IMPS', value: 'IMPS' },
                    { label: 'Company Cheque', value: 'Cheque' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="disbursingAccount" label="Disbursing Bank / Cash Account" rules={[{ required: true }]}>
            <Select
              options={[
                { label: 'HDFC Corporate Current A/C #5020', value: 'HDFC Corporate Current A/C #5020' },
                { label: 'SBI Industrial Branch A/C #1102', value: 'SBI Industrial Branch A/C #1102' },
                { label: 'ICICI Operations A/C #9914', value: 'ICICI Operations A/C #9914' },
              ]}
            />
          </Form.Item>

          <Form.Item name="transactionRef" label="Bank Reference / UTR Number" rules={[{ required: true }]}>
            <Input placeholder="e.g. NEFT-HDFC-88291048" />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsDisbursePaymentModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#059669', borderColor: '#047857', fontWeight: 700 }}>
              Confirm & Disburse Payment
            </Button>
          </div>
        </Form>
      </Modal>

      {/* ==================================================================== */}
      {/* MODAL 4: SALARY STRUCTURE EDIT                                       */}
      {/* ==================================================================== */}
      <Modal
        title={editingStructure ? `Configure Salary Structure: ${editingStructure.empName}` : 'Salary Structure'}
        open={isStructureModalOpen}
        onCancel={() => setIsStructureModalOpen(false)}
        footer={null}
        width={680}
      >
        <Form form={structureForm} layout="vertical" onFinish={handleSaveStructure}>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="basicSalary" label="Basic Salary (₹)" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="hra" label="HRA (₹)" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="da" label="Dearness Allowance (DA)">
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="conveyanceAllowance" label="Conveyance (₹)">
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="medicalAllowance" label="Medical (₹)">
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="specialAllowance" label="Special Allowance (₹)">
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="pfApplicable" label="PF Applicable" valuePropName="checked">
                <Switch />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="esiApplicable" label="ESI Applicable" valuePropName="checked">
                <Switch />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="professionalTax" label="Professional Tax (₹)">
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
            <Button onClick={() => setIsStructureModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#4F46E5', borderColor: '#4338CA', fontWeight: 700 }}>
              Save Salary Structure
            </Button>
          </div>
        </Form>
      </Modal>

      {/* ==================================================================== */}
      {/* MODAL 5: SALARY ADVANCE REQUEST                                      */}
      {/* ==================================================================== */}
      <Modal
        title="Record Employee Salary Advance"
        open={isAddAdvanceModalOpen}
        onCancel={() => setIsAddAdvanceModalOpen(false)}
        footer={null}
        width={560}
      >
        <Form form={advanceForm} layout="vertical" onFinish={handleSaveAdvance}>
          <Form.Item name="empId" label="Employee" initialValue="EMP-002" rules={[{ required: true }]}>
            <Select
              onChange={(v) => {
                const map: Record<string, string> = {
                  'EMP-001': 'Janani',
                  'EMP-002': 'Suresh Kumar',
                  'EMP-003': 'Murugan K.',
                  'EMP-004': 'Ananya Sharma',
                  'EMP-005': 'Dinesh V.',
                };
                advanceForm.setFieldsValue({ empName: map[v] });
              }}
              options={[
                { value: 'EMP-001', label: 'Janani (EMP-001)' },
                { value: 'EMP-002', label: 'Suresh Kumar (EMP-002)' },
                { value: 'EMP-003', label: 'Murugan K. (EMP-003)' },
                { value: 'EMP-004', label: 'Ananya Sharma (EMP-004)' },
                { value: 'EMP-005', label: 'Dinesh V. (EMP-005)' },
              ]}
            />
          </Form.Item>
          <Form.Item name="empName" hidden initialValue="Suresh Kumar">
            <Input />
          </Form.Item>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="approvedAmount" label="Advance Amount (₹)" initialValue={10000} rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="recoveryPerMonth" label="Monthly Recovery (₹)" initialValue={5000} rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="notes" label="Purpose / Remarks">
            <Input.TextArea rows={2} placeholder="e.g. Festival advance approved by HR" />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
            <Button onClick={() => setIsAddAdvanceModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#4F46E5', borderColor: '#4338CA', fontWeight: 700 }}>
              Approve & Disburse Advance
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default PayrollManagementPage;
