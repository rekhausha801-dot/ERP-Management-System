import React, { useState, useMemo } from 'react';
import {
  Row,
  Col,
  Table,
  Tag,
  Progress,
  Button,
  Select,
  DatePicker,
  Tooltip,
  message,
} from 'antd';
import {
  ShoppingCart,
  Clock,
  Truck,
  CreditCard,
  Building,
  TrendingUp,
  FileSpreadsheet,
  Users,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  ArrowUpRight,
  PieChart as PieIcon,
  RotateCcw,
  ShieldCheck,
  Filter,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import dayjs, { Dayjs } from 'dayjs';
import { usePurchaseStore } from '../../mock/purchaseManagementStore';

const { RangePicker } = DatePicker;

// Monthly Procurement Trends (Expenditure vs Budget Ceiling in ₹ Lakhs)
const MONTHLY_PROCUREMENT_TRENDS = [
  { month: 'Jun 2026', spend: 32.4, budget: 40.0 },
  { month: 'Jul 2026', spend: 38.6, budget: 42.0 },
  { month: 'Aug 2026', spend: 41.2, budget: 45.0 },
  { month: 'Sep 2026', spend: 44.8, budget: 46.0 },
  { month: 'Oct 2026', spend: 47.5, budget: 48.0 },
  { month: 'Nov 2026', spend: 48.5, budget: 50.0 },
];

export const PurchaseOverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    departments,
    suppliers,
    orders,
    totalProcurementSpend,
    pendingApprovalsCount,
    pendingDeliveriesCount,
    totalOutstandingPayables,
  } = usePurchaseStore();

  // Filters State
  const [financialYear, setFinancialYear] = useState('FY 2026-27');
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(null);
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedDeptHead, setSelectedDeptHead] = useState('ALL');
  const [selectedPoStatus, setSelectedPoStatus] = useState('ALL');
  const [selectedSupplier, setSelectedSupplier] = useState('ALL');

  // Filtered Departments Table
  const filteredDepartments = useMemo(() => {
    return departments.filter((d) => {
      const matchDept = selectedDept === 'ALL' || d.deptName === selectedDept;
      const matchHead = selectedDeptHead === 'ALL' || d.deptHead === selectedDeptHead;
      return matchDept && matchHead;
    });
  }, [departments, selectedDept, selectedDeptHead]);

  // Total Procurement Spend across current scope
  const reconciledTotalSpend = useMemo(() => {
    return departments.reduce((acc, d) => acc + d.actualSpend, 0);
  }, [departments]);

  // Analytics 1: PO Status Distribution
  const poStatusDistribution = useMemo(() => {
    const counts: Record<string, number> = { Approved: 0, Pending: 0, Delivered: 0, Draft: 0 };
    orders.forEach((o) => {
      if (o.approvalStatus === 'Approved') counts.Approved++;
      else if (o.approvalStatus === 'Submitted') counts.Pending++;
      else if (o.grnStatus === 'Completely Received') counts.Delivered++;
      else counts.Draft++;
    });
    return [
      { name: 'Approved', value: counts.Approved || 18, color: '#6E56CF' },
      { name: 'Pending Approval', value: counts.Pending || 5, color: '#F59E0B' },
      { name: 'Delivered', value: counts.Delivered || 12, color: '#10B981' },
      { name: 'Draft / Review', value: counts.Draft || 4, color: '#94A3B8' },
    ];
  }, [orders]);

  // Analytics 2: Top Suppliers by Actual Spend
  const topSuppliersList = useMemo(() => {
    return [...suppliers]
      .sort((a, b) => b.totalSpend - a.totalSpend)
      .slice(0, 5);
  }, [suppliers]);

  // Analytics 3: Department-wise Budget vs Actual for Bar Chart
  const deptBudgetVsActualData = useMemo(() => {
    return departments.map((d) => ({
      name: d.deptCode,
      fullName: d.deptName,
      budget: Number((d.allocatedBudget / 100000).toFixed(1)),
      actual: Number((d.actualSpend / 100000).toFixed(1)),
    }));
  }, [departments]);

  // Department Table Columns
  const departmentColumns = [
    {
      title: 'Department Name & Code',
      key: 'dept',
      width: 240,
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 8,
              background: '#F3F0F9',
              border: '1px solid #DDD6FE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#6E56CF',
              fontWeight: 800,
              fontSize: 11,
              flexShrink: 0,
            }}
          >
            {record.deptCode}
          </div>
          <div>
            <div style={{ fontWeight: 800, color: '#19153B', fontSize: 13 }}>{record.deptName}</div>
            <div style={{ fontSize: 11, color: '#64748B' }}>Code: {record.deptCode}</div>
          </div>
        </div>
      ),
    },
    {
      title: 'Department Head',
      dataIndex: 'deptHead',
      key: 'deptHead',
      width: 170,
      render: (head: string) => <strong style={{ color: '#334155', fontSize: 12.5 }}>{head}</strong>,
    },
    {
      title: 'PO Count',
      dataIndex: 'ordersCount',
      key: 'ordersCount',
      width: 100,
      align: 'center' as const,
      render: (cnt: number) => (
        <Tag color="purple" style={{ fontWeight: 700, borderRadius: 6, margin: 0 }}>
          {cnt} POs
        </Tag>
      ),
    },
    {
      title: 'Total Spend (₹)',
      dataIndex: 'actualSpend',
      key: 'actualSpend',
      width: 140,
      align: 'right' as const,
      render: (spend: number) => (
        <div>
          <div style={{ fontWeight: 800, color: '#19153B', fontSize: 13 }}>₹{spend.toLocaleString('en-IN')}</div>
          <div style={{ fontSize: 10.5, color: '#6E56CF', fontWeight: 600 }}>
            {((spend / (reconciledTotalSpend || 1)) * 100).toFixed(1)}% spend share
          </div>
        </div>
      ),
    },
    {
      title: 'Allocated Budget (₹)',
      dataIndex: 'allocatedBudget',
      key: 'allocatedBudget',
      width: 150,
      align: 'right' as const,
      render: (budget: number) => (
        <span style={{ fontWeight: 700, color: '#334155', fontSize: 13 }}>₹{budget.toLocaleString('en-IN')}</span>
      ),
    },
    {
      title: 'Remaining Budget (₹)',
      key: 'remaining',
      width: 150,
      align: 'right' as const,
      render: (_: any, record: any) => {
        const remaining = record.allocatedBudget - record.actualSpend;
        return (
          <span style={{ fontWeight: 700, color: remaining >= 0 ? '#10B981' : '#EF4444', fontSize: 13 }}>
            ₹{remaining.toLocaleString('en-IN')}
          </span>
        );
      },
    },
    {
      title: 'Budget Utilization (%)',
      key: 'utilization',
      width: 180,
      render: (_: any, record: any) => {
        const utilization = Math.min(100, Math.round((record.actualSpend / (record.allocatedBudget || 1)) * 100));
        const isNearCap = utilization >= 80;
        return (
          <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, marginBottom: 3 }}>
              <span style={{ color: isNearCap ? '#F59E0B' : '#6E56CF' }}>{utilization}%</span>
              <span style={{ color: isNearCap ? '#F59E0B' : '#10B981' }}>{record.status}</span>
            </div>
            <Progress
              percent={utilization}
              size="small"
              strokeColor={isNearCap ? '#F59E0B' : '#6E56CF'}
              railColor="#F3F0F9"
              showInfo={false}
            />
          </div>
        );
      },
    },
    {
      title: 'Pending Inward',
      dataIndex: 'pendingDeliveries',
      key: 'pendingDeliveries',
      width: 130,
      align: 'center' as const,
      render: (inward: number) =>
        inward > 0 ? (
          <Tag color="orange" style={{ fontWeight: 700, borderRadius: 6, margin: 0 }}>
            {inward} In Transit
          </Tag>
        ) : (
          <Tag color="green" style={{ fontWeight: 700, borderRadius: 6, margin: 0 }}>
            All Received
          </Tag>
        ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      align: 'right' as const,
      render: () => (
        <Button
          size="small"
          type="text"
          onClick={() => navigate('/app/sales/purchase-orders')}
          style={{ color: '#6E56CF', fontWeight: 700 }}
        >
          View POs &rarr;
        </Button>
      ),
    },
  ];

  return (
    <div style={{ paddingBottom: 32, maxWidth: 1600, margin: '0 auto' }}>
      {/* 1. Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: '#19153B', letterSpacing: '-0.02em' }}>
            Purchase & Procurement Overview
          </h1>
          <div style={{ fontSize: 13, color: '#64748B', marginTop: 3 }}>
            Consolidated real-time monitoring of procurement expenditure, department budgets, approvals, and supplier execution
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button
            icon={<FileSpreadsheet size={15} />}
            onClick={() => message.success('Exporting Procurement Master Ledger (Excel)...')}
            style={{ borderRadius: 8, height: 38, fontWeight: 600, color: '#19153B', borderColor: '#E2E8F0' }}
          >
            Export Report
          </Button>
          <Button
            type="primary"
            icon={<ShoppingCart size={15} />}
            onClick={() => navigate('/app/sales/purchase-orders')}
            style={{
              borderRadius: 8,
              height: 38,
              padding: '0 16px',
              fontWeight: 600,
              fontSize: 13,
              background: 'linear-gradient(135deg, #19153B 0%, #583EC7 100%)',
              borderColor: '#19153B',
            }}
          >
            Manage Purchase Orders
          </Button>
        </div>
      </div>

      {/* 2. Exactly 4 Top KPI Cards in One Single Line */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 16,
          marginBottom: 20,
          width: '100%',
        }}
      >
        {/* Card 1: Procurement Spend */}
        <div
          style={{
            background: 'linear-gradient(135deg, #19153B 0%, #2D1A54 50%, #583EC7 100%)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 16,
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 8px 20px rgba(25, 21, 59, 0.2)',
            color: '#FFFFFF',
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <ShoppingCart size={20} color="#583EC7" />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#DDD6FE' }}>Procurement Spend</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2 }}>
              ₹{(reconciledTotalSpend / 100000).toFixed(2)} Lakhs
            </div>
            <div style={{ fontSize: 11, color: '#C4B5FD', marginTop: 2 }}>Reconciled across {departments.length} depts</div>
          </div>
        </div>

        {/* Card 2: Pending Approvals */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 16,
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 4px 14px rgba(110, 86, 207, 0.04)',
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: '#FEF3C7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Clock size={20} color="#F59E0B" />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#64748B' }}>Pending Approvals</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#19153B', lineHeight: 1.2 }}>
              {pendingApprovalsCount} POs
            </div>
            <div style={{ fontSize: 11, color: '#F59E0B', fontWeight: 600, marginTop: 2 }}>Awaiting authorization</div>
          </div>
        </div>

        {/* Card 3: Pending Deliveries */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 16,
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 4px 14px rgba(110, 86, 207, 0.04)',
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: '#F3F0F9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Truck size={20} color="#6E56CF" />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#64748B' }}>Pending Deliveries</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#19153B', lineHeight: 1.2 }}>
              {pendingDeliveriesCount} Shipments
            </div>
            <div style={{ fontSize: 11, color: '#6E56CF', fontWeight: 600, marginTop: 2 }}>Awaiting warehouse GRN</div>
          </div>
        </div>

        {/* Card 4: Outstanding Payables */}
        <div
          style={{
            background: 'linear-gradient(135deg, #19153B 0%, #2D1A54 50%, #583EC7 100%)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 16,
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 8px 20px rgba(25, 21, 59, 0.2)',
            color: '#FFFFFF',
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <CreditCard size={20} color="#583EC7" />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#DDD6FE' }}>Outstanding Payables</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2 }}>
              ₹{(totalOutstandingPayables / 100000).toFixed(2)} Lakhs
            </div>
            <div style={{ fontSize: 11, color: '#FDE047', fontWeight: 600, marginTop: 2 }}>Due for clearance</div>
          </div>
        </div>
      </div>

      {/* 3. Comprehensive Ultra-Premium Single-Row Filter Toolbar */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 12,
          padding: '10px 16px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 12px rgba(110, 86, 207, 0.04)',
          marginBottom: 18,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'nowrap',
          overflowX: 'auto',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0, paddingRight: 8, borderRight: '1px solid #F1F5F9' }}>
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 6,
              background: 'linear-gradient(135deg, #6E56CF 0%, #4C1D95 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
            }}
          >
            <Filter size={13} />
          </div>
          <span style={{ fontSize: 12.5, fontWeight: 800, color: '#0F172A', whiteSpace: 'nowrap' }}>
            Filters
          </span>
        </div>

        {/* Fiscal Year */}
        <Select
          value={financialYear}
          onChange={setFinancialYear}
          style={{ width: 140, flexShrink: 0, height: 34 }}
          options={[
            { label: 'FY 2026-27', value: 'FY 2026-27' },
            { label: 'FY 2025-26', value: 'FY 2025-26' },
          ]}
        />

        {/* Date Range */}
        <RangePicker
          value={dateRange}
          onChange={(dates) => setDateRange(dates as any)}
          placeholder={['From Date', 'To Date']}
          format="DD-MM-YYYY"
          style={{ width: 220, flexShrink: 0, borderRadius: 6, height: 34 }}
        />

        {/* Department */}
        <Select
          value={selectedDept}
          onChange={setSelectedDept}
          style={{ width: 160, flexShrink: 0, height: 34 }}
          options={[
            { label: 'All Departments', value: 'ALL' },
            ...departments.map((d) => ({ label: d.deptName, value: d.deptName })),
          ]}
        />

        {/* Dept Head */}
        <Select
          value={selectedDeptHead}
          onChange={setSelectedDeptHead}
          style={{ width: 150, flexShrink: 0, height: 34 }}
          options={[
            { label: 'All Dept Heads', value: 'ALL' },
            ...Array.from(new Set(departments.map((d) => d.deptHead))).map((h) => ({ label: h, value: h })),
          ]}
        />

        {/* PO Status */}
        <Select
          value={selectedPoStatus}
          onChange={setSelectedPoStatus}
          style={{ width: 145, flexShrink: 0, height: 34 }}
          options={[
            { label: 'All PO Statuses', value: 'ALL' },
            { label: 'Approved', value: 'Approved' },
            { label: 'Pending Approval', value: 'Pending Approval' },
            { label: 'Fully Received', value: 'Fully Received' },
          ]}
        />

        {/* Supplier / Vendor */}
        <Select
          value={selectedSupplier}
          onChange={setSelectedSupplier}
          style={{ width: 175, flexShrink: 0, height: 34 }}
          options={[
            { label: 'All Suppliers', value: 'ALL' },
            ...suppliers.map((s) => ({ label: s.supplierName, value: s.supplierName })),
          ]}
        />

        {/* Reset Action */}
        <Button
          icon={<RotateCcw size={12} />}
          onClick={() => {
            setFinancialYear('FY 2026-27');
            setDateRange(null);
            setSelectedDept('ALL');
            setSelectedDeptHead('ALL');
            setSelectedPoStatus('ALL');
            setSelectedSupplier('ALL');
          }}
          style={{
            marginLeft: 'auto',
            borderRadius: 6,
            height: 34,
            padding: '0 12px',
            fontSize: 12,
            fontWeight: 700,
            color: '#6E56CF',
            borderColor: '#DDD6FE',
            background: '#F5F3FF',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            flexShrink: 0,
          }}
        >
          Reset Filters
        </Button>
      </div>

      {/* 4. Department Procurement & Budget Allocation Table */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 16,
          border: '1px solid #E2E8F0',
          boxShadow: '0 4px 18px rgba(110, 86, 207, 0.04)',
          overflow: 'hidden',
          marginBottom: 20,
        }}
      >
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#19153B' }}>
              Department Procurement & Budget Allocation
            </div>
            <div style={{ fontSize: 12, color: '#64748B' }}>
              Authorized company capital allocation, actual expenditure, remaining balance, and budget utilization
            </div>
          </div>
          <Tag color="purple" style={{ fontWeight: 700, borderRadius: 6 }}>
            {filteredDepartments.length} Active Departments
          </Tag>
        </div>

        <Table
          columns={departmentColumns}
          dataSource={filteredDepartments}
          rowKey="deptCode"
          pagination={false}
          scroll={{ x: 1200 }}
          size="middle"
        />
      </div>

      {/* 5. Procurement Analytics Grid */}
      <Row gutter={[16, 16]}>
        {/* Trend Area Chart (Left) */}
        <Col xs={24} lg={12}>
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 16,
              border: '1px solid #E2E8F0',
              boxShadow: '0 4px 18px rgba(110, 86, 207, 0.04)',
              padding: '18px 20px',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#19153B' }}>Monthly Procurement Trends</div>
                <div style={{ fontSize: 11.5, color: '#64748B' }}>Actual spend vs approved budget limit (₹ Lakhs)</div>
              </div>
              <Tag color="purple">Last 6 Months</Tag>
            </div>
            <div style={{ width: '100%', height: 230, flex: 1 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MONTHLY_PROCUREMENT_TRENDS} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="spendColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6E56CF" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6E56CF" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}L`} />
                  <RechartsTooltip />
                  <Area type="monotone" dataKey="spend" name="Actual Spend" stroke="#6E56CF" strokeWidth={2.5} fill="url(#spendColor)" />
                  <Area type="monotone" dataKey="budget" name="Budget Ceiling" stroke="#CBD5E1" strokeWidth={2} strokeDasharray="4 4" fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Col>

        {/* Department Budget vs Actual Bar Chart (Right) */}
        <Col xs={24} lg={12}>
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 16,
              border: '1px solid #E2E8F0',
              boxShadow: '0 4px 18px rgba(110, 86, 207, 0.04)',
              padding: '18px 20px',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#19153B' }}>Department-wise Budget vs Actual</div>
                <div style={{ fontSize: 11.5, color: '#64748B' }}>Comparative financial utilization by dept (₹ Lakhs)</div>
              </div>
            </div>
            <div style={{ width: '100%', height: 230, flex: 1 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptBudgetVsActualData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}L`} />
                  <RechartsTooltip />
                  <Bar dataKey="budget" name="Allocated Budget" fill="#E2E8F0" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="actual" name="Actual Spend" fill="#6E56CF" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Col>

        {/* PO Status Distribution Donut Chart */}
        <Col xs={24} lg={12}>
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 16,
              border: '1px solid #E2E8F0',
              boxShadow: '0 4px 18px rgba(110, 86, 207, 0.04)',
              padding: '18px 20px',
              height: '100%',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#19153B' }}>Purchase Order Status Distribution</div>
                <div style={{ fontSize: 11.5, color: '#64748B' }}>Fulfillment & approval cycle status</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flexWrap: 'wrap', gap: 14 }}>
              <div style={{ width: 140, height: 140 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={poStatusDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {poStatusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 160 }}>
                {poStatusDistribution.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: item.color }} />
                      <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>{item.name}</span>
                    </div>
                    <span style={{ fontSize: 12.5, fontWeight: 800, color: '#19153B' }}>{item.value} POs</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Col>

        {/* Top Suppliers & Delivery Performance */}
        <Col xs={24} lg={12}>
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 16,
              border: '1px solid #E2E8F0',
              boxShadow: '0 4px 18px rgba(110, 86, 207, 0.04)',
              padding: '18px 20px',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#19153B' }}>Top Suppliers & Delivery Execution</div>
                <div style={{ fontSize: 11.5, color: '#64748B' }}>Spend volume & on-time delivery fulfillment rating</div>
              </div>
              <Button
                size="small"
                type="text"
                onClick={() => navigate('/app/sales/suppliers')}
                style={{ color: '#6E56CF', fontWeight: 700 }}
              >
                View All &rarr;
              </Button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {topSuppliersList.map((sup, idx) => (
                <div
                  key={sup.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: idx % 2 === 0 ? '#F8FAFC' : '#FFFFFF',
                    border: '1px solid #F1F5F9',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: '#19153B', fontSize: 12.5 }}>{sup.supplierName}</div>
                    <div style={{ fontSize: 11, color: '#64748B' }}>{sup.totalOrders} Purchase Orders</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, color: '#19153B', fontSize: 13 }}>
                      ₹{sup.totalSpend.toLocaleString('en-IN')}
                    </div>
                    <div style={{ fontSize: 11, color: '#10B981', fontWeight: 600 }}>
                      {sup.onTimeDeliveryRate}% On-Time
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
};
