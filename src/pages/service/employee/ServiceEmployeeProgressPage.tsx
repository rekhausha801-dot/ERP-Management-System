import React, { useEffect, useState } from 'react';
import { workOrderService } from '../../../services/workOrderService';
import {
  HardHat,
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
  List,
  Calendar,
  Zap,
  Play,
  AlertCircle,
  Filter,
  X,
  FileText
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

interface WorkProgressItem {
  id: number;
  serviceId: string;
  serviceName: string;
  assignedDate: string;
  deadlineDate: string;
  status: 'Completed' | 'In Progress' | 'Pending' | 'Delayed';
  progress: number;
  customerSite?: string;
  notes?: string;
}

const INITIAL_PROGRESS_ITEMS: WorkProgressItem[] = [];

export const ServiceEmployeeProgressPage: React.FC = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<WorkProgressItem[]>(INITIAL_PROGRESS_ITEMS);

  useEffect(() => {
    workOrderService.getMyAssignedServices().then((workOrders) => {
      if (Array.isArray(workOrders) && workOrders.length > 0) {
        const acceptedOrActive = workOrders.filter(
          (wo: any) => wo.status !== 'ASSIGNED' && wo.status !== 'REJECTED'
        );
        if (acceptedOrActive.length > 0) {
          setItems(
            acceptedOrActive.map((wo: any) => ({
              id: wo.id,
              serviceId: wo.orderNumber || `WO-${String(wo.id).slice(-4).toUpperCase()}`,
              serviceName: wo.description || wo.serviceRequest?.serviceType || 'Service Work',
              assignedDate: wo.assignedDate ? wo.assignedDate.split('T')[0] : '-',
              deadlineDate: wo.scheduledDate ? wo.scheduledDate.split('T')[0] : '-',
              status:
                wo.status === 'COMPLETED' || (wo.progress ?? 0) >= 100
                  ? 'Completed'
                  : wo.status === 'IN_PROGRESS' || wo.status === 'ACCEPTED'
                  ? 'In Progress'
                  : 'Pending',
              progress: wo.progress ?? 0,
              description: wo.description || wo.notes || '',
            }))
          );
        }
      }
    }).catch(() => {});
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedViewItem, setSelectedViewItem] = useState<WorkProgressItem | null>(null);

  const displayName = user?.name || 'Priya S';
  const roleName = 'Employee';

  const totalAssigned = items.length;
  const completedCount = items.filter((i) => i.status === 'Completed').length;
  const inProgressCount = items.filter((i) => i.status === 'In Progress').length;
  const delayedCount = items.filter((i) => i.status === 'Delayed').length;
  const overallPercentage = totalAssigned > 0 ? Math.round((completedCount / totalAssigned) * 100) : 0;

  const filteredItems = items.filter((item) => {
    if (!searchQuery) return true;
    return (
      item.serviceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.serviceName.toLowerCase().includes(searchQuery.toLowerCase())
    );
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

      {/* 2. HERO BANNER: My Work Progress (Light Lavender Banner) */}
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
            <HardHat size={26} color="#ffffff" strokeWidth={2.4} />
          </div>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 4px 0', color: '#1E1B4B', letterSpacing: '-0.3px' }}>
              My Work Progress
            </h1>
            <p style={{ fontSize: '13px', margin: 0, color: '#64748B', fontWeight: 400 }}>
              Track your assigned service progress and updates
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
        {/* Card 1: Total Assigned */}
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
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Total Assigned</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                {totalAssigned}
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

        {/* Card 2: Completed */}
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
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Completed</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#059669', lineHeight: 1.2 }}>
                {completedCount}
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

        {/* Card 3: In Progress */}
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
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>In Progress</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#B45309', lineHeight: 1.2 }}>
                {inProgressCount}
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

        {/* Card 4: Delayed */}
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
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Delayed</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#DC2626', lineHeight: 1.2 }}>
                {delayedCount}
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

      {/* 4. MID ROW: Progress Overview (Donut Chart) + Recent Activity */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))',
          gap: '20px',
          marginBottom: '20px',
        }}
      >
        {/* Left: Progress Overview Donut Chart */}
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
            <BarChart3 size={18} color="#ffffff" />
            <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
              Progress Overview
            </h2>
          </div>

          <div style={{ padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-around', flexWrap: 'wrap', gap: '20px' }}>
            {/* Donut Ring with 67% Completed */}
            <div style={{ position: 'relative', width: '140px', height: '140px' }}>
              <svg width="140" height="140" viewBox="0 0 140 140">
                <circle
                  cx="70"
                  cy="70"
                  r="56"
                  stroke="#F3EEFF"
                  strokeWidth="16"
                  fill="none"
                />
                <circle
                  cx="70"
                  cy="70"
                  r="56"
                  stroke="#4C1D95"
                  strokeWidth="16"
                  fill="none"
                  strokeDasharray="351.8"
                  strokeDashoffset={351.8 * (1 - 0.67)}
                  strokeLinecap="round"
                  transform="rotate(-90 70 70)"
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span style={{ fontSize: '24px', fontWeight: 900, color: '#1E1B4B' }}>{overallPercentage}%</span>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Completed</span>
              </div>
            </div>

            {/* Breakdown List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', minWidth: '160px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#4C1D95' }} />
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Completed</span>
                </div>
                <span style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>{completedCount}</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#3B82F6' }} />
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>In Progress</span>
                </div>
                <span style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>{inProgressCount}</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#EF4444' }} />
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Delayed</span>
                </div>
                <span style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>{delayedCount}</span>
              </div>

              <div style={{ paddingTop: '8px', borderTop: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '24px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748B' }}>Total</span>
                <span style={{ fontSize: '14px', fontWeight: 900, color: '#0F172A' }}>{totalAssigned}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Recent Activity */}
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
              <Zap size={18} color="#ffffff" />
              <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
                Recent Activity
              </h2>
            </div>
            <button
              style={{
                background: 'none',
                border: 'none',
                color: '#ffffff',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              View All &rarr;
            </button>
          </div>

          {/* Timeline List matching screenshot */}
          <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Activity 1 */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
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
                  flexShrink: 0,
                  marginTop: '2px',
                }}
              >
                <CheckCircle2 size={16} />
              </div>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#1E293B' }}>
                  AC Maintenance marked as completed
                </div>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                  Today, 10:30 AM
                </div>
              </div>
            </div>

            {/* Activity 2 */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#EFF6FF',
                  color: '#2563EB',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '2px',
                }}
              >
                <Play size={13} fill="#2563EB" />
              </div>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#1E293B' }}>
                  Electrical Repair is in progress
                </div>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                  Today, 09:15 AM
                </div>
              </div>
            </div>

            {/* Activity 3 */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#FEE2E2',
                  color: '#DC2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '2px',
                }}
              >
                <AlertCircle size={16} />
              </div>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#1E293B' }}>
                  Plumbing Service delayed
                </div>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                  Yesterday, 04:20 PM
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. MAIN TABLE: Work Progress Details */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '18px',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.03)',
          border: '1px solid #EDE9FE',
          overflow: 'hidden',
        }}
      >
        {/* Table Header Bar with Search + Filter button */}
        <div
          style={{
            background: 'linear-gradient(90deg, #4C1D95 0%, #3B0764 100%)',
            padding: '14px 22px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            color: '#ffffff',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <List size={20} color="#ffffff" />
            <h2 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
              Work Progress Details
            </h2>
          </div>

          {/* Search + Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ position: 'relative' }}>
              <Search
                size={14}
                color="#64748B"
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                }}
              />
              <input
                type="text"
                placeholder="Search Service..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  padding: '7px 12px 7px 32px',
                  borderRadius: '20px',
                  border: 'none',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  fontSize: '12.5px',
                  outline: 'none',
                  width: '180px',
                }}
              />
            </div>
            <button
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '7px 14px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                color: '#ffffff',
                border: 'none',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Filter <ChevronDown size={14} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#4C1D95' }}>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', width: '50px', color: '#4C1D95' }}>#</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Service ID</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Service Name</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Assigned Date</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Deadline Date</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Status</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', width: '180px', color: '#4C1D95' }}>Progress</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center', width: '100px', color: '#4C1D95' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: index === filteredItems.length - 1 ? 'none' : '1px solid #F1F5F9',
                    backgroundColor: '#ffffff',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#F8FAFC'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
                >
                  <td style={{ padding: '14px 20px', fontSize: '13px', color: '#475569', fontWeight: 500 }}>
                    {index + 1}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#0F172A', fontWeight: 600 }}>
                    {item.serviceId}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#1E293B', fontWeight: 700 }}>
                    {item.serviceName}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#334155', fontWeight: 500 }}>
                    {item.assignedDate}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#334155', fontWeight: 500 }}>
                    {item.deadlineDate}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    {item.status === 'Completed' && (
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
                        Completed
                      </span>
                    )}
                    {item.status === 'In Progress' && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '3px 10px',
                          borderRadius: '16px',
                          backgroundColor: '#EFF6FF',
                          color: '#2563EB',
                          fontSize: '12px',
                          fontWeight: 700,
                          border: '1px solid #BFDBFE',
                        }}
                      >
                        <Play size={11} fill="#2563EB" color="#2563EB" />
                        In Progress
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
                    {item.status === 'Delayed' && (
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
                        <AlertCircle size={13} color="#DC2626" />
                        Delayed
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          flex: 1,
                          height: '7px',
                          borderRadius: '10px',
                          backgroundColor: '#F1F5F9',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            borderRadius: '10px',
                            width: `${item.progress}%`,
                            backgroundColor:
                              item.status === 'Completed'
                                ? '#10B981'
                                : item.status === 'In Progress'
                                  ? '#2563EB'
                                  : item.status === 'Pending'
                                    ? '#F59E0B'
                                    : '#EF4444',
                          }}
                        />
                      </div>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155', minWidth: '35px' }}>
                        {item.progress}%
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                      {item.status !== 'Completed' && (
                        <>
                          <button
                            onClick={async () => {
                              try {
                                await workOrderService.startWork(String(item.id)).catch(() => {});
                                await workOrderService.updateProgress(String(item.id), {
                                  progressPercentage: 100,
                                  description: 'Work completed by employee',
                                });
                              } catch {
                                // Fallback to local state update
                              }
                              setItems((prev) =>
                                prev.map((row) =>
                                  row.id === item.id ? { ...row, status: 'Completed', progress: 100 } : row
                                )
                              );
                            }}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '5px',
                              padding: '6px 14px',
                              backgroundColor: '#059669',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '20px',
                              fontSize: '12px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              boxShadow: '0 2px 6px rgba(5, 150, 105, 0.25)',
                            }}
                          >
                            <CheckCircle2 size={13} color="#ffffff" />
                            Completed
                          </button>
                          <button
                            onClick={async () => {
                              const reason = window.prompt('Enter delay / progress reason:', item.notes || '');
                              if (!reason || !reason.trim()) return;
                              try {
                                await workOrderService.startWork(String(item.id)).catch(() => {});
                                await workOrderService.updateProgress(String(item.id), {
                                  progressPercentage: item.progress || 0,
                                  description: reason.trim(),
                                });
                              } catch {
                                // Fallback to local state update
                              }
                              setItems((prev) =>
                                prev.map((row) =>
                                  row.id === item.id ? { ...row, status: 'Delayed', notes: reason.trim() } : row
                                )
                              );
                            }}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '5px',
                              padding: '6px 14px',
                              backgroundColor: '#FEF2F2',
                              color: '#DC2626',
                              border: '1px solid #FECACA',
                              borderRadius: '20px',
                              fontSize: '12px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            <AlertCircle size={13} color="#DC2626" />
                            Reason
                          </button>
                        </>
                      )}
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
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bottom Pagination */}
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
            Showing 1 to {filteredItems.length} of {filteredItems.length} entries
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

      {/* VIEW MODAL */}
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
                <HardHat size={18} color="#ffffff" />
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
                  Work Progress Details ({selectedViewItem.serviceId})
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
                          selectedViewItem.status === 'Completed'
                            ? '#DCFCE7'
                            : selectedViewItem.status === 'In Progress'
                              ? '#EFF6FF'
                              : selectedViewItem.status === 'Pending'
                                ? '#FEF3C7'
                                : '#FEE2E2',
                        color:
                          selectedViewItem.status === 'Completed'
                            ? '#15803D'
                            : selectedViewItem.status === 'In Progress'
                              ? '#2563EB'
                              : selectedViewItem.status === 'Pending'
                                ? '#B45309'
                                : '#DC2626',
                      }}
                    >
                      {selectedViewItem.status} ({selectedViewItem.progress}%)
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '14px' }}>
                <div>
                  <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Assigned Date</div>
                  <div style={{ fontSize: '14px', color: '#1E293B', fontWeight: 600, marginTop: '2px' }}>
                    {selectedViewItem.assignedDate}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Deadline Date</div>
                  <div style={{ fontSize: '14px', color: '#0F172A', fontWeight: 700, marginTop: '2px' }}>
                    {selectedViewItem.deadlineDate}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Work Notes / Status Summary</div>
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
                  {selectedViewItem.notes}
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

