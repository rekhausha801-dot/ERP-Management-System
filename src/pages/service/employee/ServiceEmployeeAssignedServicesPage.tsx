import React, { useState } from 'react';
import { 
  Wrench, 
  Play, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  Search, 
  Bell, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight,
  Filter,
  Calendar,
  RotateCcw,
  List,
  User,
  ArrowDown,
  X,
  Clock,
  MapPin
} from 'lucide-react';
import { message } from 'antd';
import { useAuth } from '../../../context/AuthContext';

interface AssignedServiceItem {
  id: number;
  serviceId: string;
  serviceName: string;
  customerSite: string;
  assignedDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Assigned' | 'In Progress' | 'Completed';
  scheduledDate: string;
  description?: string;
}

const INITIAL_ASSIGNED_SERVICES: AssignedServiceItem[] = [
  {
    id: 1,
    serviceId: 'SRV-1024',
    serviceName: 'AC Maintenance',
    customerSite: 'Sundaram Auto Components',
    assignedDate: '11 Nov 2026',
    priority: 'High',
    status: 'Assigned',
    scheduledDate: '12 Nov 2026',
    description: 'Quarterly AC plant maintenance and filter replacement at Ambattur unit.',
  },
  {
    id: 2,
    serviceId: 'SRV-1025',
    serviceName: 'Electrical Repair',
    customerSite: 'Office Building',
    assignedDate: '10 Nov 2026',
    priority: 'Medium',
    status: 'In Progress',
    scheduledDate: '11 Nov 2026',
    description: 'Circuit breaker replacement and load balancing in 2nd floor server room.',
  },
  {
    id: 3,
    serviceId: 'SRV-1026',
    serviceName: 'Plumbing Service',
    customerSite: 'Residential Site',
    assignedDate: '08 Nov 2026',
    priority: 'Low',
    status: 'Completed',
    scheduledDate: '08 Nov 2026',
    description: 'Pipeline pressure test and valve fixing completed successfully.',
  },
  {
    id: 4,
    serviceId: 'SRV-1027',
    serviceName: 'HVAC Inspection',
    customerSite: 'Warehouse',
    assignedDate: '06 Nov 2026',
    priority: 'Medium',
    status: 'In Progress',
    scheduledDate: '07 Nov 2026',
    description: 'HVAC cooling unit inspection and compressor gas top-up.',
  },
];

