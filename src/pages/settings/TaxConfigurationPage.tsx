import React, { useState } from 'react';
import {
  Tag,
  Button,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Switch,
  message,
  Tooltip,
} from 'antd';
import {
  Settings,
  Search,
  FileSpreadsheet,
  Plus,
  Box,
  Calendar,
  Shield,
  Wrench,
  ChevronRight,
  ChevronLeft,
  Info,
  CalendarDays,
  CheckCircle2,
  X,
  Edit2,
  Eye,
  PenTool,
  Home,
  Zap,
} from 'lucide-react';

export interface ServiceItem {
  id: string;
  code: string;
  name: string;
  type: string;
  amount: string;
  status: 'Active' | 'Pending' | 'Completed';
  date: string;
  category: 'AMC' | 'Maintenance' | 'Installation';
}

const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: '1',
    code: 'SRV-001',
    name: 'Standard Service Plan',
    type: 'AMC Services',
    amount: '₹1,500',
    status: 'Active',
    date: '21-11-2026',
    category: 'AMC',
  },
  {
    id: '2',
    code: 'SRV-002',
    name: 'Premium Maintenance',
    type: 'Maintenance',
    amount: '₹2,500',
    status: 'Pending',
    date: '21-11-2026',
    category: 'Maintenance',
  },
  {
    id: '3',
    code: 'SRV-003',
    name: 'Installation Support',
    type: 'Installation',
    amount: '₹1,200',
    status: 'Active',
    date: '20-11-2026',
    category: 'Installation',
  },
  {
    id: '4',
    code: 'SRV-004',
    name: 'Annual Maintenance',
    type: 'Maintenance',
    amount: '₹800',
    status: 'Completed',
    date: '19-11-2026',
    category: 'Maintenance',
  },
  {
    id: '5',
    code: 'SRV-005',
    name: 'Quarterly Checkup Service',
    type: 'AMC Services',
    amount: '₹1,800',
    status: 'Active',
    date: '18-11-2026',
    category: 'AMC',
  },
  {
    id: '6',
    code: 'SRV-006',
    name: 'Emergency Breakdown Repair',
    type: 'Maintenance',
    amount: '₹3,200',
    status: 'Active',
    date: '17-11-2026',
    category: 'Maintenance',
  },
  {
    id: '7',
    code: 'SRV-007',
    name: 'Hardware Reconfiguration',
    type: 'Installation',
    amount: '₹1,600',
    status: 'Completed',
    date: '16-11-2026',
    category: 'Installation',
  },
];

