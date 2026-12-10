import React, { useEffect, useState } from 'react';
import { slaService } from '../../services/slaService';
import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  Select,
  App,
  Space,
  Tag,
} from 'antd';
import {
  Clock,
  Wrench,
  Headphones,
  Hourglass,
  AlertCircle,
  CheckCircle,
  Eye,
  Plus,
  ChevronLeft,
  ChevronRight,
  Shield,
  Zap,
  Tag as TagIcon,
  Settings,
  User,
  Star,
  Activity,
  Briefcase,
} from 'lucide-react';

export interface SLARecord {
  id: string;
  slaId: string;
  serviceType: string;
  slaName: string;
  responseTime: string;
  resolutionTime: string;
  workHours: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Active' | 'Inactive';
  description?: string;
}

const INITIAL_SLAS: SLARecord[] = [
  {
    id: '1',
    slaId: 'SLA-001',
    serviceType: 'Machine Repair',
    slaName: 'Critical Support',
    responseTime: '30 Minutes',
    resolutionTime: '4 Hours',
    workHours: '24/7 Support',
    priority: 'Critical',
    status: 'Active',
    description: 'Immediate on-site technician dispatch for machinery breakdown and downtime.',
  },
  {
    id: '2',
    slaId: 'SLA-002',
    serviceType: 'AC Maintenance',
    slaName: 'Standard Support',
    responseTime: '2 Hours',
    resolutionTime: '24 Hours',
    workHours: '9:00 AM - 7:00 PM',
    priority: 'High',
    status: 'Active',
    description: 'Scheduled HVAC checkup, refrigerant pressure check and filter cleanup.',
  },
  {
    id: '3',
    slaId: 'SLA-003',
    serviceType: 'Installation',
    slaName: 'Regular Support',
    responseTime: '4 Hours',
    resolutionTime: '48 Hours',
    workHours: '9:30 AM - 6:30 PM',
    priority: 'Medium',
    status: 'Active',
    description: 'Standard installation and equipment commissioning support window.',
  },
  {
    id: '4',
    slaId: 'SLA-004',
    serviceType: 'General Maintenance',
    slaName: 'Basic Support',
    responseTime: '8 Hours',
    resolutionTime: '72 Hours',
    workHours: '10:00 AM - 6:00 PM',
    priority: 'Low',
    status: 'Active',
    description: 'Periodic routine inspection, preventative greasing and general health checkup.',
  },
];