export const ServiceEmployeeAssignedServicesPage: React.FC = () => {
  const { user } = useAuth();
  const [services, setServices] = useState<AssignedServiceItem[]>(INITIAL_ASSIGNED_SERVICES);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');
  const [selectedViewItem, setSelectedViewItem] = useState<AssignedServiceItem | null>(null);

  const displayName = user?.name || 'Priya S';
  const roleName = 'Employee';

  // Stats matching screenshot: 12 Total, 5 In Progress, 6 Completed, 4 High Priority
  const totalAssigned = 12;
  const inProgressCount = 5;
  const completedCount = 6;
  const highPriorityCount = 4;

  const handleStartWork = (item: AssignedServiceItem) => {
    message.success(`Work initiated for ${item.serviceId} - ${item.serviceName}`);
    setServices((prev) =>
      prev.map((s) => (s.id === item.id ? { ...s, status: 'In Progress' } : s))
    );
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setDateFilter('All');
    message.info('Filters cleared');
  };

  const filteredServices = services.filter((s) => {
    const matchesSearch =
      !searchQuery ||
      s.serviceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.serviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.customerSite.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
    const matchesPriority = priorityFilter === 'All' || s.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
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

      {/* 2. HERO BANNER: My Assigned Services (Light Lavender Banner) */}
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
            <Wrench size={26} color="#ffffff" strokeWidth={2.4} />
          </div>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 4px 0', color: '#1E1B4B', letterSpacing: '-0.3px' }}>
              My Assigned Services
            </h1>
            <p style={{ fontSize: '13px', margin: 0, color: '#64748B', fontWeight: 400 }}>
              View and manage services assigned to you
            </p>
          </div>
        </div>

        {/* Current Month Widget */}
        <div
          style={{
            backgroundColor: '#ffffff',
            padding: '10px 18px',
            borderRadius: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            border: '1px solid #E4DAF8',
            boxShadow: '0 2px 8px rgba(114, 46, 209, 0.05)',
            cursor: 'pointer',
          }}
        >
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
            <Calendar size={18} color="#4C1D95" />
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Current Month</div>
            <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '4px' }}>
              Nov 2026
              <ChevronDown size={14} color="#64748B" />
            </div>
          </div>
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
            gap: '16px',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
          }}
        >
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
            <Wrench size={22} color="#4C1D95" />
          </div>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Total Assigned</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
              {totalAssigned}
            </div>
          </div>
        </div>

        {/* Card 2: In Progress */}
        <div
          style={{
            backgroundColor: '#EFF6FF',
            borderRadius: '16px',
            padding: '18px 20px',
            border: '1px solid #DBEAFE',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: '#3B82F6',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Play size={20} fill="#ffffff" />
          </div>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>In Progress</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
              {inProgressCount}
            </div>
          </div>
        </div>

        {/* Card 3: Completed */}
        <div
          style={{
            backgroundColor: '#F0FDF4',
            borderRadius: '16px',
            padding: '18px 20px',
            border: '1px solid #DCFCE7',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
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
            <CheckCircle2 size={24} color="#ffffff" />
          </div>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Completed</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
              {completedCount}
            </div>
          </div>
        </div>

        {/* Card 4: High Priority */}
        <div
          style={{
            backgroundColor: '#FEF2F2',
            borderRadius: '16px',
            padding: '18px 20px',
            border: '1px solid #FEE2E2',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
          }}
        >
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
            <AlertCircle size={24} color="#ffffff" />
          </div>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>High Priority</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
              {highPriorityCount}
            </div>
          </div>
        </div>
      </div>

      {/* 4. FILTER BAR: Search input, Service Status, Priority, Select Date, Clear Filters */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          flexWrap: 'wrap',
          marginBottom: '20px',
        }}
      >
        {/* Search by Service ID or Name */}
        <div style={{ position: 'relative', flex: '1 1 280px' }}>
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
            placeholder="Search by Service ID or Service Name..."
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

        {/* Filter: Service Status */}
        <div style={{ position: 'relative' }}>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              appearance: 'none',
              WebkitAppearance: 'none',
              padding: '9px 32px 9px 32px',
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
            <option value="All">Service Status</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
          <Filter
            size={14}
            color="#4C1D95"
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
          <ChevronDown
            size={14}
            color="#64748B"
            style={{
              position: 'absolute',
              right: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* Filter: Priority */}
        <div style={{ position: 'relative' }}>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            style={{
              appearance: 'none',
              WebkitAppearance: 'none',
              padding: '9px 32px 9px 32px',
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
            <option value="All">Priority</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <AlertCircle
            size={14}
            color="#4C1D95"
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
          <ChevronDown
            size={14}
            color="#64748B"
            style={{
              position: 'absolute',
              right: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* Filter: Select Date */}
        <div style={{ position: 'relative' }}>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            style={{
              appearance: 'none',
              WebkitAppearance: 'none',
              padding: '9px 32px 9px 32px',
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
            <option value="All">Select Date</option>
            <option value="Today">Today</option>
            <option value="This Week">This Week</option>
            <option value="This Month">This Month</option>
          </select>
          <Calendar
            size={14}
            color="#4C1D95"
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
          <ChevronDown
            size={14}
            color="#64748B"
            style={{
              position: 'absolute',
              right: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* Clear Filters Button */}
        <button
          onClick={handleClearFilters}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '9px 16px',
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
          <RotateCcw size={14} color="#ffffff" />
          Clear Filters
        </button>
      </div>

      {/* 5. MAIN CARD: Assigned Services List Table */}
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
            Assigned Services List
          </h2>
        </div>

        {/* Responsive Table */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#4C1D95' }}>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Service ID</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Service Name</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Customer / Site</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Assigned Date</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Priority</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Status</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Scheduled Date</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center', width: '130px', color: '#4C1D95' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredServices.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: index === filteredServices.length - 1 ? 'none' : '1px solid #F1F5F9',
                    backgroundColor: '#ffffff',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#F8FAFC'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
                >
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#0F172A', fontWeight: 600 }}>
                    {item.serviceId}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#1E293B', fontWeight: 700 }}>
                    {item.serviceName}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#475569' }}>
                    {item.customerSite}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#334155', fontWeight: 500 }}>
                    {item.assignedDate}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    {item.priority === 'High' && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '3px 10px',
                          borderRadius: '16px',
                          backgroundColor: '#FEF2F2',
                          color: '#DC2626',
                          fontSize: '12px',
                          fontWeight: 700,
                          border: '1px solid #FECACA',
                        }}
                      >
                        <AlertCircle size={12} color="#DC2626" />
                        High
                      </span>
                    )}
                    {item.priority === 'Medium' && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '3px 10px',
                          borderRadius: '16px',
                          backgroundColor: '#FFFBEB',
                          color: '#D97706',
                          fontSize: '12px',
                          fontWeight: 700,
                          border: '1px solid #FDE68A',
                        }}
                      >
                        <span style={{ width: '8px', height: '2px', backgroundColor: '#D97706' }} />
                        Medium
                      </span>
                    )}
                    {item.priority === 'Low' && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '3px 10px',
                          borderRadius: '16px',
                          backgroundColor: '#F0FDF4',
                          color: '#16A34A',
                          fontSize: '12px',
                          fontWeight: 700,
                          border: '1px solid #BBF7D0',
                        }}
                      >
                        <ArrowDown size={12} color="#16A34A" />
                        Low
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    {item.status === 'Assigned' && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '3px 10px',
                          borderRadius: '16px',
                          backgroundColor: '#EDE9FE',
                          color: '#4C1D95',
                          fontSize: '12px',
                          fontWeight: 700,
                          border: '1px solid #DDD6FE',
                        }}
                      >
                        <User size={13} color="#4C1D95" />
                        Assigned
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
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#334155', fontWeight: 500 }}>
                    {item.scheduledDate}
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                    {item.status === 'Completed' || item.status === 'Assigned' ? (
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
                          border: '1px solid #E9D5FF',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <Eye size={13} color="#4C1D95" />
                        View Details
                      </button>
                    ) : (
                      <button
                        onClick={() => handleStartWork(item)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                          padding: '6px 14px',
                          backgroundColor: '#4C1D95',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          boxShadow: '0 2px 6px rgba(109, 40, 217, 0.25)',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <Play size={12} fill="#ffffff" />
                        Start Work
                      </button>
                    )}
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
            Showing 1 to {filteredServices.length} of {filteredServices.length} entries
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

      {/* VIEW DETAILS MODAL */}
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
                <Wrench size={18} color="#ffffff" />
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
                  Service Details ({selectedViewItem.serviceId})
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
                  <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Priority</div>
                  <div style={{ fontSize: '14px', color: '#DC2626', fontWeight: 700, marginTop: '2px' }}>
                    {selectedViewItem.priority}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '14px' }}>
                <div>
                  <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Customer / Site</div>
                  <div style={{ fontSize: '14px', color: '#1E293B', fontWeight: 600, marginTop: '2px' }}>
                    {selectedViewItem.customerSite}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Scheduled Date</div>
                  <div style={{ fontSize: '14px', color: '#0F172A', fontWeight: 700, marginTop: '2px' }}>
                    {selectedViewItem.scheduledDate}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Service Description</div>
                <div
                  style={{
                    fontSize: '13.5px',
                    color: '#334155',
                    marginTop: '4px',
                    backgroundColor: '#F8FAFC',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  {selectedViewItem.description}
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

