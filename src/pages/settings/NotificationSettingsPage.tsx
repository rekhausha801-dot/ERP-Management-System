import React, { useEffect, useState } from 'react';
import { notificationService } from '../../services/notificationService';
import {
  Bell,
  CheckCircle2,
  Clock,
  BellOff,
  ChevronRight,
  ChevronLeft,
  Search,
  Filter,
  FileSpreadsheet,
  FileText,
  Plus,
  Edit2,
  Eye,
  Trash2,
  UserCheck,
  CreditCard,
  Wrench,
  Package,
  Calendar,
  Zap,
  User,
  Settings,
  Code,
  Layers,
} from 'lucide-react';
import { Modal, Form, Input, Select, message } from 'antd';

export interface NotificationItem {
  id: string;
  code: string;
  name: string;
  type: string;
  status: 'Active' | 'Pending Review' | 'Processing' | 'Completed';
  triggerEvent: string;
  updatedBy: string;
  date: string;
  iconType: 'user' | 'invoice' | 'service' | 'inventory';
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: '1',
    code: 'NOT-1001',
    name: 'New User Registration Alert',
    type: 'User Activity',
    status: 'Active',
    triggerEvent: 'User Signup',
    updatedBy: 'Admin Team',
    date: '2026-11-16',
    iconType: 'user',
  },
  {
    id: '2',
    code: 'NOT-1002',
    name: 'Invoice Payment Reminder',
    type: 'Finance',
    status: 'Pending Review',
    triggerEvent: 'Payment Due',
    updatedBy: 'Accounts HQ',
    date: '2026-11-15',
    iconType: 'invoice',
  },
  {
    id: '3',
    code: 'NOT-1003',
    name: 'Service Schedule Alert',
    type: 'Service',
    status: 'Processing',
    triggerEvent: 'Service Due',
    updatedBy: 'Operations GM',
    date: '2026-11-14',
    iconType: 'service',
  },
  {
    id: '4',
    code: 'NOT-1004',
    name: 'Low Inventory Notification',
    type: 'Inventory',
    status: 'Completed',
    triggerEvent: 'Stock Threshold',
    updatedBy: 'Warehouse Lead',
    date: '2026-11-12',
    iconType: 'inventory',
  },
];

