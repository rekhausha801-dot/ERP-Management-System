import React, { useEffect, useState } from 'react';
import { calendarService } from '../../services/calendarService';
import {
  Table,
  Button,
  Input,
  Select,
  Tag,
  Modal,
  Form,
  DatePicker,
  Space,
  message,
  Dropdown,
  Avatar,
  Badge,
} from 'antd';
import {
  Calendar as CalendarIcon,
  Search,
  Filter,
  FileSpreadsheet,
  FileText,
  Plus,
  Users,
  Briefcase,
  Gift,
  MoreVertical,
  CheckCircle,
  Clock,
  User,
  ChevronDown,
  Shield,
  Presentation,
  Bell,
  ChevronLeft,
  ChevronRight,
  Zap,
  Eye,
} from 'lucide-react';

interface CalendarEventItem {
  key: string;
  code: string;
  name: string;
  category: 'Meeting' | 'Project' | 'Personal' | 'Audit';
  status: 'Upcoming' | 'Active' | 'Completed' | 'Pending';
  date: string;
  updatedBy: string;
}

const INITIAL_EVENTS: CalendarEventItem[] = [
  {
    key: '1',
    code: 'EVT-001',
    name: 'Team Meeting',
    category: 'Meeting',
    status: 'Upcoming',
    date: '2026-11-20',
    updatedBy: 'Admin Team',
  },
  {
    key: '2',
    code: 'EVT-002',
    name: 'Project Review',
    category: 'Project',
    status: 'Active',
    date: '2026-11-18',
    updatedBy: 'Operations Team',
  },
  {
    key: '3',
    code: 'EVT-003',
    name: 'Birthday Celebration',
    category: 'Personal',
    status: 'Completed',
    date: '2026-11-15',
    updatedBy: 'HR Team',
  },
  {
    key: '4',
    code: 'EVT-004',
    name: 'Audit Schedule',
    category: 'Audit',
    status: 'Pending',
    date: '2026-11-12',
    updatedBy: 'Finance Team',
  },
];

