import React, { useEffect, useState } from 'react';
import { amcService } from '../../services/amcService';
import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  Select,
  DatePicker,
  App,
  Space,
  Tag,
} from 'antd';
import {
  FileText,
  Calendar,
  CheckCircle,
  Eye,
  ChevronLeft,
  ChevronRight,
  User,
  Plus,
  IndianRupee,
  ShieldCheck,
  FileCheck,
  Wrench,
  Edit,
  Building,
  Activity,
  Layers,
} from 'lucide-react';

export interface AMCRecord {
  id: string;
  amcId: string;
  customer: string;
  contractType: string;
  serviceType: string;
  startDate: string;
  endDate: string;
  contractAmount: number;
  totalVisits: number;
  completedVisits: number;
  nextServiceDate: string;
  status: 'Active' | 'Expiring Soon' | 'Expired';
  scopeNotes?: string;
}

const INITIAL_AMCS: AMCRecord[] = [
  {
    id: '1',
    amcId: 'AMC001',
    customer: 'ABC Company',
    contractType: 'Comprehensive',
    serviceType: 'AC Maintenance',
    startDate: '01-01-2026',
    endDate: '31-12-2026',
    contractAmount: 25000,
    totalVisits: 4,
    completedVisits: 2,
    nextServiceDate: '15-12-2026',
    status: 'Active',
    scopeNotes: 'Quarterly comprehensive servicing, coil cleaning, compressor health check.',
  },
  {
    id: '2',
    amcId: 'AMC002',
    customer: 'Apex Precision Tools Ltd',
    contractType: 'Comprehensive',
    serviceType: 'CNC Machine Maintenance',
    startDate: '01-01-2026',
    endDate: '31-12-2026',
    contractAmount: 240000,
    totalVisits: 12,
    completedVisits: 10,
    nextServiceDate: '10-12-2026',
    status: 'Active',
    scopeNotes: 'All CNC machinery mechanical, electrical, and breakdown maintenance included.',
  },
  {
    id: '3',
    amcId: 'AMC003',
    customer: 'Omni Infra Ventures',
    contractType: 'Non-Comprehensive',
    serviceType: 'HVAC Chiller Support',
    startDate: '15-02-2026',
    endDate: '14-02-2027',
    contractAmount: 180000,
    totalVisits: 6,
    completedVisits: 4,
    nextServiceDate: '20-12-2026',
    status: 'Active',
    scopeNotes: 'Bi-monthly chiller coil descaling, refrigerant check, and air duct audit.',
  },
  {
    id: '4',
    amcId: 'AMC004',
    customer: 'Global Tech Solutions',
    contractType: 'Comprehensive',
    serviceType: 'Server Room Cooling',
    startDate: '01-03-2026',
    endDate: '28-02-2027',
    contractAmount: 65000,
    totalVisits: 8,
    completedVisits: 6,
    nextServiceDate: '05-12-2026',
    status: 'Active',
    scopeNotes: 'Precision air conditioning service, fan filter unit replacements.',
  },
];

