import React, { useState } from 'react';
import { Form, Input, Button, Select, Typography, App } from 'antd';
import { Lock, Mail, Phone, User, Building2, GitBranch, ShieldCheck, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../services/apiClient';

const { Title, Text } = Typography;

export const SalesErpRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const handleRegister = async (values: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
    company: string;
    branch: string;
    role: string;
  }) => {
    const selectedRole = String(values.role || '').split(':')[0];
    if (selectedRole === 'SUPER_ADMIN' || selectedRole === 'ADMIN') {
      message.error('Privileged roles (SUPER_ADMIN / ADMIN) cannot be self-registered publicly.');
      return;
    }

    setLoading(true);
    try {
      const parts = values.fullName.trim().split(/\s+/);
      const firstName = parts[0] || 'User';
      const lastName = parts.slice(1).join(' ') || 'Staff';

      const res = await apiClient.post('/auth/register', {
        firstName,
        lastName,
        email: values.email.trim(),
        phone: values.phone.trim(),
        password: values.password,
        companyName: values.company || 'Service ERP Enterprise',
        role: selectedRole,
      });

      const regData = res.data?.data || res.data;
      if (!regData?.user?.id) {
        message.error('Registration failed: server did not confirm account creation.');
        return;
      }

      message.success('Registration successful! Please sign in.');
      navigate('/sales/login', { replace: true });
    } catch (err: any) {
      message.error(err?.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        flexWrap: 'wrap',
        background: '#F8F7FC',
        fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
        overflowX: 'hidden',
        overflowY: 'auto',
      }}
    >
      {/* Left Branding Panel */}
      <div
        style={{
          flex: '1 1 380px',
          minWidth: 0,
          background:
            'radial-gradient(circle at 85% 15%, rgba(124, 102, 220, 0.32) 0%, transparent 50%), linear-gradient(145deg, #19153B 0%, #241C54 55%, #3B2B8C 100%)',
          color: '#FFFFFF',
          padding: 'clamp(24px, 4vw, 48px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 24,
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 16px',
              borderRadius: 14,
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #6E56CF 0%, #7C66DC 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <TrendingUp size={18} color="#FFFFFF" />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: '0.06em' }}>SALES ERP</div>
              <div style={{ fontSize: 11, color: '#C4B5FD', fontWeight: 600 }}>
                Account Registration &amp; Onboarding
              </div>
            </div>
          </div>

          <h1
            style={{
              fontSize: 'clamp(24px, 3vw, 36px)',
              fontWeight: 800,
              lineHeight: 1.15,
              marginTop: 24,
              marginBottom: 10,
              color: '#FFFFFF',
            }}
          >
            Create Your Sales ERP Account.
          </h1>
          <p style={{ color: '#CBD5E1', fontSize: 14, maxWidth: 440, lineHeight: 1.6, margin: 0 }}>
            Register your employee profile, select your company &amp; branch, and sign in to access
            your role-based workspace.
          </p>
        </div>

        <div style={{ fontSize: 12, color: '#94A3B8' }}>
          Universal Multi-Tenant Sales &amp; Service ERP • Enterprise Security
        </div>
      </div>

      {/* Right Registration Form */}
      <div
        style={{
          flex: '1 1 420px',
          minWidth: 0,
          background: 'radial-gradient(circle at 50% 0%, #F3F0F9 0%, #F8F7FC 70%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'clamp(16px, 3vw, 32px)',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 480,
            background: '#FFFFFF',
            borderRadius: 22,
            padding: 'clamp(20px, 3vw, 30px)',
            border: '1px solid #EAE6F8',
            borderTop: '4px solid #6E56CF',
            boxShadow: '0 24px 48px -12px rgba(25, 21, 59, 0.12), 0 4px 12px rgba(110, 86, 207, 0.06)',
          }}
        >
          <div style={{ marginBottom: 16 }}>
            <Title level={3} style={{ margin: 0, fontWeight: 800, color: '#19153B' }}>
              Register Account
            </Title>
            <Text style={{ color: '#64748B', fontSize: 13 }}>
              Complete registration to proceed to Sales ERP Login.
            </Text>
          </div>

          <Form form={form} layout="vertical" onFinish={handleRegister}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
              <Form.Item
                label="Full Name"
                name="fullName"
                rules={[{ required: true, message: 'Full Name is required' }]}
                style={{ marginBottom: 8 }}
              >
                <Input prefix={<User size={15} color="#6E56CF" />} placeholder="e.g. Karthik Raja" />
              </Form.Item>

              <Form.Item
                label="Mobile Number"
                name="phone"
                rules={[{ required: true, message: 'Mobile Number is required' }]}
                style={{ marginBottom: 8 }}
              >
                <Input prefix={<Phone size={15} color="#6E56CF" />} placeholder="e.g. 9876543210" />
              </Form.Item>
            </div>

            <Form.Item
              label="Email Address"
              name="email"
              rules={[
                { required: true, message: 'Email is required' },
                { type: 'email', message: 'Enter a valid email' },
              ]}
              style={{ marginBottom: 8 }}
            >
              <Input prefix={<Mail size={15} color="#6E56CF" />} placeholder="name@abctraders.com" />
            </Form.Item>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
              <Form.Item
                label="Company"
                name="company"
                initialValue="Service ERP Enterprise"
                rules={[{ required: true, message: 'Select a company' }]}
                style={{ marginBottom: 8 }}
              >
                <Select
                  suffix={<Building2 size={14} color="#6E56CF" />}
                  options={[{ value: 'Service ERP Enterprise', label: 'Service ERP Enterprise' }]}
                />
              </Form.Item>

              <Form.Item
                label="Branch"
                name="branch"
                initialValue="Main Branch"
                rules={[{ required: true, message: 'Select a branch' }]}
                style={{ marginBottom: 8 }}
              >
                <Select
                  suffix={<GitBranch size={14} color="#6E56CF" />}
                  options={[{ value: 'Main Branch', label: 'Main Branch' }]}
                />
              </Form.Item>
            </div>

            <Form.Item
              label="Select Role"
              name="role"
              initialValue="EMPLOYEE:emp"
              rules={[{ required: true, message: 'Please select a role' }]}
              style={{ marginBottom: 8 }}
            >
              <Select
                options={[
                  { value: 'SUPER_ADMIN:super', label: 'SUPER_ADMIN' },
                  { value: 'ADMIN:admin', label: 'ADMIN' },
                  { value: 'SUPERVISOR:sales_mgr', label: 'SALES_MANAGER' },
                  { value: 'SUPERVISOR:sales_exec', label: 'SALES_EXECUTIVE' },
                  { value: 'STORE_MANAGER:pur_mgr', label: 'PURCHASE_MANAGER' },
                  { value: 'STORE_MANAGER:pur_exec', label: 'PURCHASE_EXECUTIVE' },
                  { value: 'STORE_MANAGER:inv_mgr', label: 'INVENTORY_MANAGER' },
                  { value: 'STORE_MANAGER:store_keep', label: 'STORE_KEEPER' },
                  { value: 'ACCOUNTANT:acc', label: 'ACCOUNTANT' },
                  { value: 'HR:hr_mgr', label: 'HR_MANAGER' },
                  { value: 'HR:hr_exec', label: 'HR_EXECUTIVE' },
                  { value: 'EMPLOYEE:emp', label: 'EMPLOYEE' },
                ]}
              />
            </Form.Item>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
              <Form.Item
                label="Password"
                name="password"
                rules={[
                  { required: true, message: 'Password is required' },
                  { min: 6, message: 'Minimum 6 characters' },
                ]}
                style={{ marginBottom: 10 }}
              >
                <Input.Password prefix={<Lock size={15} color="#6E56CF" />} placeholder="Min 6 characters" />
              </Form.Item>

              <Form.Item
                label="Confirm Password"
                name="confirmPassword"
                dependencies={['password']}
                rules={[
                  { required: true, message: 'Confirm your password' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) return Promise.resolve();
                      return Promise.reject(new Error('Passwords do not match'));
                    },
                  }),
                ]}
                style={{ marginBottom: 10 }}
              >
                <Input.Password prefix={<Lock size={15} color="#6E56CF" />} placeholder="Confirm password" />
              </Form.Item>
            </div>

            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={loading}
              block
              style={{
                height: 44,
                borderRadius: 12,
                fontWeight: 700,
                background: 'linear-gradient(135deg, #6E56CF 0%, #7C66DC 100%)',
                border: 'none',
                boxShadow: '0 8px 20px -4px rgba(110, 86, 207, 0.45)',
              }}
            >
              Register &amp; Continue to Login
            </Button>

            <div style={{ marginTop: 14, textAlign: 'center', fontSize: 13, color: '#64748B' }}>
              Already have an account?{' '}
              <a onClick={() => navigate('/sales/login')} style={{ fontWeight: 700, color: '#6E56CF' }}>
                Sign In
              </a>
            </div>

            <div
              style={{
                marginTop: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                fontSize: 12,
                color: '#64748B',
                fontWeight: 600,
              }}
            >
              <ShieldCheck size={14} color="#10B981" />
              <span>Secure Bcrypt &amp; JWT Registration</span>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default SalesErpRegisterPage;
