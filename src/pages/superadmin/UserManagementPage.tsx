import React, { useEffect, useState } from 'react';
import { userService } from '../../services/userService';
import { Table, Tag, Typography, Button, Space, Card, Modal, Form, Input, Select, message, Pagination } from 'antd';
import {
  UserCheck,
  Plus,
  Shield,
  Mail,
  User,
  Users,
  Building,
  Clock,
  Settings,
  Calendar,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Wrench,
  Search,
} from 'lucide-react';
import { PageHeader } from '../../components';
import { useAuth } from '../../context/AuthContext';

const { Option } = Select;

interface SystemUserItem {
  id: string;
  name: string;
  email: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  role: string;
  roleType: 'superadmin' | 'admin' | 'sales_manager' | 'service_manager' | string;
  assignedTenant: string;
  status: 'active' | 'inactive';
  lastLogin: string;
}

const INITIAL_USERS: SystemUserItem[] = [
  {
    id: 'u-1',
    name: 'Devi SuperAdmin',
    email: 'superadmin@universal-erp.io',
    initials: 'DS',
    avatarBg: '#EDE9FE',
    avatarColor: '#4C1D95',
    role: 'SUPERADMIN',
    roleType: 'superadmin',
    assignedTenant: 'GLOBAL (HQ Platform)',
    status: 'active',
    lastLogin: '2026-11-16 13:45',
  },
  {
    id: 'u-2',
    name: 'Ramesh Sundaram (Admin)',
    email: 'admin@abctraders.com',
    initials: 'RS',
    avatarBg: '#F3E8FF',
    avatarColor: '#7E22CE',
    role: 'ADMIN',
    roleType: 'admin',
    assignedTenant: 'ABC Traders Ltd',
    status: 'active',
    lastLogin: '2026-11-16 11:20',
  },
  {
    id: 'u-3',
    name: 'Karthik Raja (Sales Lead)',
    email: 'sales@xyzagencies.com',
    initials: 'KR',
    avatarBg: '#DCFCE7',
    avatarColor: '#15803D',
    role: 'SALES_MANAGER',
    roleType: 'sales_manager',
    assignedTenant: 'XYZ Agencies Pvt Ltd',
    status: 'active',
    lastLogin: '2026-11-15 16:30',
  },
  {
    id: 'u-4',
    name: 'Murugan Selvam (Service Lead)',
    email: 'support@pqrsolutions.com',
    initials: 'MS',
    avatarBg: '#FFEDD5',
    avatarColor: '#C2410C',
    role: 'SERVICE_MANAGER',
    roleType: 'service_manager',
    assignedTenant: 'PQR Solutions & Services',
    status: 'active',
    lastLogin: '2026-11-16 09:15',
  },
];

