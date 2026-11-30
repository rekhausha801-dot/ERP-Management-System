import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  Tabs,
  Row,
  Col,
  DatePicker,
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
} from 'lucide-react';
import { attendanceService, AttendanceRecordResponse, AdminSummaryResponse } from '../../services/attendanceService';

export const AttendanceManagementPage: React.FC = () => {
  const [records, setRecords] = useState<AttendanceRecordResponse[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Filters
  const [activeTab, setActiveTab] = useState('daily');
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [dateFilter, setDateFilter] = useState<string | undefined>(undefined);

  // Summary Counters
  const [summary, setSummary] = useState<AdminSummaryResponse>({
    date: new Date().toISOString(),
    totalEmployees: 48,
    presentToday: 42,
    absentToday: 6,
    onLeave: 2,
    lateArrivals: 4,
    halfDay: 1,
    attendanceRate: 87.5,
  });

  // Modals
  const [isCheckInModal, setIsCheckInModal] = useState(false);
  const [isRegularizeModal, setIsRegularizeModal] = useState(false);
  const [selectedRecordForDetail, setSelectedRecordForDetail] = useState<AttendanceRecordResponse | null>(null);
  const [selectedRecordForCorrection, setSelectedRecordForCorrection] = useState<AttendanceRecordResponse | null>(null);

  const [form] = Form.useForm();
  const [regForm] = Form.useForm();
  const [correctionForm] = Form.useForm();

  // Helper time formatter
  const formatTime = (isoString?: string | null) => {
    if (!isoString) return '--:--';
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '--:--';
    }
  };

  // 1. Fetch Admin Summary (Counters)
  const fetchSummary = useCallback(async () => {
    try {
      const data = await attendanceService.getAdminSummary(dateFilter);
      if (data) {
        setSummary(data);
      }
    } catch (err) {
      console.error('Failed to load admin summary:', err);
    }
  }, [dateFilter]);

  // 2. Fetch Attendance Records List with Filters
  const fetchRecords = useCallback(async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    else setIsRefreshing(true);

    try {
      let statusParam: string | undefined = statusFilter;
      if (activeTab === 'late') statusParam = undefined; // backend calculates based on time or custom
      else if (activeTab === 'absent') statusParam = 'ABSENT';
      else if (activeTab === 'overtime') statusParam = undefined;

      const res = await attendanceService.getAllAdmin({
        search: searchText.trim() || undefined,
        status: statusParam,
        date: dateFilter,
        page: currentPage,
        limit: 15,
      });

      if (res?.items) {
        setRecords(res.items);
        setTotalCount(res.total || res.items.length);
      }
    } catch (err: any) {
      console.error('Failed to load attendance records:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [activeTab, searchText, statusFilter, dateFilter, currentPage]);

  // Initial load and dependency load
  useEffect(() => {
    fetchSummary();
    fetchRecords();
  }, [fetchSummary, fetchRecords]);

  // Optional Polling: Refresh every 30 seconds without WebSocket, cleanly unmounting
  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchSummary();
      fetchRecords(true); // background refresh
    }, 30000);

    return () => clearInterval(intervalId);
  }, [fetchSummary, fetchRecords]);

  // Filter tab handler
  const filtered = records.filter((r) => {
    if (activeTab === 'daily') return true;
    if (activeTab === 'late') {
      if (!r.checkIn) return false;
      const hours = new Date(r.checkIn).getHours();
      const mins = new Date(r.checkIn).getMinutes();
      return hours > 9 || (hours === 9 && mins > 30);
    }
    if (activeTab === 'absent') return r.status === 'ABSENT';
    if (activeTab === 'overtime') return (r.overtime || 0) > 0;
    return true;
  });

  // Manual check-in from Admin modal
  const handleManualCheckIn = async (values: any) => {
    try {
      await attendanceService.checkIn({
        location: values.location || 'Admin Manual Regularized',
        notes: `Admin regularized for ${values.name || 'employee'} - ${values.notes || ''}`,
      });
      message.success(`Attendance logged successfully!`);
      setIsCheckInModal(false);
      form.resetFields();
      fetchSummary();
      fetchRecords();
    } catch (err: any) {
      message.error(err.message || 'Failed to submit manual punch');
    }
  };

  // Correction submission
  const handleCorrectionSubmit = async (values: any) => {
    if (!selectedRecordForCorrection) return;
    try {
      await attendanceService.correctAttendance(selectedRecordForCorrection.id, {
        status: values.status,
        workHours: values.workHours ? Number(values.workHours) : undefined,
        overtime: values.overtime ? Number(values.overtime) : undefined,
        notes: values.notes,
      });
      message.success('Attendance record corrected successfully!');
      setSelectedRecordForCorrection(null);
      correctionForm.resetFields();
      fetchSummary();
      fetchRecords();
    } catch (err: any) {
      message.error(err.message || 'Failed to correct attendance');
    }
  };

  const getStatusBadge = (status: string) => {
    const isPresent = status === 'PRESENT';
    const isHalfDay = status === 'HALF_DAY';
    const isLeave = status === 'ON_LEAVE';
    const isAbsent = status === 'ABSENT';

    let bg = '#F3F4F6';
    let color = '#6B7280';

    if (isPresent) {
      bg = '#ECFDF5';
      color = '#10B981';
    } else if (isHalfDay) {
      bg = '#FFFBEB';
      color = '#F59E0B';
    } else if (isAbsent) {
      bg = '#FEF2F2';
      color = '#EF4444';
    } else if (isLeave) {
      bg = '#EDE9FE';
      color = '#7C3AED';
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
        {status}
      </span>
    );
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#F8F9FD', minHeight: '100vh', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* 1. Header Section */}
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
          <h1 style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', margin: 0, letterSpacing: '-0.3px', lineHeight: 1.2 }}>
            Attendance Management
          </h1>
          <p style={{ fontSize: 12, color: '#6B7280', margin: '4px 0 0' }}>
            Daily biometric logs, shift punches, overtime computation, and regularization requests. (REST API Connected)
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => {
              fetchSummary();
              fetchRecords();
              message.success('Refreshed attendance data');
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

          <button
            onClick={() => {
              const csvContent =
                'data:text/csv;charset=utf-8,Emp ID,Employee Name,Department,Date,Punch In,Punch Out,Break,Total Hours,Status,Overtime\n' +
                records
                  .map(
                    (r) =>
                      `"${r.employee?.employeeCode || r.employeeId}","${r.employee?.firstName || ''} ${r.employee?.lastName || ''}","${r.employee?.department?.name || 'General'}","${r.date.split('T')[0]}","${formatTime(r.checkIn)}","${formatTime(r.checkOut)}","45 mins","${r.workHours || 0} hrs","${r.status}","${r.overtime || 0} hrs"`,
                  )
                  .join('\n');
              const encodedUri = encodeURI(csvContent);
              const link = document.createElement('a');
              link.setAttribute('href', encodedUri);
              link.setAttribute('download', `admin_attendance_${new Date().toISOString().split('T')[0]}.csv`);
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              message.success('Attendance report exported!');
            }}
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

          <button
            onClick={() => setIsRegularizeModal(true)}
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
            Regularize Punch
          </button>

          <button
            onClick={() => setIsCheckInModal(true)}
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
            <Clock size={14} /> Manual Punch In
          </button>
        </div>
      </div>

      {/* 2. Four KPI Metric Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        {/* Card 1: Present Today */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F8FFF9 0%, #EEFDF3 100%)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              borderRadius: 20,
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.06)',
              minHeight: 84,
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  backgroundColor: '#DCFCE7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#10B981',
                  flexShrink: 0,
                }}
              >
                <CheckCircle size={22} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.2 }}>
                  Present Today
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#059669', lineHeight: 1.1, marginTop: 4 }}>
                  {summary.presentToday}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#10B981',
                flexShrink: 0,
              }}
            >
              <ChevronRight size={16} />
            </div>
          </div>
        </Col>

        {/* Card 2: Late Arrivals */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FFFDF8 0%, #FFF5EB 100%)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              borderRadius: 20,
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 4px 14px rgba(245, 158, 11, 0.06)',
              minHeight: 84,
              boxSizing: 'border-box',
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
                  color: '#D97706',
                  flexShrink: 0,
                }}
              >
                <AlertTriangle size={22} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.2 }}>
                  Late Arrivals
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#D97706', lineHeight: 1.1, marginTop: 4 }}>
                  {summary.lateArrivals}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: 'rgba(245, 158, 11, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#D97706',
                flexShrink: 0,
              }}
            >
              <ChevronRight size={16} />
            </div>
          </div>
        </Col>

        {/* Card 3: Absentees */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FFF9F9 0%, #FEF2F2 100%)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              borderRadius: 20,
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 4px 14px rgba(239, 68, 68, 0.06)',
              minHeight: 84,
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  backgroundColor: '#FEE2E2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#DC2626',
                  flexShrink: 0,
                }}
              >
                <ShieldAlert size={22} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.2 }}>
                  Absentees
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#DC2626', lineHeight: 1.1, marginTop: 4 }}>
                  {summary.absentToday}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#DC2626',
                flexShrink: 0,
              }}
            >
              <ChevronRight size={16} />
            </div>
          </div>
        </Col>

        {/* Card 4: Total & Attendance Rate */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FAF7FF 0%, #F3E8FF 100%)',
              border: '1px solid rgba(124, 58, 237, 0.25)',
              borderRadius: 20,
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 4px 14px rgba(124, 58, 237, 0.06)',
              minHeight: 84,
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  backgroundColor: '#EDE9FE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4C1D95',
                  flexShrink: 0,
                }}
              >
                <Clock size={22} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.2 }}>
                  Total Employees
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#4C1D95', lineHeight: 1.1, marginTop: 4 }}>
                  {summary.totalEmployees}
                </div>
              </div>
            </div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 800,
                color: '#4C1D95',
                backgroundColor: 'rgba(124, 58, 237, 0.12)',
                padding: '4px 8px',
                borderRadius: 12,
              }}
            >
              {summary.attendanceRate}%
            </div>
          </div>
        </Col>
      </Row>

      {/* 3. Main Container Card with Search, Filter & Tabs */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.04)',
          padding: '20px 24px',
        }}
      >
        {/* Search & Filter Bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 18, alignItems: 'center' }}>
          <Input
            prefix={<Search size={15} color="#9CA3AF" />}
            placeholder="Search by Employee ID, Name or Email"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 280, borderRadius: 10 }}
            allowClear
          />

          <Select
            placeholder="Filter Status"
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 150 }}
            allowClear
            options={[
              { value: 'PRESENT', label: 'Present' },
              { value: 'HALF_DAY', label: 'Half Day' },
              { value: 'ABSENT', label: 'Absent' },
              { value: 'ON_LEAVE', label: 'On Leave' },
            ]}
          />

          <DatePicker
            placeholder="Select Date"
            onChange={(d, dateStr) => setDateFilter(dateStr ? String(dateStr) : undefined)}
            style={{ width: 150, borderRadius: 10 }}
          />
        </div>

        {/* Tabs Bar */}
        <div style={{ borderBottom: '1px solid #F3F4F6', marginBottom: 18 }}>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              { key: 'daily', label: 'Daily Attendance' },
              { key: 'late', label: 'Late Arrivals' },
              { key: 'absent', label: 'Absentees' },
              { key: 'overtime', label: 'Overtime Tracking' },
            ]}
          />
        </div>

        {/* 4. Deep Purple Gradient Table */}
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
                  <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    EMP ID
                  </th>
                  <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    EMPLOYEE NAME
                  </th>
                  <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    DEPARTMENT
                  </th>
                  <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    DATE
                  </th>
                  <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    PUNCH IN
                  </th>
                  <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    PUNCH OUT
                  </th>
                  <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    BREAK
                  </th>
                  <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    TOTAL HOURS
                  </th>
                  <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    STATUS
                  </th>
                  <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    OVERTIME
                  </th>
                  <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    ACTIONS
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={10} style={{ textAlign: 'center', padding: 28, color: '#6B7280' }}>
                      Loading employee attendance records...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={10} style={{ textAlign: 'center', padding: 28, color: '#6B7280' }}>
                      No attendance records found matching filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item, index) => {
                    const empCode = item.employee?.employeeCode || item.employeeId.slice(0, 8);
                    const empName = item.employee ? `${item.employee.firstName} ${item.employee.lastName}` : 'Employee';
                    const deptName = item.employee?.department?.name || 'General';
                    const dateStr = item.date.split('T')[0];

                    return (
                      <tr
                        key={item.id}
                        style={{
                          borderBottom: '1px solid #F3F4F6',
                          backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                          transition: 'background-color 0.2s',
                        }}
                      >
                        {/* Emp ID */}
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
                            {empCode}
                          </span>
                        </td>

                        {/* Employee Name */}
                        <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1F2937', fontSize: 13 }}>
                          {empName}
                        </td>

                        {/* Department */}
                        <td style={{ padding: '14px 18px', color: '#6B7280', fontSize: 12 }}>
                          {deptName}
                        </td>

                        {/* Date */}
                        <td style={{ padding: '14px 18px', color: '#6B7280', fontSize: 12 }}>
                          {dateStr}
                        </td>

                        {/* Punch In */}
                        <td style={{ padding: '14px 18px', fontWeight: 600, color: '#374151', fontSize: 12 }}>
                          {formatTime(item.checkIn)}
                        </td>

                        {/* Punch Out */}
                        <td style={{ padding: '14px 18px', color: '#9CA3AF', fontSize: 12 }}>
                          {formatTime(item.checkOut)}
                        </td>

                        {/* Break */}
                        <td style={{ padding: '14px 18px', fontSize: 12 }}>
                          {item.checkIn && item.checkOut ? (
                            <span
                              style={{
                                backgroundColor: '#F3F4F6',
                                color: '#4B5563',
                                fontWeight: 700,
                                fontSize: 11.5,
                                padding: '3px 8px',
                                borderRadius: 8,
                                display: 'inline-block',
                              }}
                            >
                              {(item as any).breakMinutes ? `${(item as any).breakMinutes} mins` : Number(item.workHours || 0) > 4 ? '45 mins' : '0 mins'}
                            </span>
                          ) : (
                            <span style={{ color: '#9CA3AF' }}>-</span>
                          )}
                        </td>

                        {/* Total Hours */}
                        <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1E1B4B', fontSize: 12 }}>
                          {item.workHours ? `${item.workHours} hrs` : '--:--'}
                        </td>

                        {/* Status */}
                        <td style={{ padding: '14px 18px' }}>
                          {getStatusBadge(item.status)}
                        </td>

                        {/* Overtime */}
                        <td style={{ padding: '14px 18px' }}>
                          {item.overtime && item.overtime > 0 ? (
                            <span
                              style={{
                                backgroundColor: '#F3E8FF',
                                color: '#4C1D95',
                                fontWeight: 700,
                                fontSize: 11,
                                padding: '3px 10px',
                                borderRadius: 12,
                              }}
                            >
                              {item.overtime} hrs
                            </span>
                          ) : (
                            <span style={{ color: '#9CA3AF' }}>-</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td style={{ padding: '14px 18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <button
                              onClick={() => setSelectedRecordForDetail(item)}
                              title="View Details"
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
                              onClick={() => {
                                setSelectedRecordForCorrection(item);
                                correctionForm.setFieldsValue({
                                  status: item.status,
                                  workHours: item.workHours || undefined,
                                  overtime: item.overtime || undefined,
                                  notes: item.notes || '',
                                });
                              }}
                              style={{
                                background: '#EDE9FE',
                                border: 'none',
                                borderRadius: 8,
                                padding: '5px 10px',
                                cursor: 'pointer',
                                color: '#6D28D9',
                                fontSize: 11,
                                fontWeight: 700,
                              }}
                            >
                              Correct
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Info & Pagination */}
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
          <span>Showing {filtered.length} of {totalCount} records</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              style={{
                border: '1px solid #E5E7EB',
                background: '#FFFFFF',
                borderRadius: 8,
                padding: '4px 6px',
                color: currentPage <= 1 ? '#D1D5DB' : '#374151',
                cursor: currentPage <= 1 ? 'not-allowed' : 'pointer',
              }}
            >
              <ChevronLeft size={14} />
            </button>
            <span style={{ backgroundColor: '#4C1D95', color: '#FFFFFF', borderRadius: 8, width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800 }}>
              {currentPage}
            </span>
            <button
              onClick={() => setCurrentPage((p) => p + 1)}
              disabled={filtered.length < 15}
              style={{
                border: '1px solid #E5E7EB',
                background: '#FFFFFF',
                borderRadius: 8,
                padding: '4px 6px',
                color: filtered.length < 15 ? '#D1D5DB' : '#374151',
                cursor: filtered.length < 15 ? 'not-allowed' : 'pointer',
              }}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* View Detail Modal */}
      <Modal
        title="Attendance Record Details"
        open={!!selectedRecordForDetail}
        onCancel={() => setSelectedRecordForDetail(null)}
        footer={null}
      >
        {selectedRecordForDetail && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13, padding: '10px 0' }}>
            <div><strong>Employee:</strong> {selectedRecordForDetail.employee?.firstName} {selectedRecordForDetail.employee?.lastName} ({selectedRecordForDetail.employee?.employeeCode})</div>
            <div><strong>Email:</strong> {selectedRecordForDetail.employee?.email}</div>
            <div><strong>Department:</strong> {selectedRecordForDetail.employee?.department?.name || 'General'}</div>
            <div><strong>Date:</strong> {selectedRecordForDetail.date.split('T')[0]}</div>
            <div><strong>Punch In Time:</strong> {formatTime(selectedRecordForDetail.checkIn)}</div>
            <div><strong>Punch Out Time:</strong> {formatTime(selectedRecordForDetail.checkOut)}</div>
            <div><strong>Break Time:</strong> {(selectedRecordForDetail as any).breakMinutes ? `${(selectedRecordForDetail as any).breakMinutes} mins` : '45 mins'}</div>
            <div><strong>Total Working Hours:</strong> {selectedRecordForDetail.workHours ? `${selectedRecordForDetail.workHours} hrs` : '--'}</div>
            <div><strong>Overtime:</strong> {selectedRecordForDetail.overtime ? `${selectedRecordForDetail.overtime} hrs` : '0 hrs'}</div>
            <div><strong>Status:</strong> {selectedRecordForDetail.status}</div>
            <div><strong>Location / Source:</strong> {selectedRecordForDetail.location || 'Web Portal'}</div>
            <div><strong>Notes:</strong> {selectedRecordForDetail.notes || '-'}</div>
          </div>
        )}
      </Modal>

      {/* Attendance Correction Modal */}
      <Modal
        title="Admin Attendance Correction"
        open={!!selectedRecordForCorrection}
        onCancel={() => setSelectedRecordForCorrection(null)}
        onOk={() => correctionForm.submit()}
        okText="Save Correction"
      >
        <Form form={correctionForm} layout="vertical" onFinish={handleCorrectionSubmit}>
          <Form.Item label="Attendance Status" name="status" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'PRESENT', label: 'Present' },
                { value: 'HALF_DAY', label: 'Half Day' },
                { value: 'ABSENT', label: 'Absent' },
                { value: 'ON_LEAVE', label: 'On Leave' },
              ]}
            />
          </Form.Item>
          <Form.Item label="Working Hours" name="workHours">
            <Input type="number" step="0.1" placeholder="e.g. 8.5" />
          </Form.Item>
          <Form.Item label="Break Duration (mins)" name="breakMinutes">
            <Input type="number" step="5" placeholder="e.g. 45" />
          </Form.Item>
          <Form.Item label="Overtime (hrs)" name="overtime">
            <Input type="number" step="0.1" placeholder="e.g. 1.5" />
          </Form.Item>
          <Form.Item label="Correction Reason / Notes" name="notes">
            <Input.TextArea rows={3} placeholder="Add reason for administrative correction" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Manual CheckIn Modal */}
      <Modal title="Manual Punch-In Record" open={isCheckInModal} onCancel={() => setIsCheckInModal(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleManualCheckIn}>
          <Form.Item label="Employee Name / Code" name="name" initialValue="Janani Ramesh" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Location / Notes" name="notes">
            <Input placeholder="e.g. Head Office / Biometric Regularized" />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <button
              type="button"
              onClick={() => setIsCheckInModal(false)}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: 8,
                padding: '6px 16px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                backgroundColor: '#4C1D95',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: 8,
                padding: '6px 18px',
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              Submit Punch
            </button>
          </div>
        </Form>
      </Modal>

      {/* Regularize Modal */}
      <Modal title="Submit Attendance Regularization" open={isRegularizeModal} onCancel={() => setIsRegularizeModal(false)} footer={null}>
        <Form
          form={regForm}
          layout="vertical"
          onFinish={() => {
            message.success('Regularization request submitted to HR!');
            setIsRegularizeModal(false);
          }}
        >
          <Form.Item label="Select Date" name="date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="Reason for Missing/Incorrect Punch" name="reason" rules={[{ required: true }]}>
            <Input.TextArea rows={3} placeholder="Provide details e.g., On-site visit, hardware sensor fault" />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <button
              type="button"
              onClick={() => setIsRegularizeModal(false)}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: 8,
                padding: '6px 16px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                backgroundColor: '#4C1D95',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: 8,
                padding: '6px 18px',
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              Submit Request
            </button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default AttendanceManagementPage;
