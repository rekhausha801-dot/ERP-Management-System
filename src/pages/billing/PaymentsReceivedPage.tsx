import React, { useState, useMemo, useEffect } from 'react';
import { paymentService } from '../../services/paymentService';
import {
  Table,
  Button,
  Input,
  Select,
  Modal,
  Form,
  DatePicker,
  InputNumber,
  message,
} from 'antd';
import {
  CreditCard,
  Check,
  Clock,
  Plus,
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  Wallet,
  Building,
  Calendar,
  FileText,
  User,
  IndianRupee,
  Activity,
  Settings,
} from 'lucide-react';
import dayjs from 'dayjs';

export interface PaymentReceivedRecord {
  id: string;
  receiptNumber: string;
  paymentDate: string;
  customerName: string;
  customerCode: string;
  invoiceNumber: string;
  amountReceived: number;
  paymentMode: 'Bank Transfer (NEFT/RTGS)' | 'UPI' | 'Cheque' | 'Credit Card' | 'Cash';
  referenceTransactionId: string;
  status: 'Completed' | 'Pending' | 'Partially Allocated' | 'Unallocated' | 'Refunded';
  allocatedAmount: number;
  unallocatedAmount: number;
  bankAccount: string;
  notes?: string;
}

export const INITIAL_PAYMENTS: PaymentReceivedRecord[] = [
  {
    id: 'PAY-REC-01',
    receiptNumber: 'RCP-2026-101',
    paymentDate: '2026-11-18',
    customerName: 'Tata Steel Processing Ltd',
    customerCode: 'CUST-1001',
    invoiceNumber: 'INV-2026-089',
    amountReceived: 358720,
    paymentMode: 'Bank Transfer (NEFT/RTGS)',
    referenceTransactionId: 'UTR-HDFC-9948201',
    status: 'Completed',
    allocatedAmount: 358720,
    unallocatedAmount: 0,
    bankAccount: 'HDFC Corporate Current A/C #5020',
    notes: 'Full payment cleared against SO-1048 machinery delivery.',
  },
  {
    id: 'PAY-REC-02',
    receiptNumber: 'RCP-2026-102',
    paymentDate: '2026-11-17',
    customerName: 'Ashok Leyland Foundry Div',
    customerCode: 'CUST-1002',
    invoiceNumber: 'INV-2026-088',
    amountReceived: 201780,
    paymentMode: 'Bank Transfer (NEFT/RTGS)',
    referenceTransactionId: 'UTR-SBI-4418290',
    status: 'Completed',
    allocatedAmount: 201780,
    unallocatedAmount: 0,
    bankAccount: 'HDFC Corporate Current A/C #5020',
  },
  {
    id: 'PAY-REC-03',
    receiptNumber: 'RCP-2026-103',
    paymentDate: '2026-11-16',
    customerName: 'Lucas TVS Components Ltd',
    customerCode: 'CUST-1003',
    invoiceNumber: 'INV-2026-087',
    amountReceived: 150000,
    paymentMode: 'Cheque',
    referenceTransactionId: 'CHQ-882104 (ICICI)',
    status: 'Partially Allocated',
    allocatedAmount: 150000,
    unallocatedAmount: 0,
    bankAccount: 'ICICI Operational A/C #9914',
    notes: 'Part-settlement for PLC controllers (Inv balance: ₹158,275).',
  },
  {
    id: 'PAY-REC-04',
    receiptNumber: 'RCP-2026-104',
    paymentDate: '2026-11-15',
    customerName: 'Apex Precision Engineering',
    customerCode: 'CUST-1005',
    invoiceNumber: 'Advance Deposit',
    amountReceived: 50000,
    paymentMode: 'UPI',
    referenceTransactionId: 'UPI-AXIS-331089',
    status: 'Unallocated',
    allocatedAmount: 0,
    unallocatedAmount: 50000,
    bankAccount: 'HDFC Corporate Current A/C #5020',
    notes: 'Advance booking token for high-precision tooling.',
  },
];

