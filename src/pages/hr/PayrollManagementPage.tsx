import React, { useState } from 'react';
import {
  Row,
  Col,
  Button,
  message,
} from 'antd';
import {
  Wallet,
  Users,
  Coins,
  Clock,
  CheckCircle2,
  Download,
  Building,
  Play,
  Layers,
  Sliders,
  FileText,
  HandCoins,
  BarChart3,
  TrendingUp,
  DollarSign,
  Hourglass,
  ArrowRight,
} from 'lucide-react';

export const PayrollManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');

  const recentPayments = [
    { empName: 'Murugan K', month: 'Nov 2026', netSalary: '₹20,600', paymentDate: '21-11-2026', status: 'Paid' },
    { empName: 'Dinesh V', month: 'Nov 2026', netSalary: '₹19,200', paymentDate: '21-11-2026', status: 'Paid' },
    { empName: 'Suresh R', month: 'Nov 2026', netSalary: '₹27,500', paymentDate: '20-11-2026', status: 'Paid' },
  ];

  const pendingApprovals = [
    { empName: 'Ramesh P', requestType: 'Salary Advance', amount: '₹10,000', requestDate: '19-11-2026' },
    { empName: 'Karthik S', requestType: 'Bonus', amount: '₹5,000', requestDate: '18-11-2026' },
    { empName: 'Janani R', requestType: 'Overtime Claim', amount: '₹3,500', requestDate: '17-11-2026' },
  ];

  return (
    <div style={{ padding: '24px', backgroundColor: '#F8F9FD', minHeight: '100vh', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* 1. Header Hero Card */}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #6B21A8 0%, #4C1D95 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 14px rgba(107, 33, 168, 0.3)',
            }}
          >
            <Wallet size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', margin: 0, letterSpacing: '-0.3px', lineHeight: 1.2 }}>
              Payroll Management
            </h1>
            <p style={{ fontSize: 12, color: '#6B7280', margin: '4px 0 0' }}>
              Manage employee salaries, payroll processing, deductions and payslips.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => message.success('Exporting payroll summary...')}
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
            <Download size={14} /> Export Payroll
          </button>
          <button
            onClick={() => message.success('Downloading bank transfer file...')}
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
            <Building size={14} /> Download Bank File
          </button>
          <button
            onClick={() => message.info('Payroll cycle initiated')}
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
            Run Payroll Cycle <Play size={12} fill="#FFFFFF" />
          </button>
        </div>
      </div>

      {/* 2. Four Top KPI Metric Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        {/* Card 1: Total Employees on Payroll (Soft Purple Tint) */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FAF5FF 0%, #F5EEFD 100%)',
              border: '1px solid #E9D5FF',
              borderRadius: 16,
              padding: '12px 16px',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 2px 8px rgba(147, 51, 234, 0.04)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: '#EDE9FE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4C1D95',
                }}
              >
                <Users size={16} />
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#4B5563' }}>
                Total Employees on Payroll
              </div>
            </div>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.2 }}>
              48 Employees
            </div>
            <div style={{ fontSize: 10.5, color: '#10B981', fontWeight: 700, marginTop: 2 }}>
              ↑ +2 this month
            </div>
          </div>
        </Col>

        {/* Card 2: Total Salary Expense (Soft Warm Amber Tint) */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
              border: '1px solid #FDE68A',
              borderRadius: 16,
              padding: '12px 16px',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 2px 8px rgba(245, 158, 11, 0.04)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: '#FEF3C7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#D97706',
                }}
              >
                <Coins size={16} />
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#4B5563' }}>
                Total Salary Expense
              </div>
            </div>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.2 }}>
              ₹3.46 Lakhs
            </div>
            <div style={{ fontSize: 10.5, color: '#10B981', fontWeight: 700, marginTop: 2 }}>
              ↑ +8.5% vs last month
            </div>
          </div>
        </Col>

        {/* Card 3: Pending Salary (Soft Mint / Light Green Tint) */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)',
              border: '1px solid #BBF7D0',
              borderRadius: 16,
              padding: '12px 16px',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.04)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: '#DCFCE7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#16A34A',
                }}
              >
                <Clock size={16} />
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#4B5563' }}>
                Pending Salary
              </div>
            </div>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.2 }}>
              ₹1.01 Lakhs
            </div>
            <div style={{ fontSize: 10.5, color: '#EF4444', fontWeight: 700, marginTop: 2 }}>
              ↓ -5.2% vs last month
            </div>
          </div>
        </Col>

        {/* Card 4: Salary Paid (Soft Cyan / Blue Tint) */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #ECFEFF 0%, #CFFAFE 100%)',
              border: '1px solid #A5F3FC',
              borderRadius: 16,
              padding: '12px 16px',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 2px 8px rgba(6, 182, 212, 0.04)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: '#CFFAFE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#0891B2',
                }}
              >
                <CheckCircle2 size={16} />
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#4B5563' }}>
                Salary Paid
              </div>
            </div>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.2 }}>
              ₹1.91 Lakhs
            </div>
            <div style={{ fontSize: 10.5, color: '#10B981', fontWeight: 700, marginTop: 2 }}>
              ↑ +12.3% vs last month
            </div>
          </div>
        </Col>
      </Row>

      {/* 3. Tab Navigation Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
        {[
          { key: 'overview', label: 'Payroll Overview', icon: <Wallet size={14} /> },
          { key: 'structure', label: 'Salary Structure', icon: <Sliders size={14} /> },
          { key: 'processing', label: 'Payroll Processing', icon: <Layers size={14} /> },
          { key: 'payslips', label: 'Payslips', icon: <FileText size={14} /> },
          { key: 'advances', label: 'Advances & Loans', icon: <HandCoins size={14} /> },
          { key: 'reports', label: 'Reports', icon: <BarChart3 size={14} /> },
        ].map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                backgroundColor: isActive ? '#4C1D95' : '#FFFFFF',
                color: isActive ? '#FFFFFF' : '#4B5563',
                border: isActive ? 'none' : '1px solid #ECE8F6',
                borderRadius: 20,
                padding: '8px 18px',
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: isActive ? '0 4px 12px rgba(76, 29, 149, 0.25)' : 'none',
                transition: 'all 0.2s',
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 4. Middle Row: 3 Analytics Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {/* Card A: Department-wise Salary Expense (Donut Chart) */}
        <Col xs={24} lg={8}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 20,
              border: '1px solid #ECE8F6',
              boxShadow: '0 4px 20px rgba(84, 33, 168, 0.04)',
              padding: '16px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 900, color: '#1E1B4B' }}>
              <BarChart3 size={18} color="#4C1D95" /> Department-wise Salary Expense
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
              {/* Donut graphic */}
              <div style={{ position: 'relative', width: 130, height: 130, flexShrink: 0 }}>
                <svg width="130" height="130" viewBox="0 0 42 42">
                  <circle cx="21" cy="21" r="15.9" fill="transparent" stroke="#E5E7EB" strokeWidth="5" />
                  {/* Service 40% (Blue) */}
                  <circle
                    cx="21" cy="21" r="15.9" fill="transparent"
                    stroke="#2563EB" strokeWidth="5.5"
                    strokeDasharray="40 60" strokeDashoffset="25"
                  />
                  {/* Support 35% (Purple) */}
                  <circle
                    cx="21" cy="21" r="15.9" fill="transparent"
                    stroke="#5B21B6" strokeWidth="5.5"
                    strokeDasharray="35 65" strokeDashoffset="85"
                  />
                  {/* Operations 25% (Orange) */}
                  <circle
                    cx="21" cy="21" r="15.9" fill="transparent"
                    stroke="#F59E0B" strokeWidth="5.5"
                    strokeDasharray="25 75" strokeDashoffset="50"
                  />
                </svg>
                <div
                  style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <div style={{ fontSize: 16, fontWeight: 900, color: '#1E1B4B' }}>₹3.46L</div>
                  <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 600 }}>Total</div>
                </div>
              </div>

              {/* Legend List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, minWidth: 120 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#2563EB', flexShrink: 0 }} />
                    <span style={{ color: '#4B5563', fontWeight: 600 }}>Service</span>
                  </div>
                  <div style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <span style={{ fontWeight: 800, color: '#1E1B4B' }}>40%</span>
                    <span style={{ fontSize: 11, color: '#64748B', marginLeft: 4 }}>₹1.38L</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#5B21B6', flexShrink: 0 }} />
                    <span style={{ color: '#4B5563', fontWeight: 600 }}>Support</span>
                  </div>
                  <div style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <span style={{ fontWeight: 800, color: '#1E1B4B' }}>35%</span>
                    <span style={{ fontSize: 11, color: '#64748B', marginLeft: 4 }}>₹1.21L</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#F59E0B', flexShrink: 0 }} />
                    <span style={{ color: '#4B5563', fontWeight: 600 }}>Operations</span>
                  </div>
                  <div style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <span style={{ fontWeight: 800, color: '#1E1B4B' }}>25%</span>
                    <span style={{ fontSize: 11, color: '#64748B', marginLeft: 4 }}>₹0.87L</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Col>

        {/* Card B: Monthly Salary Trend (Line Chart) */}
        <Col xs={24} lg={8}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 20,
              border: '1px solid #ECE8F6',
              boxShadow: '0 4px 20px rgba(84, 33, 168, 0.04)',
              padding: '16px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 900, color: '#1E1B4B' }}>
                <TrendingUp size={18} color="#4C1D95" /> Monthly Salary Trend
              </div>
              <span style={{ backgroundColor: '#4C1D95', color: '#FFFFFF', borderRadius: 12, padding: '3px 10px', fontSize: 12, fontWeight: 800 }}>
                ₹3.46L
              </span>
            </div>

            {/* SVG Trend Graph */}
            <div style={{ position: 'relative', width: '100%' }}>
              <svg width="100%" height="110" viewBox="0 0 280 110" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="purpleGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5B21B6" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#5B21B6" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Horizontal Grid lines */}
                <line x1="25" y1="15" x2="275" y2="15" stroke="#F3F4F6" strokeDasharray="3 3" />
                <line x1="25" y1="42" x2="275" y2="42" stroke="#F3F4F6" strokeDasharray="3 3" />
                <line x1="25" y1="68" x2="275" y2="68" stroke="#F3F4F6" strokeDasharray="3 3" />
                <line x1="25" y1="92" x2="275" y2="92" stroke="#E5E7EB" />

                {/* Y-Axis Labels */}
                <text x="5" y="18" fontSize="9" fill="#9CA3AF" fontWeight="600">4L</text>
                <text x="5" y="45" fontSize="9" fill="#9CA3AF" fontWeight="600">3L</text>
                <text x="5" y="71" fontSize="9" fill="#9CA3AF" fontWeight="600">2L</text>
                <text x="5" y="95" fontSize="9" fill="#9CA3AF" fontWeight="600">0L</text>

                {/* Shaded Area */}
                <polygon
                  points="35,70 85,56 145,46 205,36 265,16 265,92 35,92"
                  fill="url(#purpleGrad)"
                />

                {/* Trend line */}
                <polyline
                  points="35,70 85,56 145,46 205,36 265,16"
                  fill="none"
                  stroke="#4C1D95"
                  strokeWidth="2.8"
                />

                {/* Data Points */}
                <circle cx="35" cy="70" r="3.5" fill="#4C1D95" />
                <circle cx="85" cy="56" r="3.5" fill="#4C1D95" />
                <circle cx="145" cy="46" r="3.5" fill="#4C1D95" />
                <circle cx="205" cy="36" r="3.5" fill="#4C1D95" />
                <circle cx="265" cy="16" r="5" fill="#4C1D95" />
              </svg>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#9CA3AF', padding: '0 10px', marginTop: 4, fontWeight: 600 }}>
                <span>Jul</span>
                <span>Aug</span>
                <span>Sep</span>
                <span>Oct</span>
                <span>Nov</span>
              </div>
            </div>
          </div>
        </Col>

        {/* Card C: Payroll Processing Status (Gauge / Radial) */}
        <Col xs={24} lg={8}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 20,
              border: '1px solid #ECE8F6',
              boxShadow: '0 4px 20px rgba(84, 33, 168, 0.04)',
              padding: '16px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 900, color: '#1E1B4B' }}>
              <CheckCircle2 size={18} color="#10B981" /> Payroll Processing Status
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
              {/* Radial donut */}
              <div style={{ position: 'relative', width: 130, height: 130, flexShrink: 0 }}>
                <svg width="130" height="130" viewBox="0 0 42 42">
                  <circle cx="21" cy="21" r="15.9" fill="transparent" stroke="#E5E7EB" strokeWidth="5" />
                  {/* 96% Completed (Green) */}
                  <circle
                    cx="21" cy="21" r="15.9" fill="transparent"
                    stroke="#10B981" strokeWidth="5.5"
                    strokeDasharray="96 4" strokeDashoffset="25"
                  />
                  {/* 4% Pending (Orange) */}
                  <circle
                    cx="21" cy="21" r="15.9" fill="transparent"
                    stroke="#F59E0B" strokeWidth="5.5"
                    strokeDasharray="4 96" strokeDashoffset="29"
                  />
                </svg>
                <div
                  style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <div style={{ fontSize: 18, fontWeight: 900, color: '#1E1B4B' }}>96%</div>
                  <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 600 }}>Completed</div>
                </div>
              </div>

              {/* Status List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, minWidth: 120 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10B981', flexShrink: 0 }} />
                    <span style={{ color: '#4B5563', fontWeight: 600 }}>Completed</span>
                  </div>
                  <span style={{ fontWeight: 800, color: '#1E1B4B' }}>96%</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#F59E0B', flexShrink: 0 }} />
                    <span style={{ color: '#4B5563', fontWeight: 600 }}>Pending</span>
                  </div>
                  <span style={{ fontWeight: 800, color: '#1E1B4B' }}>4%</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#EF4444', flexShrink: 0 }} />
                    <span style={{ color: '#4B5563', fontWeight: 600 }}>Failed</span>
                  </div>
                  <span style={{ fontWeight: 800, color: '#1E1B4B' }}>0%</span>
                </div>
              </div>
            </div>
          </div>
        </Col>
      </Row>

      {/* 5. Bottom Row: 2 Split Data Tables */}
      <Row gutter={[16, 16]}>
        {/* Left: Recent Salary Payments */}
        <Col xs={24} lg={12}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 20,
              border: '1px solid #ECE8F6',
              boxShadow: '0 4px 20px rgba(84, 33, 168, 0.04)',
              padding: '20px 22px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 900, color: '#1E1B4B' }}>
                <Users size={18} color="#4C1D95" /> Recent Salary Payments
              </div>
              <button
                onClick={() => message.info('View all salary payments')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#4C1D95',
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                View All →
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 12 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #F3F4F6', color: '#6B7280' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Employee Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Month</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Net Salary</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Payment Date</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPayments.map((item, index) => (
                    <tr key={index} style={{ borderBottom: '1px solid #F9FAFB' }}>
                      <td style={{ padding: '12px', fontWeight: 800, color: '#1F2937' }}>{item.empName}</td>
                      <td style={{ padding: '12px', color: '#6B7280' }}>{item.month}</td>
                      <td style={{ padding: '12px', fontWeight: 800, color: '#111827' }}>{item.netSalary}</td>
                      <td style={{ padding: '12px', color: '#6B7280' }}>{item.paymentDate}</td>
                      <td style={{ padding: '12px' }}>
                        <span
                          style={{
                            backgroundColor: '#ECFDF5',
                            color: '#10B981',
                            fontWeight: 800,
                            fontSize: 11,
                            padding: '3px 10px',
                            borderRadius: 12,
                          }}
                        >
                          Paid
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Col>

        {/* Right: Pending Payroll Approvals */}
        <Col xs={24} lg={12}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 20,
              border: '1px solid #ECE8F6',
              boxShadow: '0 4px 20px rgba(84, 33, 168, 0.04)',
              padding: '20px 22px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 900, color: '#1E1B4B' }}>
                <Hourglass size={18} color="#4C1D95" /> Pending Payroll Approvals
              </div>
              <button
                onClick={() => message.info('View all pending approvals')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#4C1D95',
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                View All →
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 12 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #F3F4F6', color: '#6B7280' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Employee Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Request Type</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Amount</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Request Date</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700, textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingApprovals.map((item, index) => (
                    <tr key={index} style={{ borderBottom: '1px solid #F9FAFB' }}>
                      <td style={{ padding: '12px', fontWeight: 800, color: '#1F2937' }}>{item.empName}</td>
                      <td style={{ padding: '12px', color: '#6B7280' }}>{item.requestType}</td>
                      <td style={{ padding: '12px', fontWeight: 800, color: '#111827' }}>{item.amount}</td>
                      <td style={{ padding: '12px', color: '#6B7280' }}>{item.requestDate}</td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <button
                          onClick={() => message.success(`Approved ${item.requestType} for ${item.empName}`)}
                          style={{
                            background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: 10,
                            padding: '4px 14px',
                            fontSize: 11,
                            fontWeight: 800,
                            cursor: 'pointer',
                            boxShadow: '0 2px 6px rgba(76, 29, 149, 0.25)',
                          }}
                        >
                          Approve
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
};

