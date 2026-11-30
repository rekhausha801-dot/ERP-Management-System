import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, Typography, message } from 'antd';
import { Lock, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { authService } from '../../services/authService';

const { Title, Text, Paragraph } = Typography;

export const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const tokenParam = searchParams.get('token') || '';

  useEffect(() => {
    if (tokenParam) {
      form.setFieldsValue({ token: tokenParam });
    }
  }, [tokenParam, form]);

  const onFinish = async (values: { token: string; newPassword: string }) => {
    setLoading(true);
    try {
      const res = await authService.resetPassword(values.token.trim(), values.newPassword);
      setSuccess(true);
      message.success(res.message || 'Password updated successfully!');
    } catch (err: any) {
      message.error(err.response?.data?.message || err.message || 'Invalid or expired reset token');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: '100%', maxWidth: 440 }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div
          style={{
            width: 52,
            height: 52,
            margin: '0 auto 12px',
            borderRadius: 12,
            backgroundColor: '#51258C',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
          }}
        >
          <ShieldCheck size={28} />
        </div>
        <Title level={3} style={{ margin: 0, color: '#242033', fontWeight: 700 }}>
          Create New Password
        </Title>
        <Text style={{ color: '#77718A', fontSize: 14 }}>
          Choose a secure password of at least 8 characters
        </Text>
      </div>

      <Card
        variant="outlined"
        style={{
          borderRadius: 12,
          boxShadow: '0 4px 20px rgba(81, 37, 140, 0.06)',
          borderColor: '#E7E0F0',
        }}
        styles={{ body: { padding: '28px 32px' } }}
      >
        {success ? (
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <CheckCircle2 size={46} color="#16A36A" style={{ margin: '0 auto 16px' }} />
            <Title level={4} style={{ color: '#242033', margin: 0 }}>
              Password Updated
            </Title>
            <Paragraph style={{ color: '#77718A', marginTop: 8, fontSize: 14 }}>
              Your account password has been updated. You can sign in using your new credentials.
            </Paragraph>
            <Button
              type="primary"
              onClick={() => navigate('/login')}
              style={{ backgroundColor: '#51258C', borderColor: '#51258C', marginTop: 12 }}
              icon={<ArrowRight size={15} />}
            >
              Sign In
            </Button>
          </div>
        ) : (
          <Form form={form} layout="vertical" onFinish={onFinish}>
            <Form.Item name="token" hidden initialValue={tokenParam}>
              <Input type="hidden" />
            </Form.Item>

            {!tokenParam && (
              <Form.Item
                label="Reset Token"
                name="token"
                rules={[{ required: true, message: 'Please enter or paste your reset token' }]}
              >
                <Input size="large" placeholder="Enter token from reset link" />
              </Form.Item>
            )}

            <Form.Item
              label="New Password"
              name="newPassword"
              rules={[
                { required: true, message: 'Please enter a password' },
                { min: 8, message: 'Must be at least 8 characters long' },
              ]}
            >
              <Input.Password size="large" prefix={<Lock size={16} color="#9E98AD" style={{ marginRight: 6 }} />} placeholder="Enter new password" />
            </Form.Item>

            <Form.Item
              label="Confirm New Password"
              name="confirmPassword"
              dependencies={['newPassword']}
              rules={[
                { required: true, message: 'Please confirm password' },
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
              <Input.Password size="large" prefix={<Lock size={16} color="#9E98AD" style={{ marginRight: 6 }} />} placeholder="Re-enter password" />
            </Form.Item>

            <Form.Item style={{ marginTop: 24, marginBottom: 12 }}>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={loading}
                block
                style={{
                  backgroundColor: '#51258C',
                  borderColor: '#51258C',
                  height: 42,
                  fontWeight: 600,
                  borderRadius: 6,
                }}
              >
                Save New Password
              </Button>
            </Form.Item>
          </Form>
        )}

        {!success && (
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Link to="/login" style={{ color: '#7546B8', fontSize: 13, fontWeight: 600 }}>
              Cancel and return to login
            </Link>
          </div>
        )}
      </Card>
    </div>
  );
};
