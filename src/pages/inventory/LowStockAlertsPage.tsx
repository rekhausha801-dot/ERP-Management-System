import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Tag,
  Select,
  Progress,
  message,
  Modal,
  Form,
  Input,
  InputNumber,
  Drawer,
  Space,
  notification,
  Tooltip,
} from 'antd';
import {
  ShieldAlert,
  AlertTriangle,
  ShoppingCart,
  CheckCircle2,
  FileSpreadsheet,
  RefreshCw,
  Search,
  Filter,
  Eye,
  ArrowRight,
  ShieldCheck,
  Building2,
  Clock,
  DollarSign,
  Sparkles,
  FileText,
  Zap,
} from 'lucide-react';
import { SalesModuleHeader } from '../sales/SalesPages';
import { SalesKpiCardsRow } from '../../components/dashboard/SalesKpiCardsRow';
import { useNavigate } from 'react-router-dom';
import { INITIAL_REORDER_ITEMS, INITIAL_PRODUCTS } from './inventoryMockData';
import { INITIAL_PURCHASE_ORDERS, PurchaseOrderRecord } from '../purchases/PurchaseOrdersPage';
import type { ReorderPlanItem } from './inventoryData';

export const LowStockAlertsPage: React.FC = () => {
  const navigate = useNavigate();

  // Load replenishment items with local persistence
  const [reorderItems, setReorderItems] = useState<ReorderPlanItem[]>(() => {
    try {
      const stored = localStorage.getItem('erp_low_stock_reorder_items');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to load low stock items from storage', e);
    }
    return INITIAL_REORDER_ITEMS;
  });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [autoOrderEnabled, setAutoOrderEnabled] = useState<boolean>(() => {
    return localStorage.getItem('erp_auto_order_low_stock') === 'true';
  });

  // Modals & Drawers
  const [selectedItem, setSelectedItem] = useState<ReorderPlanItem | null>(null);
  const [isPRModalOpen, setIsPRModalOpen] = useState(false);
  const [prForm] = Form.useForm();

  // Keep reorder items persisted
  const updateItemsAndStore = (items: ReorderPlanItem[]) => {
    setReorderItems(items);
    try {
      localStorage.setItem('erp_low_stock_reorder_items', JSON.stringify(items));
    } catch (e) {
      console.warn('Failed to persist low stock items', e);
    }
  };

  // Helper to append newly generated Draft Purchase Orders into localStorage
  const savePurchaseOrderToDraft = (itemsToOrder: ReorderPlanItem[]) => {
    try {
      const stored = localStorage.getItem('erp_purchase_orders_list');
      let currentOrders: PurchaseOrderRecord[] = stored ? JSON.parse(stored) : INITIAL_PURCHASE_ORDERS;

      const newDrafts: PurchaseOrderRecord[] = itemsToOrder.map((r, index) => {
        const qty = r.suggestedReorderQty || 10;
        const estCost = r.estimatedCost || 50000;
        const unitPrice = Math.round(estCost / qty);
        const totalAmount = Math.round(estCost * 1.18); // 18% GST

        return {
          id: `po-auto-${Date.now()}-${index}`,
          poNumber: `PO-DRAFT-${Math.floor(1000 + Math.random() * 9000)}`,
          supplierName: r.preferredSupplier,
          supplierCompany: `${r.preferredSupplier} Industrial Solutions`,
          supplierBranch: 'Regional Depot Hub',
          contactPerson: 'Vendor Supply Lead',
          phone: '+91 98401 55667',
          email: 'procurement@vendor.com',
          city: 'Chennai',
          state: 'Tamil Nadu',
          country: 'India',
          gstin: '33AABCX8812L1Z9',
          department: 'Inventory & Supply Chain',
          departmentHead: 'Rajesh Khanna (Operations Head)',
          purchasedBy: 'Auto-Replenishment System (Bot)',
          requestedBy: `Low Stock Alert (${r.availableStock} <= ${r.reorderPoint} Units)`,
          negotiatedBy: 'System Standard Matrix',
          approvedBy: 'Pending Procurement Review',
          purchaseDate: new Date().toISOString().slice(0, 10),
          expectedDeliveryDate: new Date(Date.now() + (r.leadTimeDays || 7) * 86400000).toISOString().slice(0, 10),
          brand: r.category.split(' ')[0] || 'Industrial Pro',
          product: r.productName,
          quantity: qty,
          unitPurchasePrice: unitPrice,
          totalAmount,
          amountPaid: 0,
          balanceDue: totalAmount,
          approvalStatus: 'Draft',
          grnStatus: 'Pending',
          items: [
            {
              id: `poi-auto-${Date.now()}-${index}`,
              brand: r.category.split(' ')[0] || 'Industrial Pro',
              product: r.productName,
              sku: r.sku,
              category: r.category,
              unit: 'Pcs',
              orderedQty: qty,
              receivedQty: 0,
              pendingQty: qty,
              originalPrice: unitPrice,
              negotiatedPrice: unitPrice,
              finalUnitPrice: unitPrice,
              discount: 0,
              gstPercent: 18,
              freight: 0,
              effectiveUnitCost: Math.round(unitPrice * 1.18),
              totalProductAmount: totalAmount,
            },
          ],
        };
      });

      const updated = [...newDrafts, ...currentOrders];
      localStorage.setItem('erp_purchase_orders_list', JSON.stringify(updated));
      return newDrafts;
    } catch (e) {
      console.error('Failed to create Draft Purchase Orders in localStorage', e);
      return [];
    }
  };

  // Automatically trigger draft orders for all Critical / Low Stock items
  const handleAutoOrderAllToDraft = () => {
    const pendingItems = reorderItems.filter(
      (r) => r.status === 'Critical Shortage' || r.status === 'Pending PR'
    );

    if (pendingItems.length === 0) {
      message.info('All depleted items already have Purchase Orders created.');
      return;
    }

    const createdDrafts = savePurchaseOrderToDraft(pendingItems);
    const updated = reorderItems.map((r) =>
      pendingItems.some((p) => p.id === r.id) ? { ...r, status: 'PO Created' as const } : r
    );
    updateItemsAndStore(updated);

    notification.success({
      message: 'Automatic Orders Created in Draft!',
      description: `${createdDrafts.length} item(s) ordered and saved as "Draft" in Purchase Orders (${createdDrafts.map(d => d.poNumber).join(', ')}). You can review or approve them now.`,
      btn: (
        <Button
          type="primary"
          size="small"
          onClick={() => navigate('/app/sales/purchase-orders')}
          style={{ background: '#5421A8', borderColor: '#5421A8', fontWeight: 700 }}
        >
          View in Purchase Orders &rarr;
        </Button>
      ),
      duration: 6,
    });
  };

  // Single Item: Order to Draft PO
  const handleSingleOrderToDraft = (item: ReorderPlanItem, customQty?: number, customSupplier?: string) => {
    const itemToOrder: ReorderPlanItem = {
      ...item,
      suggestedReorderQty: customQty || item.suggestedReorderQty,
      preferredSupplier: customSupplier || item.preferredSupplier,
      estimatedCost: customQty ? Math.round((item.estimatedCost / item.suggestedReorderQty) * customQty) : item.estimatedCost,
    };

    const created = savePurchaseOrderToDraft([itemToOrder]);
    const updated = reorderItems.map((r) =>
      r.id === item.id ? { ...r, status: 'PO Created' as const } : r
    );
    updateItemsAndStore(updated);
    setIsPRModalOpen(false);

    notification.success({
      message: 'Product Ordered & Placed in Draft PO',
      description: `${item.productName} (${item.sku}) successfully drafted under PO Number: ${created[0]?.poNumber || 'DRAFT'}.`,
      btn: (
        <Button
          type="primary"
          size="small"
          onClick={() => navigate('/app/sales/purchase-orders')}
          style={{ background: '#5421A8', borderColor: '#5421A8', fontWeight: 700 }}
        >
          Open Purchase Orders &rarr;
        </Button>
      ),
      duration: 5,
    });
  };

  // Auto-order feature listener (if auto-order toggle is on, it automatically puts any new shortage in Draft)
  useEffect(() => {
    localStorage.setItem('erp_auto_order_low_stock', String(autoOrderEnabled));
    if (autoOrderEnabled) {
      const pendingItems = reorderItems.filter(
        (r) => r.status === 'Critical Shortage' || r.status === 'Pending PR'
      );
      if (pendingItems.length > 0) {
        handleAutoOrderAllToDraft();
      }
    }
  }, [autoOrderEnabled]);

  const filtered = reorderItems.filter((r) => {
    const matchesSearch =
      search === '' ||
      r.productName.toLowerCase().includes(search.toLowerCase()) ||
      r.sku.toLowerCase().includes(search.toLowerCase()) ||
      r.preferredSupplier.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. Header Bar */}
      <SalesModuleHeader
        title="Stock Depletion & Reorder Alerts"
        subtitle="Automated inventory safety monitoring, lead-time consumption forecasting, and automatic procurement replenishment suggestions."
        icon={<ShieldAlert size={20} />}
        searchPlaceholder="Search product SKU, name, preferred supplier..."
        searchValue={search}
        onSearchChange={setSearch}
        primaryActionLabel="Auto-Order All to Draft"
        primaryActionIcon={<Zap size={15} />}
        onPrimaryAction={handleAutoOrderAllToDraft}
        extraActions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {/* Auto-Replenish Switch Button */}
            <Button
              type={autoOrderEnabled ? 'primary' : 'default'}
              icon={<Zap size={14} color={autoOrderEnabled ? '#FFFFFF' : '#D97706'} />}
              onClick={() => {
                const next = !autoOrderEnabled;
                setAutoOrderEnabled(next);
                message.info(next ? 'Auto-Order Mode: ON. Shortages will automatically generate Draft POs.' : 'Auto-Order Mode: OFF.');
              }}
              style={{
                borderRadius: 20,
                fontWeight: 700,
                fontSize: 12,
                borderColor: autoOrderEnabled ? '#10B981' : '#FDE68A',
                backgroundColor: autoOrderEnabled ? '#10B981' : '#FFFBEB',
                color: autoOrderEnabled ? '#FFFFFF' : '#B45309',
                height: 36,
                padding: '0 14px',
                whiteSpace: 'nowrap',
              }}
            >
              Auto-Order: {autoOrderEnabled ? 'ENABLED' : 'OFF'}
            </Button>

            <Button
              icon={<ShoppingCart size={14} />}
              onClick={() => navigate('/app/sales/purchase-orders')}
              style={{
                borderRadius: 20,
                fontWeight: 600,
                fontSize: 12,
                borderColor: '#ECE8F6',
                color: '#4B5563',
                height: 36,
                padding: '0 14px',
                backgroundColor: '#FFFFFF',
                whiteSpace: 'nowrap',
              }}
            >
              View Draft POs
            </Button>

            <Button
              icon={<FileSpreadsheet size={14} />}
              onClick={() => message.success('Exporting Stock Depletion Schedule...')}
              style={{
                borderRadius: 20,
                fontWeight: 600,
                fontSize: 12,
                borderColor: '#ECE8F6',
                color: '#4B5563',
                height: 36,
                padding: '0 14px',
                backgroundColor: '#FFFFFF',
                whiteSpace: 'nowrap',
              }}
            >
              Export Report
            </Button>
          </div>
        }
      />

      {/* 2. Top Metric Cards */}
      <SalesKpiCardsRow
        cards={[
          {
            title: 'Critical Stock Shortages',
            value: `${reorderItems.filter((r) => r.status === 'Critical Shortage').length} SKUs`,
            growth: 'Immediate Reorder',
            isDark: true,
            icon: <AlertTriangle size={20} color="#EF4444" />,
          },
          {
            title: 'Suggested Replenishment',
            value: `${reorderItems.reduce((a, b) => a + b.suggestedReorderQty, 0)} Units`,
            growth: 'Total Reorder Qty',
            isPositive: true,
            isDark: false,
            icon: <ShoppingCart size={20} color="#0284C7" />,
          },
          {
            title: 'Estimated Procurement Cost',
            value: `₹${(reorderItems.reduce((a, b) => a + b.estimatedCost, 0) / 100000).toFixed(1)}L`,
            growth: 'PO Value Required',
            isDark: true,
            icon: <DollarSign size={20} color="#5421A8" />,
          },
          {
            title: 'Active Reorder Enquiries',
            value: `${reorderItems.filter((r) => r.status === 'PO Created').length} In Progress`,
            growth: 'Draft POs Generated',
            isPositive: false,
            isDark: false,
            icon: <CheckCircle2 size={20} color="#10B981" />,
          },
        ]}
      />

      {/* 3. Main Data Card */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 22,
          border: '1px solid #EAE5F5',
          boxShadow: '0 8px 30px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Table Filters Header */}
        <div
          style={{
            padding: '16px 22px',
            borderBottom: '1px solid #F1EDF9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            background: 'linear-gradient(180deg, #FFFFFF 0%, #FAF9FE 100%)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: 190, height: 34 }}
              options={[
                { label: 'All Replenishment Status', value: 'ALL' },
                { label: 'Critical Shortage', value: 'Critical Shortage' },
                { label: 'Pending PR', value: 'Pending PR' },
                { label: 'PO Created', value: 'PO Created' },
              ]}
            />

            {reorderItems.some((r) => r.status !== 'PO Created') && (
              <Button
                type="primary"
                size="small"
                icon={<Zap size={13} />}
                onClick={handleAutoOrderAllToDraft}
                style={{
                  background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
                  borderColor: '#5421A8',
                  borderRadius: 8,
                  fontWeight: 700,
                  fontSize: 12,
                  height: 34,
                }}
              >
                Auto-Order Depleted to Draft
              </Button>
            )}
          </div>
          <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>
            Showing <strong style={{ color: '#5421A8' }}>{filtered.length}</strong> Alerts
          </div>
        </div>

        {/* Clean Enterprise Table */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#FAF9FE' }}>
                <th style={{ padding: '12px 20px', fontSize: 11, color: '#64748B', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #ECE8F6', width: 260 }}>
                  Product / SKU
                </th>
                <th style={{ padding: '12px 16px', fontSize: 11, color: '#64748B', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #ECE8F6' }}>
                  Preferred Supplier
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, color: '#64748B', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #ECE8F6', textAlign: 'center' }}>
                  Current Stock
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, color: '#64748B', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #ECE8F6', textAlign: 'center' }}>
                  Reorder Level
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, color: '#64748B', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #ECE8F6', textAlign: 'center' }}>
                  Suggested Order
                </th>
                <th style={{ padding: '12px 16px', fontSize: 11, color: '#64748B', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #ECE8F6' }}>
                  Est. Purchase Cost
                </th>
                <th style={{ padding: '12px 16px', fontSize: 11, color: '#64748B', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #ECE8F6' }}>
                  Status
                </th>
                <th style={{ padding: '12px 20px', fontSize: 11, color: '#64748B', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #ECE8F6', textAlign: 'right' }}>
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, idx) => (
                <tr
                  key={r.id}
                  style={{
                    transition: 'background-color 0.15s ease',
                    backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FCFBFE',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F6F2FD')}
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? '#FFFFFF' : '#FCFBFE')
                  }
                >
                  <td style={{ padding: '14px 20px', borderBottom: '1px solid #F3F0FA' }}>
                    <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{r.productName}</div>
                    <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                      <strong style={{ color: '#5421A8' }}>{r.sku}</strong> • {r.category}
                    </div>
                  </td>

                  <td style={{ padding: '14px 16px', borderBottom: '1px solid #F3F0FA' }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>{r.preferredSupplier}</div>
                    <div style={{ fontSize: 11, color: '#64748B' }}>Lead Time: ~{r.leadTimeDays} Days</div>
                  </td>

                  <td style={{ padding: '14px 14px', borderBottom: '1px solid #F3F0FA', textAlign: 'center' }}>
                    <strong style={{ color: r.availableStock === 0 ? '#DC2626' : '#D97706', fontSize: 13 }}>
                      {r.availableStock} Units
                    </strong>
                  </td>

                  <td style={{ padding: '14px 14px', borderBottom: '1px solid #F3F0FA', textAlign: 'center', fontSize: 12, fontWeight: 700, color: '#475569' }}>
                    {r.reorderPoint} Units
                  </td>

                  <td style={{ padding: '14px 14px', borderBottom: '1px solid #F3F0FA', textAlign: 'center' }}>
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: 12,
                        background: '#EDE9FE',
                        color: '#5421A8',
                        fontWeight: 800,
                        fontSize: 12,
                      }}
                    >
                      +{r.suggestedReorderQty}
                    </span>
                  </td>

                  <td style={{ padding: '14px 16px', borderBottom: '1px solid #F3F0FA' }}>
                    <strong style={{ color: '#1E1B4B', fontSize: 13 }}>₹{r.estimatedCost.toLocaleString()}</strong>
                  </td>

                  <td style={{ padding: '14px 16px', borderBottom: '1px solid #F3F0FA' }}>
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: 12,
                        background: r.status === 'PO Created' ? '#D1FAE5' : r.status === 'Critical Shortage' ? '#FEE2E2' : '#FEF3C7',
                        color: r.status === 'PO Created' ? '#059669' : r.status === 'Critical Shortage' ? '#DC2626' : '#D97706',
                        fontWeight: 800,
                        fontSize: 11,
                      }}
                    >
                      {r.status}
                    </span>
                  </td>

                  <td style={{ padding: '14px 20px', borderBottom: '1px solid #F3F0FA', textAlign: 'right' }}>
                    {r.status !== 'PO Created' ? (
                      <Space size={6}>
                        <Button
                          size="small"
                          type="primary"
                          icon={<Zap size={12} />}
                          onClick={() => handleSingleOrderToDraft(r)}
                          style={{
                            background: '#5421A8',
                            borderColor: '#5421A8',
                            fontWeight: 700,
                            fontSize: 11,
                            borderRadius: 8,
                          }}
                        >
                          Auto-Order to Draft
                        </Button>
                        <Button
                          size="small"
                          onClick={() => {
                            setSelectedItem(r);
                            prForm.setFieldsValue({
                              suggestedQty: r.suggestedReorderQty,
                              supplier: r.preferredSupplier,
                            });
                            setIsPRModalOpen(true);
                          }}
                          style={{
                            borderColor: '#DDD6FE',
                            color: '#5421A8',
                            fontWeight: 600,
                            fontSize: 11,
                            borderRadius: 8,
                          }}
                        >
                          Customize PO
                        </Button>
                      </Space>
                    ) : (
                      <Button
                        size="small"
                        type="link"
                        onClick={() => navigate('/app/sales/purchase-orders')}
                        style={{ fontSize: 11, color: '#059669', fontWeight: 800, padding: 0 }}
                      >
                        Draft PO Created &rarr;
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Modal: Customize & Create PO */}
      <Modal
        title={`Generate Purchase Order: ${selectedItem?.sku}`}
        open={isPRModalOpen}
        onCancel={() => setIsPRModalOpen(false)}
        footer={null}
        width={520}
      >
        <Form
          form={prForm}
          layout="vertical"
          onFinish={(values) => {
            if (selectedItem) {
              handleSingleOrderToDraft(selectedItem, values.suggestedQty, values.supplier);
            }
          }}
          style={{ marginTop: 12 }}
        >
          <Form.Item label="Product SKU & Name">
            <Input value={`${selectedItem?.sku} - ${selectedItem?.productName}`} disabled />
          </Form.Item>
          <Form.Item name="supplier" label="Target Supplier" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="suggestedQty" label="Order Quantity" rules={[{ required: true }]}>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item label="Estimated Cost (₹)">
              <Input value={`₹${selectedItem?.estimatedCost.toLocaleString()}`} disabled />
            </Form.Item>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
            <Button onClick={() => setIsPRModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#5421A8', borderColor: '#5421A8', fontWeight: 700 }}>
              Confirm & Save as Draft PO
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default LowStockAlertsPage;
