import React, { useEffect, useState } from 'react';
import { financeService } from '../../services/financeService';
import {
  Card,
  Table,
  Button,
  Tag,
  Row,
  Col,
  Space,
  Modal,
  Dropdown,
  Avatar,
  Badge,
  Select,
  Typography,
  message,
  Tooltip,
} from 'antd';
import type { MenuProps } from 'antd';
import {
  Wallet,
  Building2,
  Bell,
  ChevronDown,
  LayoutDashboard,
  FileText,
  DollarSign,
  CreditCard,
  BarChart3,
  Settings,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  TrendingUp,
  Receipt,
  FileSpreadsheet,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Send,
  Eye,
  Plus,
  ArrowRight,
  AlertCircle,
  Wrench,
  Percent,
  Zap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const { Text } = Typography;

export const FinanceDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedCompany, setSelectedCompany] = useState('ABC Enterprises');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'invoices' | 'expenses' | 'payments' | 'reports' | 'settings'>('dashboard');
  const [revenuePeriod, setRevenuePeriod] = useState('This Month');
  const [expensePeriod, setExpensePeriod] = useState('This Month');
  const [summaryData, setSummaryData] = useState<any>(null);

  useEffect(() => {
    financeService.getSummary().then((data) => {
      if (data) setSummaryData(data);
    }).catch(() => {});
  }, []);

  // Company Selection Dropdown Menu
  const companyMenu: MenuProps = {
    items: [
      { key: '1', label: 'ABC Enterprises', icon: <Building2 size={14} color="#7B2CDE" /> },
      { key: '2', label: 'Apex Precision Works', icon: <Building2 size={14} color="#7B2CDE" /> },
      { key: '3', label: 'Southern Automations', icon: <Building2 size={14} color="#7B2CDE" /> },
    ],
    onClick: ({ key }) => {
      if (key === '1') setSelectedCompany('ABC Enterprises');
      if (key === '2') setSelectedCompany('Apex Precision Works');
      if (key === '3') setSelectedCompany('Southern Automations');
    },
  };

  // Recent Transactions Data (Exact match with reference image)
  const transactions = [
    {
      key: '1',
      date: '2026-11-25',
      type: 'Invoice',
      typeColor: '#F3E8FF',
      typeTextColor: '#4C1D95',
      description: 'Service Invoice #INV-0048',
      customerVendor: 'Apex Industries',
      amount: '₹7,080',
      status: 'Paid',
      statusBg: '#DEF7EC',
      statusColor: '#03543F',
    },
    {
      key: '2',
      date: '2026-11-24',
      type: 'Payment',
      typeColor: '#DEF7EC',
      typeTextColor: '#03543F',
      description: 'Customer Payment',
      customerVendor: 'Sri Traders',
      amount: '₹5,000',
      status: 'Completed',
      statusBg: '#DEF7EC',
      statusColor: '#03543F',
    },
    {
      key: '3',
      date: '2026-11-23',
      type: 'Expense',
      typeColor: '#FEF3C7',
      typeTextColor: '#92400E',
      description: 'Stationery & Office Supplies',
      customerVendor: 'Office Expenses',
      amount: '₹2,500',
      status: 'Approved',
      statusBg: '#EFF6FF',
      statusColor: '#1E40AF',
    },
    {
      key: '4',
      date: '2026-11-22',
      type: 'Invoice',
      typeColor: '#F3E8FF',
      typeTextColor: '#4C1D95',
      description: 'Service Invoice #INV-0047',
      customerVendor: 'Metro Rail Consortium',
      amount: '₹1,41,600',
      status: 'Pending',
      statusBg: '#FEF3C7',
      statusColor: '#92400E',
    },
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
        minHeight: '100%',
        backgroundColor: '#F8F5FF',
        padding: '16px 20px 32px',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      }}
    >
      {/* ============================================================== */}
      {/* 1. TOP HEADER (Company Selector, Notifications, Avatar)        */}
      {/* ============================================================== */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        <Dropdown menu={companyMenu} trigger={['click']}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              backgroundColor: '#FFFFFF',
              padding: '8px 18px',
              borderRadius: 24,
              cursor: 'pointer',
              border: '1px solid #ECE8F6',
              boxShadow: '0 2px 10px rgba(75, 0, 130, 0.04)',
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: '#F3E8FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Building2 size={16} color="#4B0082" />
            </div>
            <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 14 }}>{selectedCompany}</span>
            <ChevronDown size={14} color="#7B2CDE" />
          </div>
        </Dropdown>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Badge count={2} size="small" offset={[-2, 4]} style={{ backgroundColor: '#EF4444' }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(75, 0, 130, 0.08)',
                cursor: 'pointer',
                border: '1px solid #ECE8F6',
              }}
            >
              <Bell size={18} color="#4B0082" />
            </div>
          </Badge>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer',
              backgroundColor: '#FFFFFF',
              padding: '5px 14px 5px 6px',
              borderRadius: 30,
              border: '1px solid #ECE8F6',
              boxShadow: '0 2px 8px rgba(75, 0, 130, 0.06)',
            }}
          >
            <Avatar style={{ backgroundColor: '#4B0082', fontWeight: 700, fontSize: 14, color: '#FFFFFF' }} size={32}>
              K
            </Avatar>
            <span style={{ fontWeight: 700, color: '#1E1B4B', fontSize: 13.5 }}>Kumar</span>
            <ChevronDown size={14} color="#6B7280" />
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. HERO BANNER: Finance & Accounts Management                  */}
      {/* ============================================================== */}
      <div
        style={{
          position: 'relative',
          borderRadius: 24,
          background: 'linear-gradient(135deg, #F3EAFF 0%, #E8DCFE 50%, #DDD0FB 100%)',
          border: '1px solid #D8C5F8',
          boxShadow: '0 6px 24px rgba(75, 0, 130, 0.06)',
          padding: '24px 30px',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: 130,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, zIndex: 2, maxWidth: '65%' }}>
          <div
            style={{
              width: 66,
              height: 66,
              borderRadius: 20,
              background: 'linear-gradient(135deg, #7B2CDE 0%, #4B0082 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 18px rgba(75, 0, 130, 0.3)',
              flexShrink: 0,
            }}
          >
            <Wallet size={36} color="#FFFFFF" />
          </div>
          <div>
            <h1
              style={{
                fontSize: 26,
                fontWeight: 900,
                color: '#1E0538',
                margin: 0,
                letterSpacing: '-0.5px',
                lineHeight: 1.2,
              }}
            >
              Finance & Accounts Management
            </h1>
            <p style={{ fontSize: 13.5, color: '#4B3869', fontWeight: 500, margin: '6px 0 0' }}>
              Track payments, manage invoices, expenses and keep your finances in order.
            </p>
            <div
              style={{
                height: 3,
                width: 140,
                background: 'linear-gradient(90deg, #4B0082 0%, #7B2CDE 100%)',
                borderRadius: 2,
                marginTop: 8,
              }}
            />
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. TOP 4 KPI CARDS (Total Invoiced, Paid, Receivables, Overdue) */}
      {/* ============================================================== */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 16,
        }}
      >
        {/* Card 1: Total Invoiced */}
        <div
          style={{
            backgroundColor: '#FAF5FF',
            borderRadius: 20,
            border: '1px solid #E9D8FD',
            padding: '14px 14px',
            boxShadow: '0 2px 10px rgba(75, 0, 130, 0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 40, flexShrink: 0,
                height: 40,
                borderRadius: 14,
                backgroundColor: '#7B2CDE',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(123, 44, 222, 0.3)',
              }}
            >
              <Wallet size={22} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Total Invoiced</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.2 }}>₹10.21L</div>
              <div style={{ fontSize: 10.5, color: '#059669', fontWeight: 700, marginTop: 2 }}>
                ↑ +16.4% • 5 Invoices
              </div>
            </div>
          </div>
          <div style={{ width: 24, height: 24, flexShrink: 0, borderRadius: '50%', backgroundColor: '#EDE3FE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ChevronRight size={14} color="#7B2CDE" />
          </div>
        </div>

        {/* Card 2: Paid Collections */}
        <div
          style={{
            backgroundColor: '#F0FDF4',
            borderRadius: 20,
            border: '1px solid #DCFCE7',
            padding: '14px 14px',
            boxShadow: '0 2px 10px rgba(5, 150, 105, 0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 40, flexShrink: 0,
                height: 40,
                borderRadius: 14,
                backgroundColor: '#10B981',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
              }}
            >
              <Receipt size={22} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Paid Collections</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.2 }}>₹3.63L</div>
              <div style={{ fontSize: 10.5, color: '#059669', fontWeight: 700, marginTop: 2 }}>
                ↑ +36% • Cleared
              </div>
            </div>
          </div>
          <div style={{ width: 24, height: 24, flexShrink: 0, borderRadius: '50%', backgroundColor: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ChevronRight size={14} color="#10B981" />
          </div>
        </div>

        {/* Card 3: Receivables */}
        <div
          style={{
            backgroundColor: '#FFFBEB',
            borderRadius: 20,
            border: '1px solid #FEF3C7',
            padding: '14px 14px',
            boxShadow: '0 2px 10px rgba(217, 119, 6, 0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 40, flexShrink: 0,
                height: 40,
                borderRadius: 14,
                backgroundColor: '#F59E0B',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
              }}
            >
              <Clock size={22} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Receivables</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.2 }}>₹6.58L</div>
              <div style={{ fontSize: 10.5, color: '#D97706', fontWeight: 700, marginTop: 2 }}>
                ↑ +30 Days • Active Due
              </div>
            </div>
          </div>
          <div style={{ width: 24, height: 24, flexShrink: 0, borderRadius: '50%', backgroundColor: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ChevronRight size={14} color="#F59E0B" />
          </div>
        </div>

        {/* Card 4: Overdue Dues */}
        <div
          style={{
            backgroundColor: '#EFF6FF',
            borderRadius: 20,
            border: '1px solid #DBEAFE',
            padding: '14px 14px',
            boxShadow: '0 2px 10px rgba(37, 99, 235, 0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 40, flexShrink: 0,
                height: 40,
                borderRadius: 14,
                backgroundColor: '#3B82F6',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
              }}
            >
              <FileText size={22} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Overdue Dues</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.2 }}>1 Critical</div>
              <div style={{ fontSize: 10.5, color: '#EF4444', fontWeight: 700, marginTop: 2 }}>
                ↓ -5.2% • Immediate Action
              </div>
            </div>
          </div>
          <div style={{ width: 24, height: 24, flexShrink: 0, borderRadius: '50%', backgroundColor: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ChevronRight size={14} color="#3B82F6" />
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. HORIZONTAL NAVIGATION TABS (Dashboard, Invoices, Expenses...) */}
      {/* ============================================================== */}
      <div
        style={{
          display: 'flex',
          gap: 10,
          flexWrap: 'wrap',
          marginTop: 4,
        }}
      >
        {[
          { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={15} /> },
          { key: 'invoices', label: 'Invoices', icon: <FileText size={15} /> },
          { key: 'expenses', label: 'Expenses', icon: <Wallet size={15} /> },
          { key: 'payments', label: 'Payments', icon: <CreditCard size={15} /> },
          { key: 'reports', label: 'Reports', icon: <BarChart3 size={15} /> },
          { key: 'settings', label: 'Settings', icon: <Settings size={15} /> },
        ].map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key as any);
                if (tab.key === 'invoices') navigate('/app/services/billing');
                if (tab.key === 'expenses') navigate('/app/finance/expenses');
                if (tab.key === 'payments') navigate('/app/billing/payments-received');
                if (tab.key === 'reports') navigate('/app/reports/financial');
                if (tab.key === 'settings') navigate('/app/settings/tax');
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 18px',
                borderRadius: 20,
                border: 'none',
                background: isActive
                  ? 'linear-gradient(135deg, #7B2CDE 0%, #4B0082 100%)'
                  : '#FFFFFF',
                color: isActive ? '#FFFFFF' : '#4B3869',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
                boxShadow: isActive
                  ? '0 4px 14px rgba(75, 0, 130, 0.25)'
                  : '0 2px 6px rgba(0, 0, 0, 0.02)',
                transition: 'all 0.18s ease',
              }}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ============================================================== */}
      {/* 5. MIDDLE 3-PANEL ROW: Revenue Overview, Expense Category, Quick Actions */}
      {/* ============================================================== */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(330px, 1.25fr) minmax(350px, 1.35fr) minmax(260px, 1fr)',
          gap: 16,
          alignItems: 'stretch',
        }}
      >
        {/* Panel 1: Revenue Overview Chart Box */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 22,
            border: '1px solid #ECE8F6',
            boxShadow: '0 4px 16px rgba(75, 0, 130, 0.04)',
            padding: '20px 20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minWidth: 0,
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: '#FAF5FF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid #F3E8FF',
                  flexShrink: 0,
                }}
              >
                <TrendingUp size={16} color="#7B2CDE" />
              </div>
              <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 14.5, whiteSpace: 'nowrap' }}>Revenue Overview</span>
            </div>
            <Select
              size="small"
              value={revenuePeriod}
              onChange={setRevenuePeriod}
              style={{ width: 118, flexShrink: 0 }}
              options={[{ value: 'This Month', label: 'This Month' }, { value: 'Last Month', label: 'Last Month' }, { value: 'This Year', label: 'This Year' }]}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* SVG Interactive Line Sparkline matching reference */}
            <div style={{ flex: 1, height: 140, display: 'flex', alignItems: 'center', minWidth: 0 }}>
              <svg viewBox="0 0 310 145" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                <defs>
                  <linearGradient id="purpleGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7B2CDE" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#7B2CDE" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Horizontal Guidelines */}
                <line x1="32" y1="20" x2="300" y2="20" stroke="#F5F3FB" strokeDasharray="3 3" />
                <line x1="32" y1="52" x2="300" y2="52" stroke="#F5F3FB" strokeDasharray="3 3" />
                <line x1="32" y1="84" x2="300" y2="84" stroke="#F5F3FB" strokeDasharray="3 3" />
                <line x1="32" y1="116" x2="300" y2="116" stroke="#F3F4F6" />

                {/* Y Axis Labels */}
                <text x="10" y="24" fontSize="9.5" fill="#9CA3AF" fontWeight="600">8L</text>
                <text x="10" y="56" fontSize="9.5" fill="#9CA3AF" fontWeight="600">6L</text>
                <text x="10" y="88" fontSize="9.5" fill="#9CA3AF" fontWeight="600">4L</text>
                <text x="10" y="120" fontSize="9.5" fill="#9CA3AF" fontWeight="600">0L</text>

                {/* Filled Area */}
                <path
                  d="M 45,96 Q 95,80 145,62 T 245,50 T 290,28 L 290,116 L 45,116 Z"
                  fill="url(#purpleGrad)"
                />
                {/* Smooth Curve */}
                <path
                  d="M 45,96 Q 95,80 145,62 T 245,50 T 290,28"
                  fill="none"
                  stroke="#7B2CDE"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />

                {/* Data Points */}
                <circle cx="45" cy="96" r="3.5" fill="#7B2CDE" />
                <circle cx="100" cy="80" r="3.5" fill="#7B2CDE" />
                <circle cx="150" cy="62" r="3.5" fill="#7B2CDE" />
                <circle cx="200" cy="56" r="3.5" fill="#7B2CDE" />
                <circle cx="250" cy="50" r="3.5" fill="#7B2CDE" />
                <circle cx="290" cy="28" r="5" fill="#4B0082" stroke="#FFFFFF" strokeWidth="2.5" />

                {/* X Axis Labels */}
                <text x="36" y="134" fontSize="9" fill="#9CA3AF" fontWeight="500">Nov 1</text>
                <text x="90" y="134" fontSize="9" fill="#9CA3AF" fontWeight="500">Nov 7</text>
                <text x="140" y="134" fontSize="9" fill="#9CA3AF" fontWeight="500">Nov 14</text>
                <text x="190" y="134" fontSize="9" fill="#9CA3AF" fontWeight="500">Nov 21</text>
                <text x="240" y="134" fontSize="9" fill="#9CA3AF" fontWeight="500">Nov 28</text>
              </svg>
            </div>

            {/* Right Summary Totals */}
            <div style={{ width: 105, display: 'flex', flexDirection: 'column', gap: 12, flexShrink: 0 }}>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Total Revenue</div>
                <div style={{ fontSize: 18, fontWeight: 900, color: '#1E1B4B', letterSpacing: '-0.3px', margin: '2px 0' }}>₹6.42L</div>
                <div style={{ fontSize: 11, color: '#059669', fontWeight: 800 }}>↑ 18.5%</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Total Expenses</div>
                <div style={{ fontSize: 18, fontWeight: 900, color: '#1E1B4B', letterSpacing: '-0.3px', margin: '2px 0' }}>₹3.12L</div>
                <div style={{ fontSize: 11, color: '#059669', fontWeight: 800 }}>↑ 12.3%</div>
              </div>
            </div>
          </div>
        </div>

        {/* Panel 2: Expense Category Donut Box */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 22,
            border: '1px solid #ECE8F6',
            boxShadow: '0 4px 16px rgba(75, 0, 130, 0.04)',
            padding: '20px 20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minWidth: 0,
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: '#FAF5FF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid #F3E8FF',
                  flexShrink: 0,
                }}
              >
                <Wallet size={16} color="#7B2CDE" />
              </div>
              <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 14.5, whiteSpace: 'nowrap' }}>Expense Category</span>
            </div>
            <Select
              size="small"
              value={expensePeriod}
              onChange={setExpensePeriod}
              style={{ width: 118, flexShrink: 0 }}
              options={[{ value: 'This Month', label: 'This Month' }, { value: 'Quarterly', label: 'Quarterly' }]}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {/* SVG Donut Chart */}
            <div style={{ position: 'relative', width: 118, height: 118, flexShrink: 0 }}>
              <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                {/* Background Ring */}
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#F3F4F6" strokeWidth="4.8" />
                {/* Service & AMC: 42% (Purple) */}
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#7B2CDE" strokeWidth="4.8" strokeDasharray="42 58" strokeDashoffset="0" />
                {/* Equipment: 20% (Blue) */}
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#3B82F6" strokeWidth="4.8" strokeDasharray="20 80" strokeDashoffset="-42" />
                {/* Office & Admin: 15% (Cyan) */}
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#06B6D4" strokeWidth="4.8" strokeDasharray="15 85" strokeDashoffset="-62" />
                {/* Travel & Transport: 12% (Pink) */}
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#EC4899" strokeWidth="4.8" strokeDasharray="12 88" strokeDashoffset="-77" />
                {/* Others: 11% (Emerald) */}
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#10B981" strokeWidth="4.8" strokeDasharray="11 89" strokeDashoffset="-89" />
              </svg>
              {/* Inner Donut Text */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span style={{ fontSize: 15, fontWeight: 900, color: '#1E1B4B' }}>₹3.12L</span>
                <span style={{ fontSize: 9, color: '#6B7280', fontWeight: 600 }}>Total Expenses</span>
              </div>
            </div>

            {/* Donut Legend */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11, minWidth: 0 }}>
              {[
                { label: 'Service & AMC', pct: '42%', val: '₹1.31L', dot: '#7B2CDE' },
                { label: 'Equipment', pct: '20%', val: '₹0.62L', dot: '#3B82F6' },
                { label: 'Office & Admin', pct: '15%', val: '₹0.47L', dot: '#06B6D4' },
                { label: 'Travel & Transport', pct: '12%', val: '₹0.37L', dot: '#EC4899' },
                { label: 'Others', pct: '11%', val: '₹0.35L', dot: '#10B981' },
              ].map((row, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, overflow: 'hidden' }}>
                    <div style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: row.dot, flexShrink: 0 }} />
                    <span style={{ color: '#4B5563', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{row.label}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                    <span style={{ color: '#9CA3AF', fontSize: 10 }}>{row.pct}</span>
                    <strong style={{ color: '#1F2937', fontSize: 11 }}>{row.val}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Panel 3: Quick Actions 4 Grid */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 22,
            border: '1px solid #ECE8F6',
            boxShadow: '0 4px 16px rgba(75, 0, 130, 0.04)',
            padding: '18px 18px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            overflow: 'hidden',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Zap size={18} color="#7B2CDE" />
            <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 15 }}>Quick Actions</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, flex: 1, width: '100%', boxSizing: 'border-box' }}>
            {/* Action 1: Generate Invoice */}
            <div
              onClick={() => navigate('/app/services/billing')}
              style={{
                background: 'linear-gradient(135deg, #FAF5FF 0%, #F5EEFF 100%)',
                borderRadius: 16,
                border: '1px solid #E9D8FD',
                padding: '12px 12px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 8,
                boxShadow: '0 2px 8px rgba(123, 44, 222, 0.06)',
                transition: 'all 0.15s ease',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <div style={{ width: 30, height: 30, borderRadius: 9, backgroundColor: '#EDE3FE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Receipt size={15} color="#7B2CDE" />
                </div>
                <ChevronRight size={14} color="#7B2CDE" style={{ flexShrink: 0 }} />
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.25 }}>
                Generate Invoice
              </div>
            </div>

            {/* Action 2: Record Expense */}
            <div
              onClick={() => navigate('/app/finance/expenses')}
              style={{
                background: 'linear-gradient(135deg, #F0FDF4 0%, #E7FCEE 100%)',
                borderRadius: 16,
                border: '1px solid #DCFCE7',
                padding: '12px 12px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 8,
                boxShadow: '0 2px 8px rgba(16, 185, 129, 0.06)',
                transition: 'all 0.15s ease',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <div style={{ width: 30, height: 30, borderRadius: 9, backgroundColor: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Wallet size={15} color="#10B981" />
                </div>
                <ChevronRight size={14} color="#10B981" style={{ flexShrink: 0 }} />
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.25 }}>
                Record Expense
              </div>
            </div>

            {/* Action 3: Make Payment */}
            <div
              onClick={() => navigate('/app/billing/payments-received')}
              style={{
                background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF6D8 100%)',
                borderRadius: 16,
                border: '1px solid #FEF3C7',
                padding: '12px 12px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 8,
                boxShadow: '0 2px 8px rgba(245, 158, 11, 0.06)',
                transition: 'all 0.15s ease',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <div style={{ width: 30, height: 30, borderRadius: 9, backgroundColor: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <CreditCard size={15} color="#F59E0B" />
                </div>
                <ChevronRight size={14} color="#F59E0B" style={{ flexShrink: 0 }} />
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.25 }}>
                Make Payment
              </div>
            </div>

            {/* Action 4: View Reports */}
            <div
              onClick={() => navigate('/app/reports/financial')}
              style={{
                background: 'linear-gradient(135deg, #EFF6FF 0%, #E5F0FF 100%)',
                borderRadius: 16,
                border: '1px solid #DBEAFE',
                padding: '12px 12px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 8,
                boxShadow: '0 2px 8px rgba(59, 130, 246, 0.06)',
                transition: 'all 0.15s ease',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <div style={{ width: 30, height: 30, borderRadius: 9, backgroundColor: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <FileSpreadsheet size={15} color="#3B82F6" />
                </div>
                <ChevronRight size={14} color="#3B82F6" style={{ flexShrink: 0 }} />
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.25 }}>
                View Reports
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 6. BOTTOM ROW: Recent Transactions Table & Outstanding Balance */}
      {/* ============================================================== */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.9fr 1fr',
          gap: 16,
        }}
      >
        {/* Left: Recent Transactions Clean Table */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 20,
            border: '1px solid #ECE8F6',
            boxShadow: '0 2px 12px rgba(75, 0, 130, 0.04)',
            padding: '18px 20px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: '#F3E8FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Receipt size={16} color="#7B2CDE" />
              </div>
              <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 15 }}>Recent Transactions</span>
            </div>
            <Button
              type="link"
              onClick={() => navigate('/app/billing/history')}
              style={{ fontWeight: 700, color: '#7B2CDE', padding: 0 }}
            >
              View All
            </Button>
          </div>

          <div style={{ overflowX: 'auto', width: '100%' }}>
            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, textAlign: 'left' }}>
              <thead>
                <tr style={{ color: '#6B7280', fontSize: 11, borderBottom: '1px solid #F3F4F6' }}>
                  <th style={{ padding: '8px 10px', fontWeight: 700 }}>Date</th>
                  <th style={{ padding: '8px 10px', fontWeight: 700 }}>Type</th>
                  <th style={{ padding: '8px 10px', fontWeight: 700 }}>Description</th>
                  <th style={{ padding: '8px 10px', fontWeight: 700 }}>Customer / Vendor</th>
                  <th style={{ padding: '8px 10px', fontWeight: 700 }}>Amount</th>
                  <th style={{ padding: '8px 10px', fontWeight: 700 }}>Status</th>
                  <th style={{ padding: '8px 10px', fontWeight: 700, textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.key} style={{ borderBottom: '1px solid #F9FAFB', fontSize: 12 }}>
                    <td style={{ padding: '12px 10px', color: '#4B5563', whiteSpace: 'nowrap' }}>{tx.date}</td>
                    <td style={{ padding: '12px 10px' }}>
                      <span
                        style={{
                          backgroundColor: tx.typeColor,
                          color: tx.typeTextColor,
                          padding: '3px 10px',
                          borderRadius: 12,
                          fontWeight: 700,
                          fontSize: 11,
                        }}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td style={{ padding: '12px 10px', fontWeight: 600, color: '#1E1B4B' }}>{tx.description}</td>
                    <td style={{ padding: '12px 10px', color: '#4B5563' }}>{tx.customerVendor}</td>
                    <td style={{ padding: '12px 10px', fontWeight: 800, color: '#1E1B4B' }}>{tx.amount}</td>
                    <td style={{ padding: '12px 10px' }}>
                      <span
                        style={{
                          backgroundColor: tx.statusBg,
                          color: tx.statusColor,
                          padding: '3px 10px',
                          borderRadius: 12,
                          fontWeight: 700,
                          fontSize: 11,
                        }}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 10px', textAlign: 'center' }}>
                      <Button
                        size="small"
                        type="link"
                        onClick={() => message.info(`Viewing details for ${tx.description}`)}
                        style={{ color: '#7B2CDE', fontWeight: 700, fontSize: 12, padding: 0 }}
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Outstanding Balance & Payment Status Stack */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 20,
            border: '1px solid #ECE8F6',
            boxShadow: '0 2px 12px rgba(75, 0, 130, 0.04)',
            padding: '18px 20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Receipt size={16} color="#7B2CDE" />
                <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 15 }}>Outstanding Balance</span>
              </div>
              <Button
                type="link"
                size="small"
                onClick={() => navigate('/app/billing/outstanding-receivables')}
                style={{ color: '#7B2CDE', fontWeight: 700, fontSize: 12, padding: 0 }}
              >
                View Details
              </Button>
            </div>

            <div style={{ fontSize: 26, fontWeight: 900, color: '#1E1B4B', margin: '6px 0 14px' }}>
              ₹6.58L
            </div>

            {/* Critical Overdue Warning Pill Banner */}
            <div
              style={{
                backgroundColor: '#FAF5FF',
                border: '1px solid #E9D8FD',
                borderRadius: 14,
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
                cursor: 'pointer',
              }}
              onClick={() => message.warning('1 invoice overdue by 34 days!')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={15} color="#DC2626" />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#1E1B4B' }}>1 Critical Overdue</div>
                  <div style={{ fontSize: 10.5, color: '#6B7280' }}>Action required immediately</div>
                </div>
              </div>
              <ChevronRight size={14} color="#7B2CDE" />
            </div>

            {/* Payment Status Segmented Progress Bar */}
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#1E1B4B', marginBottom: 8 }}>
                Payment Status
              </div>

              {/* Multi-colored Progress Bar matching image */}
              <div
                style={{
                  height: 10,
                  borderRadius: 6,
                  overflow: 'hidden',
                  display: 'flex',
                  backgroundColor: '#F3F4F6',
                  marginBottom: 12,
                }}
              >
                <div style={{ width: '71%', backgroundColor: '#10B981' }} title="Paid 71%" />
                <div style={{ width: '12%', backgroundColor: '#F59E0B' }} title="Partial 12%" />
                <div style={{ width: '7%', backgroundColor: '#EC4899' }} title="Overdue 7%" />
                <div style={{ width: '10%', backgroundColor: '#5B21B6' }} title="Pending 10%" />
              </div>

              {/* Status Breakdown Indicators */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '8px 12px',
                  fontSize: 11,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10B981' }} />
                    <span style={{ color: '#4B5563', fontWeight: 600 }}>Paid</span>
                  </div>
                  <div style={{ color: '#6B7280', fontSize: 10.5, marginLeft: 14 }}>71% ₹3.63L</div>
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
                    <span style={{ color: '#4B5563', fontWeight: 600 }}>Partial</span>
                  </div>
                  <div style={{ color: '#6B7280', fontSize: 10.5, marginLeft: 14 }}>12% ₹0.82L</div>
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#EC4899' }} />
                    <span style={{ color: '#4B5563', fontWeight: 600 }}>Overdue</span>
                  </div>
                  <div style={{ color: '#6B7280', fontSize: 10.5, marginLeft: 14 }}>7% ₹0.36L</div>
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#5B21B6' }} />
                    <span style={{ color: '#4B5563', fontWeight: 600 }}>Pending</span>
                  </div>
                  <div style={{ color: '#6B7280', fontSize: 10.5, marginLeft: 14 }}>10% ₹0.52L</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinanceDashboardPage;

