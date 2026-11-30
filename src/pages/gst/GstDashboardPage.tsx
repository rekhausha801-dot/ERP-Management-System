import React, { useState } from 'react';
import {
  Row,
  Col,
  Table,
  Button,
  Tag,
  Select,
  Tabs,
  Space,
  Modal,
  Form,
  Input,
  message,
} from 'antd';
import {
  LayoutDashboard,
  Percent,
  TrendingUp,
  FileText,
  Calendar,
  Layers,
  Check,
  Eye,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  FileSpreadsheet,
  Plus,
  Users,
  Wrench,
  IndianRupee,
  Zap,
  Settings,
} from 'lucide-react';

export interface GstRecord {
  id: string;
  gstCode: string;
  category: string;
  referenceDoc: string;
  taxableAmount: number;
  gstAmount: number;
  periodDate: string;
  status: 'Filed' | 'Pending' | 'Verified';
}

const INITIAL_GST_RECORDS: GstRecord[] = [
  {
    id: '1',
    gstCode: 'GST-2026-001',
    category: 'B2B Invoices (Outward)',
    referenceDoc: 'GSTR-1 Section 4A',
    taxableAmount: 4520000,
    gstAmount: 813600,
    periodDate: '2026-11-20',
    status: 'Filed',
  },
  {
    id: '2',
    gstCode: 'GST-2026-002',
    category: 'Input Tax Credit (2B)',
    referenceDoc: 'GSTR-2B Auto-Drafted',
    taxableAmount: 1850000,
    gstAmount: 333000,
    periodDate: '2026-11-18',
    status: 'Verified',
  },
  {
    id: '3',
    gstCode: 'GST-2026-003',
    category: 'B2C (Small) Supplies',
    referenceDoc: 'GSTR-1 Table 7',
    taxableAmount: 980000,
    gstAmount: 176400,
    periodDate: '2026-11-15',
    status: 'Pending',
  },
  {
    id: '4',
    gstCode: 'GST-2026-004',
    category: 'Monthly Return Summary',
    referenceDoc: 'GSTR-3B Consolidated',
    taxableAmount: 5500000,
    gstAmount: 990000,
    periodDate: '2026-11-10',
    status: 'Filed',
  },
];

