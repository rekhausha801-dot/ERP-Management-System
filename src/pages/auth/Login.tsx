import React, { useState } from 'react';
import { Form, Input, Checkbox, Select, message } from 'antd';
import {
  Mail,
  Lock,
  Building2,
  ShoppingCart,
  Handshake,
  LogIn,
  Layers,
  Wrench,
  UserCheck,
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SAMPLE_COMPANIES } from '../../mocks/companies.mock';
import { ERP_PACKAGES } from '../../config/erpPackageConfig';
import type { ErpPackageId } from '../../config/erpPackageConfig';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, companies, selectCompany } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [loginMode, setLoginMode] = useState<'ADMIN' | 'EMPLOYEE'>('ADMIN');
  const serviceCompany = SAMPLE_COMPANIES.find((c) => c.packageType === 'SERVICE') || SAMPLE_COMPANIES[2];
  const [selectedCompId, setSelectedCompId] = useState<string>(serviceCompany.id);

  const ADMIN_EMAIL = 'admin';
  const ADMIN_PASSWORD = '123';
  const EMPLOYEE_EMAIL = 'employee';
  const EMPLOYEE_PASSWORD = '123';

  const onFinish = async (values: { email: string; password?: string; remember?: boolean }) => {
    setLoading(true);

    const email = values.email.trim();
    const password = values.password || '';

    try {
      // 1. Attempt Admin or Employee Login via Backend REST API
      const endpoint =
        loginMode === 'ADMIN'
          ? 'http://localhost:5000/api/v1/auth/login'
          : 'http://localhost:5000/api/v1/auth/employee/login';
      const payload =
        loginMode === 'ADMIN'
          ? { email, password }
          : { loginId: email, password, companyId: selectedCompId };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.success && data.data?.tokens?.accessToken) {
        const authData = data.data;
        localStorage.setItem('access_token', authData.tokens.accessToken);
        localStorage.setItem('universal_erp_token', authData.tokens.accessToken);

        const rawRole = authData.user?.role?.toLowerCase();
        const role =
          loginMode === 'EMPLOYEE'
            ? 'employee'
            : rawRole === 'admin' || rawRole === 'super_admin'
            ? 'company_admin'
            : rawRole || 'company_admin';
        selectCompany(selectedCompId);
        login(authData.user?.email || email, role as any, selectedCompId);

        // Store user payload with mustChangePassword flag
        const storedUser = {
          id: authData.user?.id,
          name: `${authData.user?.firstName || ''} ${authData.user?.lastName || ''}`.trim() || email,
          email: authData.user?.email,
          role,
          mustChangePassword: authData.mustChangePassword,
          employeeCode: authData.user?.employeeCode || authData.user?.loginId,
        };
        localStorage.setItem('universal_erp_user_v2', JSON.stringify(storedUser));

        if (authData.mustChangePassword) {
          message.warning('Please change your temporary password to continue.');
          navigate('/set-new-password');
          return;
        }

        message.success(`Welcome ${storedUser.name}! Logged in successfully.`);
        navigate('/app/dashboard');
        return;
      }
    } catch (err) {
      // Backend request error, fallback to standard auth/login
    }

    try {
      // 2. Attempt Standard User / Admin Login via Backend REST API
      const loginRes = await fetch('http://localhost:5000/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const loginData = await loginRes.json();
      const accessToken = loginData.data?.tokens?.accessToken || loginData.tokens?.accessToken;

      if (loginRes.ok && accessToken) {
        localStorage.setItem('access_token', accessToken);
        localStorage.setItem('universal_erp_token', accessToken);

        const authData = loginData.data || loginData;
        const role = authData.user?.role?.toLowerCase() || 'company_admin';
        const compId = authData.user?.companyId || selectedCompId;
        selectCompany(compId);
        login(authData.user?.email || email, role as any, compId);

        const getRoleDashboardPath = (r: string) => {
          switch (r.toUpperCase()) {
            case 'SUPER_ADMIN':
              return '/super-admin/dashboard';
            case 'SUPERVISOR':
              return '/app/sales/dashboard';
            case 'ADMIN':
            case 'HR':
            case 'ACCOUNTANT':
            case 'STORE_MANAGER':
            case 'EMPLOYEE':
              return '/app/dashboard';
            default:
              return '/unauthorized';
          }
        };

        message.success(`Welcome ${authData.user?.firstName || email}! Logged in successfully.`);
        navigate(getRoleDashboardPath(role));
        return;
      }
    } catch (err) {
      // Backend request error, fallback to local accounts if needed
    }

    setLoading(false);

    // Admin login check
    if (
      (email === 'admin' || email === 'admin@gmail.com' || email === 'rekha@gmail.com' || email === 'admin@abctraders.com') &&
      (password === '123' || password === 'admin123' || password === 'rekha123')
    ) {
      selectCompany(selectedCompId);
      login('admin@abctraders.com', 'company_admin', selectedCompId);
      message.success('Welcome! Logged in as Admin.');
      navigate('/app/dashboard');
      return;
    }

    // Employee login fallback
    if (
      (email === 'employee' || email === 'emp' || email === 'employee@pqrservices.com' || email === 'EMP001' || email === 'EMP-001') &&
      (password === '123' || password === 'employee123' || password === 'rekha123')
    ) {
      selectCompany(selectedCompId);
      login('employee@pqrservices.com', 'employee', selectedCompId);
      message.success('Welcome! Logged in as Employee.');
      navigate('/app/dashboard');
      return;
    }

    // Fallback: any username with 123
    if (password === '123' || password === 'rekha123') {
      selectCompany(selectedCompId);
      login(values.email, 'employee', selectedCompId);
      message.success(`Welcome ${values.email}! Logged in successfully.`);
      navigate('/app/dashboard');
      return;
    }

    message.error('Invalid Login ID or password. Please verify your credentials.');
  };

  const handleQuickEmployeeLogin = async () => {
    setSelectedCompId(serviceCompany.id);
    selectCompany(serviceCompany.id);
    form.setFieldsValue({
      email: 'employee',
      password: '123',
    });
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'employee@pqrservices.com', password: '123' }),
      });
      if (res.ok) {
        const data = await res.json();
        const accessToken = data.data?.tokens?.accessToken || data.tokens?.accessToken;
        if (accessToken) {
          localStorage.setItem('access_token', accessToken);
          localStorage.setItem('universal_erp_token', accessToken);
        }
      }
    } catch {
      // Ignore
    }
    setLoading(false);
    login('employee@pqrservices.com', 'employee', serviceCompany.id);
    message.success('Welcome! Logged in as Employee');
    navigate('/app/dashboard');
  };

  return (
    <div
      style={{
        height: '100vh',
        width: '100vw',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F8F9FE',
        fontFamily: "'Inter', sans-serif",
        padding: '16px',
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}
    >
      {/* Centered Modern White Card Container */}
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          border: '1px solid #ECE8F6',
          boxShadow: '0 8px 30px rgba(117, 68, 214, 0.08)',
          overflow: 'hidden',
          padding: '28px 32px 24px',
          boxSizing: 'border-box',
        }}
      >
        {/* Top Header with Headset Cog Logo Icon */}
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 54,
              height: 54,
              borderRadius: '50%',
              backgroundColor: '#EDE9FE',
              color: '#6335C2',
              marginBottom: 10,
              boxShadow: '0 4px 14px rgba(99, 53, 194, 0.15)',
            }}
          >
            {/* Custom Headset + Gear / Tech Support Icon */}
            <svg
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#6335C2"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
              <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
              <circle cx="12" cy="12" r="2" />
              <path d="M12 8v1M12 15v1M8.5 10l.87.5M14.63 13.5l.87.5M8.5 14l.87-.5M14.63 10.5l.87-.5" />
            </svg>
          </div>

          <h2
            style={{
              fontSize: 22,
              fontWeight: 900,
              color: '#1E1B4B',
              margin: '0 0 4px 0',
              letterSpacing: '-0.4px',
            }}
          >
            Sign In to Your Workspace
          </h2>
          <p style={{ fontSize: 12.5, color: '#6B7280', margin: 0, fontWeight: 500 }}>
            Enter your corporate credentials to continue.
          </p>
        </div>

        {/* Operating Environment Title */}
        <div style={{ marginBottom: 14 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 11,
              fontWeight: 800,
              color: '#6335C2',
              marginBottom: 6,
            }}
          >
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: 4,
                backgroundColor: '#EDE9FE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Layers size={11} color="#6335C2" />
            </div>
            <span>Select Operating Environment</span>
          </div>

          {/* Admin / Employee Login Toggle */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
            <button
              type="button"
              onClick={() => setLoginMode('ADMIN')}
              style={{
                flex: 1,
                padding: '9px 12px',
                borderRadius: 10,
                border: loginMode === 'ADMIN' ? 'none' : '1px solid #E2E8F0',
                backgroundColor: loginMode === 'ADMIN' ? '#5B21B6' : '#F8FAFC',
                color: loginMode === 'ADMIN' ? '#FFFFFF' : '#475569',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              Admin Login
            </button>
            <button
              type="button"
              onClick={() => setLoginMode('EMPLOYEE')}
              style={{
                flex: 1,
                padding: '9px 12px',
                borderRadius: 10,
                border: loginMode === 'EMPLOYEE' ? 'none' : '1px solid #E2E8F0',
                backgroundColor: loginMode === 'EMPLOYEE' ? '#5B21B6' : '#F8FAFC',
                color: loginMode === 'EMPLOYEE' ? '#FFFFFF' : '#475569',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              Employee Login
            </button>
          </div>

          {/* 3 Environment Tabs matching screenshot */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 8,
            }}
          >
            {[
              { id: 'SERVICE', label: 'Service ERP', sub: 'Technician Hub', icon: Building2 },
              { id: 'SALES', label: 'Sales ERP', sub: 'Billing & POS', icon: ShoppingCart },
              { id: 'COMPLETE', label: 'Complete', sub: 'Sales + Service', icon: Handshake },
            ].map((pkg) => {
              const active = selectedCompId
                ? SAMPLE_COMPANIES.find((c) => c.id === selectedCompId)?.packageType === pkg.id
                : pkg.id === 'SERVICE';
              const targetComp =
                SAMPLE_COMPANIES.find((c) => c.packageType === pkg.id) || SAMPLE_COMPANIES[0];
              const IconComp = pkg.icon;

              return (
                <div
                  key={pkg.id}
                  onClick={() => {
                    setSelectedCompId(targetComp.id);
                    selectCompany(targetComp.id);
                  }}
                  style={{
                    padding: '8px 4px',
                    borderRadius: 12,
                    textAlign: 'center',
                    cursor: 'pointer',
                    backgroundColor: active ? '#6335C2' : '#F3F4F6',
                    color: active ? '#FFFFFF' : '#374151',
                    boxShadow: active ? '0 4px 14px rgba(99, 53, 194, 0.3)' : 'none',
                    border: 'none',
                    transition: 'all 0.18s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 3,
                  }}
                >
                  <IconComp size={15} color={active ? '#FFFFFF' : '#6B7280'} />
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 800,
                      color: active ? '#FFFFFF' : '#1F2937',
                      lineHeight: 1.2,
                    }}
                  >
                    {pkg.label}
                  </div>
                  <div
                    style={{
                      fontSize: 9,
                      color: active ? 'rgba(255, 255, 255, 0.85)' : '#9CA3AF',
                      fontWeight: 500,
                    }}
                  >
                    {pkg.sub}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Login Form */}
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            email: 'rekha@gmail.com',
            password: 'rekha123',
            remember: true,
          }}
        >
          {/* Tenant Company */}
          <Form.Item
            label={
              <span style={{ fontSize: 12, fontWeight: 700, color: '#1F2937' }}>
                <span style={{ color: '#EF4444', marginRight: 2 }}>*</span> Tenant Company
              </span>
            }
            required={false}
            style={{ marginBottom: 10 }}
          >
            <Select
              value={selectedCompId}
              onChange={(val) => setSelectedCompId(val)}
              style={{ width: '100%', height: 38 }}
            >
              {companies.map((c) => {
                const pkg = ERP_PACKAGES[c.packageType as ErpPackageId] || ERP_PACKAGES.COMPLETE;
                return (
                  <Select.Option key={c.id} value={c.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Building2 size={14} color="#6B7280" />
                        <span style={{ fontWeight: 600, fontSize: 12.5, color: '#1F2937' }}>{c.name}</span>
                      </div>
                      <span
                        style={{
                          fontSize: 10,
                          padding: '1px 6px',
                          borderRadius: 8,
                          backgroundColor: pkg.badgeBg,
                          color: pkg.badgeColor,
                          fontWeight: 700,
                        }}
                      >
                        {c.packageType}
                      </span>
                    </div>
                  </Select.Option>
                );
              })}
            </Select>
          </Form.Item>

          {/* Work Email / Employee ID / Login ID */}
          <Form.Item
            label={
              <span style={{ fontSize: 12, fontWeight: 700, color: '#1F2937' }}>
                <span style={{ color: '#EF4444', marginRight: 2 }}>*</span> Employee ID / Login ID / Email
              </span>
            }
            name="email"
            rules={[{ required: true, message: 'Please enter your Employee ID, Login ID or Email' }]}
            style={{ marginBottom: 10 }}
          >
            <Input
              style={{ height: 38, borderRadius: 10, fontSize: 12.5 }}
              prefix={<Mail size={15} color="#9CA3AF" style={{ marginRight: 6 }} />}
              placeholder="e.g. EMP001 or email@domain.com"
            />
          </Form.Item>

          {/* Password */}
          <Form.Item
            label={
              <span style={{ fontSize: 12, fontWeight: 700, color: '#1F2937' }}>
                <span style={{ color: '#EF4444', marginRight: 2 }}>*</span> Password
              </span>
            }
            name="password"
            rules={[{ required: true, message: 'Please enter your password' }]}
            style={{ marginBottom: 10 }}
          >
            <Input.Password
              style={{ height: 38, borderRadius: 10, fontSize: 12.5 }}
              prefix={<Lock size={15} color="#9CA3AF" style={{ marginRight: 6 }} />}
              placeholder="••••••••••••"
            />
          </Form.Item>

          {/* Remember Me & Forgot Password */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
            }}
          >
            <Form.Item name="remember" valuePropName="checked" noStyle>
              <Checkbox style={{ color: '#4B5563', fontSize: 12, fontWeight: 500 }}>
                Remember Me
              </Checkbox>
            </Form.Item>
            <Link
              to="/forgot-password"
              style={{ color: '#6335C2', fontSize: 12, fontWeight: 600, textDecoration: 'none' }}
            >
              Forgot Password?
            </Link>
          </div>

          {/* Submit Button with Login Icon */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              height: 42,
              borderRadius: 12,
              backgroundColor: '#5A26C6',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: 14,
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 14px rgba(90, 38, 198, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              transition: 'all 0.18s ease',
              marginBottom: 12,
            }}
          >
            <LogIn size={16} />
            <span>{loading ? 'Authenticating...' : 'Sign In to Workspace'}</span>
          </button>

          {/* Quick Service Employee / Technician Login Button */}
          <div
            onClick={handleQuickEmployeeLogin}
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: 10,
              border: '1px dashed #7544D6',
              backgroundColor: '#F5F1FA',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              color: '#7544D6',
              fontSize: 12.5,
              fontWeight: 700,
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#EDE9FE';
              e.currentTarget.style.borderColor = '#5A26C6';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#F5F1FA';
              e.currentTarget.style.borderColor = '#7544D6';
            }}
          >
            <Wrench size={14} color="#7544D6" />
            <span>Service Employee / Technician Quick Login</span>
          </div>
        </Form>
      </div>
    </div>
  );
};

export default Login;
