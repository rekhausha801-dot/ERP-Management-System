import React, { useEffect, useState } from 'react';
import { serviceScheduleService } from '../../services/serviceScheduleService';
import { workOrderService } from '../../services/workOrderService';
import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  Select,
  DatePicker,
  TimePicker,
  message,
  Space,
  Tag,
  Row,
  Col,
} from 'antd';
import {
  Calendar,
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  Wrench,
  Settings,
  Zap,
  Shield,
  User,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Building,
  MapPin,
  Layers,
  ListFilter,
  AlertCircle,
} from 'lucide-react';

export interface ScheduleItem {
  key: string;
  idNum: string;
  scheduleId: string;
  serviceOrder: string;
  customerName: string;
  serviceType: string;
  technician: string;
  dateTime: string;
  serviceDate: string;
  startTime: string;
  endTime: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
  location?: string;
  remarks?: string;
}

const INITIAL_SCHEDULES: ScheduleItem[] = [
  {
    key: '1',
    idNum: '1',
    scheduleId: 'SCH-001',
    serviceOrder: 'SO-1001',
    customerName: 'Apex Precision Tools',
    serviceType: 'Machine Repair',
    technician: 'Deepak Varma',
    dateTime: '18-11-2026 10:00 AM - 12:00 PM',
    serviceDate: '18-11-2026',
    startTime: '10:00 AM',
    endTime: '12:00 PM',
    priority: 'High',
    status: 'Scheduled',
    location: '123, Industrial Area, Pondicherry',
    remarks: 'Machine repair and mechanical maintenance.',
  },
  {
    key: '2',
    idNum: '2',
    scheduleId: 'SCH-002',
    serviceOrder: 'SO-1002',
    customerName: 'ABC Industries',
    serviceType: 'IT Maintenance',
    technician: 'Murugan Selvam',
    dateTime: '17-11-2026 02:00 PM - 04:00 PM',
    serviceDate: '17-11-2026',
    startTime: '02:00 PM',
    endTime: '04:00 PM',
    priority: 'Medium',
    status: 'In Progress',
    location: 'Plot 4B, Ambattur Industrial Estate, Chennai',
    remarks: 'IT infrastructure and server maintenance.',
  },
  {
    key: '3',
    idNum: '3',
    scheduleId: 'SCH-003',
    serviceOrder: 'SO-1003',
    customerName: 'Sri Traders',
    serviceType: 'Installation',
    technician: 'Rajesh Kannan',
    dateTime: '16-11-2026 09:00 AM - 11:00 AM',
    serviceDate: '16-11-2026',
    startTime: '09:00 AM',
    endTime: '11:00 AM',
    priority: 'Low',
    status: 'Completed',
    location: '77 Sriperumbudur Expressway',
    remarks: 'Electrical installation & equipment setup.',
  },
  {
    key: '4',
    idNum: '4',
    scheduleId: 'SCH-004',
    serviceOrder: 'SO-1004',
    customerName: 'Global Tech Solutions',
    serviceType: 'Office Maintenance',
    technician: 'Deepak Varma',
    dateTime: '15-11-2026 01:00 PM - 03:00 PM',
    serviceDate: '15-11-2026',
    startTime: '01:00 PM',
    endTime: '03:00 PM',
    priority: 'Medium',
    status: 'Cancelled',
    location: '12 North Block, IT Corridor',
    remarks: 'Office facilities check and maintenance.',
  },
];

