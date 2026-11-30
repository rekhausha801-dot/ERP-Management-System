import React, { useState, useMemo } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  Tag,
  message,
} from 'antd';
import {
  FileText,
  Plus,
  Eye,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Search,
  Download,
  Copy,
  QrCode,
  ShieldCheck,
  CheckCircle,
  Users,
  Wrench,
  IndianRupee,
  Zap,
  Settings,
} from 'lucide-react';

interface EInvoiceRecord {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  customerName: string;
  customerGstin: string;
  taxableAmount: number;
  taxAmount: number;
  totalAmount: number;
  irnStatus: 'Generated' | 'Pending' | 'Verified' | 'Cancelled';
  irnNumber?: string;
  ackNumber?: string;
  ackDate?: string;
  qrCodeUrl?: string;
}

const INITIAL_EINVOICES: EInvoiceRecord[] = [
  {
    id: '1',
    invoiceNumber: 'INV-2026-001',
    invoiceDate: '2026-11-20',
    customerName: 'Tata Motors Fleet Solutions Ltd',
    customerGstin: '27AABCT3518Q1ZV',
    taxableAmount: 4520000,
    taxAmount: 813600,
    totalAmount: 5333600,
    irnStatus: 'Generated',
    irnNumber: '4a6b29cf10e8d9760c4980e0c3ab7b9b81ef1037624c965701fa1c28b577319e',
    ackNumber: '1126108992019',
    ackDate: '2026-11-20 14:22:10',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=IRN:4a6b29cf10e8d9760c4980e0c3ab7b9b81ef1037624c965701fa1c28b577319e',
  },
  {
    id: '2',
    invoiceNumber: 'INV-2026-002',
    invoiceDate: '2026-11-18',
    customerName: 'Larsen & Toubro Heavy Infotech',
    customerGstin: '29AAACL0204P1Z4',
    taxableAmount: 1850000,
    taxAmount: 333000,
    totalAmount: 2183000,
    irnStatus: 'Verified',
    irnNumber: '9f21bc9081e289c09aa302bbce56311de12048995aae388410bc9318820011bb',
    ackNumber: '1126108992020',
    ackDate: '2026-11-18 16:45:00',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=IRN:9f21bc9081e289c09aa302bbce56311de12048995aae388410bc9318820011bb',
  },
  {
    id: '3',
    invoiceNumber: 'INV-2026-003',
    invoiceDate: '2026-11-15',
    customerName: 'Mahindra Logistics Supply Chain',
    customerGstin: '27AABCM8291F1Z2',
    taxableAmount: 980000,
    taxAmount: 176400,
    totalAmount: 1156400,
    irnStatus: 'Pending',
  },
  {
    id: '4',
    invoiceNumber: 'INV-2026-004',
    invoiceDate: '2026-11-10',
    customerName: 'Godrej Consumer Products Ltd',
    customerGstin: '27AAACG0582B1Z8',
    taxableAmount: 5500000,
    taxAmount: 990000,
    totalAmount: 6490000,
    irnStatus: 'Generated',
    irnNumber: '7c31aa9081e289c09aa302bbce56311de12048995aae388410bc9318820088cc',
    ackNumber: '1126108992025',
    ackDate: '2026-11-10 11:30:00',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=IRN:7c31aa9081e289c09aa302bbce56311de12048995aae388410bc9318820088cc',
  },
];

