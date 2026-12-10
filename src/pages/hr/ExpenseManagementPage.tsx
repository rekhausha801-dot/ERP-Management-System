import React, { useEffect, useState } from 'react';
import { expenseService } from '../../services/expenseService';
import {
  Table,
  Button,
  Input,
  Select,
  DatePicker,
  Modal,
  Form,
  Space,
  App,
} from 'antd';
import {
  FileText,
  Plane,
  Settings,
  Fuel,
  Wrench,
  Wallet,
  CreditCard,
  Building,
  Check,
  Clock,
  Eye,
  Plus,
  ChevronLeft,
  ChevronRight,
  Search,
  Calendar,
  Hash,
  LayoutGrid,
  IndianRupee,
  Zap,
} from 'lucide-react';

export interface ExpenseRecord {
  id: string;
  expenseId: string;
  category: 'Travel' | 'Spare Parts' | 'Fuel' | 'Maintenance';
  description: string;
  amount: number;
  paymentMethod: 'Cash' | 'UPI' | 'Card' | 'Bank Transfer';
  date: string;
  status: 'Paid' | 'Pending' | 'Approved';
  notes?: string;
}

const INITIAL_EXPENSES: ExpenseRecord[] = [
  {
    id: '1',
    expenseId: 'EXP-001',
    category: 'Travel',
    description: 'Technician site visit',
    amount: 500,
    paymentMethod: 'Cash',
    date: '21-11-2026',
    status: 'Paid',
    notes: 'Bus and local transport for urgent client site visit.',
  },
  {
    id: '2',
    expenseId: 'EXP-002',
    category: 'Spare Parts',
    description: 'Motor replacement parts',
    amount: 2500,
    paymentMethod: 'UPI',
    date: '21-11-2026',
    status: 'Paid',
    notes: 'Purchased 2 units of replacement capacitors and bearings.',
  },
  {
    id: '3',
    expenseId: 'EXP-003',
    category: 'Fuel',
    description: 'Technician travel fuel',
    amount: 1200,
    paymentMethod: 'Card',
    date: '20-11-2026',
    status: 'Pending',
    notes: 'Field service van fuel refilling (Shell Fuel Station).',
  },
  {
    id: '4',
    expenseId: 'EXP-004',
    category: 'Maintenance',
    description: 'Tool maintenance',
    amount: 800,
    paymentMethod: 'Bank Transfer',
    date: '19-11-2026',
    status: 'Approved',
    notes: 'Drill machine servicing and calibration fees.',
  },
];

