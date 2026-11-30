import React, { useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  message,
} from 'antd';
import {
  LayoutDashboard,
  Plus,
  Eye,
  ChevronLeft,
  ChevronRight,
  Calendar,
  X,
  FileText,
  Users,
  Wrench,
  IndianRupee,
  Zap,
  Settings,
} from 'lucide-react';

export interface GstFilingRecord {
  id: string;
  gstCode: string;
  category: string;
  referenceSchedule: string;
  taxableTurnover: number;
  gstAmount: number;
  returnPeriod: string;
  status: 'Filed' | 'Verified' | 'Pending';
}

const INITIAL_GST_FILINGS: GstFilingRecord[] = [
  {
    id: '1',
    gstCode: 'GST-2026-001',
    category: 'B2B Invoices (Outward)',
    referenceSchedule: 'GSTR-1 Section 4A',
    taxableTurnover: 4520000,
    gstAmount: 813600,
    returnPeriod: '2026-11-20',
    status: 'Filed',
  },
  {
    id: '2',
    gstCode: 'GST-2026-002',
    category: 'Input Tax Credit (2B)',
    referenceSchedule: 'GSTR-2B Auto-Drafted',
    taxableTurnover: 1850000,
    gstAmount: 333000,
    returnPeriod: '2026-11-18',
    status: 'Verified',
  },
  {
    id: '3',
    gstCode: 'GST-2026-003',
    category: 'B2C (Small) Supplies',
    referenceSchedule: 'GSTR-1 Table 7',
    taxableTurnover: 980000,
    gstAmount: 176400,
    returnPeriod: '2026-11-15',
    status: 'Pending',
  },
  {
    id: '4',
    gstCode: 'GST-2026-004',
    category: 'Monthly Return Summary',
    referenceSchedule: 'GSTR-3B Consolidated',
    taxableTurnover: 5500000,
    gstAmount: 990000,
    returnPeriod: '2026-11-10',
    status: 'Filed',
  },
];

