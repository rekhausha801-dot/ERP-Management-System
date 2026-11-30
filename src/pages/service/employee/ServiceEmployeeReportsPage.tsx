import React, { useState } from 'react';
import {
  FileSpreadsheet,
  BarChart3,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  Search,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  List,
  Calendar,
  X,
  FileText
} from 'lucide-react';
import { message } from 'antd';
import { useAuth } from '../../../context/AuthContext';

interface ServiceReportItem {
  id: number;
  reportId: string;
  serviceName: string;
  description: string;
  reportDate: string;
  status: 'Approved' | 'Pending' | 'Rejected';
  technicianNotes?: string;
}

const INITIAL_SERVICE_REPORTS: ServiceReportItem[] = [
  {
    id: 1,
    reportId: 'SRP-2026-001',
    serviceName: 'AC Maintenance',
    description: 'AC not cooling properly',
    reportDate: '11 Nov 2026',
    status: 'Approved',
    technicianNotes: 'Cooling coils cleaned, gas leakage fixed, and temperature restored to normal.',
  },
  {
    id: 2,
    reportId: 'SRP-2026-002',
    serviceName: 'Electrical Repair',
    description: 'Switch not working',
    reportDate: '09 Nov 2026',
    status: 'Pending',
    technicianNotes: 'Main board socket replaced. Pending supervisor sign-off.',
  },
  {
    id: 3,
    reportId: 'SRP-2026-003',
    serviceName: 'Plumbing Service',
    description: 'Water leakage in washroom',
    reportDate: '05 Nov 2026',
    status: 'Approved',
    technicianNotes: 'Defective valve replaced and pipe seal tight.',
  },
  {
    id: 4,
    reportId: 'SRP-2026-004',
    serviceName: 'HVAC Inspection',
    description: 'Routine checkup',
    reportDate: '01 Nov 2026',
    status: 'Rejected',
    technicianNotes: 'Incomplete inspection checklist. Resubmission requested.',
  },
  {
    id: 5,
    reportId: 'SRP-2026-005',
    serviceName: 'Electrical Repair',
    description: 'Fan not working',
    reportDate: '28 Oct 2026',
    status: 'Approved',
    technicianNotes: 'Capacitor replaced and motor lubrication completed.',
  },
];

