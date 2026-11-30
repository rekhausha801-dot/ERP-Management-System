import React, { useState } from 'react';
import { 
  CreditCard, 
  Search, 
  Plus, 
  Eye, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  Building2,
  DollarSign,
  Receipt
} from 'lucide-react';
import { Modal, Form, Input, Select, message } from 'antd';

interface SupplierBill {
  id: string;
  billNo: string;
  poNo: string;
  supplier: string;
  billDate: string;
  dueDate: string;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: 'Paid' | 'Partially Paid' | 'Due' | 'Overdue';
}

const INITIAL_BILLS: SupplierBill[] = [
  {
    id: '1',
    billNo: 'BILL-2026-092',
    poNo: 'PO-2026-1048',
    supplier: 'ABC Suppliers',
    billDate: '24-11-2026',
    dueDate: '10-12-2026',
    totalAmount: 62500,
    paidAmount: 62500,
    balanceAmount: 0,
    status: 'Paid'
  },
  {
    id: '2',
    billNo: 'BILL-2026-091',
    poNo: 'PO-2026-1047',
    supplier: 'Global Tech Solutions',
    billDate: '22-11-2026',
    dueDate: '05-12-2026',
    totalAmount: 48750,
    paidAmount: 20000,
    balanceAmount: 28750,
    status: 'Partially Paid'
  },
  {
    id: '3',
    billNo: 'BILL-2026-090',
    poNo: 'PO-2026-1046',
    supplier: 'Precision Parts Ltd',
    billDate: '20-11-2026',
    dueDate: '25-11-2026',
    totalAmount: 35000,
    paidAmount: 0,
    balanceAmount: 35000,
    status: 'Due'
  },
  {
    id: '4',
    billNo: 'BILL-2026-089',
    poNo: 'PO-2026-1040',
    supplier: 'Metro Traders',
    billDate: '10-11-2026',
    dueDate: '20-11-2026',
    totalAmount: 28900,
    paidAmount: 0,
    balanceAmount: 28900,
    status: 'Overdue'
  },
  {
    id: '5',
    billNo: 'BILL-2026-088',
    poNo: 'PO-2026-1044',
    supplier: 'Elite Components',
    billDate: '15-11-2026',
    dueDate: '30-11-2026',
    totalAmount: 41200,
    paidAmount: 41200,
    balanceAmount: 0,
    status: 'Paid'
  }
];

