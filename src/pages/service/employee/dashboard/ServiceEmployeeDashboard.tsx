import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  FileText,
  Wrench,
  Clock,
  CheckCircle,
  Boxes,
  PackageCheck,
  RotateCcw,
  FileSpreadsheet,
  Wallet,
  CalendarCheck,
  CreditCard,
  Bell,
  Search,
  ArrowRight,
  Zap,
  Play,
  MapPin,
  CheckCircle2,
  XCircle,
  Plane,
  ChevronDown,
  Info
} from 'lucide-react';
import { useAuth } from '../../../../context/AuthContext';

export const ServiceEmployeeDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const displayName = user?.name || 'Priya S';
  const roleName = 'Employee';

  const navTabs = [
    { key: 'overview', label: '1. Dashboard Overview', icon: LayoutDashboard },
    { key: 'calendar', label: '2. My Calendar', icon: Calendar, path: '/app/calendar' },
    { key: 'requests', label: '3. My Service Requests', icon: FileText, path: '/app/services/employee/requests' },
    { key: 'services', label: '4. My Assigned Services', icon: Wrench, path: '/app/services/tasks' },
    { key: 'progress', label: '5. Work Progress', icon: Clock, path: '/app/services/job-cards' },
    { key: 'attendance', label: '6. My Attendance', icon: CalendarCheck, path: '/app/services/employee/my-attendance' },
  ];

  return (
    <div
      style={{
        padding: '20px 24px 40px 24px',
        maxWidth: 1600,
        margin: '0 auto',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        backgroundColor: '#F8F9FD',
        minHeight: '100vh',
      }}
    >
      {/* 1. TOP HEADER BAR: Search Bar + Notifications + User Profile */}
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
        {/* Search input with rounded pill style */}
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

        {/* Right profile info & notification */}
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

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              cursor: 'pointer',
            }}
          >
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

      {/* 2. WELCOME BANNER (Purple Gradient + Technician Illustration + Today's Attendance Widget) */}
      <div
        style={{
          borderRadius: '20px',
          background: 'linear-gradient(105deg, #4C1D95 0%, #6D28D9 40%, #7C3AED 70%, #A78BFA 100%)',
          padding: '24px 28px',
          marginBottom: '20px',
          color: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          boxShadow: '0 10px 25px -5px rgba(109, 40, 217, 0.3)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Left side: Avatar/Illustration & Greeting */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', zIndex: 1 }}>
          <div
            style={{
              width: '74px',
              height: '74px',
              borderRadius: '16px',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              border: '2px solid rgba(255, 255, 255, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              flexShrink: 0,
            }}
          >
            <Wrench size={36} color="#FFFFFF" />
          </div>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 800, margin: 0, color: '#FFFFFF', letterSpacing: '-0.3px' }}>
              Welcome Back, Priya!
            </h1>
            <p style={{ fontSize: '14px', margin: '6px 0 0 0', color: '#E9D5FF', fontWeight: 500 }}>
              Here's your work summary for today
            </p>
          </div>
        </div>

        {/* Right side: Today Date & Attendance Floating Glass Cards */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            padding: '12px 20px',
            borderRadius: '16px',
            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.08)',
            zIndex: 1,
          }}
        >
          {/* Today Widget */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingRight: '16px', borderRight: '1px solid #E2E8F0' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                backgroundColor: '#EDE9FE',
                color: '#4C1D95',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Calendar size={20} color="#4C1D95" />
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Today</div>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                Nov 25, 2026 &bull; Wednesday
              </div>
            </div>
          </div>

          {/* Attendance Widget */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: '#DCFCE7',
                color: '#16A34A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircle2 size={22} color="#16A34A" />
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Attendance</div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#16A34A' }}>
                Present
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. HORIZONTAL PILL SUB-NAVIGATION (1. Dashboard Overview, 2. My Calendar, etc.) */}
      <div
        style={{
          display: 'flex',
          gap: '10px',
          overflowX: 'auto',
          paddingBottom: '8px',
          marginBottom: '20px',
        }}
      >
        {navTabs.map((tab) => {
          const active = activeTab === tab.key;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => {
                if (tab.path) {
                  navigate(tab.path);
                } else {
                  setActiveTab(tab.key);
                }
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                borderRadius: '12px',
                border: active ? 'none' : '1px solid #E2E8F0',
                backgroundColor: active ? '#6D28D9' : '#FFFFFF',
                color: active ? '#FFFFFF' : '#334155',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                boxShadow: active ? '0 4px 12px rgba(109, 40, 217, 0.25)' : '0 1px 3px rgba(0,0,0,0.02)',
                transition: 'all 0.15s ease',
              }}
            >
              <Icon size={15} color={active ? '#FFFFFF' : '#64748B'} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 4. 4 KPI METRIC CARDS */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px',
          marginBottom: '22px',
        }}
      >
        {/* Card 1: Assigned Services */}
        <div
          onClick={() => navigate('/app/services/tasks')}
          style={{
            backgroundColor: '#FAF5FF',
            borderRadius: '16px',
            padding: '18px 20px',
            border: '1px solid #F3E8FF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
            cursor: 'pointer',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '14px',
                backgroundColor: '#EDE9FE',
                color: '#4C1D95',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Wrench size={24} color="#4C1D95" />
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Assigned Services</div>
              <div style={{ fontSize: '26px', fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>3</div>
              <div style={{ fontSize: '11px', color: '#4C1D95', fontWeight: 700, marginTop: '2px' }}>
                High Priority: 1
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
            <ArrowRight size={14} />
          </div>
        </div>

        {/* Card 2: Work in Progress */}
        <div
          onClick={() => navigate('/app/services/job-cards')}
          style={{
            backgroundColor: '#F0FDF4',
            borderRadius: '16px',
            padding: '18px 20px',
            border: '1px solid #DCFCE7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
            cursor: 'pointer',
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
              }}
            >
              <CheckCircle2 size={24} color="#ffffff" />
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Work in Progress</div>
              <div style={{ fontSize: '26px', fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>2</div>
              <div style={{ fontSize: '11px', color: '#059669', fontWeight: 700, marginTop: '2px' }}>
                View Details &rarr;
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
            <ArrowRight size={14} />
          </div>
        </div>

        {/* Card 3: Leave Balance */}
        <div
          onClick={() => navigate('/app/services/employee/leaves')}
          style={{
            backgroundColor: '#FFFBEB',
            borderRadius: '16px',
            padding: '18px 20px',
            border: '1px solid #FEF3C7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
            cursor: 'pointer',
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
              }}
            >
              <Clock size={24} color="#D97706" />
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Leave Balance</div>
              <div style={{ fontSize: '22px', fontWeight: 800, color: '#D97706', lineHeight: 1.2 }}>28 Days</div>
              <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, marginTop: '2px' }}>
                CL: 8 | SL: 8 | PL: 12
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
            <ArrowRight size={14} />
          </div>
        </div>

        {/* Card 4: Today's Attendance */}
        <div
          onClick={() => navigate('/app/services/employee/my-attendance')}
          style={{
            backgroundColor: '#EFF6FF',
            borderRadius: '16px',
            padding: '18px 20px',
            border: '1px solid #DBEAFE',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
            cursor: 'pointer',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '14px',
                backgroundColor: '#3B82F6',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Calendar size={24} color="#ffffff" />
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Today's Attendance</div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#16A34A', lineHeight: 1.2 }}>Present</div>
              <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, marginTop: '2px' }}>
                09:00 AM
              </div>
            </div>
          </div>
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              backgroundColor: '#DBEAFE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#3B82F6',
            }}
          >
            <ArrowRight size={14} />
          </div>
        </div>
      </div>

      {/* 5. MAIN CONTENT ROW 1: My Today's Assigned Field Services (Left) + Quick Access (Right) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))',
          gap: '20px',
          marginBottom: '20px',
        }}
      >
        {/* Left: My Today's Assigned Field Services */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '18px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.03)',
            border: '1px solid #EDE9FE',
            overflow: 'hidden',
          }}
        >
          {/* Purple Header */}
          <div
            style={{
              background: 'linear-gradient(90deg, #4C1D95 0%, #3B0764 100%)',
              padding: '14px 22px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              color: '#ffffff',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <LayoutDashboard size={18} color="#ffffff" />
              <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
                My Today's Assigned Field Services
              </h2>
            </div>
            <button
              onClick={() => navigate('/app/services/tasks')}
              style={{
                background: 'none',
                border: 'none',
                color: '#ffffff',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              View All Services &rarr;
            </button>
          </div>

          {/* Job Card Preview matching screenshot */}
          <div style={{ padding: '20px', display: 'flex', gap: '18px', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* AC Technician Image Thumbnail */}
            <div
              style={{
                width: '130px',
                height: '95px',
                borderRadius: '12px',
                backgroundColor: '#F1F5F9',
                backgroundImage: 'url("https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=300&auto=format&fit=crop&q=80")',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                flexShrink: 0,
                border: '1px solid #E2E8F0',
              }}
            />

            {/* Service Details */}
            <div style={{ flex: 1, minWidth: '180px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    backgroundColor: '#EDE9FE',
                    color: '#4C1D95',
                    padding: '2px 8px',
                    borderRadius: '6px',
                  }}
                >
                  SRV-1024
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    backgroundColor: '#FCE7F3',
                    color: '#DB2777',
                    padding: '2px 8px',
                    borderRadius: '6px',
                  }}
                >
                  High Priority
                </span>
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: '0 0 6px 0' }}>
                AC Maintenance
              </h3>
              <div style={{ fontSize: '12.5px', color: '#475569', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ color: '#64748B' }}>&bull;</span> Sundaram Auto Components
              </div>
              <div style={{ fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                <MapPin size={12} color="#64748B" /> Plant 1, Ambattur
              </div>
              <div style={{ fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                <Calendar size={12} color="#64748B" /> Today, 10:00 AM
              </div>
            </div>

            {/* Action Buttons: Status Badge & Start Work */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
              <span
                style={{
                  padding: '4px 14px',
                  borderRadius: '20px',
                  backgroundColor: '#EDE9FE',
                  color: '#4C1D95',
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                Assigned
              </span>
              <button
                onClick={() => navigate('/app/services/job-cards')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 18px',
                  backgroundColor: '#4C1D95',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(109, 40, 217, 0.3)',
                }}
              >
                <Play size={13} fill="#ffffff" />
                Start Work
              </button>
            </div>
          </div>
        </div>

        {/* Right: Quick Access Grid */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '18px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.03)',
            border: '1px solid #EDE9FE',
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div
            style={{
              background: 'linear-gradient(90deg, #4C1D95 0%, #3B0764 100%)',
              padding: '14px 22px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: '#ffffff',
            }}
          >
            <Zap size={18} color="#ffffff" />
            <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
              Quick Access
            </h2>
          </div>

          {/* 6 Quick Action Tile Cards */}
          <div
            style={{
              padding: '16px',
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '12px',
            }}
          >
            {/* Tile 1: My Calendar */}
            <div
              onClick={() => navigate('/app/calendar')}
              style={{
                backgroundColor: '#FAF5FF',
                borderRadius: '12px',
                border: '1px solid #F3E8FF',
                padding: '16px 8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.15s ease',
              }}
            >
              <Calendar size={22} color="#4C1D95" />
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>My Calendar</span>
            </div>

            {/* Tile 2: My Service Requests */}
            <div
              onClick={() => navigate('/app/services/employee/requests')}
              style={{
                backgroundColor: '#FAF5FF',
                borderRadius: '12px',
                border: '1px solid #F3E8FF',
                padding: '16px 8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.15s ease',
              }}
            >
              <FileText size={22} color="#4C1D95" />
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>My Service Requests</span>
            </div>

            {/* Tile 3: My Assigned Services */}
            <div
              onClick={() => navigate('/app/services/tasks')}
              style={{
                backgroundColor: '#FAF5FF',
                borderRadius: '12px',
                border: '1px solid #F3E8FF',
                padding: '16px 8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.15s ease',
              }}
            >
              <Wrench size={22} color="#4C1D95" />
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>My Assigned Services</span>
            </div>

            {/* Tile 4: My Attendance */}
            <div
              onClick={() => navigate('/app/services/employee/my-attendance')}
              style={{
                backgroundColor: '#FAF5FF',
                borderRadius: '12px',
                border: '1px solid #F3E8FF',
                padding: '16px 8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.15s ease',
              }}
            >
              <CalendarCheck size={22} color="#4C1D95" />
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>My Attendance</span>
            </div>

            {/* Tile 5: My Salary */}
            <div
              onClick={() => navigate('/app/services/employee/my-salary')}
              style={{
                backgroundColor: '#FAF5FF',
                borderRadius: '12px',
                border: '1px solid #F3E8FF',
                padding: '16px 8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.15s ease',
              }}
            >
              <Wallet size={22} color="#4C1D95" />
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>My Salary</span>
            </div>

            {/* Tile 6: Leave Management */}
            <div
              onClick={() => navigate('/app/services/employee/leaves')}
              style={{
                backgroundColor: '#FAF5FF',
                borderRadius: '12px',
                border: '1px solid #F3E8FF',
                padding: '16px 8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.15s ease',
              }}
            >
              <CalendarCheck size={22} color="#4C1D95" />
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>Leave Management</span>
            </div>
          </div>
        </div>
      </div>

      {/* 6. MAIN CONTENT ROW 2: Recent Notifications (Left) + Attendance Summary (Right) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))',
          gap: '20px',
        }}
      >
        {/* Left: Recent Notifications */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '18px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.03)',
            border: '1px solid #EDE9FE',
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div
            style={{
              background: 'linear-gradient(90deg, #4C1D95 0%, #3B0764 100%)',
              padding: '14px 22px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              color: '#ffffff',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bell size={18} color="#ffffff" />
              <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
                Recent Notifications
              </h2>
            </div>
            <button
              onClick={() => navigate('/app/notifications')}
              style={{
                background: 'none',
                border: 'none',
                color: '#ffffff',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              View All &rarr;
            </button>
          </div>

          {/* Notifications List */}
          <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Item 1 */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: '#EDE9FE',
                    color: '#4C1D95',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Bell size={16} />
                </div>
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B' }}>
                  New service request assigned for you
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '12px', color: '#64748B' }}>2 hours ago</span>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#4C1D95' }} />
              </div>
            </div>

            {/* Item 2 */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: '#DCFCE7',
                    color: '#16A34A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <CheckCircle2 size={16} />
                </div>
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B' }}>
                  Your leave request has been approved
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '12px', color: '#64748B' }}>1 day ago</span>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10B981' }} />
              </div>
            </div>

            {/* Item 3 */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: '#E0F2FE',
                    color: '#0284C7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Info size={16} />
                </div>
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B' }}>
                  Salary processed for November 2026
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '12px', color: '#64748B' }}>2 days ago</span>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#0284C7' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Attendance Summary */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '18px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.03)',
            border: '1px solid #EDE9FE',
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div
            style={{
              background: 'linear-gradient(90deg, #4C1D95 0%, #3B0764 100%)',
              padding: '14px 22px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              color: '#ffffff',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CalendarCheck size={18} color="#ffffff" />
              <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
                Attendance Summary
              </h2>
            </div>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: '#ffffff',
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                padding: '4px 10px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              This Month <ChevronDown size={14} />
            </div>
          </div>

          {/* 4 Attendance Metrics */}
          <div
            style={{
              padding: '24px 20px',
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '12px',
              textAlign: 'center',
            }}
          >
            {/* Total Days */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: '#EDE9FE',
                  color: '#4C1D95',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Calendar size={18} />
              </div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#0F172A' }}>26</div>
              <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Total Days</div>
            </div>

            {/* Present */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: '#DCFCE7',
                  color: '#16A34A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CheckCircle2 size={18} />
              </div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#16A34A' }}>24</div>
              <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Present</div>
            </div>

            {/* Absent */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: '#FEE2E2',
                  color: '#DC2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <XCircle size={18} />
              </div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#DC2626' }}>1</div>
              <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Absent</div>
            </div>

            {/* Leave */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: '#FEF3C7',
                  color: '#D97706',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Plane size={18} />
              </div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#D97706' }}>1</div>
              <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Leave</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

