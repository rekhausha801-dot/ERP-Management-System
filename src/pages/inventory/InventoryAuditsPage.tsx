import React, { useState } from 'react';
import {
  Table,
  Button,
  Tag,
  Select,
  Input,
  InputNumber,
  DatePicker,
  Modal,
  Form,
  Space,
  message,
} from 'antd';
import {
  ShieldCheck,
  Plus,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  Check,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';
import { SalesModuleHeader } from '../sales/SalesPages';
import { SalesKpiCardsRow } from '../../components/dashboard/SalesKpiCardsRow';
import { useInventory } from '../../context/InventoryContext';
import type { InventoryAuditRecord } from '../../context/InventoryContext';

export const InventoryAuditsPage: React.FC = () => {
  const { audits, createAudit, approveAuditAndAdjust, warehouses, products } = useInventory();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAudit, setSelectedAudit] = useState<InventoryAuditRecord | null>(null);

  const [form] = Form.useForm();

  const handleSaveAudit = (values: any) => {
    const selectedProd = products.find((p) => p.sku === values.sku);
    const systemQty = selectedProd?.availableStock || 0;
    const physicalQty = Number(values.physicalQty);
    const differenceQty = physicalQty - systemQty;
    const unitCost = selectedProd?.unitCost || 1000;
    const differenceValue = differenceQty * unitCost;

    createAudit({
      auditDate: values.auditDate ? values.auditDate.format('YYYY-MM-DD') : new Date().toISOString().split('T')[0],
      warehouse: values.warehouse,
      productName: selectedProd?.name || 'Industrial Product',
      sku: values.sku,
      systemQty: systemQty,
      physicalQty: physicalQty,
      differenceQty: differenceQty,
      differenceValue: differenceValue,
      reason: values.reason || 'Routine physical stock verification count',
      auditor: values.auditor || 'Internal Quality Auditor',
      approvalStatus: 'Pending Approval',
      notes: values.notes,
    });

    setIsModalOpen(false);
    form.resetFields();
  };

  const filtered = audits.filter((a) => {
    const matchesSearch =
      search === '' ||
      a.auditNumber.toLowerCase().includes(search.toLowerCase()) ||
      a.productName.toLowerCase().includes(search.toLowerCase()) ||
      a.sku.toLowerCase().includes(search.toLowerCase()) ||
      a.warehouse.toLowerCase().includes(search.toLowerCase()) ||
      a.auditor.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || a.approvalStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalAudits = audits.length;
  const pendingApprovals = audits.filter((a) => a.approvalStatus === 'Pending Approval').length;
  const approvedCount = audits.filter((a) => a.approvalStatus === 'Approved & Adjusted').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. Header Bar */}
      <SalesModuleHeader
        title="Physical Inventory Audits & Reconciliation"
        subtitle="Perform physical cycle counts and stock audits. Approved audit discrepancies automatically trigger Stock Adjustments without manual duplication."
        icon={<ShieldCheck size={20} />}
        searchPlaceholder="Search audit #, product, auditor, or warehouse..."
        searchValue={search}
        onSearchChange={setSearch}
        primaryActionLabel="New Stock Audit"
        primaryActionIcon={<Plus size={15} />}
        onPrimaryAction={() => setIsModalOpen(true)}
        extraActions={
          <Button
            icon={<FileSpreadsheet size={14} />}
            onClick={() => message.success('Exporting Audit Compliance History...')}
            style={{
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 12,
              borderColor: '#E2E8F0',
              color: '#334155',
              height: 38,
              padding: '0 14px',
              backgroundColor: '#FFFFFF',
            }}
          >
            Export Audits
          </Button>
        }
      />

      {/* 2. Top Metric Cards */}
      <SalesKpiCardsRow
        cards={[
          {
            title: 'Total Audits Conducted',
            value: `${totalAudits} Cycles`,
            growth: 'Warehouse Physical Counts',
            isDark: true,
            icon: <ShieldCheck size={20} color="#2563EB" />,
          },
          {
            title: 'Pending Approvals',
            value: `${pendingApprovals} Audits`,
            growth: 'Needs Manager Verification',
            isPositive: false,
            isDark: true,
            icon: <Clock size={20} color="#F59E0B" />,
          },
          {
            title: 'Adjustments Generated',
            value: `${approvedCount} Reconciled`,
            growth: 'Automated Stock Adjustments',
            isPositive: true,
            isDark: false,
            icon: <CheckCircle2 size={20} color="#16A34A" />,
          },
          {
            title: 'Physical Audit Variance',
            value: '±0.6%',
            growth: 'Within Standard Tolerance',
            isPositive: true,
            isDark: false,
            icon: <SlidersHorizontal size={20} color="#9333EA" />,
          },
        ]}
      />

      {/* 3. Filter Controls */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 12,
          padding: '12px 18px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Status:</span>
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 180, height: 36 }}
            options={[
              { label: 'All Status', value: 'ALL' },
              { label: 'Pending Approval', value: 'Pending Approval' },
              { label: 'Approved & Adjusted', value: 'Approved & Adjusted' },
            ]}
          />
        </div>

        <span style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>
          Showing {filtered.length} of {audits.length} physical count audits
        </span>
      </div>

      {/* 4. Table */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          overflow: 'hidden',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
        }}
      >
        <Table
          dataSource={filtered}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          scroll={{ x: 1350 }}
          columns={[
            {
              title: 'Audit #',
              dataIndex: 'auditNumber',
              key: 'auditNumber',
              width: 140,
              fixed: 'left',
              render: (txt, r) => (
                <div>
                  <div style={{ fontWeight: 700, color: '#2563EB', fontSize: 13 }}>{txt}</div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>{r.auditDate}</div>
                </div>
              ),
            },
            {
              title: 'Product & SKU',
              key: 'product',
              width: 220,
              fixed: 'left',
              render: (_, r) => (
                <div>
                  <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>{r.productName}</div>
                  <div style={{ fontSize: 11.5, color: '#64748B' }}>SKU: {r.sku}</div>
                </div>
              ),
            },
            {
              title: 'Warehouse',
              dataIndex: 'warehouse',
              key: 'warehouse',
              width: 180,
              render: (wh) => (
                <span style={{ fontSize: 12, color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Building2 size={13} color="#2563EB" />
                  {wh}
                </span>
              ),
            },
            {
              title: 'System Qty',
              dataIndex: 'systemQty',
              key: 'systemQty',
              width: 110,
              align: 'right',
              render: (qty) => <span style={{ fontWeight: 600, color: '#475569' }}>{qty}</span>,
            },
            {
              title: 'Physical Qty',
              dataIndex: 'physicalQty',
              key: 'physicalQty',
              width: 110,
              align: 'right',
              render: (qty) => <span style={{ fontWeight: 800, color: '#0F172A' }}>{qty}</span>,
            },
            {
              title: 'Discrepancy (Variance)',
              key: 'diff',
              width: 160,
              align: 'right',
              render: (_, r) => (
                <div>
                  <span
                    style={{
                      fontWeight: 800,
                      color: r.differenceQty === 0 ? '#16A34A' : r.differenceQty < 0 ? '#DC2626' : '#2563EB',
                    }}
                  >
                    {r.differenceQty > 0 ? `+${r.differenceQty}` : r.differenceQty}
                  </span>
                  <div style={{ fontSize: 11, color: '#64748B' }}>
                    ₹{Math.abs(r.differenceValue).toLocaleString()}
                  </div>
                </div>
              ),
            },
            {
              title: 'Auditor & Reason',
              key: 'reason',
              width: 240,
              render: (_, r) => (
                <div>
                  <div style={{ fontWeight: 600, color: '#0F172A', fontSize: 12 }}>{r.auditor}</div>
                  <div style={{ fontSize: 11.5, color: '#64748B' }}>{r.reason}</div>
                  {r.adjustmentRef && (
                    <Tag color="cyan" style={{ marginTop: 2, fontSize: 11 }}>
                      Adj: {r.adjustmentRef}
                    </Tag>
                  )}
                </div>
              ),
            },
            {
              title: 'Approval Status',
              dataIndex: 'approvalStatus',
              key: 'approvalStatus',
              width: 160,
              render: (status) => (
                <Tag color={status === 'Approved & Adjusted' ? 'green' : 'orange'}>
                  {status}
                </Tag>
              ),
            },
            {
              title: 'Actions',
              key: 'actions',
              width: 150,
              align: 'center',
              fixed: 'right',
              render: (_, r) => (
                <Space>
                  {r.approvalStatus === 'Pending Approval' ? (
                    <Button
                      type="primary"
                      size="small"
                      icon={<Check size={13} />}
                      onClick={() => approveAuditAndAdjust(r.id)}
                      style={{ background: '#16A34A', borderColor: '#16A34A', borderRadius: 6, fontWeight: 600 }}
                    >
                      Approve & Adjust
                    </Button>
                  ) : (
                    <span style={{ fontSize: 11.5, color: '#16A34A', fontWeight: 600 }}>
                      Reconciled
                    </span>
                  )}
                </Space>
              ),
            },
          ]}
        />
      </div>

      {/* Modal: Record New Stock Audit */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700 }}>
            <ShieldCheck size={18} color="#2563EB" />
            Perform Physical Inventory Audit
          </div>
        }
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSaveAudit} style={{ marginTop: 14 }}>
          <Form.Item name="warehouse" label="Warehouse" rules={[{ required: true }]}>
            <Select
              placeholder="Select Warehouse"
              options={warehouses.map((w) => ({ label: `${w.name} (${w.code})`, value: w.name }))}
            />
          </Form.Item>

          <Form.Item name="sku" label="Product" rules={[{ required: true }]}>
            <Select
              showSearch
              placeholder="Select Product"
              optionFilterProp="label"
              options={products.map((p) => ({
                label: `${p.name} (${p.sku}) - System Qty: ${p.availableStock}`,
                value: p.sku,
              }))}
            />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Form.Item name="physicalQty" label="Counted Physical Quantity" rules={[{ required: true }]}>
              <InputNumber style={{ width: '100%' }} min={0} placeholder="Counted units" />
            </Form.Item>

            <Form.Item name="auditDate" label="Audit Date">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </div>

          <Form.Item name="auditor" label="Auditor Name" initialValue="Internal Quality Auditor">
            <Input placeholder="Auditor / Inspector name" />
          </Form.Item>

          <Form.Item name="reason" label="Audit Reason / Observation" rules={[{ required: true }]}>
            <Input.TextArea rows={2} placeholder="e.g. Q4 cycle count discrepancy in Bin 12..." />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#2563EB', borderColor: '#2563EB' }}>
              Submit Audit for Verification
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
