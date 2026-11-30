import React, { useState, useMemo } from 'react';
import {
  Dropdown,
  Avatar,
  Badge,
  Input,
  Select,
  Tooltip,
  AutoComplete,
} from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
  SearchOutlined,
  LogoutOutlined,
  SettingOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import {
  Sun,
  Building2,
  Sparkles,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Info,
  ExternalLink,
  ChevronDown,
  Layers,
  ShoppingBag,
  Wrench,
  Store,
  Boxes,
  Monitor,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ERP_PACKAGES } from '../config/erpPackageConfig';
import type { ErpPackageId } from '../config/erpPackageConfig';
import { SIDEBAR_MENU_GROUPS } from '../config/menuConfig';

interface NavbarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ collapsed, onToggleCollapse }) => {
  const { user, selectedCompany, companies, selectCompany, updateCompanyPackage, logout, isSuperAdmin } = useAuth();
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');

  const searchableItems = useMemo(() => {
    const list: { label: string; path: string; group: string }[] = [];
    SIDEBAR_MENU_GROUPS.forEach(grp => {
      if (grp.children) {
        grp.children.forEach(c => {
          if (c.path) {
            list.push({ label: c.label, path: c.path, group: grp.label });
          }
          if (c.children) {
            c.children.forEach(sub => {
              if (sub.path) {
                list.push({ label: sub.label, path: sub.path, group: `${grp.label} > ${c.label}` });
              }
            });
          }
        });
      } else if (grp.path) {
        list.push({ label: grp.label, path: grp.path, group: grp.label });
      }
    });
    return list;
  }, []);