export const ServiceAmcPage: React.FC = () => {
  const { message } = App.useApp();
  const [amcList, setAmcList] = useState<AMCRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedAmc, setSelectedAmc] = useState<AMCRecord | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [form] = Form.useForm();

  const [editingAmc, setEditingAmc] = useState<AMCRecord | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm] = Form.useForm();

  const fetchContracts = async () => {
    setLoading(true);
    try {
      const rows = await amcService.getAll();
      setAmcList(
        (Array.isArray(rows) ? rows : []).map((c: any) => ({
          id: c.id,
          amcId: c.amcId,
          customer: c.customerName || c.customer || '-',
          contractType: c.contractType || 'Comprehensive',
          serviceType: c.serviceType || '-',
          startDate: c.startDate ? String(c.startDate).split('T')[0] : '-',
          endDate: c.endDate ? String(c.endDate).split('T')[0] : '-',
          contractAmount: Number(c.contractAmount) || 0,
          totalVisits: Number(c.totalVisits) || 0,
          completedVisits: Number(c.completedVisits) || 0,
          nextServiceDate: c.nextServiceDate ? String(c.nextServiceDate).split('T')[0] : '-',
          status: c.status || 'Active',
          scopeNotes: c.description || c.scopeNotes || '',
        }))
      );
    } catch {
      message.error('Failed to load AMC contracts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContracts();
  }, []);

  const handleCreateNew = async (values: any) => {
    try {
      const created = await amcService.create({
        customerName: values.customer,
        contractType: values.contractType || 'Comprehensive',
        serviceType: values.serviceType || 'AC Maintenance',
        startDate: values.startDate || undefined,
        endDate: values.endDate || undefined,
        contractAmount: Number(values.contractAmount) || 25000,
        totalVisits: Number(values.totalVisits) || 4,
        completedVisits: Number(values.completedVisits) || 0,
        nextServiceDate: values.nextServiceDate || undefined,
        status: values.status || 'Active',
        description: values.scopeNotes || 'Comprehensive preventive maintenance agreement.',
      });
      message.success(`AMC Contract ${created?.amcId || ''} for ${values.customer} registered successfully!`);
      setIsAddModalOpen(false);
      form.resetFields();
      fetchContracts();
    } catch {
      message.error('Failed to create AMC contract');
    }
  };

  const handleOpenEdit = (record: AMCRecord) => {
    setEditingAmc(record);
    editForm.setFieldsValue({
      ...record,
    });
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (values: any) => {
    if (!editingAmc) return;
    try {
      await amcService.update(editingAmc.id, {
        customerName: values.customer,
        contractType: values.contractType,
        serviceType: values.serviceType,
        contractAmount: Number(values.contractAmount) || editingAmc.contractAmount,
        totalVisits: Number(values.totalVisits) || editingAmc.totalVisits,
        completedVisits: Number(values.completedVisits) ?? editingAmc.completedVisits,
        status: values.status,
        description: values.scopeNotes,
      });
      message.success(`AMC Contract ${editingAmc.amcId} updated successfully!`);
      setIsEditModalOpen(false);
      fetchContracts();
    } catch {
      message.error('Failed to update AMC contract');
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
            <FileCheck size={24} color="#FFFFFF" />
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
              Annual Maintenance Contracts (AMC)
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Track recurrent service SLAs, preventive visit quotes, and contract renewals.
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
          New AMC Contract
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
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <FileText size={13} /> AMC ID
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <User size={13} /> Customer
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <ShieldCheck size={13} /> Contract Type
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Wrench size={13} /> Service Type
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={13} /> Start Date
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={13} /> End Date
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <IndianRupee size={13} /> Contract Amount
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Activity size={13} /> Total Visits
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <CheckCircle size={13} /> Completed Visits
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={13} /> Next Service Date
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <ShieldCheck size={13} /> Status
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {amcList.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F3F4F6',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                    transition: 'background-color 0.2s',
                  }}
                >
                  {/* AMC ID */}
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        backgroundColor: '#F3E8FF',
                        color: '#4C1D95',
                        fontWeight: 800,
                        fontSize: 12,
                        padding: '4px 12px',
                        borderRadius: 14,
                        display: 'inline-block',
                        letterSpacing: '0.2px',
                      }}
                    >
                      {item.amcId}
                    </span>
                  </td>

                  {/* Customer */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                      {item.customer}
                    </span>
                  </td>

                  {/* Contract Type */}
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        backgroundColor: item.contractType === 'Comprehensive' ? '#FAF5FF' : '#F1F5F9',
                        color: item.contractType === 'Comprehensive' ? '#6B21A8' : '#475569',
                        fontSize: 11.5,
                        fontWeight: 700,
                        padding: '3px 10px',
                        borderRadius: 12,
                        border: `1px solid ${item.contractType === 'Comprehensive' ? '#E9D5FF' : '#E2E8F0'}`,
                        display: 'inline-block',
                      }}
                    >
                      {item.contractType}
                    </span>
                  </td>

                  {/* Service Type */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 600, color: '#374151', fontSize: 12.5 }}>
                      {item.serviceType}
                    </span>
                  </td>

                  {/* Start Date */}
                  <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12, fontWeight: 600 }}>
                    {item.startDate}
                  </td>

                  {/* End Date */}
                  <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12, fontWeight: 600 }}>
                    {item.endDate}
                  </td>

                  {/* Contract Amount */}
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        backgroundColor: '#F3E8FF',
                        color: '#4C1D95',
                        fontWeight: 900,
                        fontSize: 13,
                        padding: '4px 12px',
                        borderRadius: 14,
                        display: 'inline-block',
                      }}
                    >
                      ₹{item.contractAmount.toLocaleString()}
                    </span>
                  </td>

                  {/* Total Visits */}
                  <td style={{ padding: '14px 18px', textAlign: 'center', fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                    {item.totalVisits}
                  </td>

                  {/* Completed Visits */}
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <span
                      style={{
                        backgroundColor: '#ECFDF5',
                        color: '#059669',
                        fontWeight: 800,
                        fontSize: 12,
                        padding: '2px 10px',
                        borderRadius: 12,
                        border: '1px solid #A7F3D0',
                      }}
                    >
                      {item.completedVisits}
                    </span>
                  </td>

                  {/* Next Service Date */}
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        backgroundColor: '#EFF6FF',
                        color: '#1D4ED8',
                        fontSize: 11.5,
                        fontWeight: 700,
                        padding: '3px 10px',
                        borderRadius: 12,
                        border: '1px solid #BFDBFE',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <Calendar size={11} /> {item.nextServiceDate}
                    </span>
                  </td>

                  {/* Status */}
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        backgroundColor: item.status === 'Active' ? '#ECFDF5' : '#FEF3C7',
                        color: item.status === 'Active' ? '#059669' : '#D97706',
                        fontWeight: 800,
                        fontSize: 11.5,
                        padding: '3px 10px',
                        borderRadius: 14,
                        border: `1px solid ${item.status === 'Active' ? '#A7F3D0' : '#FDE68A'}`,
                        display: 'inline-block',
                      }}
                    >
                      {item.status}
                    </span>
                  </td>

                  {/* Actions: View / Edit */}
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                      <Button
                        size="small"
                        onClick={() => {
                          setSelectedAmc(item);
                          setIsViewModalOpen(true);
                        }}
                        style={{
                          borderRadius: 14,
                          borderColor: '#DDD6FE',
                          color: '#4C1D95',
                          fontSize: 11,
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '0 10px',
                          height: 26,
                          backgroundColor: '#FAF5FF',
                        }}
                      >
                        <Eye size={11} /> View
                      </Button>
                      <Button
                        size="small"
                        onClick={() => handleOpenEdit(item)}
                        style={{
                          borderRadius: 14,
                          borderColor: '#E2E8F0',
                          color: '#2563EB',
                          fontSize: 11,
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '0 10px',
                          height: 26,
                          backgroundColor: '#F8FAFC',
                        }}
                      >
                        <Edit size={11} /> Edit
                      </Button>
                    </div>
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

      {/* Add New AMC Modal */}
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
              <FileCheck size={16} color="#4C1D95" />
            </div>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              Register New AMC Contract
            </span>
          </div>
        }
        open={isAddModalOpen}
        onCancel={() => {
          setIsAddModalOpen(false);
          form.resetFields();
        }}
        footer={null}
        width={560}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateNew}
          initialValues={{
            contractType: 'Comprehensive',
            serviceType: 'AC Maintenance',
            contractAmount: 25000,
            totalVisits: 4,
            completedVisits: 0,
            startDate: '01-01-2026',
            endDate: '31-12-2026',
            nextServiceDate: '15-12-2026',
            status: 'Active',
          }}
          style={{ marginTop: 14 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="customer"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Customer</span>}
              rules={[{ required: true, message: 'Please enter customer name' }]}
            >
              <Input placeholder="e.g. ABC Company" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="contractType"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Contract Type</span>}
              rules={[{ required: true }]}
            >
              <Select
                options={[
                  { value: 'Comprehensive', label: 'Comprehensive' },
                  { value: 'Non-Comprehensive', label: 'Non-Comprehensive' },
                ]}
                style={{ height: 38 }}
              />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="serviceType"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Service Type</span>}
              rules={[{ required: true }]}
            >
              <Input placeholder="e.g. AC Maintenance" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="contractAmount"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Contract Amount (₹)</span>}
              rules={[{ required: true }]}
            >
              <Input type="number" placeholder="25000" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="startDate"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Start Date</span>}
              rules={[{ required: true }]}
            >
              <Input placeholder="01-01-2026" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="endDate"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>End Date</span>}
              rules={[{ required: true }]}
            >
              <Input placeholder="31-12-2026" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <Form.Item
              name="totalVisits"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Total Visits</span>}
              rules={[{ required: true }]}
            >
              <Input type="number" placeholder="4" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="completedVisits"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Completed Visits</span>}
            >
              <Input type="number" placeholder="2" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="nextServiceDate"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Next Service Date</span>}
            >
              <Input placeholder="15-12-2026" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>
          </div>

          <Form.Item
            name="status"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Status</span>}
          >
            <Select
              options={[
                { value: 'Active', label: 'Active' },
                { value: 'Expiring Soon', label: 'Expiring Soon' },
                { value: 'Expired', label: 'Expired' },
              ]}
              style={{ height: 38 }}
            />
          </Form.Item>

          <Form.Item
            name="scopeNotes"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Scope & Coverage Notes</span>}
          >
            <Input.TextArea rows={2} placeholder="SLA details and maintenance coverage..." style={{ borderRadius: 10 }} />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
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
              Register Contract
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Edit AMC Modal */}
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
              {editingAmc?.amcId}
            </span>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              Edit AMC Contract Details
            </span>
          </div>
        }
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        footer={null}
        width={560}
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleSaveEdit}
          style={{ marginTop: 14 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="customer"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Customer</span>}
              rules={[{ required: true }]}
            >
              <Input style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="contractType"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Contract Type</span>}
              rules={[{ required: true }]}
            >
              <Select
                options={[
                  { value: 'Comprehensive', label: 'Comprehensive' },
                  { value: 'Non-Comprehensive', label: 'Non-Comprehensive' },
                ]}
                style={{ height: 38 }}
              />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="serviceType"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Service Type</span>}
              rules={[{ required: true }]}
            >
              <Input style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="contractAmount"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Contract Amount (₹)</span>}
              rules={[{ required: true }]}
            >
              <Input type="number" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="startDate"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Start Date</span>}
              rules={[{ required: true }]}
            >
              <Input style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="endDate"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>End Date</span>}
              rules={[{ required: true }]}
            >
              <Input style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <Form.Item
              name="totalVisits"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Total Visits</span>}
              rules={[{ required: true }]}
            >
              <Input type="number" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="completedVisits"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Completed Visits</span>}
            >
              <Input type="number" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="nextServiceDate"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Next Service Date</span>}
            >
              <Input style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>
          </div>

          <Form.Item
            name="status"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Status</span>}
          >
            <Select
              options={[
                { value: 'Active', label: 'Active' },
                { value: 'Expiring Soon', label: 'Expiring Soon' },
                { value: 'Expired', label: 'Expired' },
              ]}
              style={{ height: 38 }}
            />
          </Form.Item>

          <Form.Item
            name="scopeNotes"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Scope & Coverage Notes</span>}
          >
            <Input.TextArea rows={2} style={{ borderRadius: 10 }} />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
            <Button onClick={() => setIsEditModalOpen(false)} style={{ borderRadius: 18 }}>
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
              Save Changes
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
              {selectedAmc?.amcId}
            </span>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              AMC Contract Details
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
        width={500}
      >
        {selectedAmc && (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 6 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>AMC ID:</span>
              <span style={{ fontWeight: 800, color: '#4C1D95', fontSize: 13 }}>{selectedAmc.amcId}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 6 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Customer:</span>
              <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{selectedAmc.customer}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 6 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Contract Type:</span>
              <span style={{ fontWeight: 700, color: '#6B21A8', fontSize: 12.5 }}>{selectedAmc.contractType}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 6 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Service Type:</span>
              <span style={{ fontWeight: 700, color: '#374151', fontSize: 12.5 }}>{selectedAmc.serviceType}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 6 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Start Date:</span>
              <span style={{ fontWeight: 600, color: '#374151', fontSize: 12 }}>{selectedAmc.startDate}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 6 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>End Date:</span>
              <span style={{ fontWeight: 600, color: '#374151', fontSize: 12 }}>{selectedAmc.endDate}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 6 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Contract Amount:</span>
              <span style={{ fontWeight: 900, color: '#4C1D95', fontSize: 13 }}>₹{selectedAmc.contractAmount.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 6 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Total Visits:</span>
              <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>{selectedAmc.totalVisits}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 6 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Completed Visits:</span>
              <span style={{ fontWeight: 800, color: '#059669', fontSize: 12.5 }}>{selectedAmc.completedVisits}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 6 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Next Service Date:</span>
              <span style={{ fontWeight: 700, color: '#1D4ED8', fontSize: 12.5 }}>{selectedAmc.nextServiceDate}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 6 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Status:</span>
              <span style={{ fontWeight: 800, color: selectedAmc.status === 'Active' ? '#059669' : '#D97706', fontSize: 12 }}>
                {selectedAmc.status}
              </span>
            </div>
            {selectedAmc.scopeNotes && (
              <div>
                <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Scope & SLA Coverage:
                </span>
                <div
                  style={{
                    backgroundColor: '#F9FAFB',
                    border: '1px solid #E5E7EB',
                    borderRadius: 10,
                    padding: '8px 12px',
                    color: '#374151',
                    fontSize: 12,
                    lineHeight: 1.4,
                  }}
                >
                  {selectedAmc.scopeNotes}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ServiceAmcPage;

