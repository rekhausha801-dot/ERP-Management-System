import React, { useState } from 'react';
import { Card, Table, Button, Tag, Space, Typography, Modal, Form, Input, Select, Tabs, Row, Col, Statistic, DatePicker, message, Tooltip } from 'antd';
import { Calendar, CheckCircle, Clock, AlertTriangle, Download, Plus, FileText, UserCheck, ChevronRight } from 'lucide-react';
import { PageHeader } from '../../components';

const { Text } = Typography;
const { RangePicker } = DatePicker;

interface LeaveRequestItem {
  key: string;
  id: string;
  empName: string;
  leaveType: 'Casual Leave' | 'Sick Leave' | 'Earned Leave' | 'Maternity / Paternity';
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  appliedOn: string;
}

const INITIAL_REQUESTS: LeaveRequestItem[] = [
  { key: '1', id: 'LR-101', empName: 'Dinesh V.', leaveType: 'Casual Leave', startDate: '2026-11-16', endDate: '2026-11-17', days: 2, reason: 'Family emergency / personal commitment', status: 'Approved', appliedOn: '2026-11-14' },
  { key: '2', id: 'LR-102', empName: 'Vikram Seth', leaveType: 'Earned Leave', startDate: '2026-11-20', endDate: '2026-11-24', days: 5, reason: 'Annual travel vacation', status: 'Pending', appliedOn: '2026-11-15' },
  { key: '3', id: 'LR-103', empName: 'Murugan K.', leaveType: 'Sick Leave', startDate: '2026-11-12', endDate: '2026-11-13', days: 2, reason: 'Seasonal fever / medical rest', status: 'Approved', appliedOn: '2026-11-12' },
  { key: '4', id: 'LR-104', empName: 'Ananya Sharma', leaveType: 'Casual Leave', startDate: '2026-11-28', endDate: '2026-11-28', days: 1, reason: 'Bank work & official document renewal', status: 'Pending', appliedOn: '2026-11-16' },
];

