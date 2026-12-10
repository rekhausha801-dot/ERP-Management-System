import React, { useEffect, useState } from 'react';
import { serviceRequestService } from '../../../services/serviceRequestService';
import { workOrderService } from '../../../services/workOrderService';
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
  MapPin,
  Star
} from 'lucide-react';
import { message } from 'antd';
import { useAuth } from '../../../context/AuthContext';

interface AssignedServiceItem {
  id: string | number;
  serviceId: string;
  serviceName: string;
  customerSite: string;
  assignedDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Assigned' | 'In Progress' | 'Completed';
  scheduledDate: string;
  description?: string;
}

const INITIAL_ASSIGNED_SERVICES: AssignedServiceItem[] = [];

export const ServiceEmployeeAssignedServicesPage: React.FC = () => {
  const { user } = useAuth();
  const [services, setServices] = useState<AssignedServiceItem[]>(INITIAL_ASSIGNED_SERVICES);

  const fetchAssignedServices = async () => {
    try {
      const workOrders = await workOrderService.getMyAssignedServices();
      if (Array.isArray(workOrders) && workOrders.length > 0) {
        const mapped: AssignedServiceItem[] = workOrders.map((wo: any) => ({
          id: wo.id,
          serviceId: wo.orderNumber || `WO-${String(wo.id).slice(-4).toUpperCase()}`,
          serviceName: wo.description || wo.serviceRequest?.serviceType || 'Service Work',
          customerSite:
            [wo.customerSite || wo.serviceRequest?.customerName, wo.notes || wo.serviceRequest?.location]
              .filter(Boolean)
              .join(', ') || 'Customer Site',
          assignedDate: wo.assignedDate ? wo.assignedDate.split('T')[0] : (wo.orderDate ? wo.orderDate.split('T')[0] : 'Today'),
          priority:
            wo.priority === 'HIGH' || wo.priority === 'CRITICAL'
              ? 'High'
              : wo.priority === 'LOW'
              ? 'Low'
              : 'Medium',
          status:
            wo.status === 'COMPLETED'
              ? 'Completed'
              : wo.status === 'IN_PROGRESS' || wo.status === 'ACCEPTED'
              ? 'In Progress'
              : 'Assigned',
          scheduledDate: wo.scheduledDate ? wo.scheduledDate.split('T')[0] : 'Scheduled',
          description: wo.description || wo.notes || '',
        }));
        setServices(mapped);
        return;
      }
    } catch {
      // Fallback to serviceRequestService if no work orders yet
    }

    serviceRequestService.getAll({ limit: 100 }).then((list) => {
      if (Array.isArray(list) && list.length > 0) {
        const assigned = list.filter(
          (item: any) => item.assignedToName && item.assignedToName !== 'Not Assigned'
        );
        if (assigned.length > 0) {
          const mapped: AssignedServiceItem[] = assigned.map((item: any) => ({
            id: item.id,
            serviceId: item.requestNumber || `SR-${item.id.slice(-4).toUpperCase()}`,
            serviceName: item.serviceType || item.equipmentName || 'Service Task',
            customerSite: item.companyName || item.location || item.customerName || 'Customer Site',
            assignedDate: item.requestDate ? item.requestDate.split('T')[0] : 'Today',
            priority:
              item.priority === 'HIGH' || item.priority === 'CRITICAL'
                ? 'High'
                : item.priority === 'LOW'
                ? 'Low'
                : 'Medium',
            status:
              item.status === 'COMPLETED'
                ? 'Completed'
                : item.status === 'IN_PROGRESS'
                ? 'In Progress'
                : 'Assigned',
            scheduledDate: item.requiredDate ? item.requiredDate.split('T')[0] : 'Scheduled',
            description: item.description || item.internalNotes || '',
          }));
          setServices(mapped);
        }
      }
    }).catch(() => {});
  };

  useEffect(() => {
    fetchAssignedServices();
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');
  const [selectedViewItem, setSelectedViewItem] = useState<AssignedServiceItem | null>(null);

  const displayName = user?.name || 'Priya S';
  const roleName = 'Employee';

  const totalAssigned = services.length;
  const inProgressCount = services.filter((s) => s.status === 'In Progress').length;
  const completedCount = services.filter((s) => s.status === 'Completed').length;
  const highPriorityCount = services.filter((s) => s.priority === 'High').length;

  const handleAcceptWork = async (item: AssignedServiceItem) => {
    try {
      await workOrderService.acceptWork(String(item.id));
    } catch {
      try {
        await serviceRequestService.approve(String(item.id), 'Accepted by employee');
      } catch {
        // Fallback to local state update
      }
    }
    message.success(`Accepted ${item.serviceId} - ${item.serviceName}`);
    setServices((prev) =>
      prev.map((s) => (s.id === item.id ? { ...s, status: 'In Progress' } : s))
    );
  };

  const handleRejectWork = async (item: AssignedServiceItem) => {
    try {
      await serviceRequestService.reject(String(item.id), 'Rejected by employee');
    } catch {
      // Fallback to local state update
    }
    message.warning(`Rejected ${item.serviceId} - ${item.serviceName}`);
    setServices((prev) => prev.filter((s) => s.id !== item.id));
  };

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

        {/* Card-Row List */}
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', backgroundColor: '#F8FAFC' }}>
          {filteredServices.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center', color: '#64748B', fontSize: '14px', backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
              No assigned services found.
            </div>
          ) : (
            filteredServices.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '20px',
                  padding: '16px 20px',
                  backgroundColor: '#ffffff',
                  borderRadius: '14px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 2px 6px rgba(15, 23, 42, 0.03)',
                  flexWrap: 'wrap',
                }}
              >
                {/* Left: Circular Lavender Wrench Icon */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: '240px', flex: '1.3' }}>
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      backgroundColor: '#EDE9FE',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Wrench size={22} color="#5B21B6" />
                  </div>
                  <div style={{ width: '1px', height: '48px', backgroundColor: '#E2E8F0', flexShrink: 0 }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
                    <span style={{ fontSize: '15px', fontWeight: 800, color: '#1E1B4B' }}>
                      {item.serviceId}
                    </span>
                    <span style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.serviceName}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12.5px', color: '#475569', fontWeight: 500 }}>
                      <MapPin size={13} color="#4C1D95" />
                      {item.customerSite}
                    </span>
                  </div>
                </div>

                <div style={{ width: '1px', height: '48px', backgroundColor: '#E2E8F0', flexShrink: 0 }} />

                {/* Middle Left: Assigned Date & Priority */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '170px', flex: '1' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                    <Calendar size={15} color="#4C1D95" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>Assigned Date</span>
                      <span style={{ fontSize: '13.5px', color: '#1E1B4B', fontWeight: 700 }}>{item.assignedDate}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Star size={14} fill="#F97316" color="#F97316" style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Priority</span>
                    {item.priority === 'High' && (
                      <span style={{ padding: '2px 10px', borderRadius: '12px', backgroundColor: '#FEE2E2', color: '#DC2626', fontSize: '11.5px', fontWeight: 700 }}>
                        High
                      </span>
                    )}
                    {item.priority === 'Medium' && (
                      <span style={{ padding: '2px 10px', borderRadius: '12px', backgroundColor: '#FEF3C7', color: '#D97706', fontSize: '11.5px', fontWeight: 700 }}>
                        Medium
                      </span>
                    )}
                    {item.priority === 'Low' && (
                      <span style={{ padding: '2px 10px', borderRadius: '12px', backgroundColor: '#DCFCE7', color: '#16A34A', fontSize: '11.5px', fontWeight: 700 }}>
                        Low
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ width: '1px', height: '48px', backgroundColor: '#E2E8F0', flexShrink: 0 }} />

                {/* Middle Right: Scheduled Date & Status */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '185px', flex: '1' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                    <Calendar size={15} color="#4C1D95" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>Scheduled Date</span>
                      <span style={{ fontSize: '13.5px', color: '#1E1B4B', fontWeight: 700 }}>{item.scheduledDate}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor:
                          item.status === 'Assigned'
                            ? '#F59E0B'
                            : item.status === 'In Progress'
                            ? '#2563EB'
                            : '#16A34A',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>Status</span>
                      {item.status === 'Assigned' && (
                        <span style={{ padding: '2px 10px', borderRadius: '12px', backgroundColor: '#FEF3C7', color: '#92400E', fontSize: '11.5px', fontWeight: 700 }}>
                          Pending Acceptance
                        </span>
                      )}
                      {item.status === 'In Progress' && (
                        <span style={{ padding: '2px 10px', borderRadius: '12px', backgroundColor: '#DBEAFE', color: '#1D4ED8', fontSize: '11.5px', fontWeight: 700 }}>
                          In Progress
                        </span>
                      )}
                      {item.status !== 'Completed' && (
                    <button
                      onClick={() => setSelectedViewItem(item)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: '7px 16px',
                        backgroundColor: '#FAF5FF',
                        color: '#4C1D95',
                        border: '1px solid #E9D5FF',
                        borderRadius: '8px',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        width: '100%',
                      }}
                    >
                      <Eye size={14} color="#4C1D95" />
                      View
                    </button>
                  )}
                  {item.status === 'Completed' && (
                        <span style={{ padding: '2px 10px', borderRadius: '12px', backgroundColor: '#DCFCE7', color: '#15803D', fontSize: '11.5px', fontWeight: 700 }}>
                          Completed
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ width: '1px', height: '48px', backgroundColor: '#E2E8F0', flexShrink: 0 }} />

                {/* Right: Stacked Action Buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '140px' }}>
                  {item.status === 'Assigned' && (
                    <>
                      <button
                        onClick={() => handleAcceptWork(item)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          padding: '7px 16px',
                          backgroundColor: '#059669',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '13px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          width: '100%',
                          boxShadow: '0 2px 6px rgba(5, 150, 105, 0.25)',
                        }}
                      >
                        <CheckCircle2 size={15} color="#ffffff" />
                        Accept
                      </button>
                      <button
                        onClick={() => handleRejectWork(item)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          padding: '7px 16px',
                          backgroundColor: '#ffffff',
                          color: '#DC2626',
                          border: '1px solid #FCA5A5',
                          borderRadius: '8px',
                          fontSize: '13px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          width: '100%',
                        }}
                      >
                        <X size={15} color="#DC2626" />
                        Reject
                      </button>
                    </>
                  )}
                  {item.status === 'In Progress' && (
                    <>
                      <button
                        onClick={() => handleAcceptWork(item)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          padding: '7px 16px',
                          backgroundColor: '#059669',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '13px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          width: '100%',
                          boxShadow: '0 2px 6px rgba(5, 150, 105, 0.25)',
                        }}
                      >
                        <CheckCircle2 size={15} color="#ffffff" />
                        Accept
                      </button>
                      <button
                        onClick={() => handleRejectWork(item)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          padding: '7px 16px',
                          backgroundColor: '#ffffff',
                          color: '#DC2626',
                          border: '1px solid #FCA5A5',
                          borderRadius: '8px',
                          fontSize: '13px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          width: '100%',
                        }}
                      >
                        <X size={15} color="#DC2626" />
                        Reject
                      </button>
                    </>
                  )}
                  {item.status !== 'Completed' && (
                    <button
                      onClick={() => setSelectedViewItem(item)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: '7px 16px',
                        backgroundColor: '#FAF5FF',
                        color: '#4C1D95',
                        border: '1px solid #E9D5FF',
                        borderRadius: '8px',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        width: '100%',
                      }}
                    >
                      <Eye size={14} color="#4C1D95" />
                      View
                    </button>
                  )}
                  {item.status === 'Completed' && (
                    <button
                      onClick={() => setSelectedViewItem(item)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: '7px 16px',
                        backgroundColor: '#FAF5FF',
                        color: '#4C1D95',
                        border: '1px solid #E9D5FF',
                        borderRadius: '8px',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        width: '100%',
                      }}
                    >
                      <Eye size={14} color="#4C1D95" />
                      View Details
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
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