export const ServiceSchedulingPage: React.FC = () => {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [workOrders, setWorkOrders] = useState<any[]>([]);
  const [searchSchedule, setSearchSchedule] = useState('');
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ScheduleItem | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    workOrderService.getAll({ limit: 100 }).then((list) => {
      if (Array.isArray(list)) setWorkOrders(list);
    }).catch(() => {});

    serviceScheduleService.getAll().then((list) => {
      if (Array.isArray(list)) {
        setSchedules(
          list.map((s: any, idx: number) => ({
            key: String(s.id),
            idNum: String(idx + 1),
            scheduleId: s.scheduleNumber || `SCH-${idx + 1}`,
            serviceOrder: s.serviceOrderNumber || '-',
            customerName: s.customerName || 'Customer',
            serviceType: s.serviceType || 'Service',
            technician: s.employeeId || 'Technician',
            dateTime: `${s.scheduledDate ? s.scheduledDate.split('T')[0] : '-'} ${s.startTime} - ${s.endTime}`,
            serviceDate: s.scheduledDate ? s.scheduledDate.split('T')[0] : '-',
            startTime: s.startTime,
            endTime: s.endTime,
            priority: s.priority === 'HIGH' ? 'High' : s.priority === 'LOW' ? 'Low' : 'Medium',
            status: (s.status as any) || 'Scheduled',
            location: s.serviceLocation || '-',
            remarks: s.instructions || '',
          }))
        );
      }
    }).catch(() => {});
  }, []);

  const handleFinish = async (values: any) => {
    const nextIdx = schedules.length + 1;
    const dateIso = values.serviceDate ? values.serviceDate.format('YYYY-MM-DD') : new Date().toISOString().split('T')[0];
    const dateStr = values.serviceDate ? values.serviceDate.format('DD-MM-YYYY') : dateIso;
    const start24 = values.startTime ? values.startTime.format('HH:mm') : '10:00';
    const end24 = values.endTime ? values.endTime.format('HH:mm') : '12:00';
    const startStr = values.startTime ? values.startTime.format('hh:mm A') : '10:00 AM';
    const endStr = values.endTime ? values.endTime.format('hh:mm A') : '12:00 PM';
    const rawOrder = values.serviceOrder || `SO-${1000 + nextIdx}`;
    const targetWo = workOrders.find((w) => w.orderNumber === rawOrder || w.id === rawOrder) || workOrders[0];

    try {
      const created = await serviceScheduleService.create({
        workOrderId: targetWo?.id || rawOrder,
        scheduledDate: dateIso,
        startTime: start24,
        endTime: end24,
        serviceLocation: values.location,
        priority: (values.priority || 'MEDIUM').toUpperCase(),
        instructions: values.remarks,
      });
      const newSchedule: ScheduleItem = {
        key: String(created?.id || Date.now()),
        idNum: String(nextIdx),
        scheduleId: created?.scheduleNumber || `SCH-00${nextIdx}`,
      serviceOrder: rawOrder,
      customerName: values.customerName || 'ABC Industries',
      serviceType: values.serviceType || 'AC Maintenance',
      technician: values.assignedTechnician || 'Deepak Varma',
      dateTime: `${dateStr} ${startStr} - ${endStr}`,
      serviceDate: dateStr,
      startTime: startStr,
      endTime: endStr,
      priority: values.priority || 'High',
      status: values.status || 'Scheduled',
      location: values.serviceLocation || '123, Industrial Area, Pondicherry',
      remarks: values.remarks || 'Check cooling issue and clean filters.',
    };

    setSchedules([newSchedule, ...schedules]);
    message.success('Service successfully scheduled!');
    setScheduleModalOpen(false);
    form.resetFields();
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to create schedule');
    }
  };

  const filteredSchedules = schedules.filter(
    (s) =>
      s.scheduleId.toLowerCase().includes(searchSchedule.toLowerCase()) ||
      s.serviceOrder.toLowerCase().includes(searchSchedule.toLowerCase()) ||
      s.customerName.toLowerCase().includes(searchSchedule.toLowerCase()) ||
      s.serviceType.toLowerCase().includes(searchSchedule.toLowerCase()) ||
      s.technician.toLowerCase().includes(searchSchedule.toLowerCase())
  );

  const renderServiceType = (t: string) => {
    let icon = <Wrench size={13} color="#2563EB" />;
    let iconBg = '#EFF6FF';

    if (t === 'Machine Repair') {
      icon = <Settings size={13} color="#2563EB" />;
      iconBg = '#EFF6FF';
    } else if (t === 'IT Maintenance') {
      icon = <Wrench size={13} color="#2563EB" />;
      iconBg = '#EFF6FF';
    } else if (t === 'Installation') {
      icon = <Zap size={13} color="#2563EB" />;
      iconBg = '#EFF6FF';
    } else if (t === 'Office Maintenance') {
      icon = <Shield size={13} color="#2563EB" />;
      iconBg = '#EFF6FF';
    }

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div
          style={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            backgroundColor: iconBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
        <span style={{ color: '#1E293B', fontWeight: 600, fontSize: 12.5, whiteSpace: 'nowrap' }}>
          {t}
        </span>
      </div>
    );
  };

  const renderPriority = (p: string) => {
    if (p === 'High') {
      return (
        <span
          style={{
            backgroundColor: '#FEF2F2',
            color: '#EF4444',
            fontWeight: 700,
            fontSize: 11,
            padding: '3px 10px',
            borderRadius: 14,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            border: '1px solid #FEE2E2',
          }}
        >
          <AlertCircle size={11} color="#EF4444" />
          High
        </span>
      );
    }
    if (p === 'Medium') {
      return (
        <span
          style={{
            backgroundColor: '#FFFBEB',
            color: '#D97706',
            fontWeight: 700,
            fontSize: 11,
            padding: '3px 10px',
            borderRadius: 14,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            border: '1px solid #FEF3C7',
          }}
        >
          <span style={{ fontSize: 11, fontWeight: 900 }}>📶</span>
          Medium
        </span>
      );
    }
    return (
      <span
        style={{
          backgroundColor: '#F0FDF4',
          color: '#16A34A',
          fontWeight: 700,
          fontSize: 11,
          padding: '3px 10px',
          borderRadius: 14,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          border: '1px solid #DCFCE7',
        }}
      >
        <span style={{ fontSize: 11, fontWeight: 900 }}>↓</span>
        Low
      </span>
    );
  };

  return (
    <div style={{ padding: '0 0 28px', maxWidth: 1600, margin: '0 auto' }}>
      {/* 1. Header Hero Card matching Screenshot */}
      <div
        style={{
          borderRadius: 22,
          background: 'linear-gradient(135deg, #F5F1FD 0%, #EDE7FB 100%)',
          border: '1px solid #E4DAF8',
          padding: '20px 24px',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(84, 33, 168, 0.3)',
              flexShrink: 0,
            }}
          >
            <Calendar size={22} color="#FFFFFF" />
          </div>
          <div>
            <h1
              style={{
                fontSize: 22,
                fontWeight: 900,
                color: '#1E1B4B',
                margin: 0,
                letterSpacing: '-0.3px',
                lineHeight: 1.2,
              }}
            >
              Service Schedule
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Plan and manage service visits efficiently
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button
            onClick={() => message.info('Opening Company Calendar...')}
            icon={<Calendar size={14} color="#5421A8" />}
            style={{
              borderRadius: 20,
              fontWeight: 700,
              fontSize: 12.5,
              borderColor: '#E5E7EB',
              color: '#5421A8',
              height: 38,
              padding: '0 16px',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            View Calendar
          </Button>

          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={() => {
              form.resetFields();
              setScheduleModalOpen(true);
            }}
            style={{
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              borderColor: '#5421A8',
              borderRadius: 24,
              fontWeight: 800,
              height: 38,
              padding: '0 20px',
              boxShadow: '0 4px 14px rgba(84, 33, 168, 0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
            }}
          >
            Schedule Service
          </Button>
        </div>
      </div>

      {/* 2. Four Soft KPI Metric Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {/* Card 1: Total Schedules */}
        <Col xs={24} sm={12} md={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F8FAFF 0%, #EEF4FF 100%)',
              border: '1px solid #DCE7FF',
              borderRadius: 20,
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: '#DBEAFE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#2563EB',
                }}
              >
                <Calendar size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 2 }}>
                  Total Schedules
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#1D4ED8', lineHeight: 1 }}>
                  {schedules.length}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                backgroundColor: 'rgba(37, 99, 235, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2563EB',
              }}
            >
              <ChevronRight size={15} />
            </div>
          </div>
        </Col>

        {/* Card 2: Completed */}
        <Col xs={24} sm={12} md={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F6FDF9 0%, #E8F8F0 100%)',
              border: '1px solid #CEF1DF',
              borderRadius: 20,
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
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
                <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 2 }}>
                  Completed
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#059669', lineHeight: 1 }}>
                  {schedules.filter((s) => s.status === 'Completed').length}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#059669',
              }}
            >
              <ChevronRight size={15} />
            </div>
          </div>
        </Col>

        {/* Card 3: Upcoming */}
        <Col xs={24} sm={12} md={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FFFDF7 0%, #FFF4E5 100%)',
              border: '1px solid #FFE4C2',
              borderRadius: 20,
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 4px 14px rgba(245, 158, 11, 0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: '#FED7AA',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#D97706',
                }}
              >
                <Clock size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 2 }}>
                  Upcoming
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#D97706', lineHeight: 1 }}>
                  {schedules.filter((s) => s.status === 'Scheduled').length}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                backgroundColor: 'rgba(217, 119, 6, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#D97706',
              }}
            >
              <ChevronRight size={15} />
            </div>
          </div>
        </Col>

        {/* Card 4: Cancelled */}
        <Col xs={24} sm={12} md={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FAF7FF 0%, #F3E8FF 100%)',
              border: '1px solid #E9D5FF',
              borderRadius: 20,
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 4px 14px rgba(124, 58, 237, 0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: '#EDE9FE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4C1D95',
                }}
              >
                <XCircle size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 2 }}>
                  Cancelled
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#4C1D95', lineHeight: 1 }}>
                  {schedules.filter((s) => s.status === 'Cancelled').length}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                backgroundColor: 'rgba(124, 58, 237, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4C1D95',
              }}
            >
              <ChevronRight size={15} />
            </div>
          </div>
        </Col>
      </Row>

      {/* 3. Scheduled Services Table Container */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
        }}
      >
        {/* Table Sub-header */}
        <div
          style={{
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            borderBottom: '1px solid #F3F4F6',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ListFilter size={18} color="#5421A8" />
            <span style={{ fontSize: 15, fontWeight: 800, color: '#1E1B4B' }}>
              Scheduled Services
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Search input with rounded pill */}
            <div style={{ position: 'relative', width: 220 }}>
              <Search
                size={14}
                color="#9CA3AF"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', zIndex: 1 }}
              />
              <Input
                placeholder="Search schedule..."
                value={searchSchedule}
                onChange={(e) => setSearchSchedule(e.target.value)}
                style={{
                  borderRadius: 20,
                  paddingLeft: 34,
                  height: 34,
                  fontSize: 12,
                  borderColor: '#E5E7EB',
                }}
              />
            </div>

            <Button
              icon={<Filter size={13} color="#5421A8" />}
              style={{
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 600,
                borderColor: '#E5E7EB',
                color: '#374151',
                height: 34,
                padding: '0 14px',
              }}
            >
              Filter
            </Button>

            <Button
              icon={<Download size={13} color="#5421A8" />}
              onClick={() => message.success('Exporting scheduled services...')}
              style={{
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 600,
                borderColor: '#E5E7EB',
                color: '#374151',
                height: 34,
                padding: '0 14px',
              }}
            >
              Export
            </Button>
          </div>
        </div>

        {/* High-Contrast Purple Header Table */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', width: 44, textAlign: 'center' }}>
                  #
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Schedule ID
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Service Order
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Customer Name
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Service Type
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Technician
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Date & Time
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Priority
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredSchedules.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '36px 0', color: '#6B7280' }}>
                    No matching schedules found.
                  </td>
                </tr>
              ) : (
                filteredSchedules.map((item, index) => (
                  <tr
                    key={item.key}
                    style={{
                      borderBottom: '1px solid #F3F4F6',
                      backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                      transition: 'background-color 0.2s',
                    }}
                  >
                    {/* # */}
                    <td style={{ padding: '12px 14px', textAlign: 'center', fontWeight: 800, color: '#1E1B4B', fontSize: 12 }}>
                      {item.idNum}
                    </td>

                    {/* Schedule ID */}
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>
                        {item.scheduleId}
                      </span>
                    </td>

                    {/* Service Order */}
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ color: '#4B5563', fontSize: 12.5, fontWeight: 600 }}>
                        {item.serviceOrder}
                      </span>
                    </td>

                    {/* Customer Name */}
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>
                        {item.customerName}
                      </span>
                    </td>

                    {/* Service Type */}
                    <td style={{ padding: '12px 14px' }}>
                      {renderServiceType(item.serviceType)}
                    </td>

                    {/* Technician */}
                    <td style={{ padding: '12px 14px' }}>
                      <span
                        style={{
                          fontSize: 12,
                          color: '#374151',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <User size={13} color="#4C1D95" />
                        {item.technician}
                      </span>
                    </td>

                    {/* Date & Time */}
                    <td style={{ padding: '12px 14px' }}>
                      <span
                        style={{
                          fontSize: 12,
                          color: '#374151',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Calendar size={13} color="#4C1D95" />
                        {item.dateTime}
                      </span>
                    </td>

                    {/* Priority */}
                    <td style={{ padding: '12px 14px' }}>
                      {renderPriority(item.priority)}
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                      <Button
                        size="small"
                        onClick={() => {
                          setSelectedRecord(item);
                          setViewModalOpen(true);
                        }}
                        style={{
                          borderRadius: 16,
                          borderColor: '#DDD6FE',
                          color: '#4C1D95',
                          fontSize: 11,
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '0 10px',
                          height: 28,
                          backgroundColor: '#FAF5FF',
                        }}
                      >
                        <Eye size={12} /> View <ChevronDown size={11} />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination Bar */}
        <div
          style={{
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 12,
            borderTop: '1px solid #ECE8F6',
            backgroundColor: '#FAF9FE',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              disabled
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                color: '#9CA3AF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
              }}
            >
              <ChevronLeft size={14} />
            </button>
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: '#5421A8',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              1
            </span>
            <button
              disabled
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                color: '#9CA3AF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
              }}
            >
              <ChevronRight size={14} />
            </button>
          </div>

          <span
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color: '#374151',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: 14,
              padding: '3px 8px',
            }}
          >
            8 / page ▾
          </span>
        </div>
      </div>

      {/* Schedule Service Form Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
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
              <Calendar size={16} color="#4C1D95" />
            </div>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              Schedule Service
            </span>
          </div>
        }
        open={scheduleModalOpen}
        onCancel={() => setScheduleModalOpen(false)}
        footer={null}
        width={560}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          initialValues={{
            serviceOrder: 'SO-1001',
            customerName: 'ABC Industries',
            serviceType: 'Machine Repair',
            assignedTechnician: 'Deepak Varma',
            priority: 'High',
            status: 'Scheduled',
          }}
          style={{ marginTop: 16 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="serviceOrder"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Service Order</span>}
              rules={[{ required: true }]}
            >
              <Input placeholder="e.g. SO-1001" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="customerName"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Customer Name</span>}
              rules={[{ required: true }]}
            >
              <Input placeholder="Customer name" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="serviceType"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Service Type</span>}
            >
              <Select
                style={{ height: 38 }}
                options={[
                  { label: 'Machine Repair', value: 'Machine Repair' },
                  { label: 'IT Maintenance', value: 'IT Maintenance' },
                  { label: 'Installation', value: 'Installation' },
                  { label: 'Office Maintenance', value: 'Office Maintenance' },
                ]}
              />
            </Form.Item>

            <Form.Item
              name="assignedTechnician"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Assigned Technician</span>}
            >
              <Select
                style={{ height: 38 }}
                options={[
                  { label: 'Deepak Varma', value: 'Deepak Varma' },
                  { label: 'Murugan Selvam', value: 'Murugan Selvam' },
                  { label: 'Rajesh Kannan', value: 'Rajesh Kannan' },
                ]}
              />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="priority"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Priority</span>}
            >
              <Select
                style={{ height: 38 }}
                options={[
                  { label: 'High', value: 'High' },
                  { label: 'Medium', value: 'Medium' },
                  { label: 'Low', value: 'Low' },
                ]}
              />
            </Form.Item>

            <Form.Item
              name="status"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Status</span>}
            >
              <Select
                style={{ height: 38 }}
                options={[
                  { label: 'Scheduled', value: 'Scheduled' },
                  { label: 'In Progress', value: 'In Progress' },
                  { label: 'Completed', value: 'Completed' },
                  { label: 'Cancelled', value: 'Cancelled' },
                ]}
              />
            </Form.Item>
          </div>

          <Form.Item
            name="serviceLocation"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Location</span>}
          >
            <Input placeholder="Client site address" style={{ borderRadius: 10, height: 38 }} />
          </Form.Item>

          <Form.Item
            name="remarks"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Remarks</span>}
          >
            <Input.TextArea rows={2} placeholder="Service instructions..." style={{ borderRadius: 10 }} />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button onClick={() => setScheduleModalOpen(false)} style={{ borderRadius: 18 }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                borderRadius: 18,
                background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
                borderColor: '#5421A8',
                fontWeight: 700,
              }}
            >
              Submit & Save
            </Button>
          </div>
        </Form>
      </Modal>

      {/* View Detail Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                backgroundColor: '#F3E8FF',
                color: '#4C1D95',
                fontWeight: 800,
                fontSize: 12,
                padding: '4px 10px',
                borderRadius: 14,
              }}
            >
              {selectedRecord?.scheduleId}
            </span>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              Service Schedule Details
            </span>
          </div>
        }
        open={viewModalOpen}
        onCancel={() => setViewModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setViewModalOpen(false)} style={{ borderRadius: 18 }}>
            Close
          </Button>,
        ]}
        width={500}
      >
        {selectedRecord && (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Customer:</span>
              <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{selectedRecord.customerName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Service Order:</span>
              <span style={{ fontWeight: 700, color: '#374151', fontSize: 12.5 }}>{selectedRecord.serviceOrder}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Service Type:</span>
              <span>{renderServiceType(selectedRecord.serviceType)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Technician:</span>
              <span style={{ fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>{selectedRecord.technician}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Date & Time:</span>
              <span style={{ fontWeight: 600, color: '#374151', fontSize: 12 }}>{selectedRecord.dateTime}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Priority:</span>
              <span>{renderPriority(selectedRecord.priority)}</span>
            </div>
            <div>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Remarks:
              </span>
              <div
                style={{
                  backgroundColor: '#F9FAFB',
                  border: '1px solid #E5E7EB',
                  borderRadius: 10,
                  padding: '10px 14px',
                  color: '#374151',
                  fontSize: 12.5,
                  lineHeight: 1.4,
                }}
              >
                {selectedRecord.remarks}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ServiceSchedulingPage;

