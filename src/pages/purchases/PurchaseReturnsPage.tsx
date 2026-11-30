import React, { useState } from 'react';
import {
  Table,
  Button,
  Tag,
  Tabs,
  Modal,
  Form,
  Input,
  InputNumber,
  Row,
  Col,
  message,
  Dropdown,
  Space,
} from 'antd';
import type { MenuProps } from 'antd';
import {
  Undo2,
  Plus,
  FileSpreadsheet,
  Search,
  CheckCircle,
  AlertTriangle,
  Receipt,
  FileText,
  MoreVertical,
  Eye,
  Edit3,
  Download,
  RotateCcw,
  Check,
  X,
  CreditCard,
} from 'lucide-react';
import { SalesModuleHeader } from '../sales/SalesPages';
import { SalesKpiCardsRow } from '../../components/dashboard/SalesKpiCardsRow';

export interface PurchaseReturnRecord {
  id: string;
  returnNumber: string;
  poNumber: string;
  grnNumber: string;
  supplier: string;
  department: string;
  brand: string;
  product: string;
  returnQty: number;
  returnReason: string;
  returnDate: string;
  refundAmount: number;
  creditNoteStatus: 'Credit Issued' | 'Pending Credit' | 'Refund Completed' | 'Draft' | 'Cancelled';
}

const INITIAL_RETURNS: PurchaseReturnRecord[] = [
  {
    id: 'pr-1',
    returnNumber: 'PR-2026-011',
    poNumber: 'PO-2026-101',
    grnNumber: 'GRN-2026-051',
    supplier: 'Lakshmi Precision Castings',
    department: 'Manufacturing & Production',
    brand: 'Lakshmi Pro',
    product: 'Ductile Iron Pump Housing Casings',
    returnQty: 2,
    returnReason: 'Surface Casting Blowholes detected during QA',
    returnDate: '2026-11-17',
    refundAmount: 29500,
    creditNoteStatus: 'Credit Issued',
  },
  {
    id: 'pr-2',
    returnNumber: 'PR-2026-012',
    poNumber: 'PO-2026-098',
    grnNumber: 'GRN-2026-048',
    supplier: 'Bharat Hydraulic Drives',
    department: 'R&D and Engineering',
    brand: 'BharatDrive',
    product: 'Hydraulic Seal Compression Rings',
    returnQty: 10,
    returnReason: 'Dimensional mismatch (+0.4mm tolerance deviation)',
    returnDate: '2026-11-15',
    refundAmount: 42000,
    creditNoteStatus: 'Pending Credit',
  },
];

