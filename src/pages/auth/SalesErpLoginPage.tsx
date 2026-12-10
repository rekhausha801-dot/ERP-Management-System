import React, { useState } from 'react';
import { Form, Input, Button, Checkbox, Typography, App } from 'antd';
import { Lock, Mail, ShieldCheck, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';

const { Title, Text } = Typography;

export const SalesErpLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const { login, selectCompany } = useAuth() as any;
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const handleLogin = async (values: {
    email: string;
    password: string;
    remember?: boolean;
  }) => {
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/login', {
        email: values.email.trim(),
        password: values.password,
      });
      const payload = res.data?.data || res.data;
      const loggedUser = payload?.user;
      const accessToken = payload?.tokens?.accessToken || payload?.accessToken || payload?.token;

      if (!loggedUser || !accessToken) {
        message.error('Invalid email or password.');
        return;
      }

      const safeSetItem = (key: string, value: string) => {
        try {
          localStorage.setItem(key, value);
        } catch {
          const preserve = new Set([
            'access_token',
            'universal_erp_token',
            'refresh_token',
            'erp_remember_email',
          ]);
          Object.keys(localStorage).forEach((k) => {
            if (!preserve.has(k)) {
              localStorage.removeItem(k);
            }
          });
          localStorage.setItem(key, value);
        }
      };

      safeSetItem('access_token', accessToken);
      safeSetItem('universal_erp_token', accessToken);
      if (payload?.tokens?.refreshToken) {
        safeSetItem('refresh_token', payload.tokens.refreshToken);
      }

      const role = String(loggedUser.role || 'EMPLOYEE').toLowerCase();
      const compId = loggedUser.companyId || 'comp-pqr';
      if (selectCompany) selectCompany(compId);
      if (login) login(loggedUser.email || values.email.trim(), role, compId);

      if (values.remember) {
        safeSetItem('erp_remember_email', values.email.trim());
      } else {
        localStorage.removeItem('erp_remember_email');
      }

      message.success(`Welcome back, ${loggedUser.firstName || loggedUser.email}!`);
      const upperRole = String(loggedUser.role || '').toUpperCase();
      const roleRedirects: Record<string, string> = {
        SUPER_ADMIN: '/super-admin/dashboard',
        ADMIN: '/app/sales/dashboard',
        SALES_MANAGER: '/app/sales/dashboard',
        SALES_EXECUTIVE: '/app/sales/crm',
        PURCHASE_MANAGER: '/app/sales/purchases',
        PURCHASE_EXECUTIVE: '/app/sales/purchase-orders',
        INVENTORY_MANAGER: '/app/inventory/dashboard',
        STORE_KEEPER: '/app/inventory/stock-in-out',
        ACCOUNTANT: '/app/finance/dashboard',
        HR_MANAGER: '/app/hr/employees',
        HR_EXECUTIVE: '/app/hr/attendance',
        EMPLOYEE: '/app/employee/dashboard',
        // Legacy aliases
        SUPERVISOR: '/app/sales/dashboard',
        HR: '/app/hr/employees',
        STORE_MANAGER: '/app/inventory/dashboard',
      };
      navigate(roleRedirects[upperRole] || '/app/dashboard', { replace: true });
    } catch (err: any) {
      message.error(err?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexWrap: 'wrap',
        background: '#F7F6FA',
        fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
        overflowX: 'hidden',
      }}
    >
      {/* Left Section – Branding */}
      <div
        style={{
          flex: '1 1 420px',
          minWidth: 0,
          background:
            'radial-gradient(circle at 80% 20%, rgba(124, 102, 220, 0.28) 0%, transparent 55%), linear-gradient(145deg, #19153B 0%, #241D54 60%, #372982 100%)',
          color: '#FFFFFF',
          padding: 'clamp(28px, 5vw, 56px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 32,
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 16px',
              borderRadius: 12,
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: 'linear-gradient(135deg, #6E56CF 0%, #7C66DC 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Layers size={18} color="#FFFFFF" />
            </div>
            <span style={{ fontSize: 14, fontWeight: 800, letterSpacing: '0.06em' }}>
              UNIVERSAL MULTI-TENANT ERP
            </span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(28px, 3.4vw, 42px)',
              fontWeight: 800,
              lineHeight: 1.15,
              marginTop: 40,
              marginBottom: 14,
              color: '#FFFFFF',
            }}
          >
            Manage Your Business Smarter.
          </h1>
          <p style={{ color: '#CBD5E1', fontSize: 15, maxWidth: 440, lineHeight: 1.65, margin: 0 }}>
            One intelligent platform for Sales, Service, Inventory, Finance and Operations.
          </p>
        </div>

        <div style={{ fontSize: 12.5, color: '#94A3B8', fontWeight: 500 }}>
          Universal Multi-Tenant ERP • Enterprise Security
        </div>
      </div>

      {/* Right Section – Login Form */}
      <div
        style={{
          flex: '1 1 420px',
          minWidth: 0,
          background: '#F7F6FA',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'clamp(20px, 4vw, 48px)',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 420,
            background: '#FFFFFF',
            borderRadius: 20,
            padding: 'clamp(24px, 4vw, 36px)',
            border: '1px solid #EAE6F8',
            boxShadow: '0 20px 44px -12px rgba(25, 21, 59, 0.1)',
          }}
        >
          <div style={{ marginBottom: 24 }}>
            <Title level={2} style={{ margin: 0, fontWeight: 800, color: '#19153B', fontSize: 26 }}>
              Welcome Back
            </Title>
            <Text style={{ color: '#64748B', fontSize: 14 }}>
              Sign in to access your ERP workspace.
            </Text>
          </div>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleLogin}
            initialValues={{
              email: localStorage.getItem('erp_remember_email') || '',
              remember: Boolean(localStorage.getItem('erp_remember_email')),
            }}
          >
            <Form.Item
              label={<span style={{ fontWeight: 700, color: '#1E293B' }}>Email Address / Username</span>}
              name="email"
              rules={[{ required: true, message: 'Please enter your email or username' }]}
            >
              <Input
                size="large"
                prefix={<Mail size={16} color="#6E56CF" />}
                placeholder="name@company.com"
                style={{ borderRadius: 10 }}
              />
            </Form.Item>

            <Form.Item
              label={<span style={{ fontWeight: 700, color: '#1E293B' }}>Password</span>}
              name="password"
              rules={[{ required: true, message: 'Please enter your password' }]}
            >
              <Input.Password
                size="large"
                prefix={<Lock size={16} color="#6E56CF" />}
                placeholder="Enter your password"
                style={{ borderRadius: 10 }}
              />
            </Form.Item>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox style={{ fontWeight: 600, color: '#475569' }}>Remember Me</Checkbox>
              </Form.Item>
              <a
                onClick={() => navigate('/forgot-password')}
                style={{ fontSize: 13, fontWeight: 600, color: '#6E56CF' }}
              >
                Forgot Password?
              </a>
            </div>

            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={loading}
              block
              style={{
                height: 46,
                borderRadius: 12,
                fontWeight: 700,
                fontSize: 15,
                background: 'linear-gradient(135deg, #6E56CF 0%, #7C66DC 100%)',
                border: 'none',
                boxShadow: '0 8px 20px -4px rgba(110, 86, 207, 0.4)',
              }}
            >
              Sign In
            </Button>

            <div
              style={{
                marginTop: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                fontSize: 12,
                color: '#64748B',
                fontWeight: 600,
              }}
            >
              <ShieldCheck size={15} color="#10B981" />
              <span>Secure JWT Authentication</span>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default SalesErpLoginPage;