export const LeaveManagementPage: React.FC = () => {
  const [requests, setRequests] = useState<LeaveRequestItem[]>(INITIAL_REQUESTS);
  const [activeTab, setActiveTab] = useState('requests');
  const [isApplyModal, setIsApplyModal] = useState(false);
  const [form] = Form.useForm();

  const handleApplyLeave = (values: any) => {
    const newReq: LeaveRequestItem = {
      key: String(Date.now()),
      id: `LR-${100 + requests.length + 1}`,
      empName: values.empName || 'Janani Ramesh',
      leaveType: values.leaveType,
      startDate: '2026-11-22',
      endDate: '2026-11-23',
      days: Number(values.days) || 1,
      reason: values.reason,
      status: 'Pending',
      appliedOn: new Date().toISOString().split('T')[0],
    };
    setRequests([newReq, ...requests]);
    message.success('Leave application submitted for approval!');
    setIsApplyModal(false);
    form.resetFields();
  };

  const handleStatusChange = (id: string, newStatus: 'Approved' | 'Rejected') => {
    setRequests(requests.map(r => r.id === id ? { ...r, status: newStatus } : r));
    message.success(`Leave request ${id} marked as ${newStatus}!`);
  };

  const columns = [
    { title: 'Request ID', dataIndex: 'id', key: 'id', width: 90, render: (t: string) => <Text strong style={{ color: '#5B21B6' }}>{t}</Text> },
    { title: 'Employee', dataIndex: 'empName', key: 'empName', width: 140, render: (n: string) => <strong>{n}</strong> },
    { title: 'Leave Type', dataIndex: 'leaveType', key: 'leaveType', width: 120, render: (lt: string) => <Tag color="blue">{lt}</Tag> },
    { title: 'Dates', width: 180, render: (_: any, r: LeaveRequestItem) => `${r.startDate} to ${r.endDate}` },
    { title: 'Days', dataIndex: 'days', key: 'days', width: 100, render: (d: number) => <Tag color="purple">{d} Day(s)</Tag> },
    { title: 'Reason', dataIndex: 'reason', key: 'reason', minWidth: 150 },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (st: string) => <Tag color={st === 'Approved' ? 'green' : st === 'Pending' ? 'gold' : 'red'}>{st}</Tag>,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 160,
      fixed: 'right' as const,
      render: (_: any, r: LeaveRequestItem) => r.status === 'Pending' ? (
        <Space size={6}>
          <Button size="small" type="primary" style={{ backgroundColor: '#4C1D95', borderColor: '#4C1D95', borderRadius: 8 }} onClick={() => handleStatusChange(r.id, 'Approved')}>
            Approve
          </Button>
          <Button size="small" danger style={{ borderRadius: 8 }} onClick={() => handleStatusChange(r.id, 'Rejected')}>
            Reject
          </Button>
        </Space>
      ) : <Text type="secondary" style={{ fontSize: 12 }}>Completed</Text>,
    },
  ];

  return (
    <div style={{ padding: '4px 0' }}>
      <PageHeader
        title="Leave Management"
        subtitle="Employee leave requests, approvals workflow, vacation balances, and company holiday calendar."
        extra={
          <Space>
            <Button icon={<Download size={15} />} onClick={() => message.success('Leave ledger exported')}>
              Export Report
            </Button>
            <Button type="primary" icon={<Plus size={15} />} style={{ backgroundColor: '#4C1D95', borderColor: '#4C1D95' }} onClick={() => setIsApplyModal(true)}>
              Apply Leave
            </Button>
          </Space>
        }
      />

      {/* Modern Soft Pill KPI Cards Matching Image */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        {/* 1. Pending Approvals - Soft Peach / Warm Amber Pill */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FFFDF8 0%, #FFF5EB 100%)',
              border: '1px solid rgba(245, 158, 11, 0.2)',
              borderRadius: 20,
              padding: '16px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 6px 20px rgba(245, 158, 11, 0.06)',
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
                  color: '#EA580C',
                }}
              >
                <Clock size={20} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', marginBottom: 2 }}>
                  Pending Approvals
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#D97706', lineHeight: 1 }}>
                  {requests.filter(r => r.status === 'Pending').length}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: 'rgba(217, 119, 6, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#D97706',
              }}
            >
              <ChevronRight size={16} />
            </div>
          </div>
        </Col>

        {/* 2. Approved Leaves - Soft Pastel Green Pill */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F8FFF9 0%, #EEFDF3 100%)',
              border: '1px solid rgba(16, 185, 129, 0.2)',
              borderRadius: 20,
              padding: '16px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 6px 20px rgba(16, 185, 129, 0.06)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: '#10B981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                }}
              >
                <CheckCircle size={22} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', marginBottom: 2 }}>
                  Approved Leaves
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#059669', lineHeight: 1 }}>
                  {requests.filter(r => r.status === 'Approved').length}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#059669',
              }}
            >
              <ChevronRight size={16} />
            </div>
          </div>
        </Col>

        {/* 3. Casual Leave Pool - Soft Sky Blue Pill */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F9FBFF 0%, #EFF6FF 100%)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              borderRadius: 20,
              padding: '16px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 6px 20px rgba(59, 130, 246, 0.06)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  backgroundColor: '#DBEAFE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#2563EB',
                }}
              >
                <Calendar size={20} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', marginBottom: 2 }}>
                  Casual Leave Pool
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#1E3A8A', lineHeight: 1 }}>
                  12 Days
                </div>
              </div>
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2563EB',
              }}
            >
              <ChevronRight size={16} />
            </div>
          </div>
        </Col>

        {/* 4. Upcoming Holidays - Soft Light Violet / Purple Pill */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FCFAFF 0%, #F5F0FF 100%)',
              border: '1px solid rgba(147, 51, 234, 0.2)',
              borderRadius: 20,
              padding: '16px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 6px 20px rgba(147, 51, 234, 0.06)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  backgroundColor: '#F3E8FF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4C1D95',
                }}
              >
                <Calendar size={20} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', marginBottom: 2 }}>
                  Upcoming Holidays
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#4C1D95', lineHeight: 1 }}>
                  2 Days
                </div>
              </div>
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: 'rgba(124, 58, 237, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4C1D95',
              }}
            >
              <ChevronRight size={16} />
            </div>
          </div>
        </Col>
      </Row>

      <Card
        bordered={false}
        style={{
          borderRadius: 24,
          backgroundColor: '#FFFFFF',
          boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.04)',
          border: '1px solid rgba(226, 232, 240, 0.8)',
          padding: '12px 16px 24px 16px',
        }}
      >
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            { key: 'requests', label: 'Leave Requests & Approvals' },
            { key: 'balances', label: 'Leave Balances by Staff' },
            { key: 'holidays', label: 'Company Holiday Calendar' },
            { key: 'policies', label: 'Leave Policies & Types' },
          ]}
        />

        {activeTab === 'requests' ? (
          <div
            style={{
              borderRadius: 20,
              backgroundColor: '#FFFFFF',
              border: '1px solid #ECE8F6',
              boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
              overflow: 'hidden',
              marginTop: 12,
            }}
          >
            <div style={{ overflowX: 'auto', width: '100%' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                    <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      REQUEST ID
                    </th>
                    <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      EMPLOYEE
                    </th>
                    <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      LEAVE TYPE
                    </th>
                    <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      DATES
                    </th>
                    <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      DAYS
                    </th>
                    <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      REASON
                    </th>
                    <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      STATUS
                    </th>
                    <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                      ACTIONS
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((r, index) => (
                    <tr
                      key={r.id}
                      style={{
                        borderBottom: '1px solid #F3F4F6',
                        backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                        transition: 'background-color 0.2s',
                      }}
                    >
                      {/* Request ID */}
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
                          {r.id}
                        </span>
                      </td>

                      {/* Employee */}
                      <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1F2937', fontSize: 13 }}>
                        {r.empName}
                      </td>

                      {/* Leave Type */}
                      <td style={{ padding: '14px 18px' }}>
                        <span
                          style={{
                            backgroundColor: '#EFF6FF',
                            color: '#2563EB',
                            fontSize: 12,
                            fontWeight: 700,
                            padding: '3px 10px',
                            borderRadius: 12,
                          }}
                        >
                          {r.leaveType}
                        </span>
                      </td>

                      {/* Dates */}
                      <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12, fontWeight: 500 }}>
                        {r.startDate} to {r.endDate}
                      </td>

                      {/* Days */}
                      <td style={{ padding: '14px 18px' }}>
                        <span
                          style={{
                            backgroundColor: '#F3E8FF',
                            color: '#4C1D95',
                            fontSize: 12,
                            fontWeight: 700,
                            padding: '3px 10px',
                            borderRadius: 12,
                          }}
                        >
                          {r.days} Day(s)
                        </span>
                      </td>

                      {/* Reason */}
                      <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12, maxWidth: 200 }}>
                        {r.reason}
                      </td>

                      {/* Status */}
                      <td style={{ padding: '14px 18px' }}>
                        {r.status === 'Approved' ? (
                          <span
                            style={{
                              backgroundColor: '#ECFDF5',
                              color: '#10B981',
                              fontWeight: 800,
                              fontSize: 11,
                              padding: '3px 12px',
                              borderRadius: 14,
                              display: 'inline-block',
                            }}
                          >
                            Approved
                          </span>
                        ) : r.status === 'Pending' ? (
                          <span
                            style={{
                              backgroundColor: '#FFFBEB',
                              color: '#F59E0B',
                              fontWeight: 800,
                              fontSize: 11,
                              padding: '3px 12px',
                              borderRadius: 14,
                              display: 'inline-block',
                            }}
                          >
                            Pending
                          </span>
                        ) : (
                          <span
                            style={{
                              backgroundColor: '#FEF2F2',
                              color: '#EF4444',
                              fontWeight: 800,
                              fontSize: 11,
                              padding: '3px 12px',
                              borderRadius: 14,
                              display: 'inline-block',
                            }}
                          >
                            Rejected
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                        {r.status === 'Pending' ? (
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <button
                              onClick={() => handleStatusChange(r.id, 'Approved')}
                              style={{
                                background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: 12,
                                padding: '5px 12px',
                                fontSize: 11,
                                fontWeight: 800,
                                cursor: 'pointer',
                                boxShadow: '0 2px 6px rgba(76, 29, 149, 0.25)',
                              }}
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleStatusChange(r.id, 'Rejected')}
                              style={{
                                backgroundColor: '#FFF1F2',
                                border: '1px solid #FECDD3',
                                color: '#E11D48',
                                borderRadius: 12,
                                padding: '5px 12px',
                                fontSize: 11,
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: 12, color: '#9CA3AF', fontWeight: 600 }}>Completed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : activeTab === 'balances' ? (
          <div
            style={{
              borderRadius: 20,
              backgroundColor: '#FFFFFF',
              border: '1px solid #ECE8F6',
              boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
              overflow: 'hidden',
              marginTop: 12,
            }}
          >
            <div style={{ overflowX: 'auto', width: '100%' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                    <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                      EMPLOYEE
                    </th>
                    <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                      CASUAL LEAVE (CL)
                    </th>
                    <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                      SICK LEAVE (SL)
                    </th>
                    <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                      EARNED LEAVE (EL)
                    </th>
                    <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                      TOTAL AVAILABLE BALANCE
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { key: '1', emp: 'Rekha Ramesh', casual: '8 / 12', sick: '6 / 8', earned: '15 / 18', totalAvail: '29 Days' },
                    { key: '2', emp: 'Vikram Seth', casual: '4 / 12', sick: '5 / 8', earned: '10 / 18', totalAvail: '19 Days' },
                    { key: '3', emp: 'Murugan K.', casual: '6 / 12', sick: '3 / 8', earned: '12 / 18', totalAvail: '21 Days' },
                    { key: '4', emp: 'Ananya Sharma', casual: '9 / 12', sick: '7 / 8', earned: '16 / 18', totalAvail: '32 Days' },
                  ].map((row, idx) => (
                    <tr
                      key={row.key}
                      style={{
                        borderBottom: '1px solid #F3F4F6',
                        backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                        transition: 'background-color 0.15s',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F5F3FF')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE')}
                    >
                      <td style={{ padding: '16px 20px', fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                        {row.emp}
                      </td>
                      <td style={{ padding: '16px 20px', color: '#4B5563', fontWeight: 600, fontSize: 13 }}>
                        {row.casual}
                      </td>
                      <td style={{ padding: '16px 20px', color: '#4B5563', fontWeight: 600, fontSize: 13 }}>
                        {row.sick}
                      </td>
                      <td style={{ padding: '16px 20px', color: '#4B5563', fontWeight: 600, fontSize: 13 }}>
                        {row.earned}
                      </td>
                      <td style={{ padding: '16px 20px' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            backgroundColor: '#DCFCE7',
                            color: '#15803D',
                            padding: '4px 14px',
                            borderRadius: 14,
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          {row.totalAvail}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : activeTab === 'holidays' ? (
          <div
            style={{
              borderRadius: 20,
              backgroundColor: '#FFFFFF',
              border: '1px solid #ECE8F6',
              boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
              overflow: 'hidden',
              marginTop: 12,
            }}
          >
            <div style={{ overflowX: 'auto', width: '100%' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                    <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>DATE</th>
                    <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>HOLIDAY OCCASION</th>
                    <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>DAY</th>
                    <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>TYPE</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { key: '1', date: '2026-01-26', holiday: 'Republic Day', day: 'Monday', type: 'National Public Holiday' },
                    { key: '2', date: '2026-04-14', holiday: 'Tamil New Year & Ambedkar Jayanti', day: 'Tuesday', type: 'Regional State Holiday' },
                    { key: '3', date: '2026-05-01', holiday: 'May Day', day: 'Friday', type: 'Commercial Holiday' },
                    { key: '4', date: '2026-08-15', holiday: 'Independence Day', day: 'Saturday', type: 'National Public Holiday' },
                    { key: '5', date: '2026-10-20', holiday: 'Ayudha Pooja & Vijayadashami', day: 'Tuesday', type: 'Festive Holiday' },
                    { key: '6', date: '2026-11-08', holiday: 'Deepavali', day: 'Sunday', type: 'Festive Holiday' },
                    { key: '7', date: '2026-12-25', holiday: 'Christmas', day: 'Friday', type: 'National Public Holiday' },
                  ].map((row, idx) => (
                    <tr
                      key={row.key}
                      style={{
                        borderBottom: '1px solid #F3F4F6',
                        backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                        transition: 'background-color 0.15s',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F5F3FF')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE')}
                    >
                      <td style={{ padding: '16px 20px', fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{row.date}</td>
                      <td style={{ padding: '16px 20px', color: '#1F2937', fontWeight: 700, fontSize: 13 }}>{row.holiday}</td>
                      <td style={{ padding: '16px 20px', color: '#4B5563', fontSize: 12.5 }}>{row.day}</td>
                      <td style={{ padding: '16px 20px' }}>
                        <span style={{ backgroundColor: '#F3E8FF', color: '#4C1D95', padding: '3px 10px', borderRadius: 12, fontSize: 11, fontWeight: 700 }}>
                          {row.type}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div
            style={{
              borderRadius: 20,
              backgroundColor: '#FFFFFF',
              border: '1px solid #ECE8F6',
              boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
              overflow: 'hidden',
              marginTop: 12,
            }}
          >
            <div style={{ overflowX: 'auto', width: '100%' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                    <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>LEAVE TYPE</th>
                    <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>ANNUAL QUOTA</th>
                    <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>CARRY FORWARD</th>
                    <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>ENCASHABLE</th>
                    <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>POLICY NOTES</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { key: '1', type: 'Casual Leave (CL)', maxDays: '12 Days / Yr', carryForward: 'No', encashable: 'No', description: 'Urgent personal work, doctor appointments' },
                    { key: '2', type: 'Sick / Medical Leave (SL)', maxDays: '8 Days / Yr', carryForward: 'Yes (Up to 15)', encashable: 'No', description: 'Medical recovery, doctor certificate needed for > 2 days' },
                    { key: '3', type: 'Earned / Privilege Leave (EL)', maxDays: '18 Days / Yr', carryForward: 'Yes (Up to 45)', encashable: 'Yes (At exit)', description: 'Planned vacations, requires 7 days advance notice' },
                    { key: '4', type: 'Maternity Leave', maxDays: '26 Weeks', carryForward: 'No', encashable: 'No', description: 'Statutory maternity support as per maternity benefit act' },
                  ].map((row, idx) => (
                    <tr
                      key={row.key}
                      style={{
                        borderBottom: '1px solid #F3F4F6',
                        backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                        transition: 'background-color 0.15s',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F5F3FF')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE')}
                    >
                      <td style={{ padding: '16px 20px', fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{row.type}</td>
                      <td style={{ padding: '16px 20px', color: '#1F2937', fontWeight: 700, fontSize: 13 }}>{row.maxDays}</td>
                      <td style={{ padding: '16px 20px', color: '#4B5563', fontSize: 12.5 }}>{row.carryForward}</td>
                      <td style={{ padding: '16px 20px', color: '#4B5563', fontSize: 12.5 }}>{row.encashable}</td>
                      <td style={{ padding: '16px 20px', color: '#6B7280', fontSize: 12 }}>{row.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Card>

      {/* Apply Leave Modal */}
      <Modal title="Apply For Leave" open={isApplyModal} onCancel={() => setIsApplyModal(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleApplyLeave}>
          <Form.Item label="Employee Name" name="empName" initialValue="Janani Ramesh" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Leave Type" name="leaveType" initialValue="Casual Leave" rules={[{ required: true }]}>
            <Select options={[
              { value: 'Casual Leave', label: 'Casual Leave' },
              { value: 'Sick Leave', label: 'Sick Leave' },
              { value: 'Earned Leave', label: 'Earned Leave' },
            ]} />
          </Form.Item>
          <Form.Item label="Number of Days" name="days" initialValue={1} rules={[{ required: true }]}>
            <Input type="number" min={1} max={30} />
          </Form.Item>
          <Form.Item label="Reason for Leave" name="reason" rules={[{ required: true, message: 'Please specify the reason' }]}>
            <Input.TextArea rows={3} placeholder="Provide brief reason for request..." />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsApplyModal(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#4C1D95', borderColor: '#4C1D95' }}>Submit Application</Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