export const UserManagementPage: React.FC = () => {
  const [users, setUsers] = useState<SystemUserItem[]>([]);

  const fetchUsers = async () => {
    try {
      const rows = await userService.getAll();
      setUsers(
        (Array.isArray(rows) ? rows : [])
          .filter((u: any) => !String(u.email || '').endsWith('@abctraders.com') && !String(u.email || '').endsWith('@universalerp.com'))
          .map((u: any) => ({
          id: u.id,
          name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email,
          email: u.email,
          role: u.role || 'ADMIN',
          tenant: u.company?.name || 'PQR Solutions & Services',
          lastLogin: u.lastLoginAt ? String(u.lastLoginAt).replace('T', ' ').slice(0, 16) : 'Never',
          status: u.isActive === false ? 'INACTIVE' : 'ACTIVE',
        })) as any
      );
    } catch {}
  };

  useEffect(() => {
    fetchUsers();
  }, []);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const { companies } = useAuth();

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.assignedTenant.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateUser = async (values: any) => {
    try {
      const names = String(values.name || 'User').trim().split(/\s+/);
      const firstName = names[0] || 'User';
      const lastName = names.slice(1).join(' ') || 'Account';
      const roleMap: Record<string, string> = {
        superadmin: 'SUPER_ADMIN',
        admin: 'ADMIN',
        sales_manager: 'SALES',
        service_manager: 'SUPERVISOR',
      };
      await userService.create({
        email: values.email,
        password: values.password || 'Password@123',
        firstName,
        lastName,
        role: roleMap[String(values.role || '').toLowerCase()] || 'ADMIN',
      });
      message.success(`User ${values.name} provisioned!`);
      setIsModalOpen(false);
      form.resetFields();
      fetchUsers();
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to provision user');
    }
  };

  const renderRoleBadge = (roleType?: string, roleText?: string) => {
    switch ((roleType || '').toLowerCase()) {
      case 'superadmin':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#FEE2E2',
              color: '#DC2626',
              padding: '4px 12px',
              borderRadius: 20,
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.4px',
            }}
          >
            <Shield size={13} fill="#DC2626" color="#DC2626" />
            {roleText}
          </span>
        );
      case 'admin':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#E0F2FE',
              color: '#0284C7',
              padding: '4px 12px',
              borderRadius: 20,
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.4px',
            }}
          >
            <Shield size={13} color="#0284C7" />
            {roleText}
          </span>
        );
      case 'sales_manager':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#F3E8FF',
              color: '#4C1D95',
              padding: '4px 12px',
              borderRadius: 20,
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.4px',
            }}
          >
            <TrendingUp size={13} color="#4C1D95" />
            {roleText}
          </span>
        );
      case 'service_manager':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#F3E8FF',
              color: '#4C1D95',
              padding: '4px 12px',
              borderRadius: 20,
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.4px',
            }}
          >
            <Wrench size={13} color="#4C1D95" />
            {roleText}
          </span>
        );
      default:
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#F1F5F9',
              color: '#475569',
              padding: '4px 12px',
              borderRadius: 20,
              fontSize: 11,
              fontWeight: 800,
            }}
          >
            {roleText}
          </span>
        );
    }
  };

  const columns = [
    {
      title: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#FFFFFF', fontWeight: 800, fontSize: 11, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
          <User size={14} color="#FFFFFF" />
          USER NAME & EMAIL
        </span>
      ),
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: SystemUserItem) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {/* Avatar Initials Circle */}
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              backgroundColor: record.avatarBg,
              color: record.avatarColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 13,
              flexShrink: 0,
            }}
          >
            {record.initials}
          </div>
          <div>
            <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13.5 }}>{text}</div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 1 }}>{record.email}</div>
          </div>
        </div>
      ),
    },
    {
      title: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#FFFFFF', fontWeight: 800, fontSize: 11, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
          <Shield size={14} color="#FFFFFF" />
          ROLE
        </span>
      ),
      dataIndex: 'role',
      key: 'role',
      render: (_: string, record: SystemUserItem) => renderRoleBadge(record.roleType, record.role),
    },
    {
      title: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#FFFFFF', fontWeight: 800, fontSize: 11, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
          <Building size={14} color="#FFFFFF" />
          ASSIGNED TENANT
        </span>
      ),
      dataIndex: 'assignedTenant',
      key: 'assignedTenant',
      render: (tenant: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Building size={14} color="#0284C7" />
          <span style={{ fontWeight: 600, color: '#1E293B', fontSize: 13 }}>{tenant}</span>
        </div>
      ),
    },
    {
      title: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#FFFFFF', fontWeight: 800, fontSize: 11, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
          <Clock size={14} color="#FFFFFF" />
          LAST LOGIN
        </span>
      ),
      dataIndex: 'lastLogin',
      key: 'lastLogin',
      render: (login: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Calendar size={14} color="#64748B" />
          <span style={{ color: '#334155', fontSize: 13, fontWeight: 500 }}>{login}</span>
        </div>
      ),
    },
    {
      title: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#FFFFFF', fontWeight: 800, fontSize: 11, letterSpacing: '0.6px', textTransform: 'uppercase' }}>
          <Settings size={14} color="#FFFFFF" />
          STATUS
        </span>
      ),
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            backgroundColor: '#DCFCE7',
            color: '#15803D',
            padding: '4px 14px',
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              backgroundColor: '#16A34A',
              display: 'inline-block',
            }}
          />
          Active
        </span>
      ),
    },
  ];

  return (
    <div style={{ paddingBottom: 24 }}>
      {/* Hero Header Banner matching Departments UI */}
      <div
        style={{
          background: 'linear-gradient(135deg, #F5F1FD 0%, #EDE7FB 100%)',
          borderRadius: 20,
          padding: '24px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          border: '1px solid #E4DAF8',
          marginBottom: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #6B21A8 0%, #4C1D95 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 14px rgba(107, 33, 168, 0.3)',
            }}
          >
            <Users size={26} />
          </div>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', margin: 0, letterSpacing: '-0.3px' }}>
              Enterprise User & Access Management
            </h1>
            <p style={{ fontSize: 12, color: '#6B7280', margin: '4px 0 0' }}>
              Manage operators, administrators, and tenant assignments across the ERP platform.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          style={{
            background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 24,
            fontWeight: 800,
            height: 40,
            padding: '0 24px',
            boxShadow: '0 4px 14px rgba(76, 29, 149, 0.3)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          <Plus size={16} />
          Provision User
        </button>
      </div>

      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Input
          prefix={<Search size={15} color="#A5A1BE" />}
          placeholder="Search users by name, email or tenant..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: 320,
            borderRadius: 24,
            backgroundColor: '#FFFFFF',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
            border: '1px solid rgba(226, 232, 240, 0.8)',
          }}
        />
      </div>

      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
          marginBottom: 20,
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <User size={14} color="#FFFFFF" />
                    USER NAME & EMAIL
                  </span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Shield size={14} color="#FFFFFF" />
                    ROLE
                  </span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Building size={14} color="#FFFFFF" />
                    ASSIGNED TENANT
                  </span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Clock size={14} color="#FFFFFF" />
                    LAST LOGIN
                  </span>
                </th>
                <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Settings size={14} color="#FFFFFF" />
                    STATUS
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user, idx) => (
                <tr
                  key={user.id}
                  style={{
                    borderBottom: idx === filteredUsers.length - 1 ? 'none' : '1px solid #F3F4F6',
                    backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                    transition: 'background-color 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F5F3FF')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE')}
                >
                  {/* User Name & Email */}
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: '50%',
                          backgroundColor: user.avatarBg,
                          color: user.avatarColor,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: 13,
                          flexShrink: 0,
                        }}
                      >
                        {user.initials}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13.5 }}>{user.name}</div>
                        <div style={{ fontSize: 12, color: '#64748B', marginTop: 1 }}>{user.email}</div>
                      </div>
                    </div>
                  </td>

                  {/* Role */}
                  <td style={{ padding: '14px 20px' }}>
                    {renderRoleBadge(user.roleType, user.role)}
                  </td>

                  {/* Assigned Tenant */}
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Building size={14} color="#0284C7" />
                      <span style={{ fontWeight: 600, color: '#1E293B', fontSize: 13 }}>{user.assignedTenant}</span>
                    </div>
                  </td>

                  {/* Last Login */}
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Calendar size={14} color="#64748B" />
                      <span style={{ color: '#334155', fontSize: 13, fontWeight: 500 }}>{user.lastLogin}</span>
                    </div>
                  </td>

                  {/* Status */}
                  <td style={{ padding: '14px 20px' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        backgroundColor: '#DCFCE7',
                        color: '#15803D',
                        padding: '4px 14px',
                        borderRadius: 20,
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          backgroundColor: '#16A34A',
                          display: 'inline-block',
                        }}
                      />
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bottom Pagination Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 20px',
            borderTop: '1px solid #F1F5F9',
          }}
        >
          <span style={{ fontSize: 13, color: '#64748B', fontWeight: 500 }}>
            Showing 1 – {filteredUsers.length} of {filteredUsers.length} users
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              disabled
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                border: '1px solid #E2E8F0',
                backgroundColor: '#F8FAFC',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
                color: '#94A3B8',
              }}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                border: 'none',
                backgroundColor: '#4C1D95',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              1
            </button>
            <button
              disabled
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                border: '1px solid #E2E8F0',
                backgroundColor: '#F8FAFC',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
                color: '#94A3B8',
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <Modal
        title="Provision New Enterprise User"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleCreateUser} initialValues={{ role: 'admin' }}>
          <Form.Item label="Full Name" name="name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Anand Kumar" />
          </Form.Item>
          <Form.Item label="Corporate Email" name="email" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="anand@company.com" />
          </Form.Item>
          <Form.Item label="Role" name="role" rules={[{ required: true }]}>
            <Select>
              <Option value="superadmin">Super Admin (HQ Platform Access)</Option>
              <Option value="admin">Company Administrator</Option>
              <Option value="sales_manager">Sales Department Manager</Option>
              <Option value="service_manager">Service Department Manager</Option>
            </Select>
          </Form.Item>
          <Form.Item label="Assigned Tenant Organization" name="assignedTenant" rules={[{ required: true }]}>
            <Select>
              <Option value="GLOBAL (HQ Platform)">GLOBAL (HQ Platform)</Option>
              {companies.map((c) => (
                <Option key={c.id} value={c.name}>
                  {c.name} ({c.code})
                </Option>
              ))}
            </Select>
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ backgroundColor: '#4C1D95', borderColor: '#4C1D95', borderRadius: 8 }}
            >
              Create User
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