export const TaxConfigurationPage: React.FC = () => {
  const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [activeTab, setActiveTab] = useState<'All Services' | 'AMC' | 'Maintenance' | 'Installation'>('All Services');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [editingItem, setEditingItem] = useState<ServiceItem | null>(null);

  // Form states
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState('AMC Services');
  const [formAmount, setFormAmount] = useState('₹1,500');
  const [formStatus, setFormStatus] = useState<'Active' | 'Pending' | 'Completed'>('Active');
  const [formCategory, setFormCategory] = useState<'AMC' | 'Maintenance' | 'Installation'>('AMC');

  const filteredServices = services.filter((item) => {
    const matchesCategory =
      activeTab === 'All Services' ? true : item.category === activeTab;
    const matchesSearch =
      item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.type.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormCode(`SRV-00${services.length + 1}`);
    setFormName('');
    setFormType('AMC Services');
    setFormAmount('₹1,500');
    setFormStatus('Active');
    setFormCategory('AMC');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: ServiceItem) => {
    setEditingItem(item);
    setFormCode(item.code);
    setFormName(item.name);
    setFormType(item.type);
    setFormAmount(item.amount);
    setFormStatus(item.status);
    setFormCategory(item.category);
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formCode || !formName) {
      message.error('Please fill in service code and name');
      return;
    }
    if (editingItem) {
      setServices((prev) =>
        prev.map((s) =>
          s.id === editingItem.id
            ? {
                ...s,
                code: formCode,
                name: formName,
                type: formType,
                amount: formAmount,
                status: formStatus,
                category: formCategory,
              }
            : s
        )
      );
      message.success(`Service ${formCode} updated successfully.`);
    } else {
      const newItem: ServiceItem = {
        id: String(Date.now()),
        code: formCode,
        name: formName,
        type: formType,
        amount: formAmount,
        status: formStatus,
        date: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
        category: formCategory,
      };
      setServices((prev) => [...prev, newItem]);
      message.success(`New Service ${formCode} created successfully.`);
    }
    setIsModalOpen(false);
  };

  return (
    <div
      style={{
        backgroundColor: '#F8FAFC',
        minHeight: '100vh',
        padding: '20px 24px',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      }}
    >
      {/* 1. HERO HEADER BANNER - SERVICE MANAGEMENT */}
      <div
        style={{
          position: 'relative',
          background: 'linear-gradient(135deg, #F3EEFD 0%, #EDE6FD 45%, #E3D7FA 100%)',
          borderRadius: '24px',
          padding: '24px 32px',
          marginBottom: '20px',
          border: '1px solid #E4DAF8',
          boxShadow: '0 4px 20px rgba(109, 40, 217, 0.05)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Left Side: Icon + Title & Description + Controls */}
        <div style={{ zIndex: 1, maxWidth: '720px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
            {/* Square rounded purple gear icon badge */}
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '18px',
                background: 'linear-gradient(135deg, #6D28D9 0%, #4C1D95 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 18px rgba(109, 40, 217, 0.3)',
                flexShrink: 0,
                color: '#ffffff',
              }}
            >
              <Settings size={34} strokeWidth={2.2} />
            </div>

            <div>
              <h1
                style={{
                  fontSize: '22px',
                  fontWeight: 800,
                  color: '#1E1B4B',
                  margin: '0 0 6px 0',
                  letterSpacing: '-0.3px',
                }}
              >
                Service Management
              </h1>
              <p
                style={{
                  fontSize: '13px',
                  color: '#64748B',
                  margin: 0,
                  fontWeight: 400,
                }}
              >
                Manage GST services, AMC services, and service-related configurations.
              </p>
            </div>
          </div>

          {/* Search, Export Tariff Sheet, + New Service Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {/* Search Input Pill */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#ffffff',
                border: '1px solid #E2E8F0',
                borderRadius: '24px',
                padding: '8px 16px',
                width: '260px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
              }}
            >
              <Search size={15} color="#94A3B8" />
              <input
                type="text"
                placeholder="Search service code, service name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  fontSize: '12px',
                  color: '#1E293B',
                  width: '100%',
                  backgroundColor: 'transparent',
                }}
              />
            </div>

            {/* Export Tariff Sheet Button */}
            <button
              onClick={() => message.success('Exporting Service Tariff Sheet...')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#ffffff',
                color: '#1E1B4B',
                border: '1px solid #E2E8F0',
                borderRadius: '24px',
                padding: '8px 18px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
              }}
            >
              <FileSpreadsheet size={14} color="#4C1D95" />
              Export Tariff Sheet
            </button>

            {/* + New Service Button */}
            <button
              onClick={handleOpenAdd}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'linear-gradient(135deg, #6D28D9 0%, #4C1D95 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '24px',
                padding: '8px 20px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(109, 40, 217, 0.35)',
              }}
            >
              <Plus size={15} />
              + New Service
            </button>
          </div>
        </div>
      </div>

      {/* 2. TOP 4 METRIC CARDS - EXACTLY MATCHING IMAGE */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '12px',
          marginBottom: '16px',
        }}
      >
        {/* Metric 1: Total Services - Soft Purple Pill */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FBF8FF 0%, #F5EEFD 100%)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: 14,
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(109, 40, 217, 0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                backgroundColor: '#EDE9FE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4C1D95',
              }}
            >
              <Box size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.1 }}>
                Total Services
              </div>
              <div style={{ fontSize: 19, fontWeight: 900, color: '#4C1D95', lineHeight: 1.1, marginTop: 2 }}>
                7 Services
              </div>
              <div style={{ fontSize: 10, color: '#16A34A', fontWeight: 600, marginTop: 2 }}>
                ↑ +12.5% - 1 Added
              </div>
            </div>
          </div>
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              backgroundColor: 'rgba(109, 40, 217, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4C1D95',
              cursor: 'pointer',
            }}
          >
            <ChevronRight size={14} />
          </div>
        </div>

        {/* Metric 2: AMC Services - Soft Pastel Green Pill */}
        <div
          style={{
            background: 'linear-gradient(135deg, #F8FFF9 0%, #EEFDF3 100%)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            borderRadius: 14,
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(16, 185, 129, 0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                backgroundColor: '#DCFCE7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#10B981',
              }}
            >
              <Calendar size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.1 }}>
                AMC Services
              </div>
              <div style={{ fontSize: 19, fontWeight: 900, color: '#059669', lineHeight: 1.1, marginTop: 2 }}>
                3 Services
              </div>
              <div style={{ fontSize: 10, color: '#16A34A', fontWeight: 600, marginTop: 2 }}>
                ↑ +33.3% - 1 New
              </div>
            </div>
          </div>
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#059669',
              cursor: 'pointer',
            }}
          >
            <ChevronRight size={14} />
          </div>
        </div>

        {/* Metric 3: Service Contracts - Soft Peach / Warm Amber Pill */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FFFDF8 0%, #FFF5EB 100%)',
            border: '1px solid rgba(245, 158, 11, 0.2)',
            borderRadius: 14,
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(245, 158, 11, 0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                backgroundColor: '#FFE8CC',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#EA580C',
              }}
            >
              <Shield size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.1 }}>
                Service Contracts
              </div>
              <div style={{ fontSize: 19, fontWeight: 900, color: '#D97706', lineHeight: 1.1, marginTop: 2 }}>
                4 Contracts
              </div>
              <div style={{ fontSize: 10, color: '#16A34A', fontWeight: 600, marginTop: 2 }}>
                ↑ +20.0% - 1 Updated
              </div>
            </div>
          </div>
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              backgroundColor: 'rgba(217, 119, 6, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#D97706',
              cursor: 'pointer',
            }}
          >
            <ChevronRight size={14} />
          </div>
        </div>

        {/* Metric 4: Active Services - Soft Sky Blue Pill */}
        <div
          style={{
            background: 'linear-gradient(135deg, #F9FBFF 0%, #EFF6FF 100%)',
            border: '1px solid rgba(59, 130, 246, 0.2)',
            borderRadius: 14,
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(59, 130, 246, 0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                backgroundColor: '#DBEAFE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2563EB',
              }}
            >
              <Wrench size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.1 }}>
                Active Services
              </div>
              <div style={{ fontSize: 19, fontWeight: 900, color: '#1E3A8A', lineHeight: 1.1, marginTop: 2 }}>
                7 Active
              </div>
              <div style={{ fontSize: 10, color: '#16A34A', fontWeight: 600, marginTop: 2 }}>
                ↑ +0.0% - No Change
              </div>
            </div>
          </div>
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              backgroundColor: 'rgba(37, 99, 235, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#2563EB',
              cursor: 'pointer',
            }}
          >
            <ChevronRight size={14} />
          </div>
        </div>
      </div>

      {/* 3. SECTION HEADER WITH TABS */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '14px',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: '#EDE9FE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4C1D95',
            }}
          >
            <CalendarDays size={18} />
          </div>
          <div>
            <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#1E1B4B', margin: 0 }}>
              Service Details Schedule
            </h2>
            <div style={{ fontSize: '12px', color: '#64748B' }}>
              View and manage all service schedules and configurations.
            </div>
          </div>
        </div>

        {/* Tab Pills: All Services, AMC, Maintenance, Installation + Total Count */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {(['All Services', 'AMC', 'Maintenance', 'Installation'] as const).map((tab) => {
            const isSelected = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '16px',
                  border: isSelected ? 'none' : '1px solid transparent',
                  backgroundColor: isSelected ? '#4C1D95' : 'transparent',
                  color: isSelected ? '#ffffff' : '#64748B',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                {tab}
              </button>
            );
          })}
          <div
            style={{
              marginLeft: '8px',
              fontSize: '13px',
              fontWeight: 700,
              color: '#1E1B4B',
            }}
          >
            Total: <span style={{ color: '#4C1D95' }}>{services.length}</span>
          </div>
        </div>
      </div>

      {/* 4. SERVICE SCHEDULE TABLE (Deep Purple Header Theme) */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '18px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
          overflow: 'hidden',
          border: '1px solid #E2E8F0',
          marginBottom: '16px',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr
                style={{
                  background: 'linear-gradient(90deg, #4C1D95 0%, #3B0764 100%)',
                  color: '#ffffff',
                }}
              >
                <th style={{ padding: '16px 20px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Box size={13} /> Service ID</span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Wrench size={13} /> Service Name</span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Settings size={13} /> Service Type</span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>₹ Amount</span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><CheckCircle2 size={13} /> Status</span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Calendar size={13} /> Date</span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase', textAlign: 'center' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Zap size={13} /> Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredServices.map((item, index) => {
                return (
                  <tr
                    key={item.id}
                    style={{
                      borderBottom: index === filteredServices.length - 1 ? 'none' : '1px solid #F1F5F9',
                      transition: 'background-color 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FAF8FF')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    {/* Service ID Badge */}
                    <td style={{ padding: '16px 20px' }}>
                      <span
                        style={{
                          backgroundColor: '#F3E8FF',
                          color: '#4C1D95',
                          fontWeight: 800,
                          fontSize: '12px',
                          padding: '4px 12px',
                          borderRadius: '16px',
                          display: 'inline-block',
                        }}
                      >
                        {item.code}
                      </span>
                    </td>

                    {/* Service Name */}
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B' }}>
                        {item.name}
                      </div>
                    </td>

                    {/* Service Type with Icon Badge */}
                    <td style={{ padding: '16px 20px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          backgroundColor: item.type.includes('AMC')
                            ? '#F5F3FF'
                            : item.type.includes('Installation')
                            ? '#EFF6FF'
                            : '#F0FDF4',
                          color: item.type.includes('AMC')
                            ? '#4C1D95'
                            : item.type.includes('Installation')
                            ? '#2563EB'
                            : '#16A34A',
                          border: `1px solid ${
                            item.type.includes('AMC')
                              ? '#DDD6FE'
                              : item.type.includes('Installation')
                              ? '#BFDBFE'
                              : '#BBF7D0'
                          }`,
                          borderRadius: '14px',
                          padding: '4px 12px',
                          fontSize: '11px',
                          fontWeight: 700,
                        }}
                      >
                        {item.type.includes('AMC') ? (
                          <PenTool size={11} />
                        ) : item.type.includes('Installation') ? (
                          <Home size={11} />
                        ) : (
                          <Settings size={11} />
                        )}
                        {item.type}
                      </span>
                    </td>

                    {/* Amount */}
                    <td style={{ padding: '16px 20px' }}>
                      <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#1E293B' }}>
                        {item.amount}
                      </span>
                    </td>

                    {/* Status */}
                    <td style={{ padding: '16px 20px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          backgroundColor:
                            item.status === 'Active'
                              ? '#ECFDF5'
                              : item.status === 'Pending'
                              ? '#FEF3C7'
                              : '#F5F3FF',
                          color:
                            item.status === 'Active'
                              ? '#15803D'
                              : item.status === 'Pending'
                              ? '#B45309'
                              : '#4C1D95',
                          borderRadius: '14px',
                          padding: '4px 12px',
                          fontSize: '11px',
                          fontWeight: 700,
                        }}
                      >
                        ● {item.status}
                      </span>
                    </td>

                    {/* Date */}
                    <td style={{ padding: '16px 20px', fontSize: '12.5px', color: '#64748B' }}>
                      {item.date}
                    </td>

                    {/* Actions: Edit & View */}
                    <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          onClick={() => handleOpenEdit(item)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            backgroundColor: '#ffffff',
                            border: '1px solid #E2E8F0',
                            borderRadius: '16px',
                            padding: '4px 12px',
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#4C1D95',
                            cursor: 'pointer',
                          }}
                        >
                          <Edit2 size={11} /> Edit
                        </button>
                        <button
                          onClick={() => {
                            setSelectedService(item);
                            setViewModalOpen(true);
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            backgroundColor: '#ffffff',
                            border: '1px solid #E2E8F0',
                            borderRadius: '16px',
                            padding: '4px 12px',
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#1E1B4B',
                            cursor: 'pointer',
                          }}
                        >
                          <Eye size={11} /> View
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. FOOTER PAGINATION BAR */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '4px 8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#1E293B', fontWeight: 600 }}>
          <div
            style={{
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              backgroundColor: '#4C1D95',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '11px',
            }}
          >
            i
          </div>
          <span>Total Services : {filteredServices.length}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              disabled
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                border: '1px solid #E2E8F0',
                backgroundColor: '#ffffff',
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
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: '#4C1D95',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '12px',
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
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                border: '1px solid #E2E8F0',
                backgroundColor: '#ffffff',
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

          <select
            style={{
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              padding: '5px 10px',
              fontSize: '12px',
              color: '#1E293B',
              backgroundColor: '#ffffff',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option>10 / page</option>
            <option>20 / page</option>
            <option>50 / page</option>
          </select>
        </div>
      </div>

      {/* Add / Edit Service Modal */}
      <Modal
        title={editingItem ? `Edit Service - ${editingItem.code}` : 'Create New Service'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleSave}
        okText={editingItem ? 'Save Changes' : 'Create Service'}
        okButtonProps={{
          style: {
            background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
            borderColor: '#4C1D95',
            borderRadius: 8,
            fontWeight: 700,
          },
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 10 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 4 }}>
              Service ID
            </label>
            <Input value={formCode} onChange={(e) => setFormCode(e.target.value)} />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 4 }}>
              Service Name
            </label>
            <Input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="e.g. Standard Service Plan" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 4 }}>
                Service Type
              </label>
              <Select
                value={formType}
                onChange={(val) => setFormType(val)}
                style={{ width: '100%' }}
                options={[
                  { value: 'AMC Services', label: 'AMC Services' },
                  { value: 'Maintenance', label: 'Maintenance' },
                  { value: 'Installation', label: 'Installation' },
                ]}
              />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 4 }}>
                Category
              </label>
              <Select
                value={formCategory}
                onChange={(val) => setFormCategory(val as any)}
                style={{ width: '100%' }}
                options={[
                  { value: 'AMC', label: 'AMC' },
                  { value: 'Maintenance', label: 'Maintenance' },
                  { value: 'Installation', label: 'Installation' },
                ]}
              />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 4 }}>
                Amount
              </label>
              <Input value={formAmount} onChange={(e) => setFormAmount(e.target.value)} placeholder="₹1,500" />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 4 }}>
                Status
              </label>
              <Select
                value={formStatus}
                onChange={(val) => setFormStatus(val as any)}
                style={{ width: '100%' }}
                options={[
                  { value: 'Active', label: 'Active' },
                  { value: 'Pending', label: 'Pending' },
                  { value: 'Completed', label: 'Completed' },
                ]}
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* View Details Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4C1D95', fontWeight: 800 }}>
            <Eye size={18} />
            <span>Service Details - {selectedService?.code}</span>
          </div>
        }
        open={viewModalOpen}
        onCancel={() => setViewModalOpen(false)}
        footer={null}
        width={450}
      >
        {selectedService && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Service ID:</span>
              <span style={{ fontWeight: 800, color: '#4C1D95' }}>{selectedService.code}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Service Name:</span>
              <span style={{ fontWeight: 700, color: '#111827' }}>{selectedService.name}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Service Type:</span>
              <span style={{ fontWeight: 600, color: '#4B5563' }}>{selectedService.type}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Amount:</span>
              <span style={{ fontWeight: 800, color: '#111827' }}>{selectedService.amount}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Status:</span>
              <span style={{ backgroundColor: '#ECFDF5', color: '#15803D', fontWeight: 800, padding: '2px 10px', borderRadius: 12 }}>
                {selectedService.status}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
              <span style={{ color: '#6B7280' }}>Date:</span>
              <span style={{ fontWeight: 600, color: '#6B7280' }}>{selectedService.date}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
export default TaxConfigurationPage;