  const searchOptions = useMemo(() => {
    if (!searchText.trim()) return [];
    const q = searchText.toLowerCase();
    return searchableItems
      .filter((item: { label: string; path: string; group: string }) => item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q))
      .slice(0, 8)
      .map((item: { label: string; path: string; group: string }) => ({
        value: item.path,
        label: (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
            <span style={{ fontWeight: 600, color: '#181433' }}>{item.label}</span>
            <span style={{ fontSize: 11, color: '#8F8BA8' }}>{item.group}</span>
          </div>
        ),
      }));
  }, [searchText, searchableItems]);

  const currentPkg: ErpPackageId = (selectedCompany?.packageType as ErpPackageId) || 'COMPLETE';
  const pkgMeta = ERP_PACKAGES[currentPkg] || ERP_PACKAGES.COMPLETE;

  // Real Enterprise Notifications matching the ERP context
  const [notifications, setNotifications] = useState([
    {
      id: 'REC-9718',
      title: 'Sales Order Approved',
      desc: 'Order SO-1047 from Kumar & Co (?48,750) has been approved and moved to delivery dispatch.',
      time: '10 mins ago',
      type: 'success',
      read: false,
    },
    {
      id: 'REC-5868',
      title: 'Invoice Payment Overdue',
      desc: 'Invoice INV-2026-88 for ?3,20,000 exceeded 30 days. Priority follow-up required.',
      time: '45 mins ago',
      type: 'warning',
      read: false,
    },
    {
      id: 'REC-1727',
      title: 'Preventive Service Scheduled',
      desc: 'Annual Maintenance visit assigned to Field Tech Ramesh for tomorrow 10:00 AM.',
      time: '2 hours ago',
      type: 'info',
      read: false,
    },
    {
      id: 'REC-7753',
      title: 'Low Stock Alert',
      desc: 'Item "15KW Variable Frequency Drive" is below reorder threshold (8 units remaining).',
      time: '5 hours ago',
      type: 'urgent',
      read: true,
    },
  ]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Notification Dropdown Panel
  const notificationMenuContent = (
    <div
      style={{
        width: 360,
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        boxShadow: '0 16px 40px rgba(25, 21, 59, 0.15)',
        border: '1px solid rgba(226, 232, 240, 0.9)',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '16px 20px',
          background: 'linear-gradient(135deg, #1F1646 0%, #2D1B69 100%)',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <BellOutlined style={{ fontSize: 16, color: '#C4B5FD' }} />
          <span style={{ fontSize: 15, fontWeight: 800 }}>Notifications</span>
          {unreadCount > 0 && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                backgroundColor: '#EF4444',
                color: '#FFFFFF',
                padding: '1px 7px',
                borderRadius: 10,
              }}
            >
              {unreadCount} new
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            style={{
              background: 'none',
              border: 'none',
              color: '#A5B4FC',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            Mark all read
          </button>
        )}
      </div>

      {/* Notification List Items */}
      <div style={{ maxHeight: 340, overflowY: 'auto', padding: '6px 0' }}>
        {notifications.map((item) => {
          const icon =
            item.type === 'success' ? (
              <CheckCircle2 size={18} color="#10B981" />
            ) : item.type === 'warning' ? (
              <AlertTriangle size={18} color="#F59E0B" />
            ) : item.type === 'urgent' ? (
              <AlertTriangle size={18} color="#EF4444" />
            ) : (
              <Info size={18} color="#6366F1" />
            );

          const iconBg =
            item.type === 'success'
              ? '#ECFDF5'
              : item.type === 'warning'
              ? '#FFFBEB'
              : item.type === 'urgent'
              ? '#FEF2F2'
              : '#EEF2FF';

          return (
            <div
              key={item.id}
              onClick={() => {
                setNotifications((prev) =>
                  prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
                );
              }}
              style={{
                padding: '12px 18px',
                display: 'flex',
                gap: 12,
                cursor: 'pointer',
                backgroundColor: item.read ? '#FFFFFF' : 'rgba(99, 102, 241, 0.04)',
                borderBottom: '1px solid #F1F5F9',
                transition: 'background 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = item.read ? '#FFFFFF' : 'rgba(99, 102, 241, 0.04)')
              }
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 12,
                  backgroundColor: iconBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: 2,
                }}
              >
                {icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: item.read ? 600 : 800,
                      color: '#0F172A',
                    }}
                  >
                    {item.title}
                  </span>
                  <span style={{ fontSize: 10.5, color: '#94A3B8', fontWeight: 500 }}>{item.time}</span>
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: '#64748B',
                    marginTop: 3,
                    lineHeight: 1.4,
                  }}
                >
                  {item.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div
        style={{
          padding: '10px 18px',
          backgroundColor: '#F8FAFC',
          borderTop: '1px solid #E2E8F0',
          textAlign: 'center',
        }}
      >
        <span
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: '#6E56CF',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
          onClick={() => navigate('/app/calendar')}
        >
          View System Calendar & Schedule <ExternalLink size={12} />
        </span>
      </div>
    </div>
  );

  const userMenuItems = [
    {
      key: 'user-info',
      disabled: true,
      label: (
        <div style={{ padding: '8px 6px' }}>
          <div style={{ fontWeight: 800, color: '#181433', fontSize: 14 }}>{user?.name || 'Administrator'}</div>
          <div style={{ fontSize: 12, color: '#7E7A9B' }}>{user?.email}</div>
          <div style={{ marginTop: 6 }}>
            <span
              style={{
                fontSize: 10,
                textTransform: 'uppercase',
                padding: '3px 10px',
                borderRadius: 20,
                backgroundColor: 'rgba(110, 86, 207, 0.12)',
                color: '#6E56CF',
                fontWeight: 800,
                letterSpacing: '0.04em',
              }}
            >
              {user?.role} &bull; {pkgMeta.name}
            </span>
          </div>
        </div>
      ),
    },
    { type: 'divider' as const },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Company Settings',
      onClick: () => navigate('/app/settings'),
    },
    ...(isSuperAdmin
      ? [
        {
          key: 'superadmin',
          icon: <SafetyCertificateOutlined />,
          label: <span style={{ color: '#6E56CF', fontWeight: 700 }}>Super Admin HQ</span>,
          onClick: () => navigate('/super-admin/dashboard'),
        },
      ]
      : []),
    { type: 'divider' as const },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      danger: true,
      label: 'Sign Out',
      onClick: () => {
        logout();
        navigate('/login');
      },
    },
  ];

  return (
    <div
      style={{
        padding: '12px 28px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
<<<<<<< HEAD
        background: '#FAF8FD',
        borderBottom: '1px solid #ECE7F6',
=======
        background: 'linear-gradient(180deg, #FFFFFF 0%, #FAF8FF 100%)',
        borderBottom: '1px solid #ECE6F8',
        boxShadow: '0 4px 20px rgba(84, 33, 168, 0.04)',
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
        flexWrap: 'nowrap',
        width: '100%',
        boxSizing: 'border-box',
        gap: 16,
        zIndex: 50,
      }}
    >
      {/* 1. Left Greeting Area with Elegant Toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
<<<<<<< HEAD
        <button
=======
        <div
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand Menu' : 'Collapse Menu'}
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
<<<<<<< HEAD
            background: '#FFFFFF',
            border: '1px solid #E8E3F3',
=======
            background: 'linear-gradient(135deg, #F8F5FF 0%, #EDE7FA 100%)',
            border: '1px solid #DCD2F5',
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
<<<<<<< HEAD
            boxShadow: '0 2px 8px rgba(84, 33, 168, 0.05)',
            color: '#6E56CF',
            fontSize: 15,
=======
            boxShadow: '0 2px 8px rgba(84, 33, 168, 0.08)',
            color: '#5421A8',
            fontSize: 16,
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
            flexShrink: 0,
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
          onMouseEnter={(e) => {
<<<<<<< HEAD
            e.currentTarget.style.backgroundColor = '#F5F2FC';
            e.currentTarget.style.borderColor = '#C4B5FD';
=======
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.borderColor = '#7544D6';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(84, 33, 168, 0.16)';
          }}
          onMouseLeave={(e) => {
<<<<<<< HEAD
            e.currentTarget.style.backgroundColor = '#FFFFFF';
            e.currentTarget.style.borderColor = '#E8E3F3';
=======
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.borderColor = '#DCD2F5';
            e.currentTarget.style.boxShadow = '0 2px 8px rgba(84, 33, 168, 0.08)';
          }}
        >
          {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        </div>

        <div style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
          <h1
            style={{
              margin: 0,
<<<<<<< HEAD
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
              color: '#19153B',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span style={{ color: '#19153B', fontWeight: 700 }}>Welcome,</span>
            <span
              style={{
                color: '#4338CA',
                fontWeight: 800,
              }}
            >
              {user?.name ? user.name.replace(/\s*\(.*?\)\s*/g, '').split('@')[0].split(' ')[0] : 'Janani'}!
            </span>
=======
              fontSize: 20,
              fontWeight: 800,
              color: '#181433',
              letterSpacing: '-0.03em',
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
            }}
          >
            Welcome, {user?.name ? user.name.replace(/\s*\(.*?\)\s*/g, '').split('@')[0].split(' ')[0] : 'Janani'}!
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
          </h1>
        </div>
      </div>

      {/* 2. Right Interactive Controls: Premium Rounded Pill Theme */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
        {/* Search Bar: Clean Rounded Pill */}
        <div style={{ position: 'relative' }}>
          <AutoComplete
            options={searchOptions}
            value={searchText}
            onChange={(val) => setSearchText(val)}
            onSelect={(path: string) => {
              navigate(path);
              setSearchText('');
            }}
            popupMatchSelectWidth={340}
            style={{ width: 210 }}
          >
            <Input
<<<<<<< HEAD
              prefix={<SearchOutlined style={{ color: '#A5A1BE', fontSize: 14, marginRight: 6 }} />}
              placeholder="Search features, modules..."
=======
              prefix={<SearchOutlined style={{ color: '#7544D6', fontSize: 14, marginRight: 6 }} />}
              placeholder="Search anything..."
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
              allowClear
              onPressEnter={() => {
                if (searchOptions.length > 0) {
                  navigate(searchOptions[0].value);
                  setSearchText('');
                }
              }}
              style={{
                width: '100%',
<<<<<<< HEAD
                borderRadius: 24,
                backgroundColor: '#FFFFFF',
                border: '1px solid #ECE7F6',
=======
                borderRadius: 20,
                backgroundColor: '#FFFFFF',
                boxShadow: '0 2px 10px rgba(84, 33, 168, 0.05)',
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
                height: 38,
                border: '1px solid #E2D9F3',
                fontSize: 12,
                fontWeight: 500,
                paddingLeft: 14,
<<<<<<< HEAD
                color: '#19153B',
                boxShadow: '0 2px 6px rgba(84, 33, 168, 0.03)',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
              onFocus={(e) => {
                e.currentTarget.style.backgroundColor = '#FFFFFF';
                e.currentTarget.style.borderColor = '#A855F7';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(168, 85, 247, 0.12)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.backgroundColor = '#FFFFFF';
                e.currentTarget.style.borderColor = '#ECE7F6';
                e.currentTarget.style.boxShadow = '0 2px 6px rgba(84, 33, 168, 0.03)';
=======
                color: '#1E1035',
                transition: 'all 0.2s ease',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#7544D6';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(117, 68, 214, 0.12)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#E2D9F3';
                e.currentTarget.style.boxShadow = '0 2px 10px rgba(84, 33, 168, 0.05)';
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
              }}
            />
          </AutoComplete>
        </div>

<<<<<<< HEAD
        {/* Business Type & ERP Mode Switcher (Retail, Wholesale, IT Sales, Manufacturing, Complete) */}
        <Tooltip title="Switch Business Architecture (Retail, Wholesale, IT Sales, Manufacturing)">
          <Dropdown
            trigger={['click']}
            placement="bottomLeft"
            menu={{
              items: [
                {
                  key: 'BIZ_RETAIL',
                  icon: <Store size={15} color="#059669" />,
                  label: (
                    <div style={{ display: 'flex', flexDirection: 'column', padding: '2px 0' }}>
                      <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                        Retail
                      </span>
                      <span style={{ fontSize: 11, color: '#64748B' }}>
                        POS Counter, Retail Sales, Store Inventory & Customer Register
                      </span>
                    </div>
                  ),
                  onClick: () => {
                    if (selectedCompany) {
                      updateCompanyPackage(selectedCompany.id, 'SALES');
                      (updateCompanyPackage as any).updateCompanyBusinessType?.(selectedCompany.id, 'Retail') ||
                        localStorage.setItem('universal_erp_selected_business_type', 'Retail');
                      window.dispatchEvent(new Event('erp_business_type_updated'));
                    }
                  },
                },
                {
                  key: 'BIZ_WHOLESALE',
                  icon: <Boxes size={15} color="#D97706" />,
                  label: (
                    <div style={{ display: 'flex', flexDirection: 'column', padding: '2px 0' }}>
                      <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                        Wholesale
                      </span>
                      <span style={{ fontSize: 11, color: '#64748B' }}>
                        Quotations, Bulk B2B Sales, Warehouse & Distributors
                      </span>
                    </div>
                  ),
                  onClick: () => {
                    if (selectedCompany) {
                      updateCompanyPackage(selectedCompany.id, 'SALES');
                      localStorage.setItem('universal_erp_selected_business_type', 'Wholesale');
                      window.dispatchEvent(new Event('erp_business_type_updated'));
                    }
                  },
                },
                {
                  key: 'BIZ_IT_SALES',
                  icon: <Monitor size={15} color="#7C3AED" />,
                  label: (
                    <div style={{ display: 'flex', flexDirection: 'column', padding: '2px 0' }}>
                      <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                        IT Sales
                      </span>
                      <span style={{ fontSize: 11, color: '#64748B' }}>
                        Product Sales, Quotations, Sales Orders & Software Licenses
                      </span>
                    </div>
                  ),
                  onClick: () => {
                    if (selectedCompany) {
                      updateCompanyPackage(selectedCompany.id, 'SALES');
                      localStorage.setItem('universal_erp_selected_business_type', 'IT Sales');
                      window.dispatchEvent(new Event('erp_business_type_updated'));
                    }
                  },
                },
                {
                  key: 'BIZ_MANUFACTURING',
                  icon: <Layers size={15} color="#2563EB" />,
                  label: (
                    <div style={{ display: 'flex', flexDirection: 'column', padding: '2px 0' }}>
                      <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                        Manufacturing
                      </span>
                      <span style={{ fontSize: 11, color: '#64748B' }}>
                        Production, Raw Materials, Finished Goods & BOM
                      </span>
                    </div>
                  ),
                  onClick: () => {
                    if (selectedCompany) {
                      updateCompanyPackage(selectedCompany.id, 'SALES');
                      localStorage.setItem('universal_erp_selected_business_type', 'Manufacturing');
                      window.dispatchEvent(new Event('erp_business_type_updated'));
                    }
                  },
                },
                { type: 'divider' },
                {
                  key: 'BIZ_COMPLETE',
                  icon: <Sparkles size={15} color="#4F46E5" />,
                  label: (
                    <div style={{ display: 'flex', flexDirection: 'column', padding: '2px 0' }}>
                      <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                        Complete Unified ERP
                      </span>
                      <span style={{ fontSize: 11, color: '#64748B' }}>
                        All Universal Modules Enabled
                      </span>
                    </div>
                  ),
                  onClick: () => {
                    if (selectedCompany) {
                      updateCompanyPackage(selectedCompany.id, 'COMPLETE');
                      localStorage.setItem('universal_erp_selected_business_type', 'Complete');
                      window.dispatchEvent(new Event('erp_business_type_updated'));
                    }
                  },
                },
              ],
            }}
          >
            <div
              style={{
                height: 38,
                borderRadius: 24,
                background: '#FFFFFF',
                border: '1px solid #D8B4FE',
                boxShadow: '0 2px 8px rgba(168, 85, 247, 0.08)',
                padding: '0 14px 0 12px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                flexShrink: 0,
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#A855F7';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(168, 85, 247, 0.16)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#D8B4FE';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(168, 85, 247, 0.08)';
=======
        {/* Company Switcher Pill */}
        <div
          style={{
            height: 38,
            borderRadius: 20,
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2D9F3',
            boxShadow: '0 2px 10px rgba(84, 33, 168, 0.05)',
            padding: '0 12px',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            flexShrink: 0,
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#7544D6')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#E2D9F3')}
        >
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: 6,
              background: '#F1ECFA',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#5421A8',
            }}
          >
            <Building2 size={13} />
          </div>
          <Select
            value={selectedCompany?.id}
            onChange={(val) => selectCompany(val)}
            variant="borderless"
            style={{
              minWidth: 120,
              maxWidth: 155,
              fontWeight: 700,
              color: '#1E1035',
              fontSize: 12,
            }}
            popupMatchSelectWidth={false}
          >
            {companies.map((c) => (
              <Select.Option key={c.id} value={c.id}>
                <span style={{ fontWeight: 700 }}>{c.name}</span>
              </Select.Option>
            ))}
          </Select>
        </div>

        {/* ERP Package Switcher Pill */}
        <Tooltip title="Switch Active Package Subscription">
          <div
            style={{
              height: 38,
              borderRadius: 20,
              background: 'linear-gradient(135deg, #F8F5FF 0%, #F1ECFA 100%)',
              border: '1px solid #DDD1F5',
              boxShadow: '0 2px 10px rgba(84, 33, 168, 0.05)',
              padding: '0 12px',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#7544D6')}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#DDD1F5')}
          >
            <Sparkles size={13} color="#5421A8" />
            <Select
              value={currentPkg}
              size="middle"
              variant="borderless"
              onChange={(val) => {
                if (selectedCompany) updateCompanyPackage(selectedCompany.id, val as any);
              }}
              style={{
                width: 95,
                fontWeight: 800,
                color: '#5421A8',
                fontSize: 12,
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
              }}
            >
              <Sparkles size={14} color="#7C3AED" />
              <span
                style={{
                  fontWeight: 800,
                  color: '#6D28D9',
                  fontSize: 13,
                  letterSpacing: '0.01em',
                  whiteSpace: 'nowrap',
                }}
              >
                {(() => {
                  const stored = localStorage.getItem('universal_erp_selected_business_type');
                  if (stored) return stored;
                  const bType = selectedCompany?.businessType || '';
                  if (bType.toLowerCase().includes('retail')) return 'Retail';
                  if (bType.toLowerCase().includes('wholesale')) return 'Wholesale';
                  if (bType.toLowerCase().includes('manufacturing')) return 'Manufacturing';
                  if (bType.toLowerCase().includes('it')) return 'IT Sales';
                  return currentPkg === 'COMPLETE' ? 'Universal ERP' : 'Sales ERP';
                })()}
              </span>
              <ChevronDown size={14} color="#7C3AED" />
            </div>
          </Dropdown>
        </Tooltip>

<<<<<<< HEAD
        {/* Divider */}
        <div style={{ width: 1, height: 20, backgroundColor: '#E2E8F0', margin: '0 2px' }} />

        {/* Theme Button: Soft Violet Pill */}
        <button
          type="button"
=======
        {/* Theme Button */}
        <div
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
          title="Toggle Ambient Theme"
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
<<<<<<< HEAD
            background: '#FFFFFF',
            border: '1px solid #ECE7F6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#6E56CF',
            cursor: 'pointer',
            padding: 0,
            outline: 'none',
            boxShadow: '0 2px 6px rgba(84, 33, 168, 0.04)',
=======
            background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(84, 33, 168, 0.35)',
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            flexShrink: 0,
            border: '1px solid rgba(255, 255, 255, 0.25)',
          }}
          onMouseEnter={(e) => {
<<<<<<< HEAD
            e.currentTarget.style.backgroundColor = '#FAF8FD';
            e.currentTarget.style.color = '#F59E0B';
            e.currentTarget.style.borderColor = '#FCD34D';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#FFFFFF';
            e.currentTarget.style.color = '#6E56CF';
            e.currentTarget.style.borderColor = '#ECE7F6';
            e.currentTarget.style.transform = 'translateY(0)';
=======
            e.currentTarget.style.transform = 'translateY(-1px) scale(1.05)';
            e.currentTarget.style.boxShadow = '0 6px 18px rgba(84, 33, 168, 0.45)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
            e.currentTarget.style.boxShadow = '0 4px 14px rgba(84, 33, 168, 0.35)';
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
          }}
        >
          <Sun size={16} />
        </div>

        {/* Notifications Button */}
        <Dropdown
          popupRender={() => notificationMenuContent}
          trigger={['click']}
          placement="bottomRight"
        >
          <div style={{ display: 'inline-block' }}>
            <Badge
              count={unreadCount}
              offset={[-4, 4]}
              styles={{
                indicator: {
                  backgroundColor: '#EF4444',
                  fontWeight: 800,
                  fontSize: 10.5,
                  boxShadow: '0 2px 6px rgba(239, 68, 68, 0.4)',
                },
              }}
            >
              <div
                title="System Notifications"
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 19,
                  backgroundColor: '#FFFFFF',
<<<<<<< HEAD
                  border: '1px solid #ECE7F6',
=======
                  border: '1px solid #E2D9F3',
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
<<<<<<< HEAD
                  color: '#6E56CF',
                  padding: 0,
                  outline: 'none',
                  boxShadow: '0 2px 6px rgba(84, 33, 168, 0.04)',
=======
                  color: '#5421A8',
                  boxShadow: '0 2px 10px rgba(84, 33, 168, 0.05)',
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => {
<<<<<<< HEAD
                  e.currentTarget.style.backgroundColor = '#FAF8FD';
                  e.currentTarget.style.borderColor = '#C4B5FD';
                  e.currentTarget.style.color = '#5421A8';
=======
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.borderColor = '#7544D6';
                  e.currentTarget.style.boxShadow = '0 4px 14px rgba(84, 33, 168, 0.15)';
                }}
                onMouseLeave={(e) => {
<<<<<<< HEAD
                  e.currentTarget.style.backgroundColor = '#FFFFFF';
                  e.currentTarget.style.borderColor = '#ECE7F6';
                  e.currentTarget.style.color = '#6E56CF';
=======
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = '#E2D9F3';
                  e.currentTarget.style.boxShadow = '0 2px 10px rgba(84, 33, 168, 0.05)';
                }}
              >
                <BellOutlined style={{ fontSize: 16 }} />
              </div>
            </Badge>
          </div>
        </Dropdown>

        {/* User Profile Avatar */}
        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
          <div
            title={`${user?.name || 'Janani'} (Profile & Settings)`}
            style={{
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: 2,
              borderRadius: 22,
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              flexShrink: 0,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-1px) scale(1.05)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0) scale(1)')}
          >
            <Avatar
              size={38}
              style={{
<<<<<<< HEAD
                background: 'linear-gradient(135deg, #7C3AED 0%, #5421A8 100%)',
                fontWeight: 700,
                fontSize: 14,
                boxShadow: '0 2px 8px rgba(124, 58, 237, 0.35)',
=======
                background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
                fontWeight: 900,
                fontSize: 15,
                boxShadow: '0 4px 14px rgba(84, 33, 168, 0.35)',
>>>>>>> 2a936adcdb43c856e65d5f42bc00419714f96a60
                color: '#FFFFFF',
                border: '2px solid #FFFFFF',
              }}
            >
              {user?.name?.charAt(0) || 'J'}
            </Avatar>
          </div>
        </Dropdown>
      </div>
    </div>
  );
};
