import React, { useState, useEffect } from 'react';
import {
  Calendar,
  CheckCircle2,
  Hourglass,
  Clock,
  Send,
  Eye,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  XCircle,
  X,
  FileText,
  ArrowLeft
} from 'lucide-react';
import { App } from 'antd';
import { useNavigate } from 'react-router-dom';
import { leaveService, LeavePolicyType } from '../../../services/leaveService';

interface LeaveHistoryItem {
  id: string | number;
  leaveType: string;
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: 'Approved' | 'Pending' | 'Rejected' | 'Cancelled';
  adminRemarks?: string;
  rejectionReason?: string;
}

export const ServiceEmployeeLeavePage: React.FC = () => {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [leaves, setLeaves] = useState<LeaveHistoryItem[]>([]);
  const [typeFilter, setTypeFilter] = useState('All Types');
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [selectedViewItem, setSelectedViewItem] = useState<LeaveHistoryItem | null>(null);
  const [loading, setLoading] = useState(false);

  // Leave types from backend
  const [availableLeaveTypes, setAvailableLeaveTypes] = useState<LeavePolicyType[]>([]);

  // Summary state
  const [summary, setSummary] = useState({
    totalLeaves: 24,
    takenLeaves: 0,
    remainingBalance: 24,
    pendingRequests: 0,
  });

  // Form state
  const [formTypeId, setFormTypeId] = useState('');
  const [formType, setFormType] = useState('Casual Leave');
  const [formFromDate, setFormFromDate] = useState('');
  const [formToDate, setFormToDate] = useState('');
  const [formDays, setFormDays] = useState(1);
  const [formReason, setFormReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [sumRes, histRes, typesRes] = await Promise.all([
        leaveService.getMySummary(),
        leaveService.getMyLeaves(),
        leaveService.getLeaveTypes(),
      ]);

      if (sumRes) {
        setSummary(sumRes);
      }
      if (Array.isArray(histRes)) {
        setLeaves(histRes);
      }
      if (Array.isArray(typesRes) && typesRes.length > 0) {
        setAvailableLeaveTypes(typesRes);
        setFormTypeId(typesRes[0].id);
        setFormType(typesRes[0].name);
      }
    } catch {
      // Error handled silently
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Recalculate days when dates change
  useEffect(() => {
    if (formFromDate && formToDate) {
      const start = new Date(formFromDate);
      const end = new Date(formToDate);
      if (end >= start) {
        const diffMs = end.getTime() - start.getTime();
        const days = Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1;
        setFormDays(days);
      }
    }
  }, [formFromDate, formToDate]);

  // Calculations
  const totalLeaves = summary.totalLeaves;
  const takenLeaves = summary.takenLeaves;
  const remainingBalance = summary.remainingBalance;
  const pendingRequests = summary.pendingRequests;

  // Filtered rows
  const filteredLeaves = leaves.filter((l) => {
    if (typeFilter === 'All Types') return true;
    return l.leaveType === typeFilter;
  });

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formFromDate || !formToDate || !formReason) {
      message.error('Please fill all required fields');
      return;
    }

    const matchedType = availableLeaveTypes.find((t) => t.id === formTypeId || t.name === formType);
    const leaveTypeId = matchedType?.id || formTypeId;

    if (!leaveTypeId) {
      message.error('Please select a valid leave type');
      return;
    }

    try {
      setSubmitting(true);
      await leaveService.applyMyLeave({
        leaveTypeId,
        startDate: formFromDate,
        endDate: formToDate,
        totalDays: Number(formDays) || 1,
        reason: formReason,
      });

      message.success('Leave application submitted successfully!');
      setIsApplyModalOpen(false);
      // Reset
      setFormReason('');
      setFormFromDate('');
      setFormToDate('');
      setFormDays(1);

      // Refresh real data from backend
      fetchData();
    } catch (err: any) {
      message.error(err.message || 'Failed to submit leave request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelLeave = async (id: string | number) => {
    try {
      await leaveService.cancelMyLeave(String(id));
      message.success('Leave request cancelled successfully');
      fetchData();
    } catch (err: any) {
      message.error(err.message || 'Failed to cancel leave request');
    }
  };

  return (
    <div
      style={{
        padding: '24px',
        maxWidth: 1400,
        margin: '0 auto',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {/* 1. Header Banner (Unified Lavender / Purple Banner) */}
      <div
        style={{
          position: 'relative',
          background: 'linear-gradient(135deg, #F3EEFD 0%, #EBE4FB 100%)',
          borderRadius: '20px',
          padding: '22px 28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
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
            <Calendar size={24} color="#ffffff" strokeWidth={2.2} />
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
              Leave Management
            </h1>
            <p style={{ fontSize: '13px', color: '#64748B', margin: 0, fontWeight: 400 }}>
              Apply and track your leaves & vacation balance
            </p>
          </div>
        </div>

        {/* Right Actions: Back to Dashboard + Apply for Leave Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', zIndex: 1, flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate('/app/dashboard')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 18px',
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

          <button
            onClick={() => setIsApplyModalOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '9px 20px',
              background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '24px',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 3px 10px rgba(109, 40, 217, 0.3)',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '0.92';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '1';
              e.currentTarget.style.transform = 'none';
            }}
          >
            <Send size={14} color="#ffffff" />
            Apply for Leave
          </button>
        </div>
      </div>

      {/* 2. 4 Summary KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        {/* Card 1: Total Leaves */}
        <div
          style={{
            backgroundColor: '#EFF6FF',
            borderRadius: '16px',
            padding: '18px 20px',
            border: '1px solid #DBEAFE',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              backgroundColor: '#3B82F6',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Calendar size={24} color="#ffffff" />
          </div>
          <div>
            <div
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: '#475569',
              }}
            >
              Total Leaves
            </div>
            <div
              style={{
                fontSize: '24px',
                fontWeight: 800,
                color: '#0F172A',
                marginTop: '2px',
              }}
            >
              {totalLeaves}
            </div>
          </div>
        </div>

        {/* Card 2: Taken Leaves */}
        <div
          style={{
            backgroundColor: '#F0FDF4',
            borderRadius: '16px',
            padding: '18px 20px',
            border: '1px solid #DCFCE7',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          }}
        >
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
            <CheckCircle2 size={26} color="#ffffff" />
          </div>
          <div>
            <div
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: '#475569',
              }}
            >
              Taken Leaves
            </div>
            <div
              style={{
                fontSize: '24px',
                fontWeight: 800,
                color: '#059669',
                marginTop: '2px',
              }}
            >
              {takenLeaves}
            </div>
          </div>
        </div>

        {/* Card 3: Remaining Balance */}
        <div
          style={{
            backgroundColor: '#FFFBEB',
            borderRadius: '16px',
            padding: '18px 20px',
            border: '1px solid #FEF3C7',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              backgroundColor: '#FEF3C7',
              color: '#D97706',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Hourglass size={24} color="#D97706" />
          </div>
          <div>
            <div
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: '#475569',
              }}
            >
              Remaining Balance
            </div>
            <div
              style={{
                fontSize: '24px',
                fontWeight: 800,
                color: '#D97706',
                marginTop: '2px',
              }}
            >
              {remainingBalance}
            </div>
          </div>
        </div>

        {/* Card 4: Pending Requests */}
        <div
          style={{
            backgroundColor: '#FAF5FF',
            borderRadius: '16px',
            padding: '18px 20px',
            border: '1px solid #F3E8FF',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: '#4C1D95',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Clock size={24} color="#ffffff" />
          </div>
          <div>
            <div
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: '#475569',
              }}
            >
              Pending Requests
            </div>
            <div
              style={{
                fontSize: '24px',
                fontWeight: 800,
                color: '#0F172A',
                marginTop: '2px',
              }}
            >
              {pendingRequests}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Main Card & Table: Leave History */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)',
          border: '1px solid #E2E8F0',
          overflow: 'hidden',
        }}
      >
        {/* Table Header Bar */}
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
            <Clock size={20} color="#ffffff" />
            <h2
              style={{
                fontSize: '17px',
                fontWeight: 700,
                margin: 0,
                letterSpacing: '0.2px',
                color: '#ffffff',
              }}
            >
              Leave History
            </h2>
          </div>

          {/* All Types Filter */}
          <div style={{ position: 'relative' }}>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              style={{
                appearance: 'none',
                WebkitAppearance: 'none',
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.35)',
                borderRadius: '8px',
                padding: '7px 34px 7px 14px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
                backdropFilter: 'blur(4px)',
              }}
            >
              <option value="All Types" style={{ backgroundColor: '#4C1D95', color: '#ffffff' }}>
                All Types
              </option>
              <option value="Casual Leave" style={{ backgroundColor: '#4C1D95', color: '#ffffff' }}>
                Casual Leave
              </option>
              <option value="Sick Leave" style={{ backgroundColor: '#4C1D95', color: '#ffffff' }}>
                Sick Leave
              </option>
              <option value="Annual Leave" style={{ backgroundColor: '#4C1D95', color: '#ffffff' }}>
                Annual Leave
              </option>
            </select>
            <ChevronDown
              size={15}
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
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', width: '50px', color: '#4C1D95' }}>
                  #
                </th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>
                  Leave Type
                </th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>
                  From Date
                </th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>
                  To Date
                </th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', width: '70px', color: '#4C1D95' }}>
                  Days
                </th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>
                  Reason
                </th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', width: '120px', color: '#4C1D95' }}>
                  Status
                </th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center', width: '100px', color: '#4C1D95' }}>
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredLeaves.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: index === filteredLeaves.length - 1 ? 'none' : '1px solid #F1F5F9',
                    backgroundColor: '#ffffff',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#FAF5FF';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#ffffff';
                  }}
                >
                  <td style={{ padding: '14px 20px', fontSize: '13px', color: '#475569', fontWeight: 500 }}>
                    {item.id}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13px', color: '#0F172A', fontWeight: 600 }}>
                    {item.leaveType}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13px', color: '#334155', fontWeight: 500 }}>
                    {item.fromDate}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13px', color: '#334155', fontWeight: 500 }}>
                    {item.toDate}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13px', color: '#0F172A', fontWeight: 600 }}>
                    {item.days}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13px', color: '#475569' }}>
                    {item.reason}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    {item.status === 'Approved' && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '4px 10px',
                          borderRadius: '20px',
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
                          padding: '4px 10px',
                          borderRadius: '20px',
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
                          padding: '4px 10px',
                          borderRadius: '20px',
                          backgroundColor: '#FEE2E2',
                          color: '#B91C1C',
                          fontSize: '12px',
                          fontWeight: 700,
                          border: '1px solid #FECACA',
                        }}
                      >
                        <XCircle size={13} color="#B91C1C" />
                        Rejected
                      </span>
                    )}
                    {item.status === 'Cancelled' && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '4px 10px',
                          borderRadius: '20px',
                          backgroundColor: '#F1F5F9',
                          color: '#64748B',
                          fontSize: '12px',
                          fontWeight: 700,
                          border: '1px solid #E2E8F0',
                        }}
                      >
                        <X size={13} color="#64748B" />
                        Cancelled
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        onClick={() => setSelectedViewItem(item)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                          padding: '6px 14px',
                          backgroundColor: '#FAF5FF',
                          color: '#4C1D95',
                          border: '1px solid #DDD6FE',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#EDE9FE';
                          e.currentTarget.style.borderColor = '#C4B5FD';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#FAF5FF';
                          e.currentTarget.style.borderColor = '#DDD6FE';
                        }}
                      >
                        <Eye size={13} color="#0369A1" />
                        View
                      </button>
                      {item.status === 'Pending' && (
                        <button
                          onClick={() => handleCancelLeave(item.id)}
                          title="Cancel Leave Request"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px',
                            padding: '6px 12px',
                            backgroundColor: '#FEF2F2',
                            color: '#DC2626',
                            border: '1px solid #FECACA',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          <X size={12} color="#DC2626" />
                          Cancel
                        </button>
                      )}
                    </div>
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
            Showing 1 to {filteredLeaves.length} of {filteredLeaves.length} entries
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

      {/* 4. Apply for Leave Modal */}
      {isApplyModalOpen && (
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
              maxWidth: '520px',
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Send size={18} color="#ffffff" />
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
                  Apply for Leave
                </h3>
              </div>
              <button
                onClick={() => setIsApplyModalOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ffffff',
                  cursor: 'pointer',
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} style={{ padding: '24px' }}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Leave Type *
                </label>
                <select
                  value={formTypeId || formType}
                  onChange={(e) => {
                    const selId = e.target.value;
                    setFormTypeId(selId);
                    const found = availableLeaveTypes.find((t) => t.id === selId);
                    if (found) setFormType(found.name);
                  }}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                >
                  {availableLeaveTypes.length > 0 ? (
                    availableLeaveTypes.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.code})
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="Casual Leave">Casual Leave</option>
                      <option value="Sick Leave">Sick Leave</option>
                      <option value="Earned Leave">Earned Leave</option>
                    </>
                  )}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    From Date *
                  </label>
                  <input
                    type="date"
                    value={formFromDate}
                    onChange={(e) => setFormFromDate(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '14px',
                      outline: 'none',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    To Date *
                  </label>
                  <input
                    type="date"
                    value={formToDate}
                    onChange={(e) => setFormToDate(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '14px',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Total Days *
                </label>
                <input
                  type="number"
                  min="1"
                  value={formDays}
                  onChange={(e) => setFormDays(Number(e.target.value))}
                  required
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Reason for Leave *
                </label>
                <textarea
                  rows={3}
                  value={formReason}
                  onChange={(e) => setFormReason(e.target.value)}
                  placeholder="e.g. Personal work, fever, family function..."
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    outline: 'none',
                    resize: 'vertical',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setIsApplyModalOpen(false)}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#F8FAFC',
                    color: '#475569',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '10px 22px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
                    color: '#ffffff',
                    fontSize: '14px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(109, 40, 217, 0.25)',
                  }}
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. View Details Modal */}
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
              maxWidth: '460px',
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FileText size={18} color="#ffffff" />
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
                  Leave Details
                </h3>
              </div>
              <button
                onClick={() => setSelectedViewItem(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ffffff',
                  cursor: 'pointer',
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '14px' }}>
                <div>
                  <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Leave Type</div>
                  <div style={{ fontSize: '15px', color: '#0F172A', fontWeight: 700, marginTop: '2px' }}>
                    {selectedViewItem.leaveType}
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
                              : '#B91C1C',
                      }}
                    >
                      {selectedViewItem.status}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '14px' }}>
                <div>
                  <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Duration</div>
                  <div style={{ fontSize: '14px', color: '#1E293B', fontWeight: 600, marginTop: '2px' }}>
                    {selectedViewItem.fromDate} to {selectedViewItem.toDate}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Total Days</div>
                  <div style={{ fontSize: '15px', color: '#0F172A', fontWeight: 700, marginTop: '2px' }}>
                    {selectedViewItem.days} Days
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Reason</div>
                <div
                  style={{
                    fontSize: '14px',
                    color: '#334155',
                    marginTop: '4px',
                    backgroundColor: '#F8FAFC',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  {selectedViewItem.reason}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setSelectedViewItem(null)}
                  style={{
                    padding: '8px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(109, 40, 217, 0.25)',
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