export const EInvoicePage: React.FC = () => {
  const [invoices, setInvoices] = useState<EInvoiceRecord[]>(INITIAL_EINVOICES);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<EInvoiceRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [qrModalVisible, setQrModalVisible] = useState(false);
  const [form] = Form.useForm();

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const term = searchTerm.toLowerCase();
      return (
        inv.invoiceNumber.toLowerCase().includes(term) ||
        inv.customerName.toLowerCase().includes(term) ||
        inv.customerGstin.toLowerCase().includes(term)
      );
    });
  }, [invoices, searchTerm]);

  const handleAddInvoice = (values: any) => {
    const taxable = Number(values.taxableAmount) || 100000;
    const tax = Math.round(taxable * 0.18);
    const newInvoice: EInvoiceRecord = {
      id: `${invoices.length + 1}`,
      invoiceNumber: values.invoiceNumber || `INV-2026-00${invoices.length + 1}`,
      invoiceDate: values.invoiceDate || '2026-11-23',
      customerName: values.customerName || 'New Client Enterprise',
      customerGstin: values.customerGstin || '33AAAAA0000A1Z5',
      taxableAmount: taxable,
      taxAmount: tax,
      totalAmount: taxable + tax,
      irnStatus: values.irnStatus || 'Pending',
    };
    setInvoices([newInvoice, ...invoices]);
    setIsAddModalOpen(false);
    form.resetFields();
    message.success(`GST Invoice ${newInvoice.invoiceNumber} created!`);
  };

  const getStatusBadge = (status: 'Generated' | 'Pending' | 'Verified' | 'Cancelled') => {
    if (status === 'Generated' || status === 'Verified') {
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
          ✓ {status === 'Generated' ? 'Filed' : 'Verified'}
        </span>
      );
    }
    if (status === 'Pending') {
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
    }
    return (
      <span
        style={{
          backgroundColor: '#FEF2F2',
          color: '#EF4444',
          fontWeight: 800,
          fontSize: 12,
          padding: '4px 14px',
          borderRadius: 20,
        }}
      >
        Cancelled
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
            <ShieldCheck size={26} />
          </div>
          <div>
            <h1
              style={{
                fontSize: 20,
                fontWeight: 900,
                color: '#1E1B4B',
                margin: 0,
                letterSpacing: '-0.3px',
                lineHeight: 1.2,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <span>GST Invoices & E-Invoicing Ledger (IRN & QR)</span>
              <Tag color="default" style={{ borderRadius: 6, fontWeight: 600, fontSize: 11 }}>
                Portal: Not connected
              </Tag>
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Automated GST E-Invoicing compliant with NIC IRP specifications, B2B digitally signed IRN & QR embedding.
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
          New GST Invoice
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
                    <FileText size={14} /> INVOICE #
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Users size={14} /> CUSTOMER & GSTIN
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Wrench size={14} /> REFERENCE / TYPE
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <IndianRupee size={14} /> TAXABLE AMOUNT
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <IndianRupee size={14} /> GST AMOUNT
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={14} /> INVOICE DATE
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
              {filteredInvoices.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F3F4F6',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                    transition: 'background-color 0.2s',
                  }}
                >
                  {/* Invoice ID */}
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
                      {item.invoiceNumber}
                    </span>
                  </td>

                  {/* Customer Name & GSTIN */}
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ fontWeight: 700, color: '#1F2937', fontSize: 13 }}>
                      {item.customerName}
                    </div>
                    <div style={{ fontSize: 11, color: '#6B7280', fontFamily: 'monospace' }}>
                      {item.customerGstin}
                    </div>
                  </td>

                  {/* Reference / Type */}
                  <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12, fontWeight: 600 }}>
                    Tax Invoice (B2B)
                  </td>

                  {/* Taxable Amount */}
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#111827', fontSize: 13 }}>
                    ₹{item.taxableAmount.toLocaleString('en-IN')}
                  </td>

                  {/* GST Amount */}
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#4C1D95', fontSize: 13 }}>
                    ₹{item.taxAmount.toLocaleString('en-IN')}
                  </td>

                  {/* Date */}
                  <td style={{ padding: '14px 18px', color: '#6B7280', fontSize: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Calendar size={13} color="#9CA3AF" />
                      <span>{item.invoiceDate}</span>
                    </div>
                  </td>

                  {/* Status */}
                  <td style={{ padding: '14px 18px' }}>
                    {getStatusBadge(item.irnStatus)}
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <button
                      onClick={() => {
                        setSelectedInvoice(item);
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
          <span>Total GST Invoices : {filteredInvoices.length}</span>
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

      {/* View Detail Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4C1D95', fontWeight: 800 }}>
            <FileText size={18} />
            <span>Invoice Details - {selectedInvoice?.invoiceNumber}</span>
          </div>
        }
        open={isDetailModalOpen}
        onCancel={() => setIsDetailModalOpen(false)}
        footer={null}
        width={520}
      >
        {selectedInvoice && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Customer:</span>
              <span style={{ fontWeight: 700, color: '#111827' }}>{selectedInvoice.customerName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>GSTIN:</span>
              <span style={{ fontWeight: 600, color: '#111827', fontFamily: 'monospace' }}>{selectedInvoice.customerGstin}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Taxable Amount:</span>
              <span style={{ fontWeight: 800, color: '#111827' }}>₹{selectedInvoice.taxableAmount.toLocaleString('en-IN')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>GST (18%):</span>
              <span style={{ fontWeight: 800, color: '#4C1D95' }}>₹{selectedInvoice.taxAmount.toLocaleString('en-IN')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Grand Total:</span>
              <span style={{ fontWeight: 800, color: '#10B981', fontSize: 15 }}>₹{selectedInvoice.totalAmount.toLocaleString('en-IN')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
              <span style={{ color: '#6B7280' }}>Status:</span>
              <span>{getStatusBadge(selectedInvoice.irnStatus)}</span>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Invoice Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4C1D95', fontWeight: 800 }}>
            <Plus size={18} />
            <span>Create New GST Invoice</span>
          </div>
        }
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        onOk={() => form.submit()}
        okText="Create Invoice"
        okButtonProps={{
          style: {
            background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
            borderColor: '#4C1D95',
            borderRadius: 8,
            fontWeight: 700,
          },
        }}
      >
        <Form form={form} layout="vertical" onFinish={handleAddInvoice} style={{ marginTop: 14 }}>
          <Form.Item name="invoiceNumber" label="Invoice #" initialValue={`INV-2026-00${invoices.length + 1}`} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="customerName" label="Customer Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Apex Precision Tools Ltd" />
          </Form.Item>
          <Form.Item name="customerGstin" label="Customer GSTIN" rules={[{ required: true }]}>
            <Input placeholder="e.g. 33AAACM1234R1Z5" />
          </Form.Item>
          <Form.Item name="taxableAmount" label="Taxable Amount (₹)" rules={[{ required: true }]}>
            <Input type="number" placeholder="e.g. 500000" />
          </Form.Item>
          <Form.Item name="invoiceDate" label="Invoice Date" initialValue="2026-11-20">
            <Input placeholder="YYYY-MM-DD" />
          </Form.Item>
          <Form.Item name="irnStatus" label="Status" initialValue="Generated">
            <Select
              options={[
                { value: 'Generated', label: 'Filed / Generated' },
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

