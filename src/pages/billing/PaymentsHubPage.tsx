import React, { useState } from 'react';
import { Card, Row, Col, Tabs, Button, Tag, Table, Modal, Form, Input, InputNumber, Select, Space, Typography, message } from 'antd';
import { ArrowDownLeft, ArrowUpRight, Wallet, Clock, AlertTriangle, CheckCircle, Plus, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PaymentsReceivedPage } from './PaymentsReceivedPage';
import { OutstandingReceivablesPage } from './OutstandingReceivablesPage';
import { OutstandingPayablesPage } from './OutstandingPayablesPage';
import { PaymentRemindersPage } from './PaymentRemindersPage';

const { Title, Text } = Typography;

export const PaymentsHubPage: React.FC<{ defaultSection?: 'dashboard' | 'receivable' | 'payable' }> = ({
  defaultSection = 'dashboard',
}) => {
  const navigate = useNavigate();
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
  const [voucherType, setVoucherType] = useState<'Receivable' | 'Payable'>('Receivable');
  const [voucherForm] = Form.useForm();

  const [vouchers, setVouchers] = useState([
    { key: '1', voucherNo: 'PV-2026-001', type: 'Payable', party: 'Apex Industrial Supplies', mode: 'NEFT', utr: 'UTR9988112233', amount: 85000, discount: 1500, advanceAdjusted: 10000, date: '2026-12-01', status: 'Settled' },
    { key: '2', voucherNo: 'RV-2026-014', type: 'Receivable', party: 'Metro Rail Consortium', mode: 'RTGS', utr: 'UTR7766554433', amount: 141600, discount: 0, advanceAdjusted: 0, date: '2026-12-01', status: 'Cleared' },
  ]);

  const handleOpenVoucher = (type: 'Receivable' | 'Payable') => {
    setVoucherType(type);
    voucherForm.resetFields();
    setIsVoucherModalOpen(true);
  };

  const handleCreateVoucher = (values: any) => {
    const newItem = {
      key: String(Date.now()),
      voucherNo: `${voucherType === 'Receivable' ? 'RV' : 'PV'}-2026-0${vouchers.length + 15}`,
      type: voucherType,
      party: values.party,
      mode: values.mode,
      utr: values.utr || 'N/A',
      amount: Number(values.amount) || 0,
      discount: Number(values.discount) || 0,
      advanceAdjusted: Number(values.advanceAdjusted) || 0,
      date: new Date().toISOString().split('T')[0],
      status: voucherType === 'Receivable' ? 'Cleared' : 'Settled',
    };
    setVouchers([newItem, ...vouchers]);
    message.success(`${voucherType} ${newItem.voucherNo} recorded and synced with ledgers!`);
    setIsVoucherModalOpen(false);
  };

  const kpiCards = [
    { title: 'Total Receivables', value: '₹10.21L', sub: '5 Active Invoices', icon: <ArrowDownLeft size={18} color="#6D28D9" />, bg: 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)', border: '#DDD6FE', color: '#4C1D95' },
    { title: 'Total Payables', value: '₹4.85L', sub: '3 Supplier Bills', icon: <ArrowUpRight size={18} color="#D97706" />, bg: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)', border: '#FDE68A', color: '#B45309' },
    { title: 'Received Today', value: '₹1.42L', sub: 'Cleared to Bank', icon: <CheckCircle size={18} color="#10B981" />, bg: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)', border: '#A7F3D0', color: '#047857' },
    { title: 'Paid Today', value: '₹85,000', sub: 'NEFT / RTGS Settled', icon: <Wallet size={18} color="#3B82F6" />, bg: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', border: '#BFDBFE', color: '#1D4ED8' },
    { title: 'Overdue Receivables', value: '₹1.85L', sub: 'Follow-up Required', icon: <AlertTriangle size={18} color="#EF4444" />, bg: 'linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 100%)', border: '#FECACA', color: '#DC2626' },
    { title: 'Overdue Payables', value: '₹62,400', sub: 'Due This Week', icon: <Clock size={18} color="#EA580C" />, bg: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)', border: '#FED7AA', color: '#C2410C' },
  ];

  return (
    <div style={{ padding: '4px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <Title level={4} style={{ margin: 0, color: '#1E1B4B', fontWeight: 800 }}>
            {defaultSection === 'dashboard'
              ? 'Payments & Settlements Dashboard'
              : defaultSection === 'receivable'
              ? 'Money Receivable (Customer Collections)'
              : 'Money Payable (Supplier Settlements)'}
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Integrated with Sales Invoices, Purchase Bills, Customer/Supplier Ledgers &amp; Cash/Bank Balances
          </Text>
        </div>
        <Space>
          <Button
            type="primary"
            icon={<Plus size={14} />}
            onClick={() => handleOpenVoucher('Receivable')}
            style={{ backgroundColor: '#10B981', borderColor: '#10B981', fontWeight: 700, borderRadius: 8 }}
          >
            Record Receipt
          </Button>
          <Button
            type="primary"
            icon={<Plus size={14} />}
            onClick={() => handleOpenVoucher('Payable')}
            style={{ backgroundColor: '#6D28D9', borderColor: '#6D28D9', fontWeight: 700, borderRadius: 8 }}
          >
            Record Payment Voucher
          </Button>
        </Space>
      </div>

      {defaultSection === 'dashboard' && (
        <>
          <Row gutter={[14, 14]} style={{ marginBottom: 18 }}>
            {kpiCards.map((c) => (
              <Col xs={12} sm={8} lg={4} key={c.title}>
                <div
                  style={{
                    padding: '16px 16px',
                    borderRadius: 16,
                    backgroundImage: c.bg,
                    border: `1px solid ${c.border}`,
                    height: '100%',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>{c.title}</span>
                    {c.icon}
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: c.color }}>{c.value}</div>
                  <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>{c.sub}</div>
                </div>
              </Col>
            ))}
          </Row>

          <Row gutter={[16, 16]} style={{ marginBottom: 18 }}>
            <Col xs={24} md={12}>
              <Card
                bordered={false}
                style={{ borderRadius: 16, border: '1px solid #E9D8FD', cursor: 'pointer' }}
                onClick={() => navigate('/app/payments/receivable')}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#1E1B4B' }}>Money Receivable →</div>
                    <div style={{ fontSize: 12.5, color: '#64748B', marginTop: 4 }}>
                      Customer Payments, Customer Receipts, Advance Receipts, Outstanding Collections &amp; Follow-ups
                    </div>
                  </div>
                  <ArrowDownLeft size={24} color="#6D28D9" />
                </div>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card
                bordered={false}
                style={{ borderRadius: 16, border: '1px solid #FDE68A', cursor: 'pointer' }}
                onClick={() => navigate('/app/payments/payable')}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#1E1B4B' }}>Money Payable →</div>
                    <div style={{ fontSize: 12.5, color: '#64748B', marginTop: 4 }}>
                      Supplier Payments, Supplier Advances, Bill Settlements, Outstanding Payables &amp; Payment Vouchers
                    </div>
                  </div>
                  <ArrowUpRight size={24} color="#D97706" />
                </div>
              </Card>
            </Col>
          </Row>

          <Card
            title={<span style={{ fontWeight: 800, color: '#1E1B4B' }}>Recent Settlements &amp; Payment Vouchers</span>}
            bordered={false}
            style={{ borderRadius: 16, border: '1px solid #E2E8F0' }}
          >
            <Table
              dataSource={vouchers}
              rowKey="key"
              pagination={{ pageSize: 5 }}
              scroll={{ x: 'max-content' }}
              columns={[
                { title: 'Voucher No', dataIndex: 'voucherNo', render: (v) => <strong style={{ color: '#6D28D9' }}>{v}</strong> },
                { title: 'Type', dataIndex: 'type', render: (t) => <Tag color={t === 'Receivable' ? 'green' : 'orange'}>{t}</Tag> },
                { title: 'Party', dataIndex: 'party' },
                { title: 'Mode & UTR', key: 'mode', render: (_, r) => <span>{r.mode} &bull; <Text type="secondary">{r.utr}</Text></span> },
                { title: 'Amount', dataIndex: 'amount', render: (a) => <strong>₹{a.toLocaleString()}</strong> },
                { title: 'Advance Adj.', dataIndex: 'advanceAdjusted', render: (a) => `₹${a.toLocaleString()}` },
                { title: 'Discount', dataIndex: 'discount', render: (d) => `₹${d.toLocaleString()}` },
                { title: 'Status', dataIndex: 'status', render: (s) => <Tag color="success">{s}</Tag> },
              ]}
            />
          </Card>
        </>
      )}

      {defaultSection === 'receivable' && (
        <Tabs
          defaultActiveKey="receipts"
          items={[
            { key: 'receipts', label: 'Customer Payments & Receipts', children: <PaymentsReceivedPage /> },
            { key: 'outstanding', label: 'Outstanding Collections & Advances', children: <OutstandingReceivablesPage /> },
            { key: 'followups', label: 'Payment Follow-ups', children: <PaymentRemindersPage /> },
          ]}
        />
      )}

      {defaultSection === 'payable' && (
        <Tabs
          defaultActiveKey="payables"
          items={[
            { key: 'payables', label: 'Supplier Payments & Outstanding Payables', children: <OutstandingPayablesPage /> },
            {
              key: 'vouchers',
              label: 'Bill Settlements & Payment Vouchers',
              children: (
                <Card bordered={false} style={{ borderRadius: 16, border: '1px solid #E2E8F0' }}>
                  <Table
                    dataSource={vouchers.filter((v) => v.type === 'Payable')}
                    rowKey="key"
                    scroll={{ x: 'max-content' }}
                    columns={[
                      { title: 'Voucher No', dataIndex: 'voucherNo', render: (v) => <strong style={{ color: '#6D28D9' }}>{v}</strong> },
                      { title: 'Supplier', dataIndex: 'party' },
                      { title: 'Mode & UTR', key: 'mode', render: (_, r) => `${r.mode} (${r.utr})` },
                      { title: 'Settled Amount', dataIndex: 'amount', render: (a) => <strong>₹{a.toLocaleString()}</strong> },
                      { title: 'Advance Adjusted', dataIndex: 'advanceAdjusted', render: (a) => `₹${a.toLocaleString()}` },
                      { title: 'Discount', dataIndex: 'discount', render: (d) => `₹${d.toLocaleString()}` },
                      { title: 'Status', dataIndex: 'status', render: (s) => <Tag color="success">{s}</Tag> },
                    ]}
                  />
                </Card>
              ),
            },
          ]}
        />
      )}

      <Modal
        title={
          <span style={{ fontWeight: 800 }}>
            <FileText size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />
            {voucherType === 'Receivable' ? 'Record Customer Receipt / Advance' : 'Record Supplier Payment Voucher'}
          </span>
        }
        open={isVoucherModalOpen}
        onCancel={() => setIsVoucherModalOpen(false)}
        footer={null}
        width={560}
      >
        <Form form={voucherForm} layout="vertical" onFinish={handleCreateVoucher}>
          <Form.Item label={voucherType === 'Receivable' ? 'Customer' : 'Supplier'} name="party" rules={[{ required: true }]}>
            <Input placeholder="Enter party name" />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item label="Payment Mode" name="mode" initialValue="NEFT" rules={[{ required: true }]}>
                <Select options={[{ value: 'NEFT', label: 'NEFT' }, { value: 'RTGS', label: 'RTGS' }, { value: 'UPI', label: 'UPI' }, { value: 'Cheque', label: 'Cheque' }, { value: 'Cash', label: 'Cash' }]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="UTR / Reference No" name="utr">
                <Input placeholder="e.g. UTR99881122" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item label="Amount (₹)" name="amount" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Advance Adjusted (₹)" name="advanceAdjusted" initialValue={0}>
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Discount (₹)" name="discount" initialValue={0}>
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </Col>
          </Row>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button onClick={() => setIsVoucherModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#6D28D9', borderColor: '#6D28D9' }}>
              Save &amp; Post to Ledger
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