export const NotificationSettingsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<NotificationItem | null>(null);

  const [form] = Form.useForm();
  const [editForm] = Form.useForm();

  const mapBackendItem = (item: any): NotificationItem => ({
    id: item.id,
    code: item.code,
    name: item.name,
    type: item.type,
    status:
      item.status === 'PENDING_APPROVAL'
        ? 'Pending Review'
        : item.status === 'APPROVED'
        ? 'Completed'
        : item.status === 'INACTIVE' || item.status === 'REJECTED'
        ? 'Processing'
        : 'Active',
    triggerEvent: item.triggerEvent,
    updatedBy: item.updatedBy || 'Admin Team',
    date: (item.updatedAt || item.createdAt || new Date().toISOString()).split('T')[0],
    iconType:
      item.type === 'Finance'
        ? 'invoice'
        : item.type === 'Service'
        ? 'service'
        : item.type === 'Inventory'
        ? 'inventory'
        : 'user',
  });

  const fetchNotifications = async () => {
    try {
      const res = await notificationService.list({ limit: 50 });
      setNotifications((res.items || []).map(mapBackendItem));
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const filteredNotifications = notifications.filter(
    (n) =>
      n.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.triggerEvent.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreate = async (values: any) => {
    try {
      await notificationService.create({
        code: values.code || `NOT-100${notifications.length + 1}`,
        name: values.name,
        type: values.type || 'User Activity',
        triggerEvent: values.triggerEvent || 'USER_REGISTERED',
        messageTemplate: values.messageTemplate || `${values.name} triggered`,
        status: values.status === 'Pending Review' ? 'PENDING_APPROVAL' : 'ACTIVE',
      });
      setIsAddModalOpen(false);
      form.resetFields();
      message.success('Notification rule created successfully!');
      await fetchNotifications();
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to create notification rule');
    }
  };

  const handleSaveEdit = async (values: any) => {
    if (!selectedItem) return;
    try {
      await notificationService.update(selectedItem.id, {
        name: values.name,
        type: values.type,
        triggerEvent: values.triggerEvent,
        status: values.status === 'Pending Review' ? 'PENDING_APPROVAL' : 'ACTIVE',
      });
      setIsEditModalOpen(false);
      message.success('Notification rule updated successfully!');
      await fetchNotifications();
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to update notification rule');
    }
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
      {/* 1. HERO HEADER BANNER */}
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
        <div style={{ zIndex: 1, maxWidth: '720px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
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
              <Bell size={32} strokeWidth={2.2} />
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
                Notification Settings
              </h1>
              <p
                style={{
                  fontSize: '13px',
                  color: '#64748B',
                  margin: 0,
                  fontWeight: 400,
                }}
              >
                Configure and manage system notifications, alerts, and communication rules.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. TOP 4 METRIC CARDS */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '12px',
          marginBottom: '16px',
        }}
      >
        {/* Metric 1: Total Notifications */}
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
              <Bell size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.1 }}>
                Total Notifications
              </div>
              <div style={{ fontSize: 19, fontWeight: 900, color: '#4C1D95', lineHeight: 1.1, marginTop: 2 }}>
                12
              </div>
              <div style={{ fontSize: 10, color: '#16A34A', fontWeight: 600, marginTop: 2 }}>
                ↑ +20% (This Month)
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

        {/* Metric 2: Active Notifications */}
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
              <CheckCircle2 size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.1 }}>
                Active Notifications
              </div>
              <div style={{ fontSize: 19, fontWeight: 900, color: '#059669', lineHeight: 1.1, marginTop: 2 }}>
                9
              </div>
              <div style={{ fontSize: 10, color: '#16A34A', fontWeight: 600, marginTop: 2 }}>
                ↑ +28%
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

        {/* Metric 3: Pending Approvals */}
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
              <Clock size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.1 }}>
                Pending Approvals
              </div>
              <div style={{ fontSize: 19, fontWeight: 900, color: '#D97706', lineHeight: 1.1, marginTop: 2 }}>
                2
              </div>
              <div style={{ fontSize: 10, color: '#DC2626', fontWeight: 600, marginTop: 2 }}>
                ↓ -33%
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

        {/* Metric 4: Inactive Notifications */}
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
              <BellOff size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.1 }}>
                Inactive Notifications
              </div>
              <div style={{ fontSize: 19, fontWeight: 900, color: '#1E3A8A', lineHeight: 1.1, marginTop: 2 }}>
                1
              </div>
              <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, marginTop: 2 }}>
                — No Change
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

      {/* 3. TOOLBAR: SEARCH, FILTERS, EXPORT & ADD NOTIFICATION */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* Search Input */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#ffffff',
              border: '1px solid #E2E8F0',
              borderRadius: '24px',
              padding: '8px 18px',
              width: '280px',
              boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
            }}
          >
            <Search size={15} color="#94A3B8" />
            <input
              type="text"
              placeholder="Search by code, name or category..."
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

          {/* Advanced Filters */}
          <button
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
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            }}
          >
            <Filter size={14} color="#4C1D95" />
            Advanced Filters ⌄
          </button>
        </div>

        {/* Action Buttons: Export Excel, Export PDF, + Add Notification */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => message.success('Exporting Notifications to Excel...')}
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
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            }}
          >
            <FileSpreadsheet size={14} color="#16A34A" />
            Export Excel
          </button>

          <button
            onClick={() => message.success('Generating Notifications PDF...')}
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
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            }}
          >
            <FileText size={14} color="#DC2626" />
            Export PDF
          </button>

          <button
            onClick={() => {
              form.resetFields();
              setIsAddModalOpen(true);
            }}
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
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(109, 40, 217, 0.35)',
            }}
          >
            <Plus size={15} />
            + Add Notification
          </button>
        </div>
      </div>

      {/* 4. NOTIFICATION SETTINGS TABLE (Deep Purple Header Theme) */}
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
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Code size={13} /> Code</span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Bell size={13} /> Notification Name</span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Layers size={13} /> Notification Type</span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Zap size={13} /> Status</span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Zap size={13} /> Trigger Event</span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><User size={13} /> Updated By</span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Calendar size={13} /> Date</span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase', textAlign: 'center' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Settings size={13} /> Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredNotifications.map((item, index) => {
                return (
                  <tr
                    key={item.id}
                    style={{
                      borderBottom: index === filteredNotifications.length - 1 ? 'none' : '1px solid #F1F5F9',
                      transition: 'background-color 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FAF8FF')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    {/* Code Badge */}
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

                    {/* Notification Name with Icon */}
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '13px', fontWeight: 700, color: '#1E293B' }}>
                        {item.iconType === 'user' && <Bell size={15} color="#4C1D95" />}
                        {item.iconType === 'invoice' && <CreditCard size={15} color="#2563EB" />}
                        {item.iconType === 'service' && <Wrench size={15} color="#4C1D95" />}
                        {item.iconType === 'inventory' && <Package size={15} color="#D97706" />}
                        {item.name}
                      </div>
                    </td>

                    {/* Notification Type with Pill */}
                    <td style={{ padding: '16px 20px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          backgroundColor:
                            item.type === 'User Activity'
                              ? '#F5F3FF'
                              : item.type === 'Finance'
                              ? '#EFF6FF'
                              : item.type === 'Service'
                              ? '#FAF5FF'
                              : '#F0FDF4',
                          color:
                            item.type === 'User Activity'
                              ? '#4C1D95'
                              : item.type === 'Finance'
                              ? '#2563EB'
                              : item.type === 'Service'
                              ? '#4C1D95'
                              : '#16A34A',
                          border: `1px solid ${
                            item.type === 'User Activity'
                              ? '#DDD6FE'
                              : item.type === 'Finance'
                              ? '#BFDBFE'
                              : item.type === 'Service'
                              ? '#E9D5FF'
                              : '#BBF7D0'
                          }`,
                          borderRadius: '14px',
                          padding: '4px 12px',
                          fontSize: '11px',
                          fontWeight: 700,
                        }}
                      >
                        {item.type === 'User Activity' && <UserCheck size={11} />}
                        {item.type === 'Finance' && <CreditCard size={11} />}
                        {item.type === 'Service' && <Wrench size={11} />}
                        {item.type === 'Inventory' && <Package size={11} />}
                        {item.type}
                      </span>
                    </td>

                    {/* Status Pill */}
                    <td style={{ padding: '16px 20px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          backgroundColor:
                            item.status === 'Active' || item.status === 'Completed'
                              ? '#ECFDF5'
                              : item.status === 'Pending Review'
                              ? '#FEF3C7'
                              : '#EFF6FF',
                          color:
                            item.status === 'Active' || item.status === 'Completed'
                              ? '#15803D'
                              : item.status === 'Pending Review'
                              ? '#B45309'
                              : '#2563EB',
                          borderRadius: '14px',
                          padding: '4px 12px',
                          fontSize: '11px',
                          fontWeight: 700,
                        }}
                      >
                        ● {item.status}
                      </span>
                    </td>

                    {/* Trigger Event */}
                    <td style={{ padding: '16px 20px', fontSize: '12.5px', color: '#1E293B', fontWeight: 600 }}>
                      {item.triggerEvent}
                    </td>

                    {/* Updated By */}
                    <td style={{ padding: '16px 20px', fontSize: '12.5px', color: '#475569', fontWeight: 600 }}>
                      {item.updatedBy}
                    </td>

                    {/* Date */}
                    <td style={{ padding: '16px 20px', fontSize: '12.5px', color: '#64748B' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Calendar size={13} color="#94A3B8" /> {item.date}
                      </span>
                    </td>

                    {/* Actions: Edit & View */}
                    <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          onClick={() => {
                            setSelectedItem(item);
                            editForm.setFieldsValue(item);
                            setIsEditModalOpen(true);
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
                            color: '#4C1D95',
                            cursor: 'pointer',
                          }}
                        >
                          <Edit2 size={11} /> Edit
                        </button>
                        <button
                          onClick={() => {
                            setSelectedItem(item);
                            setIsViewModalOpen(true);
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
          <span>Total Records : {filteredNotifications.length}</span>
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

      {/* Add Modal */}
      <Modal
        title="Add New Notification"
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        onOk={() => form.submit()}
        okText="Add Notification"
        okButtonProps={{
          style: {
            background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
            borderColor: '#4C1D95',
            borderRadius: 8,
            fontWeight: 700,
          },
        }}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate} style={{ marginTop: 14 }}>
          <Form.Item name="name" label="Notification Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Order Confirmation Alert" />
          </Form.Item>
          <Form.Item name="type" label="Notification Type" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'User Activity', label: 'User Activity' },
                { value: 'Finance', label: 'Finance' },
                { value: 'Service', label: 'Service' },
                { value: 'Inventory', label: 'Inventory' },
              ]}
            />
          </Form.Item>
          <Form.Item name="triggerEvent" label="Trigger Event" rules={[{ required: true }]}>
            <Input placeholder="e.g. When status changes to Approved" />
          </Form.Item>
          <Form.Item name="status" label="Status" initialValue="Active">
            <Select
              options={[
                { value: 'Active', label: 'Active' },
                { value: 'Pending Review', label: 'Pending Review' },
                { value: 'Processing', label: 'Processing' },
                { value: 'Completed', label: 'Completed' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        title={`Edit Notification - ${selectedItem?.code}`}
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        onOk={() => editForm.submit()}
        okText="Save Changes"
        okButtonProps={{
          style: {
            background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
            borderColor: '#4C1D95',
            borderRadius: 8,
            fontWeight: 700,
          },
        }}
      >
        <Form form={editForm} layout="vertical" onFinish={handleSaveEdit} style={{ marginTop: 14 }}>
          <Form.Item name="name" label="Notification Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="type" label="Notification Type" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'User Activity', label: 'User Activity' },
                { value: 'Finance', label: 'Finance' },
                { value: 'Service', label: 'Service' },
                { value: 'Inventory', label: 'Inventory' },
              ]}
            />
          </Form.Item>
          <Form.Item name="triggerEvent" label="Trigger Event" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="status" label="Status">
            <Select
              options={[
                { value: 'Active', label: 'Active' },
                { value: 'Pending Review', label: 'Pending Review' },
                { value: 'Processing', label: 'Processing' },
                { value: 'Completed', label: 'Completed' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* View Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4C1D95', fontWeight: 800 }}>
            <Eye size={18} />
            <span>Notification Details - {selectedItem?.code}</span>
          </div>
        }
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={null}
        width={450}
      >
        {selectedItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Code:</span>
              <span style={{ fontWeight: 800, color: '#4C1D95' }}>{selectedItem.code}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Name:</span>
              <span style={{ fontWeight: 700, color: '#111827' }}>{selectedItem.name}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Type:</span>
              <span style={{ fontWeight: 600, color: '#4B5563' }}>{selectedItem.type}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Trigger Event:</span>
              <span style={{ fontWeight: 600, color: '#111827' }}>{selectedItem.triggerEvent}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Updated By:</span>
              <span style={{ fontWeight: 600, color: '#111827' }}>{selectedItem.updatedBy}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Status:</span>
              <span style={{ backgroundColor: '#ECFDF5', color: '#15803D', fontWeight: 800, padding: '2px 10px', borderRadius: 12 }}>
                {selectedItem.status}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
              <span style={{ color: '#6B7280' }}>Date:</span>
              <span style={{ fontWeight: 600, color: '#6B7280' }}>{selectedItem.date}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default NotificationSettingsPage;