export const CompanyCalendarPage: React.FC = () => {
  const [events, setEvents] = useState<CalendarEventItem[]>([]);
  const [activeTab, setActiveTab] = useState<'All' | 'Upcoming' | 'Completed'>('All');
  const [searchText, setSearchText] = useState('');
  const [monthFilter, setMonthFilter] = useState('This Month');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEventItem | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchEvents = async () => {
    try {
      const res = await calendarService.listEvents({ limit: 50 });
      setEvents(
        (res?.items || []).map((ev: any) => ({
          key: ev.id,
          code: ev.eventCode,
          name: ev.eventName,
          category: (['Meeting', 'Project', 'Personal', 'Audit'].includes(ev.category) ? ev.category : 'Meeting') as any,
          status:
            ev.status === 'COMPLETED'
              ? 'Completed'
              : ev.status === 'ONGOING'
              ? 'Active'
              : 'Upcoming',
          date: (ev.startDate || '').split('T')[0],
          updatedBy: ev.updatedBy || 'Admin',
        }))
      );
    } catch (err) {
      console.error('Failed to load company events:', err);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Filtered Events
  const filteredEvents = events.filter((item) => {
    // Tab filter
    if (activeTab === 'Upcoming' && item.status !== 'Upcoming' && item.status !== 'Active') return false;
    if (activeTab === 'Completed' && item.status !== 'Completed') return false;

    // Search filter
    if (searchText) {
      const q = searchText.toLowerCase();
      const match =
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.updatedBy.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  const handleCreateEvent = async (values: any) => {
    try {
      const dateStr = values.date ? values.date.format('YYYY-MM-DD') : new Date().toISOString().split('T')[0];
      await calendarService.createEvent({
        eventCode: values.code || `EVT-${Date.now().toString().slice(-4)}`,
        eventName: values.name,
        category: values.category || 'Meeting',
        startDate: `${dateStr}T00:00:00.000Z`,
        endDate: `${dateStr}T23:59:59.000Z`,
        description: values.description,
        location: values.location,
        targetAudience: values.targetAudience || 'ALL_EMPLOYEES',
        departmentId: values.departmentId,
        employeeIds: values.employeeIds,
      });
      message.success('New event added successfully!');
      setIsModalOpen(false);
      form.resetFields();
      await fetchEvents();
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to create event');
    }
  };

  const handleExportExcel = () => {
    message.success('Exporting Company Calendar data to Excel format...');
  };

  const handleExportPDF = () => {
    message.success('Generating official Company Calendar PDF document...');
  };

  // Category Icon & Label matching the screenshot exactly
  const renderCategoryTag = (category: string) => {
    switch (category) {
      case 'Meeting':
        return (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 500 }}>
            <Users size={16} color="#0EA5E9" />
            <span style={{ color: '#1E293B' }}>Meeting</span>
          </div>
        );
      case 'Project':
        return (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 500 }}>
            <Briefcase size={16} color="#4C1D95" />
            <span style={{ color: '#1E293B' }}>Project</span>
          </div>
        );
      case 'Personal':
        return (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 500 }}>
            <span style={{ color: '#4C1D95', fontSize: 15, lineHeight: 1 }}>★</span>
            <span style={{ color: '#1E293B' }}>Personal</span>
          </div>
        );
      case 'Audit':
        return (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 500 }}>
            <Shield size={16} color="#6366F1" fill="#6366F1" />
            <span style={{ color: '#1E293B' }}>Audit</span>
          </div>
        );
      default:
        return <span>{category}</span>;
    }
  };

  // Status Badge Pill matching screenshot
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'Upcoming':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#DCFCE7',
              color: '#16A34A',
              padding: '4px 14px',
              borderRadius: 14,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#16A34A' }} />
            Upcoming
          </span>
        );
      case 'Active':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#E0F2FE',
              color: '#0284C7',
              padding: '4px 14px',
              borderRadius: 14,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#0284C7' }} />
            Active
          </span>
        );
      case 'Completed':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#E2E8F0',
              color: '#475569',
              padding: '4px 14px',
              borderRadius: 14,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#64748B' }} />
            Completed
          </span>
        );
      case 'Pending':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#FEF3C7',
              color: '#D97706',
              padding: '4px 14px',
              borderRadius: 14,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#D97706' }} />
            Pending
          </span>
        );
      default:
        return <Tag>{status}</Tag>;
    }
  };

  // Event Name with Colorful Rounded Square Icons matching screenshot
  const renderEventName = (name: string, category: string) => {
    let icon = <CalendarIcon size={16} color="#FFFFFF" />;
    let bg = '#4C1D95';

    if (category === 'Meeting') {
      icon = <CalendarIcon size={16} color="#FFFFFF" />;
      bg = '#4C1D95';
    } else if (category === 'Project') {
      icon = <Presentation size={16} color="#FFFFFF" />;
      bg = '#5B21B6';
    } else if (category === 'Personal') {
      icon = <Gift size={16} color="#FFFFFF" />;
      bg = '#4C1D95';
    } else if (category === 'Audit') {
      icon = <FileText size={16} color="#FFFFFF" />;
      bg = '#6366F1';
    }

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: bg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
          }}
        >
          {icon}
        </div>
        <span style={{ fontWeight: 700, color: '#0F172A', fontSize: 13.5 }}>{name}</span>
      </div>
    );
  };

  return (
    <div
      style={{
        padding: '20px 28px 40px',
        maxWidth: 1600,
        margin: '0 auto',
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #F9F7FD 0%, #F5F2FA 100%)',
        position: 'relative',
      }}
    >
      {/* =========================================================================
          SECTION 1: PAGE HEADER & ACTION CONTROLS (UNIFIED BANNER)
          ========================================================================= */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 22,
          padding: '18px 24px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 18px rgba(109, 40, 217, 0.04)',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          marginBottom: 16,
        }}
      >
        {/* Top Row: Title, Search, Filters & User Profile */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16,
          }}
        >
          {/* Title Area with Left Violet Icon */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: 14,
                background: 'linear-gradient(135deg, #4C1D95 0%, #581C87 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 18px rgba(124, 58, 237, 0.28)',
                color: '#FFFFFF',
                flexShrink: 0,
              }}
            >
              <CalendarIcon size={24} strokeWidth={2.4} />
            </div>
            <div style={{ borderLeft: '2px solid #E2E8F0', paddingLeft: 14 }}>
              <h1
                style={{
                  margin: 0,
                  fontSize: 22,
                  fontWeight: 900,
                  color: '#0F172A',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.2,
                }}
              >
                Company Calendar
              </h1>
              <div style={{ fontSize: 12.5, color: '#64748B', fontWeight: 500, marginTop: 2 }}>
                Manage your important events, meetings and activities
              </div>
            </div>
          </div>

          {/* Right Search, Calendar Picker, & Filter Icons + Avatar Notification */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Search bar */}
            <div style={{ position: 'relative' }}>
              <Input
                prefix={<Search size={15} color="#94A3B8" style={{ marginRight: 6 }} />}
                placeholder="Search events..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{
                  width: 230,
                  borderRadius: 24,
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  height: 40,
                  fontSize: 13,
                }}
              />
            </div>

            {/* Calendar Picker Icon Button */}
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#4C1D95',
              }}
            >
              <CalendarIcon size={17} />
            </div>

            {/* Filter Icon Button */}
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#4C1D95',
              }}
            >
              <Filter size={17} />
            </div>

            {/* Notification Bell Badge */}
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                position: 'relative',
                marginLeft: 4,
              }}
            >
              <Bell size={18} color="#475569" />
              <span
                style={{
                  position: 'absolute',
                  top: 4,
                  right: 4,
                  width: 15,
                  height: 15,
                  borderRadius: '50%',
                  backgroundColor: '#EF4444',
                  color: '#FFFFFF',
                  fontSize: 9,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                3
              </span>
            </div>

            {/* User Profile Avatar with dropdown arrow */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
              }}
            >
              <Avatar
                size={38}
                style={{
                  background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: 13,
                  boxShadow: '0 2px 8px rgba(76, 29, 149, 0.3)',
                }}
              >
                JD
              </Avatar>
              <ChevronDown size={14} color="#64748B" />
            </div>
          </div>
        </div>

        {/* Bottom Row: Export Excel, Export PDF, + Add Event buttons inside header card */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Export Excel Button */}
          <button
            onClick={handleExportExcel}
            style={{
              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 24,
              padding: '8px 18px',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 3px 10px rgba(16, 185, 129, 0.25)',
            }}
          >
            <FileSpreadsheet size={15} />
            <span>Export Excel</span>
          </button>

          {/* Export PDF Button */}
          <button
            onClick={handleExportPDF}
            style={{
              background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 24,
              padding: '8px 18px',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 3px 10px rgba(239, 68, 68, 0.25)',
            }}
          >
            <FileText size={15} />
            <span>Export PDF</span>
          </button>

          {/* Add Event Button */}
          <button
            onClick={() => setIsModalOpen(true)}
            style={{
              background: 'linear-gradient(135deg, #4C1D95 0%, #3B1678 100%)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 24,
              padding: '8px 20px',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 3px 10px rgba(76, 29, 149, 0.35)',
            }}
          >
            <Plus size={15} strokeWidth={3} />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          SECTION 2: HERO BANNER CARD (STAY ORGANIZED + 3 STAT METRICS)
          ========================================================================= */}
      <div
        style={{
          background: 'linear-gradient(135deg, #FAF7FF 0%, #F5EEFD 50%, #ECE2FD 100%)',
          borderRadius: 22,
          padding: '18px 26px',
          border: '1px solid #E4DAF8',
          boxShadow: '0 4px 18px rgba(109, 40, 217, 0.04)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 20,
          marginBottom: 20,
        }}
      >
        {/* Left Side: 3D Calendar Clock Illustration + Text */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {/* Calendar & Clock Graphic */}
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              background: 'linear-gradient(135deg, #6D28D9 0%, #4C1D95 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 18px rgba(109, 40, 217, 0.3)',
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <CalendarIcon size={32} strokeWidth={2.2} />
          </div>

          <div style={{ borderLeft: '2px solid rgba(109, 40, 217, 0.25)', paddingLeft: 16 }}>
            <h2
              style={{
                margin: 0,
                fontSize: 20,
                fontWeight: 900,
                color: '#1E1B4B',
                letterSpacing: '-0.02em',
                lineHeight: 1.2,
              }}
            >
              Stay Organized!
            </h2>
            <div style={{ fontSize: 12.5, color: '#64748B', fontWeight: 500, marginTop: 4 }}>
              Manage your company schedule efficiently
            </div>
          </div>
        </div>

        {/* Right Side: 3 Key Metrics Cards (Soft Pill Cards matching image) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          {/* Metric 1: Total Events (Soft Purple Tint) */}
          <div
            style={{
              background: 'linear-gradient(135deg, #FAF7FF 0%, #F5EEFD 100%)',
              border: '1px solid rgba(124, 58, 237, 0.25)',
              borderRadius: 18,
              padding: '12px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              minWidth: 150,
              boxShadow: '0 2px 8px rgba(124, 58, 237, 0.04)',
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: '#EDE9FE',
                color: '#4C1D95',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <CalendarIcon size={20} strokeWidth={2.4} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#64748B' }}>Total Events</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.15, marginTop: 2 }}>
                {events.length}
              </div>
            </div>
          </div>

          {/* Metric 2: Upcoming (Soft Emerald Tint) */}
          <div
            style={{
              background: 'linear-gradient(135deg, #F8FFF9 0%, #EEFDF3 100%)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              borderRadius: 18,
              padding: '12px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              minWidth: 150,
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.04)',
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: '#DCFCE7',
                color: '#10B981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <CheckCircle size={20} strokeWidth={2.4} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#64748B' }}>Upcoming</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#059669', lineHeight: 1.15, marginTop: 2 }}>
                {events.filter((e) => e.status === 'Upcoming' || e.status === 'Active').length}
              </div>
            </div>
          </div>

          {/* Metric 3: This Month (Soft Amber Tint) */}
          <div
            style={{
              background: 'linear-gradient(135deg, #FFFDF8 0%, #FFF5EB 100%)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              borderRadius: 18,
              padding: '12px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              minWidth: 150,
              boxShadow: '0 2px 8px rgba(245, 158, 11, 0.04)',
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: '#FFE8CC',
                color: '#D97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Clock size={20} strokeWidth={2.4} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#64748B' }}>This Month</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#D97706', lineHeight: 1.15, marginTop: 2 }}>
                {events.length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          SECTION 3: UPCOMING & RECENT EVENTS TABLE WITH PILL FILTERS
          ========================================================================= */}
      <div
        style={{
          background: 'transparent',
          padding: '0',
          border: 'none',
          boxShadow: 'none',
        }}
      >
        {/* Table Header Row: Title on Left, Pills & Dropdown on Right */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 16,
            marginBottom: 20,
          }}
        >
          {/* Left Title with Vertical Violet Accent Line */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 4, height: 22, borderRadius: 2, background: '#4C1D95' }} />
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: '#1E1B4B', letterSpacing: '-0.02em' }}>
              Upcoming & Recent Events
            </h3>
          </div>

          {/* Right Filter Pills: All, Upcoming, Completed, and This Month Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* All Pill */}
            <button
              onClick={() => setActiveTab('All')}
              style={{
                padding: '7px 20px',
                borderRadius: 20,
                border: 'none',
                background: activeTab === 'All' ? 'linear-gradient(135deg, #6D28D9 0%, #4C1D95 100%)' : '#F8FAFC',
                color: activeTab === 'All' ? '#FFFFFF' : '#64748B',
                fontSize: 12.5,
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: activeTab === 'All' ? '0 4px 12px rgba(109, 40, 217, 0.28)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              All
            </button>

            {/* Upcoming Pill */}
            <button
              onClick={() => setActiveTab('Upcoming')}
              style={{
                padding: '7px 20px',
                borderRadius: 20,
                border: 'none',
                background: activeTab === 'Upcoming' ? 'linear-gradient(135deg, #6D28D9 0%, #4C1D95 100%)' : '#F8FAFC',
                color: activeTab === 'Upcoming' ? '#FFFFFF' : '#64748B',
                fontSize: 12.5,
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: activeTab === 'Upcoming' ? '0 4px 12px rgba(109, 40, 217, 0.28)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              Upcoming
            </button>

            {/* Completed Pill */}
            <button
              onClick={() => setActiveTab('Completed')}
              style={{
                padding: '7px 20px',
                borderRadius: 20,
                border: 'none',
                background: activeTab === 'Completed' ? 'linear-gradient(135deg, #6D28D9 0%, #4C1D95 100%)' : '#F8FAFC',
                color: activeTab === 'Completed' ? '#FFFFFF' : '#64748B',
                fontSize: 12.5,
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: activeTab === 'Completed' ? '0 4px 12px rgba(109, 40, 217, 0.28)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              Completed
            </button>

            {/* This Month Select Dropdown */}
            <Select
              value={monthFilter}
              onChange={setMonthFilter}
              variant="borderless"
              style={{
                fontWeight: 700,
                fontSize: 13,
                color: '#334155',
                backgroundColor: '#F8FAFC',
                borderRadius: 20,
                padding: '2px 8px',
              }}
              options={[
                { value: 'This Month', label: 'This Month' },
                { value: 'Next Month', label: 'Next Month' },
                { value: 'All Time', label: 'All Time' },
              ]}
            />
          </div>
        </div>

        {/* High-Contrast Purple Header Table */}
        <div style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid #ECE8F6' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                <th style={{ padding: '16px 18px', fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px', width: 50 }}>
                  #
                </th>
                <th style={{ padding: '16px 18px', fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px', width: 130 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <CalendarIcon size={14} /> Code
                  </span>
                </th>
                <th style={{ padding: '16px 18px', fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <CalendarIcon size={14} /> Event Name
                  </span>
                </th>
                <th style={{ padding: '16px 18px', fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Briefcase size={14} /> Category
                  </span>
                </th>
                <th style={{ padding: '16px 18px', fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <CheckCircle size={14} /> Status
                  </span>
                </th>
                <th style={{ padding: '16px 18px', fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Clock size={14} /> Date
                  </span>
                </th>
                <th style={{ padding: '16px 18px', fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <User size={14} /> Updated By
                  </span>
                </th>
                <th style={{ padding: '16px 18px', fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'center' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <Zap size={14} /> Actions
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredEvents.map((record, index) => (
                <tr
                  key={record.key}
                  style={{
                    borderBottom: index === filteredEvents.length - 1 ? 'none' : '1px solid #F3F4F6',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F5F3FF')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = index % 2 === 0 ? '#FFFFFF' : '#FAF9FE')}
                >
                  <td style={{ padding: '14px 18px', fontSize: 13, color: '#6B7280', fontWeight: 600 }}>
                    {index + 1}
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        fontWeight: 800,
                        color: '#4C1D95',
                        fontSize: 12,
                        background: '#F3E8FF',
                        padding: '4px 12px',
                        borderRadius: 14,
                        display: 'inline-block',
                      }}
                    >
                      {record.code}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 10,
                          backgroundColor: record.category === 'Meeting' ? '#4C1D95' : '#5B21B6',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#FFFFFF',
                          flexShrink: 0,
                        }}
                      >
                        {record.category === 'Meeting' ? <Users size={16} /> : <FileText size={16} />}
                      </div>
                      <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13.5 }}>{record.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        backgroundColor: '#E0F2FE',
                        color: '#0284C7',
                        fontWeight: 700,
                        fontSize: 12,
                        padding: '4px 12px',
                        borderRadius: 14,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      {record.category === 'Meeting' ? <Users size={13} /> : <Briefcase size={13} />}
                      {record.category}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    {renderStatusBadge(record.status)}
                  </td>
                  <td style={{ padding: '14px 18px', fontSize: 13, color: '#4B5563', fontWeight: 600 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <CalendarIcon size={14} color="#94A3B8" />
                      <span>{record.date}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 18px', fontSize: 13, color: '#4B5563', fontWeight: 600 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <User size={14} color="#94A3B8" />
                      <span>{record.updatedBy}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <button
                        onClick={() => {
                          setSelectedEvent(record);
                          setIsViewModalOpen(true);
                        }}
                        style={{
                          backgroundColor: '#FAF5FF',
                          border: '1px solid #E9D5FF',
                          color: '#4C1D95',
                          borderRadius: 12,
                          padding: '5px 12px',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <Eye size={13} /> View
                      </button>
                      <Dropdown
                        menu={{
                          items: [
                            {
                              key: 'edit',
                              label: 'Edit Event',
                              onClick: () => message.info(`Editing event ${record.code}`),
                            },
                            {
                              key: 'complete',
                              label: 'Mark as Completed',
                              onClick: () => {
                                setEvents((prev) =>
                                  prev.map((e) => (e.key === record.key ? { ...e, status: 'Completed' } : e))
                                );
                                message.success(`${record.name} marked as Completed`);
                              },
                            },
                            {
                              key: 'delete',
                              label: <span style={{ color: '#EF4444' }}>Delete Event</span>,
                              onClick: () => {
                                setEvents((prev) => prev.filter((e) => e.key !== record.key));
                                message.success(`Deleted event ${record.code}`);
                              },
                            },
                          ],
                        }}
                        placement="bottomRight"
                        trigger={['click']}
                      >
                        <div style={{ cursor: 'pointer', padding: '4px', color: '#94A3B8' }}>
                          <MoreVertical size={16} />
                        </div>
                      </Dropdown>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Info & Pagination Pill matching screenshot */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 13,
            color: '#1E1B4B',
            fontWeight: 700,
            marginTop: 18,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#4C1D95' }}>
            <div style={{ width: 18, height: 18, borderRadius: '50%', backgroundColor: '#4C1D95', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 900 }}>
              i
            </div>
            <span>Total Events : {events.length}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button style={{ border: '1px solid #E5E7EB', background: '#FFFFFF', borderRadius: 20, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6B7280', cursor: 'pointer' }}>
              <ChevronLeft size={16} />
            </button>
            <span style={{ backgroundColor: '#4C1D95', color: '#FFFFFF', borderRadius: 20, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 900 }}>
              1
            </span>
            <button style={{ border: '1px solid #E5E7EB', background: '#FFFFFF', borderRadius: 20, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6B7280', cursor: 'pointer' }}>
              <ChevronRight size={16} />
            </button>
            <Select
              defaultValue="10"
              variant="borderless"
              style={{ width: 95, backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 20, padding: '2px 4px' }}
              options={[
                { value: '10', label: '10 / page' },
                { value: '25', label: '25 / page' },
                { value: '50', label: '50 / page' },
              ]}
            />
          </div>
        </div>
      </div>

      {/* =========================================================================
          MODAL: ADD NEW EVENT
          ========================================================================= */}
      <Modal
        title={<span style={{ fontWeight: 800, fontSize: 16 }}>Schedule New Company Event</span>}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        destroyOnHidden
        centered
      >
        <Form form={form} layout="vertical" onFinish={handleCreateEvent} style={{ marginTop: 16 }}>
          <Form.Item name="name" label="Event Name" rules={[{ required: true, message: 'Please enter event name' }]}>
            <Input placeholder="e.g. Annual Strategy Review" />
          </Form.Item>

          <Form.Item name="category" label="Category" rules={[{ required: true, message: 'Please select category' }]}>
            <Select
              placeholder="Select Event Category"
              options={[
                { value: 'Meeting', label: 'Meeting' },
                { value: 'Project', label: 'Project Review' },
                { value: 'Personal', label: 'Personal / Celebration' },
                { value: 'Audit', label: 'Audit Schedule' },
              ]}
            />
          </Form.Item>

          <Form.Item name="date" label="Scheduled Date">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="status" label="Initial Status" initialValue="Upcoming">
            <Select
              options={[
                { value: 'Upcoming', label: 'Upcoming' },
                { value: 'Active', label: 'Active' },
                { value: 'Completed', label: 'Completed' },
                { value: 'Pending', label: 'Pending' },
              ]}
            />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ background: '#4C1D95', borderColor: '#4C1D95', fontWeight: 600 }}
            >
              Schedule Event
            </Button>
          </div>
        </Form>
      </Modal>

      {/* =========================================================================
          MODAL: VIEW EVENT DETAILS
          ========================================================================= */}
      <Modal
        title={
          <span style={{ fontWeight: 800, fontSize: 16, color: '#0F172A' }}>
            Event Details - {selectedEvent?.code}
          </span>
        }
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={[
          <Button key="close" type="primary" style={{ background: '#4C1D95' }} onClick={() => setIsViewModalOpen(false)}>
            Close
          </Button>,
        ]}
        centered
      >
        {selectedEvent && (
          <div style={{ padding: '16px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13, color: '#64748B' }}>Event Name:</span>
              <span style={{ fontWeight: 800, fontSize: 15, color: '#0F172A' }}>{selectedEvent.name}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13, color: '#64748B' }}>Category:</span>
              <span>{renderCategoryTag(selectedEvent.category)}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13, color: '#64748B' }}>Status:</span>
              <span>{renderStatusBadge(selectedEvent.status)}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13, color: '#64748B' }}>Date:</span>
              <span style={{ fontWeight: 600, color: '#334155' }}>{selectedEvent.date}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13, color: '#64748B' }}>Assigned / Updated By:</span>
              <span style={{ fontWeight: 600, color: '#4F46E5' }}>{selectedEvent.updatedBy}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