export const ExpenseManagementPage: React.FC = () => {
  const { message } = App.useApp();
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);

  const fetchExpenses = async () => {
    try {
      const rows = await expenseService.getAll();
      setExpenses(
        (Array.isArray(rows) ? rows : []).map((e: any, idx: number) => ({
          id: e.id,
          expenseId: e.expenseNumber || e.expenseId || `EXP-${String(idx + 1).padStart(3, '0')}`,
          category: e.category || 'Travel',
          description: e.description || e.title || '-',
          amount: Number(e.amount) || 0,
          paymentMethod: e.paymentMethod || 'Cash',
          date: e.expenseDate ? String(e.expenseDate).split('T')[0] : (e.createdAt ? String(e.createdAt).split('T')[0] : '-'),
          status: e.status || 'Pending',
          notes: e.notes || '',
        })) as any
      );
    } catch {
      message.error('Failed to load expenses');
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<ExpenseRecord | null>(null);
  const [form] = Form.useForm();

  // Filter Logic
  const filteredExpenses = expenses.filter((item) => {
    const matchSearch =
      item.expenseId.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase()) ||
      item.paymentMethod.toLowerCase().includes(search.toLowerCase());

    const matchCategory = categoryFilter === 'ALL' || item.category === categoryFilter;
    const matchStatus = statusFilter === 'ALL' || item.status === statusFilter;

    return matchSearch && matchCategory && matchStatus;
  });

  const handleAddExpense = async (values: any) => {
    try {
      const pmMap: Record<string, string> = {
        Cash: 'CASH',
        UPI: 'UPI',
        Card: 'CARD',
        'Bank Transfer': 'BANK_TRANSFER',
        Cheque: 'CHEQUE',
      };
      await expenseService.create({
        category: values.category || 'Travel',
        description: values.description,
        amount: Number(values.amount) || 500,
        paymentMethod: pmMap[values.paymentMethod] || 'CASH',
        expenseDate: new Date().toISOString().split('T')[0],
        notes: values.notes || 'Expense logged successfully.',
      });
      message.success('Expense created successfully!');
      setIsAddModalOpen(false);
      form.resetFields();
      fetchExpenses();
    } catch {
      message.error('Failed to create expense');
    }
  };

  const renderCategory = (c: ExpenseRecord['category']) => {
    let icon = <Plane size={13} color="#4C1D95" />;
    if (c === 'Spare Parts') {
      icon = <Settings size={13} color="#4C1D95" />;
    } else if (c === 'Fuel') {
      icon = <Fuel size={13} color="#4C1D95" />;
    } else if (c === 'Maintenance') {
      icon = <Wrench size={13} color="#4C1D95" />;
    }

    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#1E1B4B', fontSize: 13 }}>
        {icon}
        {c}
      </span>
    );
  };

  const renderPaymentMethod = (pm: ExpenseRecord['paymentMethod']) => {
    let icon = <Wallet size={13} color="#4C1D95" />;
    if (pm === 'UPI') {
      icon = <span style={{ fontSize: 11, fontWeight: 900, color: '#059669' }}>▲</span>;
    } else if (pm === 'Card') {
      icon = <CreditCard size={13} color="#4C1D95" />;
    } else if (pm === 'Bank Transfer') {
      icon = <Building size={13} color="#4C1D95" />;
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
        {pm}
      </span>
    );
  };

  const renderStatus = (st: ExpenseRecord['status']) => {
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
    if (st === 'Pending') {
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
          border: '1px solid #BFDBFE',
        }}
      >
        <Check size={13} color="#2563EB" /> Approved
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
            <FileText size={26} color="#FFFFFF" />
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
              Expenses Management
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Manage and track all expenses with ease and transparency.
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
          Add Expense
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Hash size={13} /> Expense ID
                  </div>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <LayoutGrid size={13} /> Expense Category
                  </div>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <FileText size={13} /> Description
                  </div>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <IndianRupee size={13} /> Amount
                  </div>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <CreditCard size={13} /> Payment Method
                  </div>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={13} /> Date
                  </div>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Zap size={13} /> Status
                  </div>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
                    <Settings size={13} /> Actions
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F3F4F6',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                    transition: 'background-color 0.2s',
                  }}
                >
                  {/* Expense ID */}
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
                      {item.expenseId}
                    </span>
                  </td>

                  {/* Expense Category */}
                  <td style={{ padding: '14px 18px' }}>
                    {renderCategory(item.category)}
                  </td>

                  {/* Description */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 600, color: '#374151', fontSize: 13 }}>
                      {item.description}
                    </span>
                  </td>

                  {/* Amount */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 800, color: '#4C1D95', fontSize: 13.5 }}>
                      ₹{item.amount.toLocaleString()}
                    </span>
                  </td>

                  {/* Payment Method */}
                  <td style={{ padding: '14px 18px' }}>
                    {renderPaymentMethod(item.paymentMethod)}
                  </td>

                  {/* Date */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#374151', fontWeight: 600, fontSize: 12 }}>
                      <Calendar size={13} color="#4C1D95" />
                      {item.date}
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
                        setSelectedExpense(item);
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
            Total Expenses : {filteredExpenses.length}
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

      {/* ADD EXPENSE MODAL */}
      <Modal
        title={null}
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        footer={null}
        width={540}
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
              <FileText size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1E1B4B' }}>
                Add New Expense
              </h3>
              <p style={{ margin: 0, fontSize: 12, color: '#6B7280' }}>
                Log operational, travel, or tool maintenance expenditure
              </p>
            </div>
          </div>

          <Form form={form} layout="vertical" onFinish={handleAddExpense}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item
                name="category"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Expense Category</span>}
                rules={[{ required: true }]}
                initialValue="Travel"
              >
                <Select
                  style={{ height: 38 }}
                  options={[
                    { value: 'Travel', label: 'Travel' },
                    { value: 'Spare Parts', label: 'Spare Parts' },
                    { value: 'Fuel', label: 'Fuel' },
                    { value: 'Maintenance', label: 'Maintenance' },
                  ]}
                />
              </Form.Item>

              <Form.Item
                name="amount"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Amount (₹)</span>}
                rules={[{ required: true, message: 'Amount is required' }]}
                initialValue={500}
              >
                <Input type="number" placeholder="500" style={{ borderRadius: 10, height: 38 }} />
              </Form.Item>
            </div>

            <Form.Item
              name="description"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Description</span>}
              rules={[{ required: true, message: 'Description is required' }]}
            >
              <Input placeholder="e.g. Technician site visit" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item
                name="paymentMethod"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Payment Method</span>}
                initialValue="Cash"
              >
                <Select
                  style={{ height: 38 }}
                  options={[
                    { value: 'Cash', label: 'Cash' },
                    { value: 'UPI', label: 'UPI' },
                    { value: 'Card', label: 'Card' },
                    { value: 'Bank Transfer', label: 'Bank Transfer' },
                  ]}
                />
              </Form.Item>

              <Form.Item
                name="status"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Status</span>}
                initialValue="Paid"
              >
                <Select
                  style={{ height: 38 }}
                  options={[
                    { value: 'Paid', label: 'Paid' },
                    { value: 'Pending', label: 'Pending' },
                    { value: 'Approved', label: 'Approved' },
                  ]}
                />
              </Form.Item>
            </div>

            <Form.Item
              name="notes"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Notes / Remarks</span>}
            >
              <Input.TextArea rows={2} placeholder="Optional details..." style={{ borderRadius: 10 }} />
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
                Save Expense
              </Button>
            </div>
          </Form>
        </div>
      </Modal>

      {/* VIEW EXPENSE MODAL */}
      <Modal
        title={null}
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={null}
        width={500}
      >
        {selectedExpense && (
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
                <FileText size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1E1B4B' }}>
                  {selectedExpense.expenseId} • {selectedExpense.category}
                </h3>
                <p style={{ margin: 0, fontSize: 12, color: '#6B7280' }}>
                  {selectedExpense.description}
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
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Amount</div>
                <div style={{ fontSize: 16, fontWeight: 900, color: '#4C1D95' }}>₹{selectedExpense.amount.toLocaleString()}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Payment Method</div>
                <div style={{ marginTop: 2 }}>{renderPaymentMethod(selectedExpense.paymentMethod)}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Date</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B' }}>{selectedExpense.date}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Status</div>
                <div style={{ marginTop: 2 }}>{renderStatus(selectedExpense.status)}</div>
              </div>
            </div>

            {selectedExpense.notes && (
              <div style={{ marginBottom: 16, padding: '10px 14px', backgroundColor: '#F9FAFB', borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Notes</div>
                <div style={{ fontSize: 12.5, color: '#374151' }}>{selectedExpense.notes}</div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button onClick={() => setIsViewModalOpen(false)} style={{ borderRadius: 18 }}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ExpenseManagementPage;