export const ServiceEmployeeReportsPage: React.FC = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState<ServiceReportItem[]>(INITIAL_SERVICE_REPORTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [serviceFilter, setServiceFilter] = useState('All Services');
  const [selectedViewItem, setSelectedViewItem] = useState<ServiceReportItem | null>(null);

  const displayName = user?.name || 'Priya S';
  const roleName = 'Employee';

  // KPI stats matching screenshot: 8 Total Reports, 6 Approved, 1 Pending, 1 Rejected
  const totalReports = 8;
  const approvedCount = 6;
  const pendingCount = 1;
  const rejectedCount = 1;

  const handleExportReport = () => {
    message.success('Exporting Service Reports as CSV...');
    const header = 'Report ID,Service Name,Description,Report Date,Status\n';
    const rows = reports
      .map(
        (r) =>
          `"${r.reportId}","${r.serviceName}","${r.description}","${r.reportDate}","${r.status}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Service_Reports_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredReports = reports.filter((r) => {
    const matchesSearch =
      !searchQuery ||
      r.reportId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.serviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'All Status' || r.status === statusFilter;

    const matchesService =
      serviceFilter === 'All Services' || r.serviceName === serviceFilter;

    return matchesSearch && matchesStatus && matchesService;
  });

  return (
    <div
      style={{
        padding: '20px 24px 40px 24px',
        maxWidth: 1500,
        margin: '0 auto',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        backgroundColor: '#F8F9FD',
        minHeight: '100vh',
      }}
    >
      {/* 1. TOP HEADER: Search Bar + Notifications + User Profile */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ position: 'relative', width: '380px', maxWidth: '100%' }}>
          <Search
            size={18}
            color="#5B21B6"
            style={{
              position: 'absolute',
              left: '16px',
              top: '50%',
              transform: 'translateY(-50%)',
            }}
          />
          <input
            type="text"
            placeholder="Search here..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 16px 10px 44px',
              borderRadius: '25px',
              border: '1px solid #EDE9FE',
              backgroundColor: '#FFFFFF',
              color: '#334155',
              fontSize: '13.5px',
              outline: 'none',
              boxShadow: '0 2px 6px rgba(139, 92, 246, 0.05)',
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ position: 'relative', cursor: 'pointer', padding: '6px' }}>
            <Bell size={22} color="#1E293B" />
            <span
              style={{
                position: 'absolute',
                top: '2px',
                right: '2px',
                width: '18px',
                height: '18px',
                backgroundColor: '#EF4444',
                color: '#ffffff',
                fontSize: '11px',
                fontWeight: 700,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid #ffffff',
              }}
            >
              3
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                backgroundColor: '#4C1D95',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '14px',
                border: '2px solid #DDD6FE',
              }}
            >
              {displayName.charAt(0)}
            </div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '4px' }}>
                {displayName}
                <ChevronDown size={14} color="#64748B" />
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 500 }}>
                {roleName}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. HERO BANNER: My Service Reports (Light Lavender Banner) */}
      <div
        style={{
          position: 'relative',
          background: 'linear-gradient(135deg, #F3EEFD 0%, #EBE4FB 100%)',
          borderRadius: '20px',
          padding: '22px 28px',
          marginBottom: '22px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          border: '1px solid #E4DAF8',
          boxShadow: '0 2px 10px rgba(114, 46, 209, 0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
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
              flexShrink: 0,
            }}
          >
            <FileSpreadsheet size={26} color="#ffffff" strokeWidth={2.4} />
          </div>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 4px 0', color: '#1E1B4B', letterSpacing: '-0.3px' }}>
              My Service Reports
            </h1>
            <p style={{ fontSize: '13px', margin: 0, color: '#64748B', fontWeight: 400 }}>
              View and track your service reports
            </p>
          </div>
        </div>

        {/* This Month Widget */}
        <div
          style={{
            backgroundColor: '#ffffff',
            padding: '10px 18px',
            borderRadius: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            border: '1px solid #E4DAF8',
            boxShadow: '0 2px 8px rgba(114, 46, 209, 0.05)',
            cursor: 'pointer',
          }}
        >
          <Calendar size={18} color="#4C1D95" />
          <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#1E1B4B' }}>This Month</span>
          <ChevronDown size={14} color="#64748B" />
        </div>
      </div>

      {/* 3. 4 SUMMARY KPI CARDS */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px',
          marginBottom: '22px',
        }}
      >
        {/* Card 1: Total Reports */}
        <div
          style={{
            backgroundColor: '#FAF5FF',
            borderRadius: '16px',
            padding: '18px 20px',
            border: '1px solid #F3E8FF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: '#EDE9FE',
                color: '#4C1D95',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <BarChart3 size={24} color="#4C1D95" />
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Total Reports</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                {totalReports}
              </div>
            </div>
          </div>
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              backgroundColor: '#EDE9FE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4C1D95',
            }}
          >
            <ChevronRight size={16} />
          </div>
        </div>

        {/* Card 2: Approved */}
        <div
          style={{
            backgroundColor: '#F0FDF4',
            borderRadius: '16px',
            padding: '18px 20px',
            border: '1px solid #DCFCE7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: '#10B981',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <CheckCircle2 size={24} color="#ffffff" />
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Approved</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#059669', lineHeight: 1.2 }}>
                {approvedCount}
              </div>
            </div>
          </div>
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              backgroundColor: '#DCFCE7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#10B981',
            }}
          >
            <ChevronRight size={16} />
          </div>
        </div>

        {/* Card 3: Pending */}
        <div
          style={{
            backgroundColor: '#FFFBEB',
            borderRadius: '16px',
            padding: '18px 20px',
            border: '1px solid #FEF3C7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: '#FEF3C7',
                color: '#D97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Clock size={24} color="#D97706" />
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Pending</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#B45309', lineHeight: 1.2 }}>
                {pendingCount}
              </div>
            </div>
          </div>
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              backgroundColor: '#FEF3C7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#D97706',
            }}
          >
            <ChevronRight size={16} />
          </div>
        </div>

        {/* Card 4: Rejected */}
        <div
          style={{
            backgroundColor: '#FEF2F2',
            borderRadius: '16px',
            padding: '18px 20px',
            border: '1px solid #FEE2E2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: '#EF4444',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <XCircle size={24} color="#ffffff" />
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Rejected</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#DC2626', lineHeight: 1.2 }}>
                {rejectedCount}
              </div>
            </div>
          </div>
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              backgroundColor: '#FEE2E2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#EF4444',
            }}
          >
            <ChevronRight size={16} />
          </div>
        </div>
      </div>

      {/* 4. FILTER BAR: Search, All Status, All Services, Export Report Button */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          flexWrap: 'wrap',
          marginBottom: '20px',
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 300px' }}>
          <Search
            size={16}
            color="#64748B"
            style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
            }}
          />
          <input
            type="text"
            placeholder="Search by Report ID, Service Name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 14px 9px 38px',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#334155',
              fontSize: '13px',
              outline: 'none',
            }}
          />
        </div>

        {/* All Status Filter */}
        <div style={{ position: 'relative' }}>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              appearance: 'none',
              WebkitAppearance: 'none',
              padding: '9px 34px 9px 16px',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#334155',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="All Status">All Status</option>
            <option value="Approved">Approved</option>
            <option value="Pending">Pending</option>
            <option value="Rejected">Rejected</option>
          </select>
          <ChevronDown
            size={14}
            color="#64748B"
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* All Services Filter */}
        <div style={{ position: 'relative' }}>
          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            style={{
              appearance: 'none',
              WebkitAppearance: 'none',
              padding: '9px 34px 9px 16px',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#334155',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="All Services">All Services</option>
            <option value="AC Maintenance">AC Maintenance</option>
            <option value="Electrical Repair">Electrical Repair</option>
            <option value="Plumbing Service">Plumbing Service</option>
            <option value="HVAC Inspection">HVAC Inspection</option>
          </select>
          <ChevronDown
            size={14}
            color="#64748B"
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* Export Report Button */}
        <button
          onClick={handleExportReport}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '9px 18px',
            backgroundColor: '#4C1D95',
            color: '#ffffff',
            border: 'none',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(109, 40, 217, 0.25)',
          }}
        >
          <Download size={14} color="#ffffff" />
          Export Report
        </button>
      </div>

      {/* 5. MAIN CARD: My Service Reports Table */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '18px',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.03)',
          border: '1px solid #EDE9FE',
          overflow: 'hidden',
        }}
      >
        {/* Purple Header Bar */}
        <div
          style={{
            background: 'linear-gradient(90deg, #5B21B6 0%, #4C1D95 100%)',
            padding: '14px 22px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#ffffff',
          }}
        >
          <List size={20} color="#ffffff" />
          <h2 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
            My Service Reports
          </h2>
        </div>

        {/* Responsive Table */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#4C1D95' }}>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', width: '50px', color: '#4C1D95' }}>#</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Report ID</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Service Name</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Description</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Report Date</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Status</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center', width: '100px', color: '#4C1D95' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: index === filteredReports.length - 1 ? 'none' : '1px solid #F1F5F9',
                    backgroundColor: '#ffffff',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#F8FAFC'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
                >
                  <td style={{ padding: '14px 20px', fontSize: '13px', color: '#475569', fontWeight: 500 }}>
                    {item.id}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#0F172A', fontWeight: 600 }}>
                    {item.reportId}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#1E293B', fontWeight: 700 }}>
                    {item.serviceName}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#475569' }}>
                    {item.description}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#334155', fontWeight: 500 }}>
                    {item.reportDate}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    {item.status === 'Approved' && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '3px 10px',
                          borderRadius: '16px',
                          backgroundColor: '#DCFCE7',
                          color: '#15803D',
                          fontSize: '12px',
                          fontWeight: 700,
                          border: '1px solid #BBF7D0',
                        }}
                      >
                        <CheckCircle2 size={13} color="#15803D" />
                        Approved
                      </span>
                    )}
                    {item.status === 'Pending' && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '3px 10px',
                          borderRadius: '16px',
                          backgroundColor: '#FEF3C7',
                          color: '#B45309',
                          fontSize: '12px',
                          fontWeight: 700,
                          border: '1px solid #FDE68A',
                        }}
                      >
                        <Clock size={13} color="#B45309" />
                        Pending
                      </span>
                    )}
                    {item.status === 'Rejected' && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '3px 10px',
                          borderRadius: '16px',
                          backgroundColor: '#FEE2E2',
                          color: '#DC2626',
                          fontSize: '12px',
                          fontWeight: 700,
                          border: '1px solid #FECACA',
                        }}
                      >
                        <XCircle size={13} color="#DC2626" />
                        Rejected
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                    <button
                      onClick={() => setSelectedViewItem(item)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '5px',
                        padding: '6px 14px',
                        backgroundColor: '#F0F9FF',
                        color: '#0369A1',
                        border: '1px solid #BAE6FD',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#E0F2FE'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#F0F9FF'; }}
                    >
                      <Eye size={13} color="#0369A1" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bottom Pagination matching screenshot */}
        <div
          style={{
            padding: '14px 24px',
            borderTop: '1px solid #E2E8F0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#ffffff',
          }}
        >
          <div style={{ fontSize: '13px', color: '#64748B', fontWeight: 500 }}>
            Showing 1 to {filteredReports.length} of {filteredReports.length} entries
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              disabled
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#F8FAFC',
                color: '#94A3B8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
              }}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#4C1D95',
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              1
            </button>
            <button
              disabled
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#F8FAFC',
                color: '#94A3B8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* VIEW REPORT DETAILS MODAL */}
      {selectedViewItem && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '500px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                background: 'linear-gradient(90deg, #4C1D95 0%, #3B0764 100%)',
                padding: '16px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                color: '#ffffff',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={18} color="#ffffff" />
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
                  Service Report Details ({selectedViewItem.reportId})
                </h3>
              </div>
              <button
                onClick={() => setSelectedViewItem(null)}
                style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '14px' }}>
                <div>
                  <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Service Name</div>
                  <div style={{ fontSize: '15px', color: '#0F172A', fontWeight: 700, marginTop: '2px' }}>
                    {selectedViewItem.serviceName}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Status</div>
                  <div style={{ marginTop: '2px' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        padding: '3px 10px',
                        borderRadius: '16px',
                        fontSize: '12px',
                        fontWeight: 700,
                        backgroundColor:
                          selectedViewItem.status === 'Approved'
                            ? '#DCFCE7'
                            : selectedViewItem.status === 'Pending'
                              ? '#FEF3C7'
                              : '#FEE2E2',
                        color:
                          selectedViewItem.status === 'Approved'
                            ? '#15803D'
                            : selectedViewItem.status === 'Pending'
                              ? '#B45309'
                              : '#DC2626',
                      }}
                    >
                      {selectedViewItem.status}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Report Date</div>
                <div style={{ fontSize: '14px', color: '#1E293B', fontWeight: 600, marginTop: '2px' }}>
                  {selectedViewItem.reportDate}
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Description</div>
                <div
                  style={{
                    fontSize: '13.5px',
                    color: '#334155',
                    marginTop: '4px',
                    backgroundColor: '#F8FAFC',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  {selectedViewItem.description}
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Technician Summary / Work Done</div>
                <div
                  style={{
                    fontSize: '13.5px',
                    color: '#334155',
                    marginTop: '4px',
                    backgroundColor: '#F8FAFC',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  {selectedViewItem.technicianNotes}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  onClick={() => setSelectedViewItem(null)}
                  style={{
                    padding: '8px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#4C1D95',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

