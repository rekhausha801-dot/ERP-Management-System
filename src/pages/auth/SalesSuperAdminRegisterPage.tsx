import React, { useEffect, useState } from 'react';
import { Form, Input, Button, Checkbox, Typography, message, Result, Spin } from 'antd';
import { Lock, Mail, Phone, User, ShieldCheck, Building2, BarChart3, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../services/apiClient';

const { Title, Text } = Typography;

export const SalesSuperAdminRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(false);

  useEffect(() => {
    let mounted = true;
    apiClient
      .get('/auth/super-admin/status')
      .then((res) => {
        const exists = res.data?.data?.exists ?? res.data?.exists;
        if (mounted && exists) {
          navigate('/sales/login', { replace: true });
        }
      })
      .catch(() => {
        // Allow form if status check fails
      })
      .finally(() => {
        if (mounted) setChecking(false);
      });
    return () => {
      mounted = false;
    };
  }, [navigate]);

  const handleRegister = async (values: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => {
    setLoading(true);
    try {
      await apiClient.post('/auth/super-admin/register', {
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        password: values.password,
      });
      setCreated(true);
      message.success('Super Admin account created successfully.');
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || 'Unable to create Super Admin account.';
      message.error(Array.isArray(errMsg) ? errMsg[0] : errMsg);
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1F5F9' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: '#F8FAFC' }}>
      {/* Left Panel: Deep Navy Branding */}
      <div
        style={{
          flex: 1.05,
          background: 'linear-gradient(135deg, #0B1437 0%, #111C44 55%, #1E3A8A 100%)',
          color: '#FFFFFF',
          padding: '48px 56px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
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
          Universal Multi-Tenant Sales &amp; Service ERP &bull; Initial Control Center Setup
        </div>
      </div>

      {/* Right Panel: Clean White Registration Card */}
      <div
        style={{
          flex: 1,
          height: '100vh',
          overflowY: 'auto',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          padding: '32px 24px',
          backgroundColor: '#F1F5F9',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 460,
            backgroundColor: '#FFFFFF',
            borderRadius: 20,
            padding: '34px 34px',
            boxShadow: '0 20px 45px rgba(15, 23, 42, 0.08)',
            border: '1px solid #E2E8F0',
          }}
        >
          {created ? (
            <Result
              status="success"
              title="Super Admin account created successfully."
              subTitle="Your initial control center account is ready. Please sign in to continue."
              extra={[
                <Button
                  key="login"
                  type="primary"
                  size="large"
                  onClick={() => navigate('/sales/login', { replace: true })}
                  style={{
                    height: 44,
                    borderRadius: 10,
                    background: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%)',
                    border: 'none',
                    fontWeight: 700,
                  }}
                >
                  Continue to Login
                </Button>,
              ]}
            />
          ) : (
            <>
              <div style={{ marginBottom: 22 }}>
                <Title level={2} style={{ margin: 0, color: '#0F172A', fontWeight: 800 }}>
                  Create Super Admin Account
                </Title>
                <Text style={{ color: '#64748B', fontSize: 14 }}>
                  Set up your secure control center for Universal ERP.
                </Text>
              </div>

              <Form form={form} layout="vertical" onFinish={handleRegister}>
                <Form.Item
                  label={<span style={{ fontWeight: 700, color: '#1E293B' }}>Full Name</span>}
                  name="fullName"
                  rules={[{ required: true, message: 'Please enter your full name' }]}
                >
                  <Input size="large" prefix={<User size={16} color="#64748B" />} placeholder="e.g. Janani" style={{ borderRadius: 10 }} />
                </Form.Item>

                <Form.Item
                  label={<span style={{ fontWeight: 700, color: '#1E293B' }}>Email Address</span>}
                  name="email"
                  rules={[
                    { required: true, message: 'Please enter your email address' },
                    { type: 'email', message: 'Please enter a valid email address' },
                  ]}
                >
                  <Input size="large" prefix={<Mail size={16} color="#64748B" />} placeholder="superadmin@company.com" style={{ borderRadius: 10 }} />
                </Form.Item>

                <Form.Item
                  label={<span style={{ fontWeight: 700, color: '#1E293B' }}>Mobile Number</span>}
                  name="phone"
                  rules={[
                    { required: true, message: 'Please enter your mobile number' },
                    { pattern: /^[0-9+\-\s]{8,15}$/, message: 'Please enter a valid mobile number' },
                  ]}
                >
                  <Input size="large" prefix={<Phone size={16} color="#64748B" />} placeholder="+91 98400 00000" style={{ borderRadius: 10 }} />
                </Form.Item>

                <Form.Item
                  label={<span style={{ fontWeight: 700, color: '#1E293B' }}>Password</span>}
                  name="password"
                  rules={[
                    { required: true, message: 'Please enter a strong password' },
                    { min: 8, message: 'Password must be at least 8 characters' },
                  ]}
                >
                  <Input.Password size="large" prefix={<Lock size={16} color="#64748B" />} placeholder="Minimum 8 characters" style={{ borderRadius: 10 }} />
                </Form.Item>

                <Form.Item
                  label={<span style={{ fontWeight: 700, color: '#1E293B' }}>Confirm Password</span>}
                  name="confirmPassword"
                  dependencies={['password']}
                  rules={[
                    { required: true, message: 'Please confirm your password' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        const pwd = String(getFieldValue('password') ?? '').trim();
                        const confirm = String(value ?? '').trim();
                        if (!confirm || pwd === confirm) {
                          return Promise.resolve();
                        }
                        return Promise.reject(new Error('Passwords do not match'));
                      },
                    }),
                  ]}
                >
                  <Input.Password size="large" prefix={<Lock size={16} color="#64748B" />} placeholder="Re-enter password" style={{ borderRadius: 10 }} />
                </Form.Item>

                <Form.Item
                  name="terms"
                  valuePropName="checked"
                  rules={[
                    {
                      validator: (_, value) =>
                        value ? Promise.resolve() : Promise.reject(new Error('Please accept the Terms and Conditions')),
                    },
                  ]}
                >
                  <Checkbox style={{ fontWeight: 600, color: '#475569' }}>
                    I agree to the Terms and Conditions
                  </Checkbox>
                </Form.Item>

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
                  Create Super Admin Account
                </Button>
              </Form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
