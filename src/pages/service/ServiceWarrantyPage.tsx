import React, { useEffect, useState } from 'react';
import { warrantyService } from '../../services/warrantyService';
import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  Select,
  message,
  Space,
  Tag,
} from 'antd';
import {
  ShieldCheck,
  Calendar,
  AlertCircle,
  Eye,
  CheckCircle,
  Clock,
  Wrench,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Box,
  Plus,
  User,
  Settings,
} from 'lucide-react';

export interface WarrantyClaimRecord {
  id: string;
  claimNumber: string;
  productName: string;
  productSerial: string;
  customerName: string;
  defectCategory: string;
  claimDate: string;
  status: string;
  description?: string;
  defectDescription?: string;
  customerPhone?: string;
  customerEmail?: string;
  warrantyId?: string;
  warrantyStatus?: string;
  inspectionRemarks?: string;
  technicianName?: string;
  workOrderId?: string;
  history?: Array<{ id: string; status: string; updatedBy?: string; remarks?: string; updatedAt: string }>;
}

export const ServiceWarrantyPage: React.FC = () => {
  const [claims, setClaims] = useState<WarrantyClaimRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<WarrantyClaimRecord | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchClaims = async () => {
    setLoading(true);
    try {
      const rows = await warrantyService.getAll();
      setClaims(
        (Array.isArray(rows) ? rows : []).map((c: any) => ({
          ...c,
          claimDate: c.claimDate ? String(c.claimDate).split('T')[0] : '-',
          description: c.defectDescription || c.description || '',
        }))
      );
    } catch {
      message.error('Failed to load warranty claims');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  const handleCreateNew = async (values: any) => {
    try {
      const created = await warrantyService.create({
        productName: values.productName,
        productSerial: values.productSerial || 'SN-GEN-001122',
        customerName: values.customerName,
        defectCategory: values.defectCategory || 'Component Breakdown',
        defectDescription: values.description || 'Manufacturer warranty verification initiated.',
        status: values.status || 'SUBMITTED',
      });
      message.success(`Warranty Claim ${created?.claimNumber || ''} logged successfully!`);
      setIsAddModalOpen(false);
      form.resetFields();
      fetchClaims();
    } catch {
      message.error('Failed to create warranty claim');
    }
  };

  const handleApproveClaim = async (id: string) => {
    try {
      await warrantyService.approve(id, 'Approved by Admin');
      message.success('Warranty claim approved');
      setIsViewModalOpen(false);
      fetchClaims();
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to approve claim');
    }
  };

  const handleRejectClaim = async (id: string) => {
    try {
      await warrantyService.reject(id, 'Rejected by Admin');
      message.success('Warranty claim rejected');
      setIsViewModalOpen(false);
      fetchClaims();
    } catch {
      message.error('Failed to reject claim');
    }
  };

  const renderStatus = (status: WarrantyClaimRecord['status']) => {
    switch (status) {
      case 'Under Inspection':
        return (
          <span
            style={{
              backgroundColor: '#FFF7ED',
              color: '#D97706',
              fontWeight: 700,
              fontSize: 11.5,
              padding: '4px 12px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              border: '1px solid #FED7AA',
            }}
          >
            <AlertCircle size={12} color="#D97706" /> Under Inspection
          </span>
        );
      case 'Approved':
        return (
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
              gap: 6,
              border: '1px solid #A7F3D0',
            }}
          >
            <CheckCircle size={12} color="#059669" /> Approved
          </span>
        );
      case 'Replacement Dispatched':
        return (
          <span
            style={{
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              fontWeight: 700,
              fontSize: 11.5,
              padding: '4px 12px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              border: '1px solid #BFDBFE',
            }}
          >
            <Box size={12} color="#2563EB" /> Dispatched
          </span>
        );
      case 'Rejected':
        return (
          <span
            style={{
              backgroundColor: '#FEF2F2',
              color: '#DC2626',
              fontWeight: 700,
              fontSize: 11.5,
              padding: '4px 12px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              border: '1px solid #FECACA',
            }}
          >
            <AlertCircle size={12} color="#DC2626" /> Rejected
          </span>
        );
      default:
        return null;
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
            <ShieldCheck size={24} color="#FFFFFF" />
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
              Warranty Claims Verification
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Validate manufacturer warranty coverage, RMA authorizations, and component defects.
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
          New Claim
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
                  # Claim #
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Product & Serial
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Customer
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Defect Category
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Claim Date
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Status
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {claims.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F3F4F6',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                    transition: 'background-color 0.2s',
                  }}
                >
                  {/* Claim # */}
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
                      {item.claimNumber}
                    </span>
                  </td>

                  {/* Product & Serial */}
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                      {item.productName}
                    </div>
                    <div style={{ color: '#6B7280', fontSize: 11.5, marginTop: 2 }}>
                      SN: {item.productSerial}
                    </div>
                  </td>

                  {/* Customer */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 700, color: '#1E1B4B', fontSize: 13 }}>
                      {item.customerName}
                    </span>
                  </td>

                  {/* Defect Category */}
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        backgroundColor: '#F5F3FF',
                        color: '#4C1D95',
                        fontSize: 11.5,
                        fontWeight: 700,
                        padding: '4px 12px',
                        borderRadius: 14,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        border: '1px solid #EDE9FE',
                      }}
                    >
                      <Settings size={12} color="#4C1D95" />
                      {item.defectCategory}
                    </span>
                  </td>

                  {/* Claim Date */}
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        fontSize: 12.5,
                        color: '#374151',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <Calendar size={13} color="#4C1D95" />
                      {item.claimDate}
                    </span>
                  </td>

                  {/* Status */}
                  <td style={{ padding: '14px 18px' }}>
                    {renderStatus(item.status)}
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <Button
                      size="small"
                      onClick={() => {
                        setSelectedClaim(item);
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

        {/* Footer Bar matching screenshot */}
        <div
          style={{
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #ECE8F6',
            backgroundColor: '#FAF9FE',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={16} color="#4C1D95" />
            <span style={{ fontSize: 12, fontWeight: 700, color: '#4C1D95' }}>
              Warranty Claim Records
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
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
      </div>

      {/* Add New Claim Modal */}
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
              <ShieldCheck size={16} color="#4C1D95" />
            </div>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              Log New Warranty Claim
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
            status: 'Under Inspection',
            defectCategory: 'IGBT Module Burnout',
          }}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="customerName"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Customer Name</span>}
            rules={[{ required: true, message: 'Please enter customer name' }]}
          >
            <Input placeholder="e.g. Apex Precision Tools Ltd" style={{ borderRadius: 10, height: 38 }} />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="productName"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Product Model</span>}
              rules={[{ required: true, message: 'Please enter product model' }]}
            >
              <Input placeholder="15KW Variable Frequency Drive" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="productSerial"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Serial Number (SN)</span>}
              rules={[{ required: true, message: 'Please enter serial number' }]}
            >
              <Input placeholder="SN-VFD-998822" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="defectCategory"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Defect Category</span>}
            >
              <Select
                style={{ height: 38 }}
                options={[
                  { label: 'IGBT Module Burnout', value: 'IGBT Module Burnout' },
                  { label: 'Encoder Feedback Error', value: 'Encoder Feedback Error' },
                  { label: 'Power Surge Failure', value: 'Power Surge Failure' },
                  { label: 'Bearing Wear & Tear', value: 'Bearing Wear & Tear' },
                ]}
              />
            </Form.Item>

            <Form.Item
              name="status"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Warranty Status</span>}
            >
              <Select
                style={{ height: 38 }}
                options={[
                  { label: 'Under Inspection', value: 'Under Inspection' },
                  { label: 'Approved', value: 'Approved' },
                  { label: 'Replacement Dispatched', value: 'Replacement Dispatched' },
                  { label: 'Rejected', value: 'Rejected' },
                ]}
              />
            </Form.Item>
          </div>

          <Form.Item
            name="description"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Defect Description</span>}
          >
            <Input.TextArea rows={2} placeholder="Explain the fault symptoms..." style={{ borderRadius: 10 }} />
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
              Log Claim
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
              {selectedClaim?.claimNumber}
            </span>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              Warranty Claim Overview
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
        {selectedClaim && (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Product Model:</span>
              <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{selectedClaim.productName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Serial Number:</span>
              <span style={{ fontWeight: 700, color: '#374151', fontSize: 12 }}>{selectedClaim.productSerial}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Customer:</span>
              <span style={{ fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>{selectedClaim.customerName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Defect:</span>
              <span style={{ fontWeight: 700, color: '#4C1D95', fontSize: 12 }}>{selectedClaim.defectCategory}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Claim Date:</span>
              <span style={{ fontWeight: 600, color: '#374151', fontSize: 12 }}>{selectedClaim.claimDate}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Status:</span>
              <span>{renderStatus(selectedClaim.status)}</span>
            </div>
            <div>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Diagnostic / Inspection Notes:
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
                {selectedClaim.description}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ServiceWarrantyPage;

