import React, { useEffect, useState } from 'react';
import apiClient from '../../services/apiClient';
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
  IndianRupee,
  Wrench,
  Shield,
  Zap,
  CheckCircle,
  Eye,
  Plus,
  ChevronLeft,
  ChevronRight,
  Search,
  Calendar,
  Clock,
  Briefcase,
  FileText,
  Users,
  Settings,
  CreditCard,
} from 'lucide-react';

export interface ServiceIncomeRecord {
  id: string;
  incomeId: string;
  customerName: string;
  serviceOrder: string;
  incomeType: 'Machine Repair' | 'AMC Service' | 'Installation' | 'Maintenance';
  amount: number;
  paymentStatus: 'Received' | 'Pending' | 'Partially Paid';
  date: string;
  notes?: string;
}

const INITIAL_SERVICE_INCOME: ServiceIncomeRecord[] = [
  {
    id: '1',
    incomeId: 'INC-001',
    customerName: 'Apex Precision Tools Ltd',
    serviceOrder: 'SO-001',
    incomeType: 'Machine Repair',
    amount: 15000,
    paymentStatus: 'Received',
    date: '21-11-2026',
    notes: 'Emergency CNC spindle breakdown repair & bearing replacement.',
  },
  {
    id: '2',
    incomeId: 'INC-002',
    customerName: 'ABC Industries',
    serviceOrder: 'SO-002',
    incomeType: 'AMC Service',
    amount: 8500,
    paymentStatus: 'Received',
    date: '21-11-2026',
    notes: 'Comprehensive annual maintenance contract bi-monthly service.',
  },
  {
    id: '3',
    incomeId: 'INC-003',
    customerName: 'Sri Traders',
    serviceOrder: 'SO-003',
    incomeType: 'Installation',
    amount: 12000,
    paymentStatus: 'Pending',
    date: '20-11-2026',
    notes: 'Servo motor calibration & on-site electrical installation setup.',
  },
  {
    id: '4',
    incomeId: 'INC-004',
    customerName: 'Global Tech Solutions',
    serviceOrder: 'SO-004',
    incomeType: 'Maintenance',
    amount: 5000,
    paymentStatus: 'Partially Paid',
    date: '19-11-2026',
    notes: 'General machine tune-up and lubrication maintenance routine.',
  },
];

