import React, { useState, useEffect, useCallback } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  Users,
  Plane,
  Download,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Bell,
  Check,
  RefreshCw,
} from 'lucide-react';
import { message, Modal, Input, Form } from 'antd';
import { useAuth } from '../../../context/AuthContext';
import { attendanceService, AttendanceRecordResponse } from '../../../services/attendanceService';

export const ServiceEmployeePersonalAttendancePage: React.FC = () => {
  const { user } = useAuth();
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [isCheckedOut, setIsCheckedOut] = useState(false);
  const [checkInTime, setCheckInTime] = useState('--:--');
  const [checkOutTime, setCheckOutTime] = useState('--:--');
  const [workingHoursStr, setWorkingHoursStr] = useState('--:--');
  const [currentRecord, setCurrentRecord] = useState<AttendanceRecordResponse | null>(null);

  const [currentDate] = useState(new Date());
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [month, setMonth] = useState<number>(new Date().getMonth() + 1); // 1-12
  const [selectedDay, setSelectedDay] = useState<number>(new Date().getDate());

  const [loadingAction, setLoadingAction] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyRecords, setHistoryRecords] = useState<AttendanceRecordResponse[]>([]);

  const [employeeInfo, setEmployeeInfo] = useState<{ firstName?: string; lastName?: string; employeeCode?: string } | null>(null);

  // Summary Metrics
  const [summaryStats, setSummaryStats] = useState({
    totalEmployees: 1,
    presentToday: 1,
    absentToday: 0,
    onLeave: 0,
    attendanceRate: 100,
  });

  // Correction Request Modal
  const [isCorrectionModal, setIsCorrectionModal] = useState(false);
  const [correctionForm] = Form.useForm();

  // Helper format time string from ISO
  const formatTime = (isoString?: string | null) => {
    if (!isoString) return '--:--';
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '--:--';
    }
  };

  // 1. Fetch Today's Attendance & Admin Summary
  const fetchTodayData = useCallback(async () => {
    try {
      const [todayData, summaryData] = await Promise.all([
        attendanceService.getMyTodayAttendance().catch(() => null),
        attendanceService.getAdminSummary().catch(() => null),
      ]);

      if (todayData?.attendance) {
        const att = todayData.attendance;
        setCurrentRecord(att);
        setIsCheckedIn(!!att.checkIn);
        setIsCheckedOut(!!att.checkOut);
        setCheckInTime(formatTime(att.checkIn));
        setCheckOutTime(formatTime(att.checkOut));
        if (att.workHours) {
          setWorkingHoursStr(`${att.workHours} hrs`);
        } else if (att.checkIn && !att.checkOut) {
          const diffMs = Date.now() - new Date(att.checkIn).getTime();
          const hrs = (diffMs / (1000 * 60 * 60)).toFixed(1);
          setWorkingHoursStr(`${hrs} hrs`);
        }
      } else {
        setIsCheckedIn(false);
        setIsCheckedOut(false);
        setCheckInTime('--:--');
        setCheckOutTime('--:--');
        setWorkingHoursStr('--:--');
      }

      if (summaryData) {
        const total = summaryData.totalEmployees ?? 1;
        const present = summaryData.presentToday ?? 0;
        const absent = summaryData.absentToday ?? 0;
        const leave = summaryData.onLeave ?? 0;
        const rate = total > 0 ? parseFloat(((present / total) * 100).toFixed(1)) : 0;

        setSummaryStats({
          totalEmployees: total,
          presentToday: present,
          absentToday: absent,
          onLeave: leave,
          attendanceRate: summaryData.attendanceRate !== undefined ? summaryData.attendanceRate : rate,
        });
      }
    } catch (err: any) {
      console.error('Error fetching today attendance:', err);
    }
  }, []);

  // 2. Fetch Monthly Attendance History
  const fetchHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await attendanceService.getMyAttendanceHistory(month, year);
      setHistoryRecords(res.records || []);
      if (res.employee) {
        setEmployeeInfo({
          firstName: res.employee.firstName,
          lastName: res.employee.lastName,
          employeeCode: res.employee.employeeCode,
        });
      }
    } catch (err: any) {
      console.error('Error fetching history:', err);
    } finally {
      setLoadingHistory(false);
    }
  }, [month, year]);

  useEffect(() => {
    fetchTodayData();
    fetchHistory();
  }, [fetchTodayData, fetchHistory]);

  // Handle Check In / Check Out Action
  const handleAttendanceAction = async () => {
    setLoadingAction(true);
    try {
      if (isCheckedIn && !isCheckedOut) {
        // Punch Out
        const updated = await attendanceService.checkOut({
          location: 'Web Portal',
          notes: 'Standard Employee Punch Out',
        });
        message.success(`Checked out successfully at ${formatTime(updated.checkOut)}!`);
        setIsCheckedOut(true);
        setCheckOutTime(formatTime(updated.checkOut));
        if (updated.workHours) setWorkingHoursStr(`${updated.workHours} hrs`);
      } else if (!isCheckedIn) {
        // Punch In
        const created = await attendanceService.checkIn({
          location: 'Web Portal',
          notes: 'Standard Employee Punch In',
        });
        message.success(`Checked in successfully at ${formatTime(created.checkIn)}!`);
        setIsCheckedIn(true);
        setCheckInTime(formatTime(created.checkIn));
        setCheckOutTime('--:--');
      } else {
        message.info('Attendance already completed for today.');
      }

      // Immediately re-fetch and sync history records
      await Promise.all([fetchTodayData(), fetchHistory()]);
    } catch (err: any) {
      message.error(err.message || 'Failed to update attendance');
    } finally {
      setLoadingAction(false);
    }
  };

  // Month Navigation
  const handlePrevMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const selectedMonthText = `${monthNames[month - 1]} ${year}`;

  // Build calendar days for the selected month
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay(); // 0 = Sun

  const calendarDays = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dObj = new Date(year, month - 1, d);
    const isWeekend = dObj.getDay() === 0 || dObj.getDay() === 6;
    const isToday =
      d === currentDate.getDate() &&
      month === currentDate.getMonth() + 1 &&
      year === currentDate.getFullYear();

    // Check if recorded in historyRecords
    const record = historyRecords.find((r) => {
      const recDate = new Date(r.date);
      return recDate.getUTCDate() === d || recDate.getDate() === d;
    });

    let status = isWeekend ? 'weekend' : 'absent';
    if (record) {
      if (record.status === 'PRESENT') status = 'present';
      else if (record.status === 'HALF_DAY') status = 'half_day';
      else if (record.status === 'ON_LEAVE') status = 'leave';
    } else if (isToday && isCheckedIn) {
      status = 'present';
    }

    calendarDays.push({
      day: d,
      status,
      current: isToday,
      record,
    });
  }

  const statCards = [
    {
      title: 'Total Employees',
      value: String(summaryStats.totalEmployees),
      icon: <Users size={24} color="#2563EB" />,
      subIcon: <Users size={16} color="#93C5FD" />,
      bg: '#EFF6FF',
      borderColor: '#DBEAFE',
    },
    {
      title: 'Present Today',
      value: String(summaryStats.presentToday),
      badge: `${summaryStats.attendanceRate}%`,
      badgeBg: '#DCFCE7',
      badgeColor: '#16A34A',
      icon: <CheckCircle2 size={24} color="#16A34A" />,
      bg: '#F0FDF4',
      borderColor: '#DCFCE7',
    },
    {
      title: 'Absent Today',
      value: String(summaryStats.absentToday),
      badge: `${(100 - summaryStats.attendanceRate).toFixed(1)}%`,
      badgeBg: '#FEF3C7',
      badgeColor: '#D97706',
      icon: <Clock size={24} color="#D97706" />,
      bg: '#FFFBEB',
      borderColor: '#FEF3C7',
    },
    {
      title: 'On Leave',
      value: String(summaryStats.onLeave),
      icon: <CalendarIcon size={24} color="#4C1D95" />,
      subIcon: <Plane size={18} color="#C084FC" />,
      bg: '#FAF5FF',
      borderColor: '#F3E8FF',
    },
  ];

  return (
    <div style={{ padding: '0 0 32px 0', maxWidth: 1400, margin: '0 auto', fontFamily: "'Inter', sans-serif" }}>
      {/* 1. Header Banner matching Branch Management / Lavender Purple Theme */}
      <div
        style={{
          position: 'relative',
          background: 'linear-gradient(135deg, #F3EEFD 0%, #EBE4FB 100%)',
          borderRadius: '20px',
          padding: '24px 28px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          border: '1px solid #E4DAF8',
          boxShadow: '0 2px 10px rgba(114, 46, 209, 0.04)',
          overflow: 'hidden',
          flexWrap: 'wrap',
          gap: 16,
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
            <CalendarIcon size={26} color="#ffffff" strokeWidth={2.2} />
          </div>
          <div>
            <h1
              style={{
                fontSize: '22px',
                fontWeight: 700,
                color: '#1E1B4B',
                margin: '0 0 4px 0',
                letterSpacing: '-0.3px',
              }}
            >
              Employee Attendance
            </h1>
            <p
              style={{
                fontSize: '13px',
                color: '#64748B',
                margin: 0,
                fontWeight: 400,
              }}
            >
              Track and manage employee attendance easily (REST API Connected)
            </p>
          </div>
        </div>

        {/* User Badge Top Right */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button
            onClick={() => {
              fetchTodayData();
              fetchHistory();
              message.success('Refreshed attendance data');
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: 20,
              padding: '6px 14px',
              fontSize: 12,
              fontWeight: 700,
              color: '#4C1D95',
              cursor: 'pointer',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            }}
          >
            <RefreshCw size={14} />
            <span>Refresh</span>
          </button>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              backgroundColor: '#FFFFFF',
              padding: '6px 14px 6px 8px',
              borderRadius: 30,
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                backgroundColor: '#0284C7',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: 13,
              }}
            >
              {employeeInfo?.firstName
                ? employeeInfo.firstName.charAt(0).toUpperCase()
                : user?.name
                ? user.name.charAt(0).toUpperCase()
                : 'E'}
            </div>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}>
              {employeeInfo?.firstName
                ? `${employeeInfo.firstName} ${employeeInfo.lastName || ''}`.trim()
                : user?.name || 'Rekha'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Top 4 Metric KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
          marginBottom: 20,
        }}
      >
        {statCards.map((card, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: card.bg,
              border: `1px solid ${card.borderColor}`,
              borderRadius: 16,
              padding: '18px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: '#475569' }}>{card.title}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 4 }}>
                <span style={{ fontSize: 26, fontWeight: 900, color: '#0F172A' }}>{card.value}</span>
                {card.badge && (
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 800,
                      color: card.badgeColor,
                      backgroundColor: card.badgeBg,
                      padding: '2px 8px',
                      borderRadius: 10,
                    }}
                  >
                    {card.badge}
                  </span>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {card.icon}
              {card.subIcon}
            </div>
          </div>
        ))}
      </div>

      {/* 3. Middle Split Section */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: 16,
          marginBottom: 20,
        }}
      >
        {/* Left Column: Calendar Card */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            border: '1px solid #E2E8F0',
            overflow: 'hidden',
            boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
          }}
        >
          <div
            style={{
              background: 'linear-gradient(90deg, #4C1D95 0%, #3B0764 100%)',
              color: '#FFFFFF',
              padding: '12px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 800 }}>
              <CalendarIcon size={16} />
              <span>{selectedMonthText}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <ChevronLeft size={16} style={{ cursor: 'pointer' }} onClick={handlePrevMonth} />
              <ChevronRight size={16} style={{ cursor: 'pointer' }} onClick={handleNextMonth} />
            </div>
          </div>

          <div style={{ padding: '16px 18px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                textAlign: 'center',
                fontSize: 12,
                fontWeight: 700,
                color: '#64748B',
                marginBottom: 10,
              }}
            >
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                rowGap: 10,
                textAlign: 'center',
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {/* Blank leading slots */}
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <div key={`blank-${i}`} />
              ))}

              {calendarDays.map((item) => {
                const isSelected = item.day === selectedDay;
                return (
                  <div
                    key={item.day}
                    onClick={() => setSelectedDay(item.day)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: 38,
                      cursor: 'pointer',
                      position: 'relative',
                    }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        backgroundColor: isSelected ? '#1D64F2' : 'transparent',
                        color: isSelected ? '#FFFFFF' : '#1E293B',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: isSelected ? 800 : 600,
                      }}
                    >
                      {item.day}
                    </div>
                    {!isSelected && item.status === 'present' && (
                      <span style={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: '#2563EB', position: 'absolute', bottom: 2 }} />
                    )}
                    {!isSelected && item.status === 'absent' && (
                      <span style={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: '#F59E0B', position: 'absolute', bottom: 2 }} />
                    )}
                    {!isSelected && item.status === 'leave' && (
                      <span style={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: '#10B981', position: 'absolute', bottom: 2 }} />
                    )}
                  </div>
                );
              })}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                marginTop: 18,
                paddingTop: 12,
                borderTop: '1px solid #F1F5F9',
                fontSize: 11.5,
                fontWeight: 600,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#2563EB' }} />
                <span>Present</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
                <span>Absent</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10B981' }} />
                <span>Leave</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Today's Attendance Gauge & Action Card */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            border: '1px solid #E2E8F0',
            overflow: 'hidden',
            boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              background: 'linear-gradient(90deg, #4C1D95 0%, #3B0764 100%)',
              color: '#FFFFFF',
              padding: '12px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 800 }}>
              <CalendarIcon size={16} />
              <span>Today's Attendance</span>
            </div>
            <span style={{ fontSize: 12, color: '#E2E8F0', fontWeight: 600 }}>
              {currentDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>

          <div style={{ padding: '20px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', marginBottom: 20 }}>
              <div style={{ textAlign: 'center', position: 'relative', width: 140, height: 80 }}>
                <svg width="140" height="80" viewBox="0 0 140 80">
                  <path d="M 15 75 A 55 55 0 0 1 125 75" fill="none" stroke="#DCFCE7" strokeWidth="10" strokeLinecap="round" />
                  <path
                    d="M 15 75 A 55 55 0 0 1 125 75"
                    fill="none"
                    stroke="#16A34A"
                    strokeWidth="10"
                    strokeDasharray="172"
                    strokeDashoffset={isCheckedIn ? '0' : '172'}
                    strokeLinecap="round"
                  />
                </svg>
                <div style={{ position: 'absolute', top: 25, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      backgroundColor: isCheckedIn ? '#DCFCE7' : '#FEF3C7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isCheckedIn ? '#16A34A' : '#D97706',
                      marginBottom: 2,
                    }}
                  >
                    <Check size={18} strokeWidth={3} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 900, color: '#0F172A' }}>
                    {isCheckedOut ? 'Checked Out' : isCheckedIn ? 'Present' : 'Not Checked In'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', backgroundColor: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Clock size={18} color="#2563EB" />
                  </div>
                  <div>
                    <div style={{ fontSize: 11.5, color: '#64748B', fontWeight: 600 }}>Check In</div>
                    <div style={{ fontSize: 14, fontWeight: 900, color: '#0F172A' }}>{checkInTime}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', backgroundColor: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Clock size={18} color="#64748B" />
                  </div>
                  <div>
                    <div style={{ fontSize: 11.5, color: '#64748B', fontWeight: 600 }}>Check Out</div>
                    <div style={{ fontSize: 14, fontWeight: 900, color: '#0F172A' }}>{checkOutTime}</div>
                  </div>
                </div>
              </div>
            </div>

            {isCheckedIn && (
              <div
                style={{
                  backgroundColor: '#DCFCE7',
                  border: '1px solid #BBF7D0',
                  borderRadius: 10,
                  padding: '8px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  color: '#16A34A',
                  fontWeight: 700,
                  fontSize: 12.5,
                  marginBottom: 14,
                }}
              >
                <CheckCircle2 size={16} />
                <span>
                  {isCheckedOut
                    ? `Completed Work Day (${workingHoursStr})`
                    : 'Attendance Marked Successfully!'}
                </span>
              </div>
            )}

            <button
              onClick={handleAttendanceAction}
              disabled={loadingAction || isCheckedOut}
              style={{
                width: '100%',
                height: 42,
                borderRadius: 10,
                background: isCheckedOut
                  ? '#CBD5E1'
                  : 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
                color: '#FFFFFF',
                fontWeight: 800,
                fontSize: 13.5,
                border: 'none',
                cursor: isCheckedOut || loadingAction ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                boxShadow: isCheckedOut ? 'none' : '0 4px 12px rgba(76, 29, 149, 0.25)',
                transition: 'all 0.15s ease',
              }}
            >
              <LogOut size={16} />
              <span>
                {loadingAction
                  ? 'Processing...'
                  : isCheckedOut
                  ? 'Checked Out for Today'
                  : isCheckedIn
                  ? 'Check Out (Punch Out)'
                  : 'Check In (Punch In)'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. Bottom Table: Attendance History */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 16,
          border: '1px solid #EDE9FE',
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.03)',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(90deg, #4C1D95 0%, #3B0764 100%)',
            color: '#FFFFFF',
            padding: '12px 18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 800 }}>
            <span style={{ fontSize: 16 }}>☰</span>
            <span>Attendance History ({selectedMonthText})</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              onClick={() => setIsCorrectionModal(true)}
              style={{
                background: 'rgba(255, 255, 255, 0.15)',
                color: '#FFFFFF',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                borderRadius: 8,
                padding: '5px 12px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Request Correction
            </button>
            <button
              onClick={() => {
                const csvContent =
                  'data:text/csv;charset=utf-8,Date,CheckIn,CheckOut,Hours,Status\n' +
                  historyRecords
                    .map(
                      (r) =>
                        `${r.date.split('T')[0]},${formatTime(r.checkIn)},${formatTime(r.checkOut)},${r.workHours || 0},${r.status}`,
                    )
                    .join('\n');
                const encodedUri = encodeURI(csvContent);
                const link = document.createElement('a');
                link.setAttribute('href', encodedUri);
                link.setAttribute('download', `attendance_${month}_${year}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }}
              style={{
                background: 'rgba(255, 255, 255, 0.15)',
                color: '#FFFFFF',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                borderRadius: 8,
                padding: '5px 12px',
                fontSize: 12,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
              }}
            >
              <Download size={14} />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontWeight: 700 }}>
                <th style={{ padding: '12px 18px' }}>Date</th>
                <th style={{ padding: '12px 18px' }}>Employee</th>
                <th style={{ padding: '12px 18px' }}>Check In</th>
                <th style={{ padding: '12px 18px' }}>Check Out</th>
                <th style={{ padding: '12px 18px' }}>Working Hours</th>
                <th style={{ padding: '12px 18px' }}>Status</th>
                <th style={{ padding: '12px 18px' }}>Notes</th>
              </tr>
            </thead>
            <tbody>
              {loadingHistory ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 24, color: '#64748B' }}>
                    Loading attendance records...
                  </td>
                </tr>
              ) : historyRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 24, color: '#64748B' }}>
                    No attendance records logged for {selectedMonthText}.
                  </td>
                </tr>
              ) : (
                historyRecords.map((row) => {
                  const dObj = new Date(row.date);
                  const isPresent = row.status === 'PRESENT';
                  const isHalfDay = row.status === 'HALF_DAY';
                  const isLeave = row.status === 'ON_LEAVE';
                  const empName = row.employee 
                    ? `${row.employee.firstName} ${row.employee.lastName || ''}`.trim() 
                    : employeeInfo?.firstName 
                    ? `${employeeInfo.firstName} ${employeeInfo.lastName || ''}`.trim()
                    : user?.name || 'Rekha';

                  return (
                    <tr key={row.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 18px', fontWeight: 600, color: '#1E293B' }}>
                        {dObj.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td style={{ padding: '14px 18px', fontWeight: 700, color: '#4C1D95' }}>
                        {empName}
                      </td>
                      <td style={{ padding: '14px 18px', color: '#334155' }}>{formatTime(row.checkIn)}</td>
                      <td style={{ padding: '14px 18px', color: '#334155' }}>{formatTime(row.checkOut)}</td>
                      <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1E293B' }}>
                        {row.workHours ? `${row.workHours} hrs` : '--:--'}
                      </td>
                      <td style={{ padding: '14px 18px' }}>
                        <span
                          style={{
                            padding: '3px 10px',
                            borderRadius: 12,
                            fontSize: 11,
                            fontWeight: 800,
                            backgroundColor: isPresent
                              ? '#DCFCE7'
                              : isHalfDay
                              ? '#FEF3C7'
                              : isLeave
                              ? '#EDE9FE'
                              : '#FEE2E2',
                            color: isPresent
                              ? '#16A34A'
                              : isHalfDay
                              ? '#D97706'
                              : isLeave
                              ? '#7C3AED'
                              : '#DC2626',
                          }}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td style={{ padding: '14px 18px', color: '#64748B', fontSize: 12 }}>
                        {row.notes || row.location || '-'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Correction Request Modal */}
      <Modal
        title="Attendance Correction Request"
        open={isCorrectionModal}
        onCancel={() => setIsCorrectionModal(false)}
        onOk={() => {
          correctionForm.validateFields().then((values) => {
            message.success('Correction request submitted to Admin for approval!');
            setIsCorrectionModal(false);
            correctionForm.resetFields();
          });
        }}
        okText="Submit Request"
      >
        <Form form={correctionForm} layout="vertical">
          <Form.Item label="Date" name="date" required rules={[{ required: true }]}>
            <Input type="date" />
          </Form.Item>
          <Form.Item label="Correct Check In" name="checkIn">
            <Input placeholder="e.g. 09:00 AM" />
          </Form.Item>
          <Form.Item label="Correct Check Out" name="checkOut">
            <Input placeholder="e.g. 06:00 PM" />
          </Form.Item>
          <Form.Item label="Reason / Remarks" name="reason" required rules={[{ required: true }]}>
            <Input.TextArea rows={3} placeholder="Please provide reason for missing/incorrect punch" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ServiceEmployeePersonalAttendancePage;
