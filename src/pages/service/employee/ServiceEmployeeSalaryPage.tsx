import React, { useEffect, useState } from 'react';
import {
  Wallet,
  Calendar,
  Landmark,
  FileText,
  Download,
  Bell,
  ChevronDown,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';
import { App } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { payslipService, formatPayslipPeriod } from '../../../services/payslipService';

interface SalaryRecord {
  id: string | number;
  payslipNumber?: string;
  monthYear: string;
  grossSalary: number;
  deductions: number;
  netSalary: number;
  paymentDate: string;
  paymentStatus?: string;
}

export const ServiceEmployeeSalaryPage: React.FC = () => {
  const { user } = useAuth();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState('Last 6 Months');
  const [salaryHistory, setSalaryHistory] = useState<SalaryRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const displayName = user?.name || 'R Rekha';

  useEffect(() => {
    const monthsCount = timeFilter === 'Last 12 Months' ? 12 : 6;
    setLoading(true);
    payslipService
      .getMyPayslips(monthsCount)
      .then((list) => {
        const mapped: SalaryRecord[] = list.map((ps) => ({
          id: ps.id,
          payslipNumber: ps.payslipNumber,
          monthYear: formatPayslipPeriod(ps.month, ps.year),
          grossSalary: Number(ps.grossSalary || 0),
          deductions: Number(ps.totalDeductions || 0),
          netSalary: Number(ps.netSalary || 0),
          paymentDate: ps.paidAt
            ? new Date(ps.paidAt).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })
            : 'Pending',
          paymentStatus: ps.paymentStatus || 'PENDING',
        }));
        setSalaryHistory(mapped);
      })
      .finally(() => setLoading(false));
  }, [timeFilter]);

  const handleDownload = async (record: SalaryRecord) => {
    try {
      message.success(`Downloading payslip PDF for ${record.monthYear}...`);
      await payslipService.downloadMyPdf(
        String(record.id),
        `Payslip_${record.monthYear.replace(' ', '_')}.pdf`,
      );
    } catch {
      message.error('Failed to download payslip PDF');
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: 1400, margin: '0 auto', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}>
      {/* 1. Header with Unified Lavender / Purple Banner */}
      <div
        style={{
          position: 'relative',
          background: 'linear-gradient(135deg, #F3EEFD 0%, #EBE4FB 100%)',
          borderRadius: '20px',
          padding: '24px 28px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          border: '1px solid #E4DAF8',
          boxShadow: '0 2px 10px rgba(114, 46, 209, 0.04)',
          overflow: 'hidden',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', zIndex: 1 }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #5B21B6 0%, #4C1D95 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(91, 33, 182, 0.28)',
              color: '#ffffff',
            }}
          >
            <Wallet size={26} color="#ffffff" strokeWidth={2.2} />
          </div>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#1E1B4B', margin: '0 0 4px 0', letterSpacing: '-0.3px' }}>
              My Salary
            </h1>
            <p style={{ fontSize: '13px', color: '#64748B', margin: 0, fontWeight: 400 }}>
              View your salary details and payslips
            </p>
          </div>
        </div>

        {/* Right header actions: Back to Dashboard & User info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', zIndex: 1 }}>
          <button
            onClick={() => navigate('/app/dashboard')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              borderRadius: '24px',
              backgroundColor: '#ffffff',
              border: '1px solid #E2E8F0',
              fontSize: '13px',
              fontWeight: 600,
              color: '#334155',
              cursor: 'pointer',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#F8FAFC';
              e.currentTarget.style.borderColor = '#CBD5E1';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#ffffff';
              e.currentTarget.style.borderColor = '#E2E8F0';
            }}
          >
            <ArrowLeft size={15} color="#475569" />
            Back to Dashboard
          </button>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '4px 12px 4px 6px',
              borderRadius: '30px',
              backgroundColor: '#ffffff',
              border: '1px solid #E4DAF8',
              cursor: 'pointer',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            }}
          >
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '14px',
              }}
            >
              {displayName.charAt(0).toUpperCase()}
            </div>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#1E1B4B' }}>{displayName}</span>
          </div>
        </div>
      </div>

      {/* 2. 4 Summary / KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px',
          marginBottom: '28px',
        }}
      >
        {/* Card 1: Monthly Salary */}
        <div
          style={{
            backgroundColor: '#EFF6FF',
            borderRadius: '16px',
            padding: '20px',
            border: '1px solid #DBEAFE',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          }}
        >
          <div
            style={{
              width: '50px',
              height: '50px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '22px',
              fontWeight: 800,
              flexShrink: 0,
              boxShadow: '0 4px 10px rgba(109, 40, 217, 0.25)',
            }}
          >
            ₹
          </div>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Monthly Salary
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>
              ₹ 45,000
            </div>
          </div>
        </div>

        {/* Card 2: Paid Month */}
        <div
          style={{
            backgroundColor: '#F0FDF4',
            borderRadius: '16px',
            padding: '20px',
            border: '1px solid #DCFCE7',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          }}
        >
          <div
            style={{
              width: '50px',
              height: '50px',
              borderRadius: '14px',
              backgroundColor: '#DCFCE7',
              color: '#16A34A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Calendar size={26} color="#16A34A" strokeWidth={2.2} />
          </div>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Paid Month
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>
              Nov 2026
            </div>
          </div>
        </div>

        {/* Card 3: Net Salary */}
        <div
          style={{
            backgroundColor: '#FAF5FF',
            borderRadius: '16px',
            padding: '20px',
            border: '1px solid #F3E8FF',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          }}
        >
          <div
            style={{
              width: '50px',
              height: '50px',
              borderRadius: '14px',
              backgroundColor: '#6366F1',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Wallet size={24} color="#ffffff" />
          </div>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Net Salary
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>
              ₹ 45,000
            </div>
          </div>
        </div>

        {/* Card 4: Payment Status */}
        <div
          style={{
            backgroundColor: '#FFFBEB',
            borderRadius: '16px',
            padding: '20px',
            border: '1px solid #FEF3C7',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          }}
        >
          <div
            style={{
              width: '50px',
              height: '50px',
              borderRadius: '14px',
              backgroundColor: '#FEF3C7',
              color: '#B45309',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Landmark size={24} color="#B45309" strokeWidth={2.2} />
          </div>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Payment Status
            </div>
            <div style={{ marginTop: '4px' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  backgroundColor: '#DCFCE7',
                  color: '#15803D',
                  fontSize: '13px',
                  fontWeight: 700,
                  border: '1px solid #BBF7D0',
                }}
              >
                <CheckCircle2 size={14} color="#15803D" />
                Paid
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Main Card & Table: Salary History */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)',
          border: '1px solid #E2E8F0',
          overflow: 'hidden',
        }}
      >
        {/* Unified Purple Gradient Header Bar */}
        <div
          style={{
            background: 'linear-gradient(90deg, #5B21B6 0%, #4C1D95 100%)',
            padding: '16px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: '#ffffff',
            boxShadow: '0 2px 8px rgba(91, 33, 182, 0.25)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileText size={20} color="#ffffff" />
            <h2 style={{ fontSize: '17px', fontWeight: 700, margin: 0, letterSpacing: '0.2px', color: '#ffffff' }}>
              Salary History
            </h2>
          </div>

          <div style={{ position: 'relative' }}>
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value)}
              style={{
                appearance: 'none',
                WebkitAppearance: 'none',
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.35)',
                borderRadius: '8px',
                padding: '8px 36px 8px 14px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
                backdropFilter: 'blur(4px)',
              }}
            >
              <option value="Last 3 Months" style={{ backgroundColor: '#4C1D95', color: '#ffffff' }}>Last 3 Months</option>
              <option value="Last 6 Months" style={{ backgroundColor: '#4C1D95', color: '#ffffff' }}>Last 6 Months</option>
              <option value="Last 1 Year" style={{ backgroundColor: '#4C1D95', color: '#ffffff' }}>Last 1 Year</option>
              <option value="All Time" style={{ backgroundColor: '#4C1D95', color: '#ffffff' }}>All Time</option>
            </select>
            <ChevronDown
              size={16}
              color="#ffffff"
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
              }}
            />
          </div>
        </div>

        {/* Table Content */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#4C1D95' }}>
                <th style={{ padding: '16px 24px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', width: '60px', color: '#4C1D95' }}>#</th>
                <th style={{ padding: '16px 24px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Month & Year</th>
                <th style={{ padding: '16px 24px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Gross Salary</th>
                <th style={{ padding: '16px 24px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Deductions</th>
                <th style={{ padding: '16px 24px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Net Salary</th>
                <th style={{ padding: '16px 24px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Payment Date</th>
                <th style={{ padding: '16px 24px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center', width: '140px', color: '#4C1D95' }}>Payslip</th>
              </tr>
            </thead>
            <tbody>
              {salaryHistory.length === 0 && !loading ? (
                <tr>
                  <td colSpan={6} style={{ padding: '24px', textAlign: 'center', color: '#64748B' }}>
                    No payslips generated yet.
                  </td>
                </tr>
              ) : (
                salaryHistory.map((item, index) => (
                  <tr
                    key={item.id}
                    style={{
                      borderBottom: index === salaryHistory.length - 1 ? 'none' : '1px solid #F1F5F9',
                    backgroundColor: '#ffffff',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#FAF5FF'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
                >
                  <td style={{ padding: '16px 24px', fontSize: '14px', color: '#475569', fontWeight: 500 }}>
                    {item.id}
                  </td>
                  <td style={{ padding: '16px 24px', fontSize: '14px', color: '#0F172A', fontWeight: 700 }}>
                    {item.monthYear}
                  </td>
                  <td style={{ padding: '16px 24px', fontSize: '14px', color: '#1E293B', fontWeight: 600 }}>
                    ₹ {item.grossSalary.toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '16px 24px', fontSize: '14px', color: '#1E293B', fontWeight: 600 }}>
                    ₹ {item.deductions.toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '16px 24px', fontSize: '14px', color: '#0F172A', fontWeight: 700 }}>
                    ₹ {item.netSalary.toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '16px 24px', fontSize: '14px', color: '#334155', fontWeight: 600 }}>
                    {item.paymentDate}
                  </td>
                  <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                    <button
                      onClick={() => handleDownload(item)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: '8px 16px',
                        backgroundColor: '#4C1D95',
                        color: '#ffffff',
                        fontSize: '13px',
                        fontWeight: 700,
                        borderRadius: '8px',
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: '0 2px 6px rgba(109, 40, 217, 0.25)',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#5B21B6';
                        e.currentTarget.style.transform = 'translateY(-1px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#6D28D9';
                        e.currentTarget.style.transform = 'none';
                      }}
                    >
                      <Download size={14} color="#ffffff" />
                      Download
                    </button>
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