export const GstDashboardPage: React.FC = () => {
  const [records, setRecords] = useState<GstRecord[]>(INITIAL_GST_RECORDS);
  const [selectedRecord, setSelectedRecord] = useState<GstRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleAddGstRecord = (values: any) => {
    const newRecord: GstRecord = {
      id: `${records.length + 1}`,
      gstCode: `GST-2026-${String(records.length + 1).padStart(3, '0')}`,
      category: values.category || 'B2B Invoices (Outward)',
      referenceDoc: values.referenceDoc || 'GSTR-1 Filing',
      taxableAmount: Number(values.taxableAmount) || 100000,
      gstAmount: Math.round((Number(values.taxableAmount) || 100000) * 0.18),
      periodDate: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
      status: values.status || 'Pending',
    };

    setRecords([newRecord, ...records]);
    message.success(`GST record ${newRecord.gstCode} added!`);
    setIsAddModalOpen(false);
    form.resetFields();
  };

  const renderStatus = (st: GstRecord['status']) => {
    if (st === 'Filed' || st === 'Verified') {
      return (
        <span
          style={{
            backgroundColor: '#F0FDF4',
            color: '#16A34A',
            fontWeight: 800,
            fontSize: 11.5,
            padding: '4px 14px',
            borderRadius: 20,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            border: '1px solid #DCFCE7',
          }}
        >
          <Check size={13} color="#16A34A" /> {st}
        </span>
      );
    }
    return (
      <span
        style={{
          backgroundColor: '#FFFBEB',
          color: '#D97706',
          fontWeight: 800,
          fontSize: 11.5,
          padding: '4px 14px',
          borderRadius: 20,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          border: '1px solid #FEF3C7',
        }}
      >
        Pending
      </span>
    );
  };

  return (
    <div style={{ padding: '0 0 28px', maxWidth: 1600, margin: '0 auto' }}>
      {/* 1. Header Hero Card matching purple theme exactly */}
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
              width: 52,
              height: 52,
              borderRadius: 16,
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(84, 33, 168, 0.3)',
              flexShrink: 0,
            }}
          >
            <LayoutDashboard size={26} color="#FFFFFF" />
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
              GST Management Dashboard
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Manage and track GST returns, taxable turnover, ITC reconciliation, and compliance filings.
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
          Add GST Entry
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
                    <FileText size={14} /> GST Entry ID
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Users size={14} /> Category / Classification
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Wrench size={14} /> Reference Schedule
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <IndianRupee size={14} /> Taxable Turnover
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <IndianRupee size={14} /> GST Amount
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={14} /> Return Period
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Zap size={14} /> Status
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%' }}>
                    <Settings size={14} /> Actions
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {records.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F3F4F6',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                    transition: 'background-color 0.2s',
                  }}
                >
                  {/* GST Entry ID */}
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
                      {item.gstCode}
                    </span>
                  </td>

                  {/* Category / Classification */}
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                      {item.category}
                    </div>
                  </td>

                  {/* Reference Schedule */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 700, color: '#374151', fontSize: 12.5 }}>
                      {item.referenceDoc}
                    </span>
                  </td>

                  {/* Taxable Turnover */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 700, color: '#374151', fontSize: 13 }}>
                      ₹{item.taxableAmount.toLocaleString()}
                    </span>
                  </td>

                  {/* GST Amount */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 800, color: '#4C1D95', fontSize: 13.5 }}>
                      ₹{item.gstAmount.toLocaleString()}
                    </span>
                  </td>

                  {/* Return Period */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#374151', fontWeight: 600, fontSize: 12 }}>
                      <Calendar size={13} color="#4C1D95" />
                      {item.periodDate}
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
                        setSelectedRecord(item);
                        setIsDetailModalOpen(true);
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

        {/* Footer Bar */}
        <div
          style={{
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            borderTop: '1px solid #ECE8F6',
            backgroundColor: '#FAF9FE',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#6B7280', fontSize: 12, fontWeight: 700 }}>
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                backgroundColor: '#4C1D95',
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 11,
                fontWeight: 900,
              }}
            >
              i
            </span>
            Total GST Filings : {records.length}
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
                padding: '4px 10px',
              }}
            >
              10 / page ▾
            </span>
          </div>
        </div>
      </div>

      {/* ADD GST MODAL */}
      <Modal
        title={null}
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        footer={null}
        width={520}
      >
        <div style={{ padding: '8px 4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: '#F3E8FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4C1D95',
              }}
            >
              <LayoutDashboard size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1E1B4B' }}>
                Add GST Entry
              </h3>
              <p style={{ margin: 0, fontSize: 12, color: '#6B7280' }}>
                Record GST return schedule or tax computation
              </p>
            </div>
          </div>

          <Form form={form} layout="vertical" onFinish={handleAddGstRecord}>
            <Form.Item
              name="category"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Category / Classification</span>}
              rules={[{ required: true }]}
              initialValue="B2B Invoices (Outward)"
            >
              <Input placeholder="e.g. B2B Invoices (Outward)" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="referenceDoc"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Reference Schedule / Section</span>}
              rules={[{ required: true }]}
              initialValue="GSTR-1 Section 4A"
            >
              <Input placeholder="e.g. GSTR-1 Section 4A" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="taxableAmount"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Taxable Turnover (₹)</span>}
              rules={[{ required: true }]}
              initialValue={500000}
            >
              <Input type="number" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
              <Button onClick={() => setIsAddModalOpen(false)} style={{ borderRadius: 18 }}>
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                style={{
                  background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
                  borderRadius: 18,
                  fontWeight: 700,
                }}
              >
                Save GST Entry
              </Button>
            </div>
          </Form>
        </div>
      </Modal>

      {/* VIEW MODAL */}
      <Modal
        title={null}
        open={isDetailModalOpen}
        onCancel={() => setIsDetailModalOpen(false)}
        footer={null}
        width={500}
      >
        {selectedRecord && (
          <div style={{ padding: '8px 4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: '#F3E8FF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4C1D95',
                }}
              >
                <LayoutDashboard size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1E1B4B' }}>
                  {selectedRecord.gstCode}
                </h3>
                <p style={{ margin: 0, fontSize: 12, color: '#6B7280' }}>
                  {selectedRecord.category}
                </p>
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#FAF5FF',
                borderRadius: 14,
                padding: '14px 18px',
                border: '1px solid #EDE9FE',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                marginBottom: 16,
              }}
            >
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Reference Doc</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#1E1B4B' }}>{selectedRecord.referenceDoc}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Period</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#4C1D95' }}>{selectedRecord.periodDate}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Taxable Turnover</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#1E1B4B' }}>₹{selectedRecord.taxableAmount.toLocaleString()}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>GST Amount</div>
                <div style={{ fontSize: 16, fontWeight: 900, color: '#4C1D95' }}>₹{selectedRecord.gstAmount.toLocaleString()}</div>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Filing Status</div>
                <div style={{ marginTop: 2 }}>{renderStatus(selectedRecord.status)}</div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button onClick={() => setIsDetailModalOpen(false)} style={{ borderRadius: 18 }}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default GstDashboardPage;