export const SlaManagementPage: React.FC = () => {
  const { message } = App.useApp();
  const [slaList, setSlaList] = useState<SLARecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedSla, setSelectedSla] = useState<SLARecord | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchSlas = async () => {
    setLoading(true);
    try {
      const rows = await slaService.getAll();
      setSlaList(
        (Array.isArray(rows) ? rows : []).map((s: any, idx: number) => ({
          id: s.id,
          slaId: s.slaId || s.code || `SLA-${String(idx + 1).padStart(3, '0')}`,
          serviceType: s.serviceType || 'General Maintenance',
          slaName: s.slaName || s.name || 'SLA Policy',
          responseTime: s.responseTime ? `${s.responseTime}` : '4 Hours',
          resolutionTime: s.resolutionTime ? `${s.resolutionTime}` : '24 Hours',
          workHours: s.workHours || '9:00 AM - 7:00 PM',
          priority: s.priority || 'Medium',
          status: s.isActive === false ? 'Inactive' : (s.status || 'Active'),
          description: s.description || '',
        }))
      );
    } catch {
      message.error('Failed to load SLA policies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlas();
  }, []);

  const parseMinutes = (val: any, fallback: number): number => {
    if (typeof val === 'number') return Math.max(1, Math.round(val));
    const str = String(val || '').toLowerCase();
    const num = parseInt(str.replace(/[^0-9]/g, ''), 10);
    if (!num || isNaN(num)) return fallback;
    if (str.includes('hour') || str.includes('hr')) return num * 60;
    if (str.includes('day')) return num * 1440;
    return num;
  };

  const handleCreateNew = async (values: any) => {
    try {
      const priorityMap: Record<string, string> = {
        Low: 'LOW',
        Medium: 'MEDIUM',
        High: 'HIGH',
        Critical: 'CRITICAL',
      };
      const created = await slaService.create({
        name: values.slaName,
        responseTime: parseMinutes(values.responseTime, 120),
        resolutionTime: parseMinutes(values.resolutionTime, 1440),
        priority: priorityMap[values.priority] || 'MEDIUM',
        description: values.description || `${values.serviceType || 'Service'} (${values.workHours || '9:00 AM - 7:00 PM'})`,
      });
      message.success(`SLA ${created?.name || ''} created successfully!`);
      setIsAddModalOpen(false);
      form.resetFields();
      fetchSlas();
    } catch {
      message.error('Failed to create SLA policy');
    }
  };

  const renderServiceType = (t: string) => {
    let icon = <Wrench size={13} color="#4C1D95" />;
    if (t === 'General Maintenance') {
      icon = <Shield size={13} color="#4C1D95" />;
    } else if (t === 'AC Maintenance') {
      icon = <Zap size={13} color="#4C1D95" />;
    }

    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#1E1B4B', fontSize: 13 }}>
        {icon}
        {t}
      </span>
    );
  };

  const renderPriority = (p: SLARecord['priority']) => {
    switch (p) {
      case 'Critical':
        return (
          <span
            style={{
              backgroundColor: '#FEF2F2',
              color: '#EF4444',
              fontWeight: 800,
              fontSize: 11,
              padding: '4px 12px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #FEE2E2',
            }}
          >
            <AlertCircle size={12} color="#EF4444" /> Critical
          </span>
        );
      case 'High':
        return (
          <span
            style={{
              backgroundColor: '#FFF7ED',
              color: '#D97706',
              fontWeight: 800,
              fontSize: 11,
              padding: '4px 12px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #FED7AA',
            }}
          >
            <span style={{ fontSize: 11, fontWeight: 900 }}>📶</span> High
          </span>
        );
      case 'Medium':
        return (
          <span
            style={{
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              fontWeight: 800,
              fontSize: 11,
              padding: '4px 12px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #DBEAFE',
            }}
          >
            <span style={{ fontSize: 13, lineHeight: '10px' }}>−</span> Medium
          </span>
        );
      case 'Low':
        return (
          <span
            style={{
              backgroundColor: '#F0FDF4',
              color: '#16A34A',
              fontWeight: 800,
              fontSize: 11,
              padding: '4px 12px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #DCFCE7',
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 900 }}>↓</span> Low
          </span>
        );
    }
  };

  return (
    <div style={{ padding: '0 0 28px', maxWidth: 1600, margin: '0 auto' }}>
      {/* 1. Header Hero Card matching screenshot */}
      <div
        style={{
          borderRadius: 22,
          background: 'linear-gradient(135deg, #F5F1FD 0%, #EDE7FB 100%)',
          border: '1px solid #E4DAF8',
          padding: '20px 24px',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(84, 33, 168, 0.3)',
              flexShrink: 0,
            }}
          >
            <Clock size={24} color="#FFFFFF" />
          </div>
          <div>
            <h1
              style={{
                fontSize: 22,
                fontWeight: 900,
                color: '#1E1B4B',
                margin: 0,
                letterSpacing: '-0.3px',
                lineHeight: 1.2,
              }}
            >
              SLA Management
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Monitor and manage service level agreements efficiently.
            </p>
          </div>
        </div>

        <Button
          type="primary"
          icon={<Plus size={15} />}
          onClick={() => setIsAddModalOpen(true)}
          style={{
            background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
            borderColor: '#5421A8',
            borderRadius: 24,
            fontWeight: 800,
            height: 38,
            padding: '0 20px',
            boxShadow: '0 4px 14px rgba(84, 33, 168, 0.3)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
          }}
        >
          Add SLA Rule
        </Button>
      </div>

      {/* 2. High-Contrast Purple Header Table */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
        }}
      >
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><TagIcon size={13} /> SLA ID</span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Settings size={13} /> Service Type</span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><User size={13} /> SLA Name</span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Zap size={13} /> Response Time</span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Clock size={13} /> Resolution Time</span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Briefcase size={13} /> Work Hours</span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Star size={13} /> Priority</span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Activity size={13} /> Status</span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {slaList.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F3F4F6',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                    transition: 'background-color 0.2s',
                  }}
                >
                  {/* SLA ID */}
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        backgroundColor: '#F3E8FF',
                        color: '#4C1D95',
                        fontWeight: 800,
                        fontSize: 11.5,
                        padding: '4px 12px',
                        borderRadius: 14,
                        display: 'inline-block',
                        letterSpacing: '0.2px',
                      }}
                    >
                      {item.slaId}
                    </span>
                  </td>

                  {/* Service Type */}
                  <td style={{ padding: '14px 18px' }}>
                    {renderServiceType(item.serviceType)}
                  </td>

                  {/* SLA Name */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#374151', fontWeight: 600, fontSize: 12.5 }}>
                      <Headphones size={13} color="#4C1D95" />
                      {item.slaName}
                    </span>
                  </td>

                  {/* Response Time */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#374151', fontWeight: 600, fontSize: 12.5 }}>
                      <Hourglass size={13} color="#4C1D95" />
                      {item.responseTime}
                    </span>
                  </td>

                  {/* Resolution Time */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#374151', fontWeight: 600, fontSize: 12.5 }}>
                      <Clock size={13} color="#4C1D95" />
                      {item.resolutionTime}
                    </span>
                  </td>

                  {/* Work Hours */}
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        backgroundColor: '#F3E8FF',
                        color: '#4C1D95',
                        fontSize: 11.5,
                        fontWeight: 700,
                        padding: '3px 10px',
                        borderRadius: 12,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        border: '1px solid #E9D5FF',
                      }}
                    >
                      <Briefcase size={11} color="#6B21A8" />
                      {item.workHours}
                    </span>
                  </td>

                  {/* Priority */}
                  <td style={{ padding: '14px 18px' }}>
                    {renderPriority(item.priority)}
                  </td>

                  {/* Status */}
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        backgroundColor: '#ECFDF5',
                        color: '#059669',
                        fontWeight: 700,
                        fontSize: 11.5,
                        padding: '4px 12px',
                        borderRadius: 20,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        border: '1px solid #A7F3D0',
                      }}
                    >
                      <CheckCircle size={12} color="#059669" /> Active
                    </span>
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <Button
                      size="small"
                      onClick={() => {
                        setSelectedSla(item);
                        setIsViewModalOpen(true);
                      }}
                      style={{
                        borderRadius: 16,
                        borderColor: '#DDD6FE',
                        color: '#4C1D95',
                        fontSize: 11,
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '0 12px',
                        height: 28,
                        backgroundColor: '#FAF5FF',
                      }}
                    >
                      <Eye size={12} /> View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination Bar matching screenshot */}
        <div
          style={{
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 12,
            borderTop: '1px solid #ECE8F6',
            backgroundColor: '#FAF9FE',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              disabled
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                color: '#9CA3AF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
              }}
            >
              <ChevronLeft size={14} />
            </button>
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: '#5421A8',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              1
            </span>
            <button
              disabled
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                color: '#9CA3AF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
              }}
            >
              <ChevronRight size={14} />
            </button>
          </div>

          <span
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color: '#374151',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: 14,
              padding: '3px 8px',
            }}
          >
            8 / page ▾
          </span>
        </div>
      </div>

      {/* Add New SLA Rule Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: '#F3E8FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Clock size={16} color="#4C1D95" />
            </div>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              Create Service SLA Policy
            </span>
          </div>
        }
        open={isAddModalOpen}
        onCancel={() => {
          setIsAddModalOpen(false);
          form.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateNew}
          initialValues={{
            serviceType: 'Machine Repair',
            priority: 'Critical',
            responseTime: '30 Minutes',
            resolutionTime: '4 Hours',
          }}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="slaName"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>SLA Policy Name</span>}
            rules={[{ required: true, message: 'Please enter SLA name' }]}
          >
            <Input placeholder="e.g. Critical Support" style={{ borderRadius: 10, height: 38 }} />
          </Form.Item>

          <Form.Item
            name="serviceType"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Service Type</span>}
            rules={[{ required: true }]}
          >
            <Select
              style={{ height: 38 }}
              options={[
                { label: 'Machine Repair', value: 'Machine Repair' },
                { label: 'AC Maintenance', value: 'AC Maintenance' },
                { label: 'Installation', value: 'Installation' },
                { label: 'General Maintenance', value: 'General Maintenance' },
              ]}
            />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <Form.Item
              name="responseTime"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Response Time</span>}
              rules={[{ required: true }]}
            >
              <Input placeholder="e.g. 30 Minutes" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="resolutionTime"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Resolution Time</span>}
              rules={[{ required: true }]}
            >
              <Input placeholder="e.g. 4 Hours" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="workHours"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Work Hours</span>}
              rules={[{ required: true }]}
            >
              <Input placeholder="e.g. 24/7 Support or 9 AM - 7 PM" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>
          </div>

          <Form.Item
            name="priority"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Priority Level</span>}
          >
            <Select
              style={{ height: 38 }}
              options={[
                { label: 'Critical', value: 'Critical' },
                { label: 'High', value: 'High' },
                { label: 'Medium', value: 'Medium' },
                { label: 'Low', value: 'Low' },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="description"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Policy Details</span>}
          >
            <Input.TextArea rows={2} placeholder="Explain escalation threshold..." style={{ borderRadius: 10 }} />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button onClick={() => setIsAddModalOpen(false)} style={{ borderRadius: 18 }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                borderRadius: 18,
                background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
                borderColor: '#5421A8',
                fontWeight: 700,
              }}
            >
              Save SLA Rule
            </Button>
          </div>
        </Form>
      </Modal>

      {/* View Detail Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                backgroundColor: '#F3E8FF',
                color: '#4C1D95',
                fontWeight: 800,
                fontSize: 12,
                padding: '4px 10px',
                borderRadius: 14,
              }}
            >
              {selectedSla?.slaId}
            </span>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              SLA Policy Details
            </span>
          </div>
        }
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsViewModalOpen(false)} style={{ borderRadius: 18 }}>
            Close
          </Button>,
        ]}
        width={480}
      >
        {selectedSla && (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>SLA Name:</span>
              <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{selectedSla.slaName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Service Type:</span>
              <span style={{ fontWeight: 700, color: '#374151', fontSize: 12 }}>{selectedSla.serviceType}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Response Time:</span>
              <span style={{ fontWeight: 700, color: '#4C1D95', fontSize: 12 }}>{selectedSla.responseTime}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Resolution Time:</span>
              <span style={{ fontWeight: 700, color: '#2563EB', fontSize: 12 }}>{selectedSla.resolutionTime}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Work Hours:</span>
              <span style={{ fontWeight: 700, color: '#4C1D95', fontSize: 12 }}>{selectedSla.workHours}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Priority:</span>
              <span>{renderPriority(selectedSla.priority)}</span>
            </div>
            <div>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                SLA Description & Scope:
              </span>
              <div
                style={{
                  backgroundColor: '#F9FAFB',
                  border: '1px solid #E5E7EB',
                  borderRadius: 10,
                  padding: '10px 14px',
                  color: '#374151',
                  fontSize: 12,
                  lineHeight: 1.4,
                }}
              >
                {selectedSla.description}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default SlaManagementPage;

