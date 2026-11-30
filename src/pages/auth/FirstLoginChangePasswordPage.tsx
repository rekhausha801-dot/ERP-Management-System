import React, { useState } from 'react';
import { Card, Form, Input, Button, Typography, message, Alert } from 'antd';
import { Lock, ShieldAlert, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

const { Title, Text, Paragraph } = Typography;

export const FirstLoginChangePasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const onFinish = async (values: { currentPassword: string; newPassword: string }) => {
    setLoading(true);
    try {
      await authService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      // Update stored user mustChangePassword status in localStorage
      const stored = localStorage.getItem('universal_erp_user_v2');
      if (stored) {
        const parsed = JSON.parse(stored);
        parsed.mustChangePassword = false;
        localStorage.setItem('universal_erp_user_v2', JSON.stringify(parsed));
      }

      setSuccess(true);
      message.success('Password set successfully! Redirecting to dashboard...');
      setTimeout(() => {
        navigate('/app/dashboard');
      }, 1200);
    } catch (err: any) {
      message.error(err.response?.data?.message || err.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F8F9FE',
        fontFamily: "'Inter', sans-serif",
        padding: 20,
      }}
    >
      <div style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div
            style={{
              width: 58,
              height: 58,
              margin: '0 auto 14px',
              borderRadius: 16,
              background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 6px 16px rgba(76, 29, 149, 0.25)',
            }}
          >
            <ShieldAlert size={30} />
          </div>
          <Title level={3} style={{ margin: 0, color: '#1E1B4B', fontWeight: 800 }}>
            Mandatory Password Setup
          </Title>
          <Text style={{ color: '#64748B', fontSize: 14 }}>
            Welcome, <strong>{user?.name || 'Employee'}</strong>! For security reasons, you must change your temporary password before accessing the ERP.
          </Text>
        </div>

        <Card
          variant="outlined"
          style={{
            borderRadius: 16,
            boxShadow: '0 10px 30px rgba(76, 29, 149, 0.08)',
            borderColor: '#EDE9FE',
          }}
          styles={{ body: { padding: '32px 36px' } }}
        >
          {success ? (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <CheckCircle2 size={52} color="#16A34A" style={{ margin: '0 auto 16px' }} />
              <Title level={4} style={{ color: '#1E1B4B', margin: 0, fontWeight: 800 }}>
                Password Updated Successfully
              </Title>
              <Paragraph style={{ color: '#64748B', marginTop: 8, fontSize: 14 }}>
                Your account is now fully secured with your new password. Entering your workspace...
              </Paragraph>
              <Button
                type="primary"
                onClick={() => navigate('/app/dashboard')}
                style={{
                  background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
                  borderColor: '#4C1D95',
                  height: 44,
                  fontWeight: 700,
                  borderRadius: 8,
                  marginTop: 12,
                }}
                icon={<ArrowRight size={16} />}
              >
                Proceed to Dashboard
              </Button>
            </div>
          ) : (
            <div>
              <Alert
                type="info"
                showIcon
                message="Temporary Credentials Active"
                description="Please enter the temporary password you received via email, then choose a strong new password."
                style={{ marginBottom: 22, borderRadius: 10 }}
              />

              <Form layout="vertical" onFinish={onFinish}>
                <Form.Item
                  label={<span style={{ fontWeight: 700, color: '#334155' }}>Current Temporary Password</span>}
                  name="currentPassword"
                  rules={[{ required: true, message: 'Please enter your current temporary password' }]}
                >
                  <Input.Password
                    size="large"
                    prefix={<Lock size={16} color="#94A3B8" style={{ marginRight: 6 }} />}
                    placeholder="Enter temporary password"
                  />
                </Form.Item>

                <Form.Item
                  label={<span style={{ fontWeight: 700, color: '#334155' }}>New Password</span>}
                  name="newPassword"
                  rules={[
                    { required: true, message: 'Please enter a new password' },
                    { min: 8, message: 'Password must be at least 8 characters long' },
                  ]}
                >
                  <Input.Password
                    size="large"
                    prefix={<Lock size={16} color="#94A3B8" style={{ marginRight: 6 }} />}
                    placeholder="Enter at least 8 characters"
                  />
                </Form.Item>

                <Form.Item
                  label={<span style={{ fontWeight: 700, color: '#334155' }}>Confirm New Password</span>}
                  name="confirmPassword"
                  dependencies={['newPassword']}
                  rules={[
                    { required: true, message: 'Please confirm your new password' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue('newPassword') === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(new Error('Passwords do not match!'));
                      },
                    }),
                  ]}
                >
                  <Input.Password
                    size="large"
                    prefix={<Lock size={16} color="#94A3B8" style={{ marginRight: 6 }} />}
                    placeholder="Re-enter new password"
                  />
                </Form.Item>

                <Form.Item style={{ marginTop: 26, marginBottom: 0 }}>
                  <Button
                    type="primary"
                    htmlType="submit"
                    size="large"
                    loading={loading}
                    block
                    style={{
                      background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
                      borderColor: '#4C1D95',
                      height: 46,
                      fontWeight: 800,
                      borderRadius: 10,
                      fontSize: 15,
                      boxShadow: '0 4px 14px rgba(76, 29, 149, 0.25)',
                    }}
                  >
                    Set New Password & Continue
                  </Button>
                </Form.Item>
              </Form>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
