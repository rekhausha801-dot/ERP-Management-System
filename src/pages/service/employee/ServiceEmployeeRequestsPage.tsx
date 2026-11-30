import React, { useState } from 'react';
import { 
  Headphones, 
  Clock, 
  CheckCircle2, 
  Info, 
  PhoneCall, 
  Send, 
  Eye, 
  Search, 
  Bell, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight,
  ArrowRight,
  List,
  History,
  X,
  FileText
} from 'lucide-react';
import { message } from 'antd';
import { useAuth } from '../../../context/AuthContext';

interface ServiceRequestItem {
  id: number;
  requestId: string;
  serviceType: string;
  description: string;
  requestDate: string;
  status: 'Approved' | 'Pending' | 'In Progress' | 'Resolved';
  priority?: string;
}

const INITIAL_REQUESTS: ServiceRequestItem[] = [
  {
    id: 1,
    requestId: 'SR-2026-001',
    serviceType: 'Hardware Support',
    description: 'Laptop not working',
    requestDate: '11 Nov 2026',
    status: 'Approved',
  },
  {
    id: 2,
    requestId: 'SR-2026-002',
    serviceType: 'Software Support',
    description: 'Need software update',
    requestDate: '10 Nov 2026',
    status: 'Pending',
  },
  {
    id: 3,
    requestId: 'SR-2026-003',
    serviceType: 'Network Issue',
    description: 'Internet not connecting',
    requestDate: '08 Nov 2026',
    status: 'In Progress',
  },
  {
    id: 4,
    requestId: 'SR-2026-004',
    serviceType: 'Other Request',
    description: 'Need assistance',
    requestDate: '05 Nov 2026',
    status: 'Resolved',
  },
];

export const ServiceEmployeeRequestsPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'requests' | 'history'>('requests');
  const [requests, setRequests] = useState<ServiceRequestItem[]>(INITIAL_REQUESTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [selectedViewItem, setSelectedViewItem] = useState<ServiceRequestItem | null>(null);

  // Form states
  const [formServiceType, setFormServiceType] = useState('Hardware Support');
  const [formDescription, setFormDescription] = useState('');

  const displayName = user?.name || 'Priya S';
  const roleName = 'Employee';

  // Stats matching screenshot
  const pendingCount = requests.filter((r) => r.status === 'Pending').length;
  const approvedCount = requests.filter((r) => r.status === 'Approved').length || 2;
  const infoQueryCount = requests.filter((r) => r.status === 'In Progress').length || 1;
  const totalCount = requests.length;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDescription.trim()) {
      message.error('Please enter a description');
      return;
    }

    const nextIdNum = requests.length + 1;
    const formattedId = `SR-2026-00${nextIdNum}`;
    const newReq: ServiceRequestItem = {
      id: nextIdNum,
      requestId: formattedId,
      serviceType: formServiceType,
      description: formDescription,
      requestDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'Pending',
    };

    setRequests([newReq, ...requests]);
    message.success('New service request submitted successfully!');
    setIsNewModalOpen(false);
    setFormDescription('');
  };

  const filteredRequests = requests.filter((r) => {
    if (!searchQuery) return true;
    return (
      r.requestId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.serviceType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase())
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

      {/* 2. HERO BANNER: Service Request Intake & Approval Center matching light banner theme */}
      <div
        style={{
          borderRadius: '24px',
          backgroundColor: '#F3EEFF',
          border: '1px solid #E9DDFE',
          padding: '24px 28px',
          marginBottom: '22px',
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          boxShadow: '0 2px 10px rgba(117, 68, 214, 0.04)',
        }}
      >
        <div
          style={{
            width: '62px',
            height: '62px',
            borderRadius: '18px',
            backgroundColor: '#4C1D95',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(91, 33, 182, 0.25)',
            flexShrink: 0,
          }}
        >
          <Headphones size={32} color="#FFFFFF" strokeWidth={2.4} />
        </div>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 900, margin: 0, color: '#1E1B4B', letterSpacing: '-0.3px' }}>
            Service Request Intake & Approval Center
          </h1>
          <p style={{ fontSize: '14px', margin: '6px 0 0 0', color: '#6B7280', fontWeight: 500 }}>
            Raise and track your service requests
          </p>
        </div>
      </div>

      {/* 3. 4 SUMMARY KPI CARDS */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        {/* Card 1: Pending Approvals */}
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
                width: '46px',
                height: '46px',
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
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Pending Approvals</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#B45309', lineHeight: 1.2 }}>
                {pendingCount}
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

        {/* Card 2: Approved & Dispatched */}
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
                width: '46px',
                height: '46px',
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
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Approved & Dispatched</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#059669', lineHeight: 1.2 }}>
                {approvedCount}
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

        {/* Card 3: Info Queries */}
        <div
          style={{
            backgroundColor: '#EFF6FF',
            borderRadius: '16px',
            padding: '18px 20px',
            border: '1px solid #DBEAFE',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                backgroundColor: '#DBEAFE',
                color: '#2563EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Info size={24} color="#2563EB" />
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Info Queries</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#1E40AF', lineHeight: 1.2 }}>
                {infoQueryCount}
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
              color: '#2563EB',
            }}
          >
            <ArrowRight size={14} />
          </div>
        </div>

        {/* Card 4: Total Requests */}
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
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                backgroundColor: '#EDE9FE',
                color: '#4C1D95',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <PhoneCall size={22} color="#4C1D95" />
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Total Requests</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#4C1D95', lineHeight: 1.2 }}>
                {totalCount}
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
      </div>

      {/* 4. MAIN CARD: Tabs + "+ New Request" button + Table */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '18px',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.03)',
          border: '1px solid #EDE9FE',
          overflow: 'hidden',
        }}
      >
        {/* Top Control Bar with Sub-tabs and "+ New Request" Button */}
        <div
          style={{
            padding: '18px 24px',
            borderBottom: '1px solid #F1F5F9',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '14px',
          }}
        >
          {/* Sub Tabs: My Requests vs Request History */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <button
              onClick={() => setActiveTab('requests')}
              style={{
                background: 'none',
                border: 'none',
                padding: '8px 4px',
                borderBottom: activeTab === 'requests' ? '2.5px solid #4C1D95' : '2.5px solid transparent',
                color: activeTab === 'requests' ? '#6D28D9' : '#64748B',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.15s ease',
              }}
            >
              <List size={16} color={activeTab === 'requests' ? '#6D28D9' : '#64748B'} />
              My Requests
            </button>
            <button
              onClick={() => setActiveTab('history')}
              style={{
                background: 'none',
                border: 'none',
                padding: '8px 4px',
                borderBottom: activeTab === 'history' ? '2.5px solid #4C1D95' : '2.5px solid transparent',
                color: activeTab === 'history' ? '#6D28D9' : '#64748B',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.15s ease',
              }}
            >
              <History size={16} color={activeTab === 'history' ? '#6D28D9' : '#64748B'} />
              Request History
            </button>
          </div>

          {/* + New Request Button */}
          <button
            onClick={() => setIsNewModalOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 20px',
              backgroundColor: '#4C1D95',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              fontSize: '13.5px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(109, 40, 217, 0.25)',
              transition: 'all 0.15s ease',
            }}
          >
            <Send size={15} color="#ffffff" />
            + New Request
          </button>
        </div>

        {/* Responsive Table matching screenshot */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#4C1D95' }}>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95', width: '50px' }}>#</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Request ID</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Service Type</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Description</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Request Date</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95' }}>Status</th>
                <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#4C1D95', textAlign: 'center', width: '110px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: index === filteredRequests.length - 1 ? 'none' : '1px solid #F1F5F9',
                    backgroundColor: '#ffffff',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#F8FAFC'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
                >
                  <td style={{ padding: '14px 20px', fontSize: '13px', color: '#475569', fontWeight: 500 }}>
                    {item.id}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#0F172A', fontWeight: 600 }}>
                    {item.requestId}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#1E293B', fontWeight: 600 }}>
                    {item.serviceType}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#475569' }}>
                    {item.description}
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#334155', fontWeight: 500 }}>
                    {item.requestDate}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    {item.status === 'Approved' && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '4px 12px',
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
                          padding: '4px 12px',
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
                    {item.status === 'In Progress' && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '4px 12px',
                          borderRadius: '20px',
                          backgroundColor: '#E0F2FE',
                          color: '#0369A1',
                          fontSize: '12px',
                          fontWeight: 700,
                          border: '1px solid #BAE6FD',
                        }}
                      >
                        <Info size={13} color="#0369A1" />
                        In Progress
                      </span>
                    )}
                    {item.status === 'Resolved' && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '4px 12px',
                          borderRadius: '20px',
                          backgroundColor: '#F3E8FF',
                          color: '#7E22CE',
                          fontSize: '12px',
                          fontWeight: 700,
                          border: '1px solid #E9D5FF',
                        }}
                      >
                        <PhoneCall size={13} color="#7E22CE" />
                        Resolved
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'center' }}>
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
            Showing 1 to {filteredRequests.length} of {filteredRequests.length} entries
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

      {/* 5. CREATE NEW REQUEST MODAL */}
      {isNewModalOpen && (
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
                <Send size={18} color="#ffffff" />
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
                  Raise Service Request
                </h3>
              </div>
              <button
                onClick={() => setIsNewModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} style={{ padding: '24px' }}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Service Type *
                </label>
                <select
                  value={formServiceType}
                  onChange={(e) => setFormServiceType(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                >
                  <option value="Hardware Support">Hardware Support</option>
                  <option value="Software Support">Software Support</option>
                  <option value="Network Issue">Network Issue</option>
                  <option value="Other Request">Other Request</option>
                </select>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Description / Issue Details *
                </label>
                <textarea
                  rows={4}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Explain what assistance or service you need..."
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
                  onClick={() => setIsNewModalOpen(false)}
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
                    backgroundColor: '#4C1D95',
                    color: '#ffffff',
                    fontSize: '14px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. VIEW DETAILS MODAL */}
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={18} color="#ffffff" />
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#ffffff' }}>
                  Request Details ({selectedViewItem.requestId})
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
                  <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Service Type</div>
                  <div style={{ fontSize: '15px', color: '#0F172A', fontWeight: 700, marginTop: '2px' }}>
                    {selectedViewItem.serviceType}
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
                            : selectedViewItem.status === 'In Progress'
                            ? '#E0F2FE'
                            : '#F3E8FF',
                        color:
                          selectedViewItem.status === 'Approved'
                            ? '#15803D'
                            : selectedViewItem.status === 'Pending'
                            ? '#B45309'
                            : selectedViewItem.status === 'In Progress'
                            ? '#0369A1'
                            : '#7E22CE',
                      }}
                    >
                      {selectedViewItem.status}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Request Date</div>
                <div style={{ fontSize: '14px', color: '#1E293B', fontWeight: 600, marginTop: '2px' }}>
                  {selectedViewItem.requestDate}
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Description</div>
                <div
                  style={{
                    fontSize: '14px',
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

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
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

