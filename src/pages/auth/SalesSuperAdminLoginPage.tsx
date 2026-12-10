import React, { useEffect, useState } from 'react';
import { Form, Input, Button, Checkbox, Typography, Select, message } from 'antd';
import { Lock, Mail, ShieldCheck, Building2, BarChart3, CheckCircle2 } from 'lucide-react';
import { useNavigate, Navigate } from 'react-router-dom';
import apiClient from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';

const { Title, Text } = Typography;

export const SalesSuperAdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, login, selectCompany } = useAuth() as any;
  const [loading, setLoading] = useState(false);
  const [roleOptions, setRoleOptions] = useState<{ value: string; label: string }[]>([]);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    let mounted = true;
    setRolesLoading(true);
    const isSuperAdminRoute = window.location.pathname.includes('super-admin');
    const endpoint = isSuperAdminRoute ? '/auth/roles?role=SUPER_ADMIN' : '/auth/roles';
    apiClient
      .get(endpoint)
      .then((res) => {
        const list = res.data?.data || res.data;
        if (mounted && Array.isArray(list)) {
          if (isSuperAdminRoute && list.length === 0) {
            message.warning('No Super Admin account found. Please complete Super Admin registration.');
          }
          setRoleOptions(
            list.map((u: any) => {
              const displayRole = u.role === 'STORE_MANAGER' ? 'PURCHASE / INVENTORY' : u.role;
              return {
                value: `${u.role}|${u.email}`,
                label: `${displayRole} — ${u.name || u.fullName || u.email} (${u.email})`,
              };
            }),
          );
        }
      })
      .catch(() => {
        // Keep empty if backend unreachable
      })
      .finally(() => {
        if (mounted) setRolesLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (isAuthenticated && user) {
    const r = String(user.role || '').toUpperCase();
    if (r === 'SUPER_ADMIN') return <Navigate to="/super-admin/dashboard" replace />;
    if (r === 'SUPERVISOR') return <Navigate to="/app/sales/dashboard" replace />;
    return <Navigate to="/app/dashboard" replace />;
  }

  const handleLogin = async (values: { email: string; password: string; selectedRole?: string; remember?: boolean }) => {
    setLoading(true);
    try {
      const selectedRoleValue = values.selectedRole ? String(values.selectedRole).split('|')[0] : undefined;
      const res = await apiClient.post('/auth/login', {
        email: values.email.trim(),
        password: values.password,
        ...(selectedRoleValue ? { role: selectedRoleValue } : {}),
      });
      const payload = res.data?.data || res.data;
      const loggedUser = payload?.user;
      const accessToken = payload?.tokens?.accessToken || payload?.accessToken || payload?.token;

      if (!loggedUser || !accessToken) {
        message.error('Invalid email or password.');
        return;
      }

      if (values.selectedRole) {
        const expectedRole = String(values.selectedRole).split('|')[0];
        if (String(loggedUser.role || '').toUpperCase() !== expectedRole.toUpperCase()) {
          message.error('Unauthorized role.');
          return;
        }
      }

      localStorage.setItem('access_token', accessToken);
      localStorage.setItem('universal_erp_token', accessToken);
      if (payload?.tokens?.refreshToken) {
        localStorage.setItem('refresh_token', payload.tokens.refreshToken);
      }
      localStorage.setItem('erp_token', accessToken);
      localStorage.setItem('erp_user', JSON.stringify(loggedUser));

      const role = String(loggedUser.role || 'EMPLOYEE').toLowerCase();
      const compId = loggedUser.companyId || 'comp-pqr';
      if (selectCompany) selectCompany(compId);
      if (login) login(loggedUser.email || values.email.trim(), role, compId);

      if (values.remember) {
        localStorage.setItem('erp_remember_email', values.email.trim());
      } else {
        localStorage.removeItem('erp_remember_email');
      }

      message.success(`Welcome ${loggedUser.firstName || loggedUser.email}!`);
      const upperRole = String(loggedUser.role || '').toUpperCase();
      if (upperRole === 'SUPER_ADMIN') {
        navigate('/super-admin/dashboard', { replace: true });
      } else if (upperRole === 'SUPERVISOR') {
        navigate('/app/sales/dashboard', { replace: true });
      } else {
        navigate('/app/dashboard', { replace: true });
      }
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || 'Invalid credentials or server error.';
      message.error(Array.isArray(errMsg) ? errMsg[0] : errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexWrap: 'wrap', backgroundColor: '#F8FAFC' }}>
      {/* Left Panel: Deep Navy Branding */}
      <div
        style={{
          flex: '1 1 420px',
          minWidth: 300,
          background: 'linear-gradient(135deg, #0B1437 0%, #111C44 55%, #1E3A8A 100%)',
          color: '#FFFFFF',
          padding: 'clamp(28px, 5vw, 56px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 14px', borderRadius: 12, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)' }}>
            <ShieldCheck size={20} color="#60A5FA" />
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: '0.08em' }}>UNIVERSAL ERP</div>
              <div style={{ fontSize: 10, color: '#93C5FD', fontWeight: 700, letterSpacing: '0.1em' }}>SALES MANAGEMENT PLATFORM</div>
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 460 }}>
          <Title level={1} style={{ color: '#FFFFFF', fontSize: 38, fontWeight: 800, lineHeight: 1.15, marginBottom: 16 }}>
            One Platform. Complete Control.
          </Title>
          <Text style={{ color: '#CBD5E1', fontSize: 15, lineHeight: 1.6, display: 'block', marginBottom: 28 }}>
            Manage companies, users, packages and business operations from one powerful workspace.
          </Text>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { icon: <Building2 size={16} color="#60A5FA" />, text: 'Centralized Company Management' },
              { icon: <ShieldCheck size={16} color="#60A5FA" />, text: 'Secure Access Control' },
              { icon: <BarChart3 size={16} color="#60A5FA" />, text: 'Complete Sales ERP Administration' },
            ].map((item) => (
              <div
                key={item.text}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 14px',
                  borderRadius: 12,
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                {item.icon}
                <span style={{ fontSize: 13.5, fontWeight: 600, color: '#F1F5F9' }}>{item.text}</span>
                <CheckCircle2 size={14} color="#34D399" style={{ marginLeft: 'auto' }} />
              </div>
            ))}
          </div>
        </div>

        <div style={{ fontSize: 12, color: '#94A3B8' }}>
          Universal Multi-Tenant Sales &amp; Service ERP &bull; Enterprise Security
        </div>
      </div>

      {/* Right Panel: Clean White Login Card */}
      <div
        style={{
          flex: 1,
          height: '100vh',
          overflowY: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 24px',
          backgroundColor: '#F1F5F9',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 430,
            backgroundColor: '#FFFFFF',
            borderRadius: 20,
            padding: '38px 36px',
            boxShadow: '0 20px 45px rgba(15, 23, 42, 0.08)',
            border: '1px solid #E2E8F0',
          }}
        >
          <div style={{ marginBottom: 26 }}>
            <Title level={2} style={{ margin: 0, color: '#0F172A', fontWeight: 800 }}>
              Welcome Back
            </Title>
            <Text style={{ color: '#64748B', fontSize: 14 }}>
              Sign in to your Super Admin account.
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
              label={<span style={{ fontWeight: 700, color: '#1E293B' }}>Email</span>}
              name="email"
              rules={[
                { required: true, message: 'Please enter your Admin Email' },
                { type: 'email', message: 'Please enter a valid email address' },
              ]}
            >
              <Input
                size="large"
                prefix={<Mail size={16} color="#64748B" />}
                placeholder="superadmin@company.com"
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
                prefix={<Lock size={16} color="#64748B" />}
                placeholder="Enter your password"
                style={{ borderRadius: 10 }}
              />
            </Form.Item>

            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginBottom: 20 }}>
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox style={{ fontWeight: 600, color: '#475569' }}>Remember Me</Checkbox>
              </Form.Item>
            </div>

            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={loading}
              block
              style={{
                height: 46,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%)',
                border: 'none',
                fontWeight: 700,
                fontSize: 14.5,
                boxShadow: '0 8px 20px rgba(37, 99, 235, 0.25)',
              }}
            >
              Sign In
            </Button>

            <Form.Item
              label={<span style={{ fontWeight: 700, color: '#1E293B' }}>Select Role</span>}
              name="selectedRole"
              style={{ marginTop: 16, marginBottom: 4 }}
            >
              <Select
                size="large"
                loading={rolesLoading}
                placeholder="Choose a role to auto-fill email"
                allowClear
                onChange={(val) => {
                  if (val) {
                    const emailVal = String(val).split('|')[1];
                    form.setFieldsValue({ email: emailVal });
                  }
                }}
                options={roleOptions}
              />
            </Form.Item>
          </Form>

          <div style={{ textAlign: 'center', marginTop: 18 }}>
            <span style={{ fontSize: 13, color: '#64748B' }}>First-time setup? </span>
            <a
              onClick={() => navigate('/sales/register')}
              style={{ fontSize: 13, fontWeight: 700, color: '#1D4ED8', cursor: 'pointer' }}
            >
              Register Super Admin
            </a>
          </div>

          <div style={{ textAlign: 'center', marginTop: 14, paddingTop: 14, borderTop: '1px solid #F1F5F9', fontSize: 12, color: '#64748B', fontWeight: 600 }}>
            Restricted access &middot; Authorized Super Admin only
          </div>
        </div>
      </div>
    </div>
  );
};