export const PurchaseReturnsPage: React.FC = () => {
  const [returns, setReturns] = useState<PurchaseReturnRecord[]>(INITIAL_RETURNS);
  const [activeTab, setActiveTab] = useState('ALL');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReturn, setEditingReturn] = useState<PurchaseReturnRecord | null>(null);
  const [selectedReturn, setSelectedReturn] = useState<PurchaseReturnRecord | null>(null);
  const [form] = Form.useForm();

  const filtered = returns.filter((r) => {
    const matchTab = activeTab === 'ALL' || r.creditNoteStatus === activeTab;
    const matchSearch =
      r.returnNumber.toLowerCase().includes(search.toLowerCase()) ||
      r.poNumber.toLowerCase().includes(search.toLowerCase()) ||
      r.supplier.toLowerCase().includes(search.toLowerCase()) ||
      r.product.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const handleCreateReturn = (values: any) => {
    const qty = Number(values.returnQty || 1);
    const amount = Number(values.refundAmount || 15000);

    if (editingReturn) {
      setReturns((prev) =>
        prev.map((r) =>
          r.id === editingReturn.id
            ? {
                ...r,
                poNumber: values.poNumber,
                grnNumber: values.grnNumber,
                supplier: values.supplier,
                department: values.department || r.department,
                brand: values.brand || r.brand,
                product: values.product,
                returnQty: qty,
                refundAmount: amount,
                returnReason: values.returnReason,
              }
            : r
        )
      );
      message.success(`Purchase Return ${editingReturn.returnNumber} updated successfully!`);
      setIsModalOpen(false);
      setEditingReturn(null);
      form.resetFields();
      return;
    }

    const newReturn: PurchaseReturnRecord = {
      id: `pr-${Date.now()}`,
      returnNumber: `PR-2026-0${10 + returns.length + 1}`,
      poNumber: values.poNumber || 'PO-2026-101',
      grnNumber: values.grnNumber || 'GRN-2026-051',
      supplier: values.supplier || 'Industrial Supplier',
      department: values.department || 'Manufacturing & Production',
      brand: values.brand || 'Std Brand',
      product: values.product || 'Defective Raw Material',
      returnQty: qty,
      returnReason: values.returnReason || 'Defective batch found during inspection',
      returnDate: new Date().toISOString().slice(0, 10),
      refundAmount: amount,
      creditNoteStatus: 'Pending Credit',
    };

    setReturns([newReturn, ...returns]);
    message.success(`Purchase Return ${newReturn.returnNumber} filed! Awaiting vendor credit note.`);
    setIsModalOpen(false);
    form.resetFields();
  };

  const columns = [
    {
      title: 'Return Number',
      dataIndex: 'returnNumber',
      key: 'returnNumber',
      render: (t: string) => (
        <span style={{ fontWeight: 800, color: '#5421A8', backgroundColor: '#F3EEFF', padding: '3px 8px', borderRadius: 6, fontSize: 12 }}>
          {t}
        </span>
      ),
    },
    {
      title: 'PO & GRN Ref',
      key: 'ref',
      render: (_: any, r: PurchaseReturnRecord) => (
        <div style={{ fontSize: 11.5 }}>
          <div>PO: <strong>{r.poNumber}</strong></div>
          <div style={{ color: '#64748B' }}>GRN: {r.grnNumber}</div>
        </div>
      ),
    },
    {
      title: 'Supplier & Department',
      key: 'supp',
      render: (_: any, r: PurchaseReturnRecord) => (
        <div>
          <div style={{ fontWeight: 700, color: '#1E1B4B' }}>{r.supplier}</div>
          <div style={{ fontSize: 11, color: '#64748B' }}>Dept: {r.department}</div>
        </div>
      ),
    },
    {
      title: 'Product & Qty Returned',
      key: 'prod',
      render: (_: any, r: PurchaseReturnRecord) => (
        <div>
          <div style={{ fontWeight: 600, color: '#1E1B4B' }}>{r.product}</div>
          <div style={{ fontSize: 11, color: '#EF4444', fontWeight: 700 }}>
            Qty Returned: {r.returnQty} &bull; Brand: {r.brand}
          </div>
        </div>
      ),
    },
    {
      title: 'Return Reason',
      dataIndex: 'returnReason',
      key: 'returnReason',
      render: (text: string) => <span style={{ fontSize: 11.5, color: '#475569' }}>{text}</span>,
    },
    {
      title: 'Refund / Credit Value',
      dataIndex: 'refundAmount',
      key: 'refundAmount',
      render: (val: number) => <strong style={{ color: '#10B981', fontSize: 13 }}>₹{val.toLocaleString()}</strong>,
    },
    {
      title: 'Credit Note Status',
      dataIndex: 'creditNoteStatus',
      key: 'creditNoteStatus',
      render: (st: PurchaseReturnRecord['creditNoteStatus']) => {
        let color = 'default';
        if (st === 'Credit Issued' || st === 'Refund Completed') color = 'success';
        else if (st === 'Pending Credit') color = 'warning';
        else if (st === 'Draft') color = 'processing';
        else if (st === 'Cancelled') color = 'error';

        return <Tag color={color} style={{ fontWeight: 700, borderRadius: 6 }}>{st}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'center' as const,
      width: 90,
      render: (_: any, r: PurchaseReturnRecord) => {
        const isDraft = r.creditNoteStatus === 'Draft';
        const menuItems: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Return Details',
            icon: <Eye size={15} style={{ color: '#6E56CF' }} />,
            onClick: () => setSelectedReturn(r),
          },
          {
            key: 'edit',
            label: 'Edit Return Record',
            icon: <Edit3 size={15} style={{ color: '#2563EB' }} />,
            onClick: () => {
              setEditingReturn(r);
              form.setFieldsValue({
                poNumber: r.poNumber,
                grnNumber: r.grnNumber,
                supplier: r.supplier,
                department: r.department,
                brand: r.brand,
                product: r.product,
                returnQty: r.returnQty,
                refundAmount: r.refundAmount,
                returnReason: r.returnReason,
              });
              setIsModalOpen(true);
            },
          },
          {
            key: 'download',
            label: 'Download Debit Note PDF',
            icon: <Download size={15} style={{ color: '#059669' }} />,
            onClick: () => message.success(`Downloading Debit Note & Return Dossier for ${r.returnNumber}...`),
          },
          {
            key: 'draft',
            label: isDraft ? 'Set to Pending' : 'Save as Draft',
            icon: <RotateCcw size={15} style={{ color: '#D97706' }} />,
            onClick: () => {
              const newStatus = isDraft ? 'Pending Credit' : 'Draft';
              setReturns((prev) =>
                prev.map((item) => (item.id === r.id ? { ...item, creditNoteStatus: newStatus } : item))
              );
              message.info(`Return ${r.returnNumber} marked as ${newStatus}.`);
            },
          },
        ];

        return (
          <Dropdown menu={{ items: menuItems }} trigger={['click']} placement="bottomRight">
            <Button
              type="text"
              size="middle"
              icon={<MoreVertical size={18} />}
              style={{
                color: '#475569',
                width: 34,
                height: 34,
                borderRadius: 8,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                cursor: 'pointer',
              }}
            />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <SalesModuleHeader
        title="Purchase Returns & Supplier Debits"
        subtitle="Manage defective goods returns, reject shipments, vendor debit notes, and replacement tracking."
        icon={<Undo2 size={20} />}
        searchPlaceholder="Search Return #, PO #, supplier..."
        searchValue={search}
        onSearchChange={setSearch}
        primaryActionLabel="Create Purchase Return"
        onPrimaryAction={() => {
          form.resetFields();
          setIsModalOpen(true);
        }}
        extraActions={
          <Button icon={<FileSpreadsheet size={14} />} onClick={() => message.success('Exporting Returns Report...')} style={{ borderRadius: 20 }}>
            Export Returns
          </Button>
        }
      />

      <SalesKpiCardsRow
        cards={[
          {
            title: 'Filed Returns',
            value: `${returns.length} Returns`,
            growth: 'Supplier Claims',
            isDark: true,
            icon: <Undo2 size={20} color="#5421A8" />,
          },
          {
            title: 'Total Return Value',
            value: `₹${(returns.reduce((s, r) => s + r.refundAmount, 0) / 1000).toFixed(1)}K`,
            growth: 'Claim Amount',
            isDark: false,
            icon: <Receipt size={20} color="#10B981" />,
          },
          {
            title: 'Credits Issued',
            value: `${returns.filter((r) => r.creditNoteStatus === 'Credit Issued').length} Settled`,
            growth: 'Debit Adjusted',
            isDark: true,
            icon: <CheckCircle size={20} color="#F59E0B" />,
          },
          {
            title: 'Pending Resolution',
            value: `${returns.filter((r) => r.creditNoteStatus === 'Pending Credit').length} In Review`,
            growth: 'Follow-up Due',
            isPositive: false,
            isDark: false,
            icon: <AlertTriangle size={20} color="#4C1D95" />,
          },
        ]}
      />

      <div style={{ background: '#FFFFFF', borderRadius: 16, padding: '12px 20px', border: '1px solid #ECE8F6', display: 'flex', gap: 8 }}>
        {['ALL', 'Pending Credit', 'Credit Issued', 'Refund Completed'].map((tab) => (
          <Button
            key={tab}
            size="small"
            onClick={() => setActiveTab(tab)}
            style={{
              borderRadius: 16,
              fontWeight: 700,
              fontSize: 11,
              height: 28,
              padding: '0 14px',
              borderColor: activeTab === tab ? '#5421A8' : '#E2E8F0',
              background: activeTab === tab ? '#5421A8' : '#F8FAFC',
              color: activeTab === tab ? '#FFFFFF' : '#64748B',
            }}
          >
            {tab === 'ALL' ? 'All Returns' : tab}
          </Button>
        ))}
      </div>

      <div style={{ background: '#FFFFFF', borderRadius: 20, border: '1px solid #ECE8F6', overflow: 'hidden' }}>
        <Table dataSource={filtered} columns={columns} rowKey="id" pagination={false} size="middle" />
      </div>

      <Modal
        title={editingReturn ? `Edit Purchase Return (${editingReturn.returnNumber})` : 'Create Purchase Return'}
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          setEditingReturn(null);
          form.resetFields();
        }}
        footer={null}
        width={620}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateReturn} style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="poNumber" label="Original PO Reference" rules={[{ required: true }]}>
                <Input placeholder="e.g. PO-2026-101" size="large" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="grnNumber" label="Associated GRN #" rules={[{ required: true }]}>
                <Input placeholder="e.g. GRN-2026-051" size="large" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="supplier" label="Supplier Name" rules={[{ required: true }]}>
                <Input placeholder="e.g. Lakshmi Precision Castings" size="large" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="product" label="Product Name" rules={[{ required: true }]}>
                <Input placeholder="e.g. Pump Casings" size="large" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="returnQty" label="Return Quantity" rules={[{ required: true }]}>
                <InputNumber min={1} style={{ width: '100%' }} size="large" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="refundAmount" label="Claim / Debit Amount (₹)" rules={[{ required: true }]}>
                <InputNumber min={1} style={{ width: '100%' }} size="large" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="returnReason" label="Reason for Defective Rejection" rules={[{ required: true }]}>
                <Input.TextArea rows={2} placeholder="Detail technical defects found during QA inspection" />
              </Form.Item>
            </Col>
          </Row>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button onClick={() => {
              setIsModalOpen(false);
              setEditingReturn(null);
              form.resetFields();
            }}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" style={{ background: '#5421A8', borderColor: '#5421A8' }}>
              {editingReturn ? 'Save Changes' : 'File Return & Issue Debit Request'}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Return Details Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Undo2 size={18} style={{ color: '#5421A8' }} />
            <span>Purchase Return & Debit Note Details</span>
          </div>
        }
        open={!!selectedReturn}
        onCancel={() => setSelectedReturn(null)}
        footer={[
          <Button key="close" onClick={() => setSelectedReturn(null)}>
            Close
          </Button>,
          <Button
            key="dl"
            type="primary"
            icon={<Download size={14} />}
            onClick={() => message.success(`Downloading Debit Note for ${selectedReturn?.returnNumber}...`)}
            style={{ background: '#5421A8', borderColor: '#5421A8' }}
          >
            Download Debit Note
          </Button>,
        ]}
      >
        {selectedReturn && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12.5, paddingTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: 6 }}>
              <span style={{ color: '#64748B' }}>Return Number:</span>
              <strong style={{ color: '#5421A8' }}>{selectedReturn.returnNumber}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: 6 }}>
              <span style={{ color: '#64748B' }}>Linked PO & GRN:</span>
              <span><strong>{selectedReturn.poNumber}</strong> &bull; {selectedReturn.grnNumber}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: 6 }}>
              <span style={{ color: '#64748B' }}>Supplier Name:</span>
              <strong>{selectedReturn.supplier}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: 6 }}>
              <span style={{ color: '#64748B' }}>Product & Brand:</span>
              <span>{selectedReturn.product} ({selectedReturn.brand})</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: 6 }}>
              <span style={{ color: '#64748B' }}>Quantity Returned:</span>
              <Tag color="error" style={{ fontWeight: 700 }}>{selectedReturn.returnQty} Units</Tag>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: 6 }}>
              <span style={{ color: '#64748B' }}>Claim / Debit Note Amount:</span>
              <strong style={{ color: '#16A34A', fontSize: 14 }}>₹{selectedReturn.refundAmount.toLocaleString('en-IN')}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: 6 }}>
              <span style={{ color: '#64748B' }}>Status:</span>
              <Tag color="purple" style={{ fontWeight: 700 }}>{selectedReturn.creditNoteStatus}</Tag>
            </div>
            <div style={{ marginTop: 6, background: '#F8FAFC', padding: 10, borderRadius: 8, border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Reason for Return:</div>
              <div style={{ color: '#334155', marginTop: 2 }}>{selectedReturn.returnReason}</div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

