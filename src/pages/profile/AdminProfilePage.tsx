import React, { useState } from 'react';
import { Button, Modal, Form, Input, Select, DatePicker, message } from 'antd';
import {
  Edit3,
  Lock,
} from 'lucide-react';
import dayjs from 'dayjs';

interface AdminProfileData {
  name: string;
  designation: string;
  status: string;
  roleBadge: string;
  employeeId: string;
  email: string;
  phone: string;
  gender: string;
  dob: string;
  address: string;
  department: string;
  company: string;
  joiningDate: string;
  role: string;
}

const INITIAL_PROFILE: AdminProfileData = {
  name: 'Janani',
  designation: 'Company Administrator',
  status: 'Active Account',
  roleBadge: 'Admin',
  employeeId: 'ADM-001',
  email: 'admin@company.com',
  phone: '+91 98765 43210',
  gender: 'Female',
  dob: '15/08/1995',
  address: 'No 45, Tech Park Corridor, Chennai - 600096',
  department: 'Administration',
  company: 'PQR Solutions & Services',
  joiningDate: '01/04/2022',
  role: 'Company Admin',
};

export const AdminProfilePage: React.FC = () => {
  const [profile, setProfile] = useState<AdminProfileData>(INITIAL_PROFILE);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [pwdForm] = Form.useForm();

  const handleOpenEdit = () => {
    form.setFieldsValue({
      name: profile.name,
      phone: profile.phone,
      gender: profile.gender,
      address: profile.address,
      dob: profile.dob !== 'DD/MM/YYYY' ? dayjs(profile.dob, 'DD/MM/YYYY') : null,
    });
    setIsEditModalOpen(true);
  };

  const handleSaveProfile = (values: any) => {
    setProfile((prev) => ({
      ...prev,
      name: values.name,
      phone: values.phone,
      gender: values.gender,
      address: values.address,
      dob: values.dob ? values.dob.format('DD/MM/YYYY') : prev.dob,
    }));
    message.success('Admin Profile updated successfully!');
    setIsEditModalOpen(false);
  };

  const handlePasswordChange = () => {
    message.success('Password updated successfully!');
    setIsPasswordModalOpen(false);
    pwdForm.resetFields();
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '12px 16px',
        backgroundColor: '#FFFFFF',
        minHeight: '100vh',
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* 1. Profile Card Container - Reduced & Compact Size */}
      <div
        style={{
          width: '100%',
          maxWidth: 680,
          borderRadius: 14,
          border: '1px solid #EEF0F4',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)',
          backgroundColor: '#FFFFFF',
          overflow: 'hidden',
        }}
      >
        {/* Top Header Row with Avatar, Name, Role, Badge & Action Buttons */}
        <div
          style={{
            padding: '12px 16px',
            borderBottom: '1px solid #EEF0F4',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Purple Circle Avatar with 'J' */}
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                backgroundColor: '#6C2BD9',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18,
                fontWeight: 900,
                boxShadow: '0 2px 8px rgba(108, 43, 217, 0.25)',
                flexShrink: 0,
              }}
            >
              {profile.name.charAt(0) || 'J'}
            </div>

            {/* Profile Info */}
            <div>
              <h1
                style={{
                  fontSize: 16,
                  fontWeight: 800,
                  color: '#0F172A',
                  margin: 0,
                  letterSpacing: '-0.2px',
                }}
              >
                {profile.name}
              </h1>
              <p
                style={{
                  fontSize: 11.5,
                  color: '#64748B',
                  margin: '1px 0 3px 0',
                  fontWeight: 600,
                }}
              >
                {profile.designation}
              </p>
              <span
                style={{
                  display: 'inline-block',
                  padding: '1px 8px',
                  borderRadius: 10,
                  fontSize: 10.5,
                  fontWeight: 700,
                  backgroundColor: '#DCFCE7',
                  color: '#15803D',
                }}
              >
                {profile.status}
              </span>
            </div>
          </div>

          {/* Right Action Section */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                padding: '2px 10px',
                borderRadius: 10,
                fontSize: 11,
                fontWeight: 800,
                backgroundColor: '#E0F2FE',
                color: '#0284C7',
              }}
            >
              {profile.roleBadge}
            </span>

            <Button
              type="default"
              icon={<Edit3 size={12} />}
              onClick={handleOpenEdit}
              style={{
                borderRadius: 7,
                fontWeight: 700,
                fontSize: 11.5,
                height: 29,
                padding: '0 10px',
                borderColor: '#CBD5E1',
              }}
            >
              Edit Profile
            </Button>

            <Button
              type="default"
              icon={<Lock size={12} />}
              onClick={() => setIsPasswordModalOpen(true)}
              style={{
                borderRadius: 7,
                fontWeight: 700,
                fontSize: 11.5,
                height: 29,
                padding: '0 10px',
                borderColor: '#CBD5E1',
              }}
            >
              Change Password
            </Button>
          </div>
        </div>

        {/* 2. Personal Information Section */}
        <div style={{ padding: '12px 16px' }}>
          <h2
            style={{
              fontSize: 13.5,
              fontWeight: 800,
              color: '#0F172A',
              margin: '0 0 8px 0',
            }}
          >
            Personal Information
          </h2>

          <div style={{ width: '100%', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <th
                    style={{
                      padding: '6px 10px',
                      fontSize: 11.5,
                      fontWeight: 800,
                      color: '#0F172A',
                      width: '32%',
                    }}
                  >
                    Field
                  </th>
                  <th
                    style={{
                      padding: '6px 10px',
                      fontSize: 11.5,
                      fontWeight: 800,
                      color: '#0F172A',
                      width: '68%',
                    }}
                  >
                    Details
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #F8FAFC' }}>
                  <td style={{ padding: '6px 10px', color: '#334155', fontSize: 12, fontWeight: 600 }}>
                    Full Name
                  </td>
                  <td style={{ padding: '6px 10px', color: '#0F172A', fontSize: 12, fontWeight: 600 }}>
                    {profile.name}
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid #F8FAFC' }}>
                  <td style={{ padding: '6px 10px', color: '#334155', fontSize: 12, fontWeight: 600 }}>
                    Employee ID
                  </td>
                  <td style={{ padding: '6px 10px', color: '#0F172A', fontSize: 12, fontWeight: 600 }}>
                    {profile.employeeId}
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid #F8FAFC' }}>
                  <td style={{ padding: '6px 10px', color: '#334155', fontSize: 12, fontWeight: 600 }}>
                    Email
                  </td>
                  <td style={{ padding: '6px 10px', color: '#0F172A', fontSize: 12, fontWeight: 600 }}>
                    {profile.email}
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid #F8FAFC' }}>
                  <td style={{ padding: '6px 10px', color: '#334155', fontSize: 12, fontWeight: 600 }}>
                    Phone Number
                  </td>
                  <td style={{ padding: '6px 10px', color: '#0F172A', fontSize: 12, fontWeight: 600 }}>
                    {profile.phone}
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid #F8FAFC' }}>
                  <td style={{ padding: '6px 10px', color: '#334155', fontSize: 12, fontWeight: 600 }}>
                    Gender
                  </td>
                  <td style={{ padding: '6px 10px', color: '#0F172A', fontSize: 12, fontWeight: 600 }}>
                    {profile.gender}
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid #F8FAFC' }}>
                  <td style={{ padding: '6px 10px', color: '#334155', fontSize: 12, fontWeight: 600 }}>
                    Date of Birth
                  </td>
                  <td style={{ padding: '6px 10px', color: '#0F172A', fontSize: 12, fontWeight: 600 }}>
                    {profile.dob}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '6px 10px', color: '#334155', fontSize: 12, fontWeight: 600 }}>
                    Address
                  </td>
                  <td style={{ padding: '6px 10px', color: '#0F172A', fontSize: 12, fontWeight: 600 }}>
                    {profile.address}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 3. Employment Information Section */}
        <div style={{ padding: '2px 16px 16px 16px' }}>
          <h2
            style={{
              fontSize: 13.5,
              fontWeight: 800,
              color: '#0F172A',
              margin: '0 0 8px 0',
            }}
          >
            Employment Information
          </h2>

          <div style={{ width: '100%', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <th
                    style={{
                      padding: '6px 10px',
                      fontSize: 11.5,
                      fontWeight: 800,
                      color: '#0F172A',
                      width: '32%',
                    }}
                  >
                    Field
                  </th>
                  <th
                    style={{
                      padding: '6px 10px',
                      fontSize: 11.5,
                      fontWeight: 800,
                      color: '#0F172A',
                      width: '68%',
                    }}
                  >
                    Details
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #F8FAFC' }}>
                  <td style={{ padding: '6px 10px', color: '#334155', fontSize: 12, fontWeight: 600 }}>
                    Designation
                  </td>
                  <td style={{ padding: '6px 10px', color: '#0F172A', fontSize: 12, fontWeight: 600 }}>
                    {profile.designation}
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid #F8FAFC' }}>
                  <td style={{ padding: '6px 10px', color: '#334155', fontSize: 12, fontWeight: 600 }}>
                    Department
                  </td>
                  <td style={{ padding: '6px 10px', color: '#0F172A', fontSize: 12, fontWeight: 600 }}>
                    {profile.department}
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid #F8FAFC' }}>
                  <td style={{ padding: '6px 10px', color: '#334155', fontSize: 12, fontWeight: 600 }}>
                    Company
                  </td>
                  <td style={{ padding: '6px 10px', color: '#0F172A', fontSize: 12, fontWeight: 600 }}>
                    {profile.company}
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid #F8FAFC' }}>
                  <td style={{ padding: '6px 10px', color: '#334155', fontSize: 12, fontWeight: 600 }}>
                    Joining Date
                  </td>
                  <td style={{ padding: '6px 10px', color: '#0F172A', fontSize: 12, fontWeight: 600 }}>
                    {profile.joiningDate}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '6px 10px', color: '#334155', fontSize: 12, fontWeight: 600 }}>
                    Role
                  </td>
                  <td style={{ padding: '6px 10px', color: '#0F172A', fontSize: 12, fontWeight: 600 }}>
                    {profile.role}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        title={
          <div style={{ fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
            Edit Admin Profile
          </div>
        }
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        footer={null}
        destroyOnHidden
        width={460}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveProfile}
          style={{ marginTop: 12 }}
        >
          <Form.Item name="name" label="Full Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item name="phone" label="Phone Number" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Form.Item name="gender" label="Gender">
              <Select>
                <Select.Option value="Female">Female</Select.Option>
                <Select.Option value="Male">Male</Select.Option>
                <Select.Option value="Other">Other</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item name="dob" label="Date of Birth">
              <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
            </Form.Item>
          </div>

          <Form.Item name="address" label="Address">
            <Input.TextArea rows={2} />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
            <Button onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#6C2BD9', borderColor: '#6C2BD9' }}>
              Save Changes
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        title={
          <div style={{ fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
            Change Password
          </div>
        }
        open={isPasswordModalOpen}
        onCancel={() => setIsPasswordModalOpen(false)}
        footer={null}
        destroyOnHidden
        width={420}
      >
        <Form
          form={pwdForm}
          layout="vertical"
          onFinish={handlePasswordChange}
          style={{ marginTop: 12 }}
        >
          <Form.Item
            name="currentPassword"
            label="Current Password"
            rules={[{ required: true, message: 'Please enter current password' }]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item
            name="newPassword"
            label="New Password"
            rules={[{ required: true, message: 'Please enter new password' }, { min: 6, message: 'Minimum 6 characters' }]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="Confirm New Password"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: 'Please confirm new password' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Passwords do not match'));
                },
              }),
            ]}
          >
            <Input.Password />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
            <Button onClick={() => setIsPasswordModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#6C2BD9', borderColor: '#6C2BD9' }}>
              Update Password
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminProfilePage;