export const ServiceSupplierPaymentsPage: React.FC = () => {
  const [bills, setBills] = useState<SupplierBill[]>(INITIAL_BILLS);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [supplierFilter, setSupplierFilter] = useState('ALL');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedBill, setSelectedBill] = useState<SupplierBill | null>(null);
  const [paymentForm] = Form.useForm();

  const filteredBills = bills.filter(b => {
    const matchesSearch = 
      b.billNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.poNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.supplier.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
    const matchesSupplier = supplierFilter === 'ALL' || b.supplier === supplierFilter;
    return matchesSearch && matchesStatus && matchesSupplier;
  });

  const getStatusBadge = (status: SupplierBill['status']) => {
    switch (status) {
      case 'Paid':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '3px 12px',
            borderRadius: 14,
            fontSize: 11.5,
            fontWeight: 700,
            backgroundColor: '#DCFCE7',
            color: '#15803D'
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#16A34A' }} />
            Paid
          </span>
        );
      case 'Partially Paid':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '3px 12px',
            borderRadius: 14,
            fontSize: 11.5,
            fontWeight: 700,
            backgroundColor: '#DBEAFE',
            color: '#1D4ED8'
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#2563EB' }} />
            Partially Paid
          </span>
        );
      case 'Due':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '3px 12px',
            borderRadius: 14,
            fontSize: 11.5,
            fontWeight: 700,
            backgroundColor: '#FEF3C7',
            color: '#D97706'
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
            Due
          </span>
        );
      case 'Overdue':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '3px 12px',
            borderRadius: 14,
            fontSize: 11.5,
            fontWeight: 700,
            backgroundColor: '#FEE2E2',
            color: '#DC2626'
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#EF4444' }} />
            Overdue
          </span>
        );
    }
  };

  const handleOpenPayment = (bill?: SupplierBill) => {
    setSelectedBill(bill || null);
    if (bill) {
      paymentForm.setFieldsValue({
        supplier: bill.supplier,
        billNo: bill.billNo,
        amount: bill.balanceAmount,
        method: 'NEFT',
        ref: ''
      });
    } else {
      paymentForm.setFieldsValue({
        supplier: 'ABC Suppliers',
        billNo: 'BILL-2026-092',
        amount: 25000,
        method: 'NEFT',
        ref: ''
      });
    }
    setShowPaymentModal(true);
  };

  const handleConfirmPayment = (values: any) => {
    if (selectedBill) {
      const payAmount = Number(values.amount || 0);
      setBills(prev => prev.map(b => {
        if (b.id === selectedBill.id) {
          const newPaid = b.paidAmount + payAmount;
          const newBal = Math.max(0, b.totalAmount - newPaid);
          const newStatus = newBal === 0 ? 'Paid' : 'Partially Paid';
          return { ...b, paidAmount: newPaid, balanceAmount: newBal, status: newStatus };
        }
        return b;
      }));
    }
    message.success('Supplier payment recorded successfully!');
    setShowPaymentModal(false);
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
      {/* 1. HERO HEADER BANNER */}
      <div style={{
        borderRadius: 24,
        padding: '24px 30px',
        background: 'linear-gradient(135deg, #F3EEFE 0%, #FFFFFF 50%, #EDE9FE 100%)',
        border: '1px solid #ECE8F6',
        boxShadow: '0 4px 20px rgba(84, 33, 168, 0.04)',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, zIndex: 2 }}>
          <div style={{
            width: 58,
            height: 58,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            boxShadow: '0 6px 16px rgba(75, 0, 130, 0.28)',
          }}>
            <CreditCard size={28} />
          </div>
          <div>
            <h1 style={{
              fontSize: 24,
              fontWeight: 900,
              color: '#1E1B4B',
              margin: 0,
              letterSpacing: '-0.3px',
            }}>
              Supplier Payments & Invoices
            </h1>
            <p style={{
              fontSize: 13,
              color: '#6B7280',
              margin: '4px 0 0 0',
              fontWeight: 600,
            }}>
              Manage supplier bills, schedule pending payments, and track vendor accounts payable.
            </p>
          </div>
        </div>

        <button 
          onClick={() => handleOpenPayment()}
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
            zIndex: 2,
            transition: 'all 0.2s',
          }}
        >
          <Plus size={16} />
          Record Payment
        </button>
      </div>

      {/* 2. STATS / KPI CARDS */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
        gap: 16,
      }}>
        {/* Total Payable */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Total Payable
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#1E1B4B', marginTop: 4 }}>
              ₹92,650
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#D97706', marginTop: 4 }}>
              Outstanding vendor balance
            </div>
          </div>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: '#FEF3C7',
            color: '#D97706',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <DollarSign size={24} />
          </div>
        </div>

        {/* Paid This Month */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Paid This Month
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#1E1B4B', marginTop: 4 }}>
              ₹1,23,700
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#16A34A', marginTop: 4 }}>
              ↑ 18% vs last month
            </div>
          </div>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: '#DCFCE7',
            color: '#16A34A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <CheckCircle2 size={24} />
          </div>
        </div>

        {/* Overdue Amount */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Overdue Amount
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#DC2626', marginTop: 4 }}>
              ₹28,900
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#DC2626', marginTop: 4 }}>
              1 Invoice Overdue
            </div>
          </div>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: '#FEE2E2',
            color: '#DC2626',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <AlertTriangle size={24} />
          </div>
        </div>

        {/* Active Suppliers */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Active Suppliers
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#1E1B4B', marginTop: 4 }}>
              18
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#7544D6', marginTop: 4 }}>
              All verified vendors
            </div>
          </div>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: '#EDE9FE',
            color: '#7544D6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Building2 size={24} />
          </div>
        </div>
      </div>

      {/* 3. MAIN TABLE CARD */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        border: '1px solid #ECE8F6',
        overflow: 'hidden',
        boxShadow: '0 2px 12px rgba(0, 0, 0, 0.03)',
      }}>
        {/* Purple Card Header with Search and Filters */}
        <div style={{
          padding: '14px 20px',
          background: 'linear-gradient(135deg, #7544D6 0%, #6335C2 100%)',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Receipt size={20} />
            <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0, color: '#FFFFFF' }}>
              Supplier Bills & Payment Register
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {/* Search Input */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              borderRadius: 10,
              padding: '6px 12px',
              gap: 8,
              width: 240,
            }}>
              <Search size={14} color="#9CA3AF" />
              <input
                type="text"
                placeholder="Search Bill, PO, Supplier..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  fontSize: 12.5,
                  width: '100%',
                  color: '#1E1B4B',
                }}
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 10,
                padding: '6px 12px',
                border: 'none',
                outline: 'none',
                fontSize: 12.5,
                fontWeight: 600,
                color: '#374151',
                cursor: 'pointer',
              }}
            >
              <option value="ALL">All Status</option>
              <option value="Paid">Paid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Due">Due</option>
              <option value="Overdue">Overdue</option>
            </select>

            {/* Supplier Filter */}
            <select
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 10,
                padding: '6px 12px',
                border: 'none',
                outline: 'none',
                fontSize: 12.5,
                fontWeight: 600,
                color: '#374151',
                cursor: 'pointer',
              }}
            >
              <option value="ALL">All Suppliers</option>
              <option value="ABC Suppliers">ABC Suppliers</option>
              <option value="Global Tech Solutions">Global Tech Solutions</option>
              <option value="Precision Parts Ltd">Precision Parts Ltd</option>
              <option value="Metro Traders">Metro Traders</option>
              <option value="Elite Components">Elite Components</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
            fontSize: 13,
            fontFamily: "'Inter', sans-serif",
          }}>
            <thead>
              <tr style={{
                backgroundColor: '#F9F8FD',
                borderBottom: '1px solid #ECE8F6',
                color: '#6B7280',
                fontSize: 11.5,
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.4px',
              }}>
                <th style={{ padding: '14px 18px' }}>Bill No</th>
                <th style={{ padding: '14px 18px' }}>PO Reference</th>
                <th style={{ padding: '14px 18px' }}>Supplier</th>
                <th style={{ padding: '14px 18px' }}>Bill Date</th>
                <th style={{ padding: '14px 18px' }}>Due Date</th>
                <th style={{ padding: '14px 18px' }}>Total Amount</th>
                <th style={{ padding: '14px 18px' }}>Paid</th>
                <th style={{ padding: '14px 18px' }}>Balance</th>
                <th style={{ padding: '14px 18px' }}>Status</th>
                <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBills.map((b) => (
                <tr 
                  key={b.id}
                  style={{
                    borderBottom: '1px solid #F3F1F8',
                    transition: 'background-color 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FAF9FD')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#7544D6' }}>
                    {b.billNo}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 600, color: '#1E1B4B' }}>
                    {b.poNo}
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#374151', fontWeight: 600 }}>
                      <Building2 size={15} color="#9CA3AF" />
                      {b.supplier}
                    </div>
                  </td>
                  <td style={{ padding: '14px 18px', color: '#6B7280', fontSize: 12 }}>
                    {b.billDate}
                  </td>
                  <td style={{ padding: '14px 18px', color: '#374151', fontSize: 12, fontWeight: 600 }}>
                    {b.dueDate}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B' }}>
                    ₹{b.totalAmount.toLocaleString('en-IN')}.00
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#15803D' }}>
                    ₹{b.paidAmount.toLocaleString('en-IN')}.00
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: b.balanceAmount > 0 ? '#D97706' : '#9CA3AF' }}>
                    ₹{b.balanceAmount.toLocaleString('en-IN')}.00
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    {getStatusBadge(b.status)}
                  </td>
                  <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
                      {b.balanceAmount > 0 && (
                        <button
                          onClick={() => handleOpenPayment(b)}
                          style={{
                            padding: '4px 12px',
                            borderRadius: 8,
                            backgroundColor: '#7544D6',
                            color: '#FFFFFF',
                            fontSize: 12,
                            fontWeight: 700,
                            border: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          Pay
                        </button>
                      )}
                      <button
                        onClick={() => message.info(`Viewing details for ${b.billNo}`)}
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 8,
                          backgroundColor: '#EDE9FE',
                          color: '#7544D6',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                        title="View Details"
                      >
                        <Eye size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      <Modal
        title={
          <div style={{ fontSize: 17, fontWeight: 800, color: '#1E1B4B' }}>
            Record Supplier Payment
          </div>
        }
        open={showPaymentModal}
        onCancel={() => setShowPaymentModal(false)}
        footer={null}
        width={500}
        destroyOnHidden
      >
        <Form
          form={paymentForm}
          layout="vertical"
          onFinish={handleConfirmPayment}
          style={{ marginTop: 14 }}
        >
          <Form.Item name="supplier" label="Supplier Name">
            <Input disabled style={{ fontWeight: 600, color: '#1E1B4B' }} />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="billNo" label="Bill Reference">
              <Input disabled style={{ fontWeight: 600 }} />
            </Form.Item>
            <Form.Item 
              name="amount" 
              label="Payment Amount (₹)" 
              rules={[{ required: true, message: 'Please enter amount' }]}
            >
              <Input type="number" style={{ fontWeight: 700, color: '#7544D6' }} />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="method" label="Payment Mode">
              <Select>
                <Select.Option value="NEFT">Bank Transfer (NEFT/RTGS)</Select.Option>
                <Select.Option value="UPI">UPI / Net Banking</Select.Option>
                <Select.Option value="Cheque">Cheque</Select.Option>
                <Select.Option value="Cash">Cash</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item name="ref" label="Transaction Ref / UTR">
              <Input placeholder="UTR-99283719" />
            </Form.Item>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <button
              type="button"
              onClick={() => setShowPaymentModal(false)}
              style={{
                padding: '8px 16px',
                borderRadius: 10,
                border: '1px solid #D1D5DB',
                backgroundColor: '#FFFFFF',
                color: '#374151',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: '8px 20px',
                borderRadius: 10,
                border: 'none',
                backgroundColor: '#7544D6',
                color: '#FFFFFF',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(117, 68, 214, 0.3)',
              }}
            >
              Confirm Payment
            </button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default ServiceSupplierPaymentsPage;