export const ServiceIncomePage: React.FC = () => {
  const { message } = App.useApp();
  const [incomeList, setIncomeList] = useState<ServiceIncomeRecord[]>([]);

  useEffect(() => {
    apiClient.get<any>('/invoices').then((res) => {
      const rows = res.data?.data ?? res.data;
      if (Array.isArray(rows)) {
        setIncomeList(
          rows.map((inv: any, idx: number) => ({
            id: inv.id,
            incomeId: inv.invoiceNumber || `INC-${String(idx + 1).padStart(3, '0')}`,
            customerName: inv.customer?.name || inv.customerName || '-',
            serviceOrder: inv.serviceOrder?.orderNumber || inv.invoiceNumber || '-',
            incomeType: inv.type === 'SERVICE' ? 'Maintenance' : 'Machine Repair',
            amount: Number(inv.totalAmount) || 0,
            paymentStatus: inv.status === 'PAID' ? 'Received' : inv.status === 'PARTIAL' ? 'Partial' : 'Pending',
            date: inv.invoiceDate ? String(inv.invoiceDate).split('T')[0] : '-',
            notes: inv.notes || '',
          })) as any
        );
      }
    }).catch(() => {});
  }, []);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [incomeTypeFilter, setIncomeTypeFilter] = useState('ALL');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedIncome, setSelectedIncome] = useState<ServiceIncomeRecord | null>(null);
  const [form] = Form.useForm();

  // Filter Logic
  const filteredIncome = incomeList.filter((item) => {
    const matchSearch =
      item.incomeId.toLowerCase().includes(search.toLowerCase()) ||
      item.customerName.toLowerCase().includes(search.toLowerCase()) ||
      item.serviceOrder.toLowerCase().includes(search.toLowerCase()) ||
      item.incomeType.toLowerCase().includes(search.toLowerCase());

    const matchStatus = statusFilter === 'ALL' || item.paymentStatus === statusFilter;
    const matchType = incomeTypeFilter === 'ALL' || item.incomeType === incomeTypeFilter;

    return matchSearch && matchStatus && matchType;
  });

  const handleAddIncome = (values: any) => {
    const newRecord: ServiceIncomeRecord = {
      id: `${incomeList.length + 1}`,
      incomeId: `INC-${String(incomeList.length + 1).padStart(3, '0')}`,
      customerName: values.customerName,
      serviceOrder: values.serviceOrder || `SO-${String(incomeList.length + 1).padStart(3, '0')}`,
      incomeType: values.incomeType || 'Machine Repair',
      amount: Number(values.amount) || 10000,
      paymentStatus: values.paymentStatus || 'Received',
      date: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
      notes: values.notes || 'Service income record logged.',
    };

    setIncomeList([newRecord, ...incomeList]);
    message.success(`Income ${newRecord.incomeId} created successfully!`);
    setIsAddModalOpen(false);
    form.resetFields();
  };

  const renderIncomeType = (t: ServiceIncomeRecord['incomeType']) => {
    let icon = <Wrench size={13} color="#4C1D95" />;
    if (t === 'AMC Service') {
      icon = <Shield size={13} color="#4C1D95" />;
    } else if (t === 'Installation') {
      icon = <Zap size={13} color="#4C1D95" />;
    } else if (t === 'Maintenance') {
      icon = <Briefcase size={13} color="#4C1D95" />;
    }

    return (
      <span
        style={{
          backgroundColor: '#FAF5FF',
          color: '#1E1B4B',
          fontWeight: 700,
          fontSize: 12,
          padding: '4px 12px',
          borderRadius: 20,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          border: '1px solid #EDE9FE',
        }}
      >
        {icon}
        {t}
      </span>
    );
  };

  const renderStatus = (st: ServiceIncomeRecord['paymentStatus']) => {
    if (st === 'Received') {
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
          <CheckCircle size={13} color="#16A34A" /> Received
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
          <Clock size={13} color="#D97706" /> Partially Paid
        </span>
      );
    }
    return (
      <span
        style={{
          backgroundColor: '#FFF7ED',
          color: '#EA580C',
          fontWeight: 800,
          fontSize: 11.5,
          padding: '4px 14px',
          borderRadius: 20,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          border: '1px solid #FFEDD5',
        }}
      >
        <Clock size={13} color="#EA580C" /> Pending
      </span>
    );
  };

  return (
    <div style={{ padding: '0 0 28px', maxWidth: 1600, margin: '0 auto' }}>
      {/* 1. Header Hero Card matching screenshot design system */}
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
            <IndianRupee size={26} color="#FFFFFF" />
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
              Service Income
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Track and manage service revenue, billing collections, and payments.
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
          Add Income
        </Button>
      </div>

      {/* 2. Search & Filter Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Input
            prefix={<Search size={14} color="#6B7280" />}
            placeholder="Search Income ID, Customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: 240,
              borderRadius: 20,
              borderColor: '#E5E7EB',
              height: 38,
              fontSize: 12.5,
            }}
          />

          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 140, height: 38 }}
            className="rounded-select"
            options={[
              { value: 'ALL', label: 'All Status' },
              { value: 'Received', label: 'Received' },
              { value: 'Pending', label: 'Pending' },
              { value: 'Partially Paid', label: 'Partially Paid' },
            ]}
          />

          <Select
            value={incomeTypeFilter}
            onChange={setIncomeTypeFilter}
            style={{ width: 160, height: 38 }}
            className="rounded-select"
            options={[
              { value: 'ALL', label: 'All Income Type' },
              { value: 'Machine Repair', label: 'Machine Repair' },
              { value: 'AMC Service', label: 'AMC Service' },
              { value: 'Installation', label: 'Installation' },
              { value: 'Maintenance', label: 'Maintenance' },
            ]}
          />

          <Button
            icon={<Calendar size={14} color="#6B7280" />}
            style={{
              borderRadius: 20,
              borderColor: '#E5E7EB',
              height: 38,
              fontSize: 12.5,
              fontWeight: 600,
              color: '#4B5563',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            Select Date ▾
          </Button>
        </div>
      </div>

      {/* 3. High-Contrast Purple Header Table matching Income - Correct Table */}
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
                    <FileText size={14} /> Income ID
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Users size={14} /> Customer Name
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Wrench size={14} /> Service Order
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Settings size={14} /> Income Type
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <IndianRupee size={14} /> Amount
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <CreditCard size={14} /> Payment Status
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={14} /> Date
                  </span>
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%' }}>
                    <Zap size={14} /> Actions
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredIncome.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F3F4F6',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                    transition: 'background-color 0.2s',
                  }}
                >
                  {/* Income ID */}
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
                      {item.incomeId}
                    </span>
                  </td>

                  {/* Customer Name */}
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                      {item.customerName}
                    </div>
                  </td>

                  {/* Service Order */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>
                      {item.serviceOrder}
                    </span>
                  </td>

                  {/* Income Type */}
                  <td style={{ padding: '14px 18px' }}>
                    {renderIncomeType(item.incomeType)}
                  </td>

                  {/* Amount */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 800, color: '#4C1D95', fontSize: 13.5 }}>
                      ₹{item.amount.toLocaleString()}
                    </span>
                  </td>

                  {/* Payment Status */}
                  <td style={{ padding: '14px 18px' }}>
                    {renderStatus(item.paymentStatus)}
                  </td>

                  {/* Date */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#374151', fontWeight: 600, fontSize: 12 }}>
                      <Calendar size={13} color="#4C1D95" />
                      {item.date}
                    </span>
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <Button
                      size="small"
                      onClick={() => {
                        setSelectedIncome(item);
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
            Total Records : {filteredIncome.length}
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

      {/* ADD INCOME MODAL */}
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
              <IndianRupee size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1E1B4B' }}>
                Add Service Income Record
              </h3>
              <p style={{ margin: 0, fontSize: 12, color: '#6B7280' }}>
                Record service revenue, AMC contract fees, or repair billing
              </p>
            </div>
          </div>

          <Form form={form} layout="vertical" onFinish={handleAddIncome}>
            <Form.Item
              name="customerName"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Customer Name</span>}
              rules={[{ required: true, message: 'Customer name is required' }]}
            >
              <Input placeholder="e.g. Apex Precision Tools Ltd" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item
                name="serviceOrder"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Service Order #</span>}
                rules={[{ required: true }]}
                initialValue="SO-005"
              >
                <Input placeholder="e.g. SO-005" style={{ borderRadius: 10, height: 38 }} />
              </Form.Item>

              <Form.Item
                name="incomeType"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Income Type</span>}
                initialValue="Machine Repair"
              >
                <Select
                  style={{ height: 38 }}
                  options={[
                    { value: 'Machine Repair', label: 'Machine Repair' },
                    { value: 'AMC Service', label: 'AMC Service' },
                    { value: 'Installation', label: 'Installation' },
                    { value: 'Maintenance', label: 'Maintenance' },
                  ]}
                />
              </Form.Item>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item
                name="amount"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Amount (₹)</span>}
                rules={[{ required: true, message: 'Amount is required' }]}
                initialValue={15000}
              >
                <Input type="number" placeholder="15000" style={{ borderRadius: 10, height: 38 }} />
              </Form.Item>

              <Form.Item
                name="paymentStatus"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Payment Status</span>}
                initialValue="Received"
              >
                <Select
                  style={{ height: 38 }}
                  options={[
                    { value: 'Received', label: 'Received' },
                    { value: 'Pending', label: 'Pending' },
                    { value: 'Partially Paid', label: 'Partially Paid' },
                  ]}
                />
              </Form.Item>
            </div>

            <Form.Item
              name="notes"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Notes / Description</span>}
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
                Save Income
              </Button>
            </div>
          </Form>
        </div>
      </Modal>

      {/* VIEW INCOME MODAL */}
      <Modal
        title={null}
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={null}
        width={520}
      >
        {selectedIncome && (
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
                <IndianRupee size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1E1B4B' }}>
                  {selectedIncome.incomeId} • {selectedIncome.incomeType}
                </h3>
                <p style={{ margin: 0, fontSize: 12, color: '#6B7280' }}>
                  {selectedIncome.customerName}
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
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Service Order</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#1E1B4B' }}>{selectedIncome.serviceOrder}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Income Type</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#4C1D95' }}>{selectedIncome.incomeType}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Amount</div>
                <div style={{ fontSize: 16, fontWeight: 900, color: '#059669' }}>₹{selectedIncome.amount.toLocaleString()}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Payment Status</div>
                <div style={{ marginTop: 2 }}>{renderStatus(selectedIncome.paymentStatus)}</div>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Date</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B' }}>{selectedIncome.date}</div>
              </div>
            </div>

            {selectedIncome.notes && (
              <div style={{ marginBottom: 16, padding: '10px 14px', backgroundColor: '#F9FAFB', borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Description</div>
                <div style={{ fontSize: 12.5, color: '#374151' }}>{selectedIncome.notes}</div>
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

export default ServiceIncomePage;

