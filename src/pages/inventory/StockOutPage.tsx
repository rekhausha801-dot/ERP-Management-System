import React, { useState } from 'react';
import {
  Table,
  Button,
  Tag,
  Select,
  message,
  Modal,
  Form,
  Input,
  InputNumber,
  DatePicker,
  Drawer,
  Space,
} from 'antd';
import {
  ArrowUpRight,
  Plus,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Eye,
  Building2,
  Package,
  Layers,
  Check,
} from 'lucide-react';
import { SalesModuleHeader } from '../sales/SalesPages';
import { SalesKpiCardsRow } from '../../components/dashboard/SalesKpiCardsRow';
import { useInventory } from '../../context/InventoryContext';
import type { StockOutTransaction } from './inventoryData';

export const StockOutPage: React.FC = () => {
  const { stockOutList, recordStockOut, confirmStockOut, warehouses, products } = useInventory();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [issueTypeFilter, setIssueTypeFilter] = useState('ALL');

  // Modal & Drawer
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<StockOutTransaction | null>(null);
  const [form] = Form.useForm();

  const handleSaveStockOut = (values: any) => {
    const selectedProd = products.find((p) => p.sku === values.sku);
    const unitCost = Number(values.unitCost) || selectedProd?.unitCost || 1000;
    const qty = Number(values.quantity) || 1;

    // Check availability
    if (selectedProd && selectedProd.availableStock < qty) {
      message.error(`Insufficient stock! ${selectedProd.name} has only ${selectedProd.availableStock} available units.`);
      return;
    }

    const newEntry: Omit<StockOutTransaction, 'id'> = {
      issueNumber: `ISS-2026-${Math.floor(500 + Math.random() * 500)}`,
      issueType: values.issueType,
      orderReference: values.orderReference || `SO-REF-${Math.floor(1000 + Math.random() * 9000)}`,
      destination: values.destination || 'Customer Delivery Site',
      warehouseName: values.warehouseName,
      issueDate: values.issueDate ? values.issueDate.format('YYYY-MM-DD') : new Date().toISOString().split('T')[0],
      requestedBy: values.requestedBy || 'Sales Logistics',
      approvedBy: 'Warehouse Manager',
      totalItems: 1,
      totalQuantity: qty,
      totalAmount: qty * unitCost,
      status: values.autoApprove ? 'Completed' : 'Pending Approval',
      notes: values.notes || 'Outward goods dispatch.',
      items: [
        {
          sku: values.sku,
          productName: selectedProd?.name || values.productName || 'Industrial Product',
          issuedQty: qty,
          unitCost: unitCost,
          batchNo: values.batchNo,
        },
      ],
    };

    const ok = recordStockOut(newEntry);
    if (ok) {
      setIsModalOpen(false);
      form.resetFields();
      message.success(`Stock Out ${newEntry.issueNumber} recorded! ${newEntry.status === 'Completed' ? 'Stock debited.' : 'Pending clearance.'}`);
    }
  };

  const filtered = stockOutList.filter((item) => {
    const matchesSearch =
      search === '' ||
      item.issueNumber.toLowerCase().includes(search.toLowerCase()) ||
      item.orderReference.toLowerCase().includes(search.toLowerCase()) ||
      item.destination.toLowerCase().includes(search.toLowerCase()) ||
      item.warehouseName.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    const matchesType = issueTypeFilter === 'ALL' || item.issueType === issueTypeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const totalDispatchedQty = stockOutList.reduce((acc, i) => acc + i.totalQuantity, 0);
  const totalDispatchedValue = stockOutList.reduce((acc, i) => acc + i.totalAmount, 0);
  const pendingCount = stockOutList.filter((s) => s.status === 'Pending Approval').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. Header Bar */}
      <SalesModuleHeader
        title="Stock Out (Outward Inventory Dispatch)"
        subtitle="Manage and confirm outgoing product dispatches for confirmed Sales Deliveries, Service Issues, and Purchase Returns."
        icon={<ArrowUpRight size={20} />}
        searchPlaceholder="Search Issue #, sales ref, destination, or warehouse..."
        searchValue={search}
        onSearchChange={setSearch}
        primaryActionLabel="Dispatch Stock Out"
        onPrimaryAction={() => setIsModalOpen(true)}
        extraActions={
          <Button
            icon={<FileSpreadsheet size={14} />}
            onClick={() => message.success('Exporting Stock Outward Register...')}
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
            Export Register
          </Button>
        }
      />

      {/* 2. Top Metric Cards */}
      <SalesKpiCardsRow
        cards={[
          {
            title: 'Total Stock Out Dispatched',
            value: `₹${(totalDispatchedValue / 100000).toFixed(1)}L`,
            growth: `${totalDispatchedQty} Total Units Dispatched`,
            isDark: true,
            icon: <ArrowUpRight size={20} color="#0284C7" />,
          },
          {
            title: 'Completed Dispatches',
            value: `${stockOutList.filter((s) => s.status === 'Completed').length} Issues`,
            growth: 'Stock Deducted & Shipped',
            isPositive: true,
            isDark: false,
            icon: <CheckCircle2 size={20} color="#16A34A" />,
          },
          {
            title: 'Pending Dispatch Approvals',
            value: `${pendingCount} Issues`,
            growth: 'Awaiting Warehouse Signoff',
            isPositive: false,
            isDark: true,
            icon: <Clock size={20} color="#F59E0B" />,
          },
          {
            title: 'Fulfillment Rate',
            value: '98.4%',
            growth: 'On-time Delivery Dispatch',
            isPositive: true,
            isDark: false,
            icon: <Package size={20} color="#9333EA" />,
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Status:</span>
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: 140, height: 36 }}
              options={[
                { label: 'All Status', value: 'ALL' },
                { label: 'Completed', value: 'Completed' },
                { label: 'Pending Approval', value: 'Pending Approval' },
              ]}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Issue Type:</span>
            <Select
              value={issueTypeFilter}
              onChange={setIssueTypeFilter}
              style={{ width: 180, height: 36 }}
              options={[
                { label: 'All Types', value: 'ALL' },
                { label: 'Sales Dispatch', value: 'Sales Dispatch' },
                { label: 'Service Material Issue', value: 'Service Material Issue' },
                { label: 'Supplier Return', value: 'Supplier Return' },
                { label: 'Damaged Write-Off', value: 'Damaged Write-Off' },
              ]}
            />
          </div>
        </div>

        <span style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>
          Showing {filtered.length} of {stockOutList.length} Stock Out transactions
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
          columns={[
            {
              title: 'Issue #',
              dataIndex: 'issueNumber',
              key: 'issueNumber',
              render: (txt, r) => (
                <div>
                  <div style={{ fontWeight: 700, color: '#0284C7', fontSize: 13 }}>{txt}</div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>{r.issueDate}</div>
                </div>
              ),
            },
            {
              title: 'Purpose / Type',
              key: 'type',
              render: (_, r) => (
                <div>
                  <Tag color="cyan">{r.issueType}</Tag>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: '#334155', marginTop: 2 }}>
                    Ref: {r.orderReference}
                  </div>
                </div>
              ),
            },
            {
              title: 'Destination / Client',
              dataIndex: 'destination',
              key: 'destination',
              render: (txt) => <span style={{ fontWeight: 600, color: '#0F172A' }}>{txt}</span>,
            },
            {
              title: 'Source Warehouse',
              dataIndex: 'warehouseName',
              key: 'warehouseName',
              render: (txt) => (
                <span style={{ fontSize: 12, color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Building2 size={13} color="#0284C7" />
                  {txt}
                </span>
              ),
            },
            {
              title: 'Quantity',
              key: 'qty',
              render: (_, r) => (
                <div>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{r.totalQuantity} Units</span>
                  <div style={{ fontSize: 11, color: '#64748B' }}>
                    {r.items?.[0]?.productName ? `${r.items[0].productName.slice(0, 22)}...` : 'Items listed'}
                  </div>
                </div>
              ),
            },
            {
              title: 'Dispatched Value',
              dataIndex: 'totalAmount',
              key: 'totalAmount',
              render: (val) => <span style={{ fontWeight: 700, color: '#0F172A' }}>₹{val.toLocaleString()}</span>,
            },
            {
              title: 'Status',
              dataIndex: 'status',
              key: 'status',
              render: (status) => (
                <Tag color={status === 'Completed' ? 'green' : 'orange'}>
                  {status}
                </Tag>
              ),
            },
            {
              title: 'Actions',
              key: 'actions',
              align: 'center',
              render: (_, r) => (
                <Space>
                  <Button
                    type="link"
                    icon={<Eye size={14} />}
                    onClick={() => setSelectedEntry(r)}
                    style={{ fontWeight: 600, color: '#0284C7' }}
                  >
                    View
                  </Button>
                  {r.status === 'Pending Approval' && (
                    <Button
                      type="primary"
                      size="small"
                      icon={<Check size={13} />}
                      onClick={() => confirmStockOut(r.id)}
                      style={{ background: '#16A34A', borderColor: '#16A34A', borderRadius: 6, fontWeight: 600 }}
                    >
                      Clear & Issue
                    </Button>
                  )}
                </Space>
              ),
            },
          ]}
        />
      </div>

      {/* Modal: Record Stock Out */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700 }}>
            <ArrowUpRight size={18} color="#0284C7" />
            Dispatch Outward Stock (Stock Out)
          </div>
        }
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={680}
      >
        <Form form={form} layout="vertical" onFinish={handleSaveStockOut} style={{ marginTop: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Form.Item name="issueType" label="Dispatch Type" rules={[{ required: true }]} initialValue="Sales Dispatch">
              <Select
                options={[
                  { label: 'Confirmed Sales Delivery', value: 'Sales Dispatch' },
                  { label: 'Approved Stock Issue (Service/Internal)', value: 'Service Material Issue' },
                  { label: 'Purchase Return to Supplier', value: 'Supplier Return' },
                  { label: 'Damaged Stock Disposal', value: 'Damaged Write-Off' },
                ]}
              />
            </Form.Item>

            <Form.Item name="orderReference" label="Order Reference (SO / WO #)">
              <Input placeholder="e.g. SO-2026-901" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Form.Item name="destination" label="Destination / Customer" rules={[{ required: true }]}>
              <Input placeholder="e.g. Apex Precision Tools Ltd" />
            </Form.Item>

            <Form.Item name="warehouseName" label="Source Warehouse" rules={[{ required: true }]}>
              <Select
                placeholder="Select Warehouse"
                options={warehouses.map((w) => ({ label: `${w.name} (${w.code})`, value: w.name }))}
              />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14 }}>
            <Form.Item name="sku" label="Product (SKU)" rules={[{ required: true }]}>
              <Select
                showSearch
                placeholder="Select Product"
                optionFilterProp="label"
                options={products.map((p) => ({
                  label: `${p.name} (${p.sku}) - Avail: ${p.availableStock}`,
                  value: p.sku,
                }))}
              />
            </Form.Item>

            <Form.Item name="quantity" label="Dispatch Qty" rules={[{ required: true }]}>
              <InputNumber style={{ width: '100%' }} min={1} placeholder="Qty" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Form.Item name="requestedBy" label="Requested By" initialValue="Sales Logistics">
              <Input placeholder="Dispatcher / Officer" />
            </Form.Item>

            <Form.Item name="issueDate" label="Issue Date">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </div>

          <Form.Item name="notes" label="Dispatch Notes / Vehicle">
            <Input.TextArea rows={2} placeholder="Optional delivery tracking, freight carrier, or dispatch memo..." />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#0284C7', borderColor: '#0284C7' }}>
              Confirm & Dispatch Stock Out
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Drawer: View Details */}
      <Drawer
        title={<div style={{ fontWeight: 800 }}>Stock Outward Details: {selectedEntry?.issueNumber}</div>}
        open={Boolean(selectedEntry)}
        onClose={() => setSelectedEntry(null)}
        width={500}
      >
        {selectedEntry && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ padding: 14, background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 13, color: '#64748B' }}>Issue Type</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#0F172A' }}>{selectedEntry.issueType}</div>
              <div style={{ fontSize: 12, color: '#0284C7', marginTop: 4 }}>Ref: {selectedEntry.orderReference}</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <span style={{ fontSize: 11.5, color: '#64748B' }}>Destination</span>
                <div style={{ fontWeight: 600, color: '#0F172A' }}>{selectedEntry.destination}</div>
              </div>
              <div>
                <span style={{ fontSize: 11.5, color: '#64748B' }}>Warehouse</span>
                <div style={{ fontWeight: 600, color: '#0F172A' }}>{selectedEntry.warehouseName}</div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>Dispatched Items</div>
              {selectedEntry.items?.map((item, idx) => (
                <div key={idx} style={{ padding: 10, border: '1px solid #E2E8F0', borderRadius: 8, marginBottom: 8 }}>
                  <div style={{ fontWeight: 700, color: '#0F172A' }}>{item.productName}</div>
                  <div style={{ fontSize: 11.5, color: '#64748B' }}>SKU: {item.sku}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12 }}>
                    <span>Quantity Issued: <strong>{item.issuedQty}</strong></span>
                    <span style={{ color: '#0284C7' }}>Unit Cost: ₹{item.unitCost?.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 'auto', paddingTop: 16 }}>
              {selectedEntry.status === 'Pending Approval' && (
                <Button
                  type="primary"
                  block
                  icon={<Check size={16} />}
                  onClick={() => {
                    confirmStockOut(selectedEntry.id);
                    setSelectedEntry(null);
                  }}
                  style={{ background: '#16A34A', borderColor: '#16A34A', height: 42, fontWeight: 700 }}
                >
                  Approve & Debit Inventory
                </Button>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