export const GstReportsPage: React.FC = () => {
  const [records, setRecords] = useState<GstFilingRecord[]>(INITIAL_GST_FILINGS);
  const [selectedRecord, setSelectedRecord] = useState<GstFilingRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleAddGstRecord = (values: any) => {
    const newRecord: GstFilingRecord = {
      id: `${records.length + 1}`,
      gstCode: `GST-2026-${String(records.length + 1).padStart(3, '0')}`,
      category: values.category || 'B2B Invoices (Outward)',
      referenceSchedule: values.referenceSchedule || 'GSTR-1 Section 4A',
      taxableTurnover: Number(values.taxableTurnover) || 100000,
      gstAmount: Math.round((Number(values.taxableTurnover) || 100000) * 0.18),
      returnPeriod: values.returnPeriod || '2026-11-23',
      status: values.status || 'Pending',
    };
    setRecords([newRecord, ...records]);
    setIsAddModalOpen(false);
    form.resetFields();
    message.success(`GST Entry ${newRecord.gstCode} added successfully!`);
  };

  const getStatusBadge = (status: 'Filed' | 'Verified' | 'Pending') => {
    if (status === 'Filed') {
      return (
        <span
          style={{
            backgroundColor: '#ECFDF5',
            color: '#10B981',
            fontWeight: 800,
            fontSize: 12,
            padding: '4px 14px',
            borderRadius: 20,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          ✓ Filed
        </span>
      );
    }
    if (status === 'Verified') {
      return (
        <span
          style={{
            backgroundColor: '#ECFDF5',
            color: '#10B981',
            fontWeight: 800,
            fontSize: 12,
            padding: '4px 14px',
            borderRadius: 20,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          ✓ Verified
        </span>
      );
    }
    return (
      <span
        style={{
          backgroundColor: '#FFFBEB',
          color: '#F59E0B',
          fontWeight: 800,
          fontSize: 12,
          padding: '4px 14px',
          borderRadius: 20,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
        }}
      >
        Pending
      </span>
    );
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#F8F9FD', minHeight: '100vh' }}>
      {/* 1. Hero Header Card */}
      <div
        style={{
          background: 'linear-gradient(135deg, #F5F1FD 0%, #EDE7FB 100%)',
          borderRadius: 20,
          padding: '24px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          border: '1px solid #E4DAF8',
          marginBottom: 24,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #6B21A8 0%, #4C1D95 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 14px rgba(107, 33, 168, 0.3)',
            }}
          >
            <LayoutDashboard size={26} />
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

        <button
          onClick={() => setIsAddModalOpen(true)}
          style={{
            background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 24,
            fontWeight: 800,
            height: 40,
            padding: '0 24px',
            boxShadow: '0 4px 14px rgba(76, 29, 149, 0.3)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          <Plus size={16} />
          Add GST Entry
        </button>
      </div>

      {/* 2. High-Contrast Deep Purple Table */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
          marginBottom: 20,
        }}
      >
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <FileText size={14} /> GST ENTRY ID
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Users size={14} /> CATEGORY / CLASSIFICATION
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Wrench size={14} /> REFERENCE SCHEDULE
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <IndianRupee size={14} /> TAXABLE TURNOVER
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <IndianRupee size={14} /> GST AMOUNT
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={14} /> RETURN PERIOD
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Zap size={14} /> STATUS
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%' }}>
                    <Settings size={14} /> ACTIONS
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
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1F2937', fontSize: 13 }}>
                    {item.category}
                  </td>

                  {/* Reference Schedule */}
                  <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12, fontWeight: 600 }}>
                    {item.referenceSchedule}
                  </td>

                  {/* Taxable Turnover */}
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#111827', fontSize: 13 }}>
                    ₹{item.taxableTurnover.toLocaleString('en-IN')}
                  </td>

                  {/* GST Amount */}
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#4C1D95', fontSize: 13 }}>
                    ₹{item.gstAmount.toLocaleString('en-IN')}
                  </td>

                  {/* Return Period */}
                  <td style={{ padding: '14px 18px', color: '#6B7280', fontSize: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Calendar size={13} color="#9CA3AF" />
                      <span>{item.returnPeriod}</span>
                    </div>
                  </td>

                  {/* Status */}
                  <td style={{ padding: '14px 18px' }}>
                    {getStatusBadge(item.status)}
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <button
                      onClick={() => {
                        setSelectedRecord(item);
                        setIsDetailModalOpen(true);
                      }}
                      style={{
                        backgroundColor: '#FAF5FF',
                        border: '1px solid #E9D5FF',
                        color: '#4C1D95',
                        padding: '5px 14px',
                        borderRadius: 16,
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        transition: 'all 0.2s',
                      }}
                    >
                      <Eye size={12} />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Footer Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 12,
          color: '#6B7280',
          padding: '0 8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: '50%',
              backgroundColor: '#EDE9FE',
              color: '#4C1D95',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
              fontWeight: 800,
            }}
          >
            i
          </div>
          <span>Total GST Filings : {records.length}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            style={{
              border: '1px solid #E5E7EB',
              background: '#FFFFFF',
              borderRadius: 8,
              padding: '4px 6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              color: '#9CA3AF',
            }}
          >
            <ChevronLeft size={14} />
          </button>
          <span
            style={{
              backgroundColor: '#4C1D95',
              color: '#FFFFFF',
              borderRadius: 8,
              width: 24,
              height: 24,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
              fontWeight: 800,
            }}
          >
            1
          </span>
          <button
            style={{
              border: '1px solid #E5E7EB',
              background: '#FFFFFF',
              borderRadius: 8,
              padding: '4px 6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              color: '#9CA3AF',
            }}
          >
            <ChevronRight size={14} />
          </button>
          <span style={{ color: '#9CA3AF', marginLeft: 6 }}>10 / page ▾</span>
        </div>
      </div>

      {/* Detail Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4C1D95', fontWeight: 800 }}>
            <LayoutDashboard size={18} />
            <span>GST Filing Details - {selectedRecord?.gstCode}</span>
          </div>
        }
        open={isDetailModalOpen}
        onCancel={() => setIsDetailModalOpen(false)}
        footer={null}
        width={500}
      >
        {selectedRecord && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Category:</span>
              <span style={{ fontWeight: 700, color: '#111827' }}>{selectedRecord.category}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Reference Schedule:</span>
              <span style={{ fontWeight: 600, color: '#111827' }}>{selectedRecord.referenceSchedule}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Taxable Turnover:</span>
              <span style={{ fontWeight: 800, color: '#111827' }}>₹{selectedRecord.taxableTurnover.toLocaleString('en-IN')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>GST Amount:</span>
              <span style={{ fontWeight: 800, color: '#4C1D95' }}>₹{selectedRecord.gstAmount.toLocaleString('en-IN')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Return Period:</span>
              <span style={{ fontWeight: 600, color: '#111827' }}>{selectedRecord.returnPeriod}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
              <span style={{ color: '#6B7280' }}>Status:</span>
              <span>{getStatusBadge(selectedRecord.status)}</span>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Entry Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4C1D95', fontWeight: 800 }}>
            <Plus size={18} />
            <span>Add GST Filing Entry</span>
          </div>
        }
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        onOk={() => form.submit()}
        okText="Add Entry"
        okButtonProps={{
          style: {
            background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
            borderColor: '#4C1D95',
            borderRadius: 8,
            fontWeight: 700,
          },
        }}
      >
        <Form form={form} layout="vertical" onFinish={handleAddGstRecord} style={{ marginTop: 14 }}>
          <Form.Item name="category" label="Category / Classification" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'B2B Invoices (Outward)', label: 'B2B Invoices (Outward)' },
                { value: 'Input Tax Credit (2B)', label: 'Input Tax Credit (2B)' },
                { value: 'B2C (Small) Supplies', label: 'B2C (Small) Supplies)' },
                { value: 'Monthly Return Summary', label: 'Monthly Return Summary' },
              ]}
            />
          </Form.Item>
          <Form.Item name="referenceSchedule" label="Reference Schedule" rules={[{ required: true }]}>
            <Input placeholder="e.g. GSTR-1 Section 4A, GSTR-3B" />
          </Form.Item>
          <Form.Item name="taxableTurnover" label="Taxable Turnover (₹)" rules={[{ required: true }]}>
            <Input type="number" placeholder="e.g. 500000" />
          </Form.Item>
          <Form.Item name="returnPeriod" label="Return Period (Date)" initialValue="2026-11-20">
            <Input placeholder="YYYY-MM-DD" />
          </Form.Item>
          <Form.Item name="status" label="Filing Status" initialValue="Pending">
            <Select
              options={[
                { value: 'Filed', label: 'Filed' },
                { value: 'Verified', label: 'Verified' },
                { value: 'Pending', label: 'Pending' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

