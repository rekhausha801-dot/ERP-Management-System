import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, XCircle, Plus, AlertTriangle } from 'lucide-react';
import { Button, Modal, Form, Input, Select, DatePicker, message } from 'antd';

interface ServiceLeaveRecord {
  id: string;
  technicianName: string;
  leaveType: string;
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  backupTechnician: string;
  status: 'Approved' | 'Pending Approval' | 'Rejected';
}

const INITIAL_SERVICE_LEAVES: ServiceLeaveRecord[] = [
  {
    id: '1',
    technicianName: 'Dinesh Raja',
    leaveType: 'Casual Leave',
    fromDate: '25-11-2026',
    toDate: '26-11-2026',
    days: 2,
    reason: 'Family Emergency',
    backupTechnician: 'Ramesh Kumar (Assigned Backup)',
    status: 'Approved',
  },
  {
    id: '2',
    technicianName: 'Suresh Babu',
    leaveType: 'Sick Leave',
    fromDate: '28-11-2026',
    toDate: '28-11-2026',
    days: 1,
    reason: 'Dental Appointment',
    backupTechnician: 'Karthik V.',
    status: 'Pending Approval',
  },
];

export const ServiceLeaveManagementPage: React.FC = () => {
  const [leaves, setLeaves] = useState<ServiceLeaveRecord[]>(INITIAL_SERVICE_LEAVES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleApply = (values: any) => {
    const newLeave: ServiceLeaveRecord = {
      id: String(Date.now()),
      technicianName: values.technicianName,
      leaveType: values.leaveType,
      fromDate: values.dates ? values.dates[0].format('DD-MM-YYYY') : '26-11-2026',
      toDate: values.dates ? values.dates[1].format('DD-MM-YYYY') : '27-11-2026',
      days: 2,
      reason: values.reason,
      backupTechnician: values.backup || 'Assigned Lead',
      status: 'Pending Approval',
    };
    setLeaves([newLeave, ...leaves]);
    message.success('Technician leave submitted for supervisor approval!');
    setIsModalOpen(false);
    form.resetFields();
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      padding: '16px 20px',
      backgroundColor: '#F8F9FE',
      minHeight: '100vh',
      fontFamily: "'Inter', sans-serif",
    }}>
      <div style={{
        borderRadius: 24,
        padding: '24px 30px',
        background: 'linear-gradient(135deg, #F3EEFE 0%, #FFFFFF 50%, #EDE9FE 100%)',
        border: '1px solid #ECE8F6',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{
            width: 54,
            height: 54,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            boxShadow: '0 4px 14px rgba(75, 0, 130, 0.28)',
          }}>
            <Calendar size={26} />
          </div>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', margin: 0 }}>
              Technician Leave Management
            </h1>
            <p style={{ fontSize: 13, color: '#6B7280', margin: '4px 0 0 0', fontWeight: 600 }}>
              Manage service field leave with mandatory ticket re-assignment & backup technician.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 20px',
            borderRadius: 12,
            background: 'linear-gradient(135deg, #7544D6 0%, #6335C2 100%)',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: 13,
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(117, 68, 214, 0.35)',
          }}
        >
          <Plus size={16} />
          Apply Field Leave
        </button>
      </div>

      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        border: '1px solid #ECE8F6',
        overflow: 'hidden',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'linear-gradient(135deg, #5B21B6 0%, #4C1D95 100%)', color: '#FFFFFF', fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              <th style={{ padding: '14px 18px' }}>Technician</th>
              <th style={{ padding: '14px 18px' }}>Leave Type</th>
              <th style={{ padding: '14px 18px' }}>Date Range</th>
              <th style={{ padding: '14px 18px' }}>Duration</th>
              <th style={{ padding: '14px 18px' }}>Reason</th>
              <th style={{ padding: '14px 18px' }}>Assigned Ticket Backup</th>
              <th style={{ padding: '14px 18px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {leaves.map((l) => (
              <tr key={l.id} style={{ borderBottom: '1px solid #F3F1F8' }}>
                <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1E1B4B' }}>{l.technicianName}</td>
                <td style={{ padding: '14px 18px' }}>{l.leaveType}</td>
                <td style={{ padding: '14px 18px', color: '#6B7280', fontSize: 12 }}>{l.fromDate} to {l.toDate}</td>
                <td style={{ padding: '14px 18px', fontWeight: 700 }}>{l.days} Days</td>
                <td style={{ padding: '14px 18px', color: '#4B5563' }}>{l.reason}</td>
                <td style={{ padding: '14px 18px', color: '#7544D6', fontWeight: 600 }}>{l.backupTechnician}</td>
                <td style={{ padding: '14px 18px' }}>
                  <span style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '3px 10px',
                    borderRadius: 12,
                    backgroundColor: l.status === 'Approved' ? '#DCFCE7' : '#FEF3C7',
                    color: l.status === 'Approved' ? '#15803D' : '#D97706',
                  }}>
                    {l.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        title="Apply Service Leave & Backup Assignment"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleApply} style={{ marginTop: 12 }}>
          <Form.Item name="technicianName" label="Technician Name" rules={[{ required: true }]}>
            <Select placeholder="Select technician">
              <Select.Option value="Ramesh Kumar">Ramesh Kumar (Senior Field Tech)</Select.Option>
              <Select.Option value="Suresh Babu">Suresh Babu (Workshop Mechanic)</Select.Option>
              <Select.Option value="Karthik V.">Karthik V. (HVAC Specialist)</Select.Option>
              <Select.Option value="Dinesh Raja">Dinesh Raja (Field Engineer)</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="leaveType" label="Leave Type" rules={[{ required: true }]}>
            <Select placeholder="Casual / Sick / Emergency">
              <Select.Option value="Casual Leave">Casual Leave</Select.Option>
              <Select.Option value="Sick Leave">Sick Leave</Select.Option>
              <Select.Option value="Emergency Technical Standby Off">Emergency Technical Standby Off</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="backup" label="Ticket Re-assignment Backup Technician" rules={[{ required: true }]}>
            <Select placeholder="Select active technician to cover tickets">
              <Select.Option value="Ramesh Kumar">Ramesh Kumar</Select.Option>
              <Select.Option value="Vijay Anand">Vijay Anand</Select.Option>
              <Select.Option value="Karthik V.">Karthik V.</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="reason" label="Reason" rules={[{ required: true }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#7544D6', borderColor: '#7544D6' }}>
              Confirm Leave
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default ServiceLeaveManagementPage;