export const PaymentsReceivedPage: React.FC = () => {
  const [payments, setPayments] = useState<PaymentReceivedRecord[]>([]);

  const fetchPayments = async () => {
    try {
      const rows = await paymentService.getAll();
      setPayments(
        (Array.isArray(rows) ? rows : []).map((p: any, idx: number) => ({
          id: p.id,
          receiptNo: p.receiptNumber || p.paymentNumber || `RCP-${1001 + idx}`,
          customerName: p.customer?.name || p.customerName || '-',
          invoiceRef: p.invoice?.invoiceNumber || p.invoiceId || '-',
          amount: Number(p.amount) || 0,
          method: p.paymentMethod || p.method || 'Bank Transfer',
          date: p.paymentDate ? String(p.paymentDate).split('T')[0] : '-',
          status: p.status === 'COMPLETED' || p.status === 'PAID' ? 'Paid' : p.status === 'PARTIAL' ? 'Partial' : 'Pending',
          notes: p.notes || '',
        })) as any
      );
    } catch {}
  };

  useEffect(() => {
    fetchPayments();
  }, []);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<PaymentReceivedRecord | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const [form] = Form.useForm();

  // Filters
  const filteredData = useMemo(() => {
    return payments.filter((item) => {
      const q = (searchText || '').toLowerCase();
      const matchSearch =
        (item.receiptNumber || '').toLowerCase().includes(q) ||
        (item.customerName || '').toLowerCase().includes(q) ||
        (item.customerCode || '').toLowerCase().includes(q) ||
        (item.invoiceNumber || '').toLowerCase().includes(q) ||
        (item.referenceTransactionId || '').toLowerCase().includes(q);

      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'Paid' && (item.status === 'Completed' || item.status === 'Partially Allocated')) ||
        (statusFilter === 'Pending' && (item.status === 'Pending' || item.status === 'Unallocated'));

      return matchSearch && matchStatus;
    });
  }, [payments, searchText, statusFilter]);

  const handleSavePayment = async (values: any) => {
    try {
      const pmMap: Record<string, string> = {
        Cash: 'CASH',
        UPI: 'UPI',
        Card: 'CARD',
        'Bank Transfer': 'BANK_TRANSFER',
        'Bank Transfer (NEFT/RTGS)': 'BANK_TRANSFER',
        Cheque: 'CHEQUE',
      };
      const created = await paymentService.create({
        amount: Number(values.amountReceived) || 10000,
        method: pmMap[values.paymentMode] || 'BANK_TRANSFER',
        paymentDate: values.paymentDate ? values.paymentDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
        notes: values.notes || (values.customerName ? `Customer: ${values.customerName}` : undefined),
      });
      message.success(`Payment collection receipt ${created?.receiptNumber || ''} recorded!`);
      setCreateModalOpen(false);
      form.resetFields();
      fetchPayments();
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to record payment');
    }
  };

  const renderPaymentMethod = (pm?: PaymentReceivedRecord['paymentMode']) => {
    const mode = pm || '';
    let icon = <Wallet size={13} color="#4C1D95" />;
    let label = 'Cash';

    if (mode.includes('UPI')) {
      icon = <span style={{ fontSize: 11, fontWeight: 900, color: '#059669' }}>▲</span>;
      label = 'UPI';
    } else if (mode.includes('Credit Card')) {
      icon = <CreditCard size={13} color="#4C1D95" />;
      label = 'Card';
    } else if (mode.includes('Bank Transfer') || mode.includes('NEFT')) {
      icon = <Building size={13} color="#4C1D95" />;
      label = 'Bank Transfer';
    } else if (mode.includes('Cheque')) {
      icon = <Building size={13} color="#4C1D95" />;
      label = 'Cheque';
    }

    return (
      <span
        style={{
          backgroundColor: '#F3E8FF',
          color: '#1E1B4B',
          fontWeight: 700,
          fontSize: 12,
          padding: '4px 14px',
          borderRadius: 20,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          border: '1px solid #DDD6FE',
        }}
      >
        {icon}
        {label}
      </span>
    );
  };

  const renderStatus = (st: PaymentReceivedRecord['status']) => {
    if (st === 'Completed') {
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
          <Check size={13} color="#16A34A" /> Paid
        </span>
      );
    }
    if (st === 'Partially Allocated') {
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
          <Clock size={13} color="#D97706" /> Partial
        </span>
      );
    }
    return (
      <span
        style={{
          backgroundColor: '#EFF6FF',
          color: '#2563EB',
          fontWeight: 800,
          fontSize: 11.5,
          padding: '4px 14px',
          borderRadius: 20,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          border: '1px solid #DBEAFE',
        }}
      >
        <Clock size={13} color="#2563EB" /> Pending
      </span>
    );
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
            <CreditCard size={26} color="#FFFFFF" />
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
              Customer Payments
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Manage and track customer payment collections with ease and transparency.
            </p>
          </div>
        </div>

        <Button
          type="primary"
          icon={<Plus size={15} />}
          onClick={() => setCreateModalOpen(true)}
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
          Add Payment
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
                    <FileText size={14} /> Receipt #
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <User size={14} /> Customer Name
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <FileText size={14} /> Invoice Ref
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <IndianRupee size={14} /> Amount
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <CreditCard size={14} /> Payment Method
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={14} /> Date
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Activity size={14} /> Status
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <Settings size={14} /> Actions
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F3F4F6',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                    transition: 'background-color 0.2s',
                  }}
                >
                  {/* Receipt # */}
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
                      {item.receiptNumber}
                    </span>
                  </td>

                  {/* Customer Name */}
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                      {item.customerName}
                    </div>
                  </td>

                  {/* Invoice Ref */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 700, color: '#374151', fontSize: 12.5 }}>
                      {item.invoiceNumber}
                    </span>
                  </td>

                  {/* Amount */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 800, color: '#4C1D95', fontSize: 13.5 }}>
                      ₹{Number(item.amountReceived ?? (item as any).amount ?? 0).toLocaleString()}
                    </span>
                  </td>

                  {/* Payment Method */}
                  <td style={{ padding: '14px 18px' }}>
                    {renderPaymentMethod(item.paymentMode)}
                  </td>

                  {/* Date */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#374151', fontWeight: 600, fontSize: 12 }}>
                      <Calendar size={13} color="#4C1D95" />
                      {item.paymentDate}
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
                        setDetailModalOpen(true);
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
            Total Payments : {filteredData.length}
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

      {/* RECORD PAYMENT RECEIPT MODAL */}
      <Modal
        title={null}
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        footer={null}
        width={560}
      >
        <div style={{ padding: '8px 4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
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
              <CreditCard size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1E1B4B' }}>
                Record Customer Payment
              </h3>
              <p style={{ margin: 0, fontSize: 12, color: '#6B7280' }}>
                Capture incoming remittance, UPI, or cheque payment
              </p>
            </div>
          </div>

          <Form form={form} layout="vertical" onFinish={handleSavePayment}>
            <Form.Item
              name="customerName"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Customer Name</span>}
              rules={[{ required: true, message: 'Customer name is required' }]}
            >
              <Input placeholder="e.g. Tata Steel Processing Ltd" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item
                name="invoiceNumber"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Target Invoice #</span>}
                initialValue="INV-2026-090"
              >
                <Input placeholder="e.g. INV-2026-090" style={{ borderRadius: 10, height: 38 }} />
              </Form.Item>

              <Form.Item
                name="amountReceived"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Amount (₹)</span>}
                rules={[{ required: true, message: 'Amount is required' }]}
                initialValue={50000}
              >
                <Input type="number" placeholder="50000" style={{ borderRadius: 10, height: 38 }} />
              </Form.Item>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item
                name="paymentMode"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Payment Mode</span>}
                initialValue="Bank Transfer (NEFT/RTGS)"
              >
                <Select
                  style={{ height: 38 }}
                  options={[
                    { value: 'Bank Transfer (NEFT/RTGS)', label: 'Bank Transfer' },
                    { value: 'UPI', label: 'UPI' },
                    { value: 'Cash', label: 'Cash' },
                    { value: 'Cheque', label: 'Cheque' },
                    { value: 'Credit Card', label: 'Card' },
                  ]}
                />
              </Form.Item>

              <Form.Item
                name="status"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Status</span>}
                initialValue="Completed"
              >
                <Select
                  style={{ height: 38 }}
                  options={[
                    { value: 'Completed', label: 'Paid' },
                    { value: 'Partially Allocated', label: 'Partial' },
                    { value: 'Pending', label: 'Pending' },
                  ]}
                />
              </Form.Item>
            </div>

            <Form.Item
              name="notes"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Remarks / Reference</span>}
            >
              <Input.TextArea rows={2} placeholder="Optional details..." style={{ borderRadius: 10 }} />
            </Form.Item>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
              <Button onClick={() => setCreateModalOpen(false)} style={{ borderRadius: 18 }}>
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
                Save Payment
              </Button>
            </div>
          </Form>
        </div>
      </Modal>

      {/* VIEW PAYMENT MODAL */}
      <Modal
        title={null}
        open={detailModalOpen}
        onCancel={() => setDetailModalOpen(false)}
        footer={null}
        width={520}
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
                <CreditCard size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1E1B4B' }}>
                  {selectedRecord.receiptNumber}
                </h3>
                <p style={{ margin: 0, fontSize: 12, color: '#6B7280' }}>
                  {selectedRecord.customerName}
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
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Invoice Number</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#1E1B4B' }}>{selectedRecord.invoiceNumber}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Payment Method</div>
                <div style={{ marginTop: 2 }}>{renderPaymentMethod(selectedRecord.paymentMode)}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Amount Received</div>
                <div style={{ fontSize: 16, fontWeight: 900, color: '#059669' }}>₹{selectedRecord.amountReceived.toLocaleString()}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Status</div>
                <div style={{ marginTop: 2 }}>{renderStatus(selectedRecord.status)}</div>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Payment Date</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B' }}>{selectedRecord.paymentDate}</div>
              </div>
            </div>

            {selectedRecord.notes && (
              <div style={{ marginBottom: 16, padding: '10px 14px', backgroundColor: '#F9FAFB', borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Remarks</div>
                <div style={{ fontSize: 12.5, color: '#374151' }}>{selectedRecord.notes}</div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button onClick={() => setDetailModalOpen(false)} style={{ borderRadius: 18 }}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PaymentsReceivedPage;

