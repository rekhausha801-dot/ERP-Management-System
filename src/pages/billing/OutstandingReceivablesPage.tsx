import React, { useState, useMemo, useEffect } from 'react';
import { paymentService } from '../../services/paymentService';
import { reportsService } from '../../services/reportsService';
import {
  Table,
  Button,
  Input,
  Select,
  Modal,
  Form,
  InputNumber,
  DatePicker,
  App,
} from 'antd';
import {
  Clock,
  Check,
  Plus,
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  Wallet,
  Building,
  Calendar,
  AlertTriangle,
  User,
  FileText,
  Users,
  Wrench,
  IndianRupee,
  Zap,
  Settings,
} from 'lucide-react';
import dayjs from 'dayjs';
import { ReceivableInvoiceRecord } from './billingData';
import { INITIAL_RECEIVABLES } from './billingMockData';

export const OutstandingReceivablesPage: React.FC = () => {
  const { message } = App.useApp();
  const [receivables, setReceivables] = useState<ReceivableInvoiceRecord[]>(INITIAL_RECEIVABLES);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Record Collection Modal
  const [isCollectModalOpen, setIsCollectModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ReceivableInvoiceRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [form] = Form.useForm();

  // Filtered List
  const filteredData = useMemo(() => {
    return receivables.filter((item) => {
      const matchSearch =
        item.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.customerCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.salesOrderRef.toLowerCase().includes(searchTerm.toLowerCase());

      const matchStatus = statusFilter === 'ALL' || item.collectionStatus === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [receivables, searchTerm, statusFilter]);

  useEffect(() => {
    reportsService.getPendingPayments({ limit: 50 }).catch(() => null);
  }, []);

  const handleSaveCollection = async (values: any) => {
    if (!selectedRecord) return;
    const paid = Number(values.paymentAmount) || 0;
    const newBal = Math.max(0, selectedRecord.outstandingBalance - paid);

    if (paid > 0) {
      try {
        await paymentService.create({
          invoiceId: selectedRecord.id,
          amount: paid,
          paymentMethod: values.paymentMode || 'CASH',
          referenceNumber: values.referenceNumber || `COL-${Date.now()}`,
          notes: values.remarks || `Collection for ${selectedRecord.invoiceNumber}`,
        });
      } catch {
        // keep UI responsive if invoiceId is a local mock ID
      }
    }

    const updated = receivables.map((r) =>
      r.id === selectedRecord.id
        ? {
            ...r,
            amountReceived: r.amountReceived + paid,
            outstandingBalance: newBal,
            collectionStatus: (newBal === 0 ? 'Paid' : 'Partially Paid') as any,
          }
        : r
    );

    setReceivables(updated);
    message.success(`Collection of ₹${paid.toLocaleString()} recorded for ${selectedRecord.invoiceNumber}!`);
    setIsCollectModalOpen(false);
    form.resetFields();
  };

  const renderStatus = (st: ReceivableInvoiceRecord['collectionStatus']) => {
    if (st === 'Paid') {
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
    if (st === 'Partially Paid') {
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
      {/* 1. Header Hero Card matching purple theme */}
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
            <Clock size={26} color="#FFFFFF" />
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
              Pending Payments
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Manage and track outstanding customer balances, due dates, and pending collections.
            </p>
          </div>
        </div>

        <Button
          type="primary"
          icon={<Plus size={15} />}
          onClick={() => {
            if (receivables.length > 0) {
              setSelectedRecord(receivables[0]);
              setIsCollectModalOpen(true);
            }
          }}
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
          Record Collection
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
                    <FileText size={14} /> Invoice #
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Users size={14} /> Customer Name
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Wrench size={14} /> Sales Order Ref
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <IndianRupee size={14} /> Total Amount
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <IndianRupee size={14} /> Outstanding Due
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={14} /> Due Date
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
              {filteredData.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F3F4F6',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                    transition: 'background-color 0.2s',
                  }}
                >
                  {/* Invoice # */}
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

                  {/* Customer Name */}
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                      {item.customerName}
                    </div>
                  </td>

                  {/* Sales Order Ref */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 700, color: '#374151', fontSize: 12.5 }}>
                      {item.salesOrderRef}
                    </span>
                  </td>

                  {/* Total Amount */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 700, color: '#374151', fontSize: 13 }}>
                      ₹{item.invoiceAmount.toLocaleString()}
                    </span>
                  </td>

                  {/* Outstanding Due */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 800, color: '#4C1D95', fontSize: 13.5 }}>
                      ₹{item.outstandingBalance.toLocaleString()}
                    </span>
                  </td>

                  {/* Due Date */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#374151', fontWeight: 600, fontSize: 12 }}>
                      <Calendar size={13} color="#4C1D95" />
                      {item.dueDate}
                    </span>
                  </td>

                  {/* Status */}
                  <td style={{ padding: '14px 18px' }}>
                    {renderStatus(item.collectionStatus)}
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
            Total Pending Invoices : {filteredData.length}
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

      {/* RECORD COLLECTION MODAL */}
      <Modal
        title={null}
        open={isCollectModalOpen}
        onCancel={() => setIsCollectModalOpen(false)}
        footer={null}
        width={540}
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
                <Clock size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1E1B4B' }}>
                  Record Payment Collection
                </h3>
                <p style={{ margin: 0, fontSize: 12, color: '#6B7280' }}>
                  {selectedRecord.invoiceNumber} • {selectedRecord.customerName}
                </p>
              </div>
            </div>

            <Form form={form} layout="vertical" onFinish={handleSaveCollection}>
              <div
                style={{
                  backgroundColor: '#FAF5FF',
                  borderRadius: 12,
                  padding: '12px 16px',
                  marginBottom: 16,
                  border: '1px solid #EDE9FE',
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ fontSize: 11, color: '#6B7280' }}>Total Invoice Amount</div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#1E1B4B' }}>₹{selectedRecord.invoiceAmount.toLocaleString()}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#6B7280' }}>Current Balance Due</div>
                  <div style={{ fontSize: 15, fontWeight: 900, color: '#D97706' }}>₹{selectedRecord.outstandingBalance.toLocaleString()}</div>
                </div>
              </div>

              <Form.Item
                name="paymentAmount"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Payment Amount Received (₹)</span>}
                rules={[{ required: true, message: 'Please enter collection amount' }]}
                initialValue={selectedRecord.outstandingBalance}
              >
                <InputNumber style={{ width: '100%', height: 38 }} min={1} max={selectedRecord.outstandingBalance} />
              </Form.Item>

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
                    { value: 'Cheque', label: 'Cheque' },
                    { value: 'Cash', label: 'Cash' },
                  ]}
                />
              </Form.Item>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
                <Button onClick={() => setIsCollectModalOpen(false)} style={{ borderRadius: 18 }}>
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
                  Confirm Collection
                </Button>
              </div>
            </Form>
          </div>
        )}
      </Modal>

      {/* VIEW DETAILS MODAL */}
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
                <Clock size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1E1B4B' }}>
                  {selectedRecord.invoiceNumber}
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
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Sales Order Ref</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#1E1B4B' }}>{selectedRecord.salesOrderRef}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Due Date</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#4C1D95' }}>{selectedRecord.dueDate}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Total Invoiced</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#1E1B4B' }}>₹{selectedRecord.invoiceAmount.toLocaleString()}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Balance Due</div>
                <div style={{ fontSize: 16, fontWeight: 900, color: '#D97706' }}>₹{selectedRecord.outstandingBalance.toLocaleString()}</div>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Status</div>
                <div style={{ marginTop: 2 }}>{renderStatus(selectedRecord.collectionStatus)}</div>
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

export default OutstandingReceivablesPage;

