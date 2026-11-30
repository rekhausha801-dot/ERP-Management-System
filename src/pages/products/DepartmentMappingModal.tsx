import React, { useState, useMemo, useEffect } from 'react';
import {
  Modal,
  Table,
  Button,
  Tag,
  Select,
  Input,
  InputNumber,
  Switch,
  message,
  Popconfirm,
  Tabs,
  Space,
  Tooltip,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Building,
  Plus,
  Trash2,
  FileSpreadsheet,
  Upload,
  Search,
  CheckCircle,
  AlertTriangle,
  Layers,
  History,
  RotateCcw,
} from 'lucide-react';
import { ProductItem } from './productData';
import {
  purchaserDeskService,
  ProductDepartmentMapping,
  DepartmentItem,
  MappingAuditLog,
} from '../../services/purchaserDeskService';
import { useAuth } from '../../context/AuthContext';
import { useSupplierPurchase } from '../../context/SupplierPurchaseContext';

interface DepartmentMappingModalProps {
  open: boolean;
  onClose: () => void;
  products: ProductItem[];
  initialSelectedDept?: string;
}

export const DepartmentMappingModal: React.FC<DepartmentMappingModalProps> = ({
  open,
  onClose,
  products,
  initialSelectedDept,
}) => {
  const { user } = useAuth();
  const { suppliers } = useSupplierPurchase();

  const [activeTab, setActiveTab] = useState<'byDept' | 'audit'>('byDept');
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [selectedDeptId, setSelectedDeptId] = useState<string>('dept-mfg');
  const [mappings, setMappings] = useState<ProductDepartmentMapping[]>([]);
  const [auditLogs, setAuditLogs] = useState<MappingAuditLog[]>([]);
  const [search, setSearch] = useState('');

  // Bulk add state
  const [bulkAddModalOpen, setBulkAddModalOpen] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState<React.Key[]>([]);
  const [bulkUsualQty, setBulkUsualQty] = useState<number>(10);
  const [bulkMinQty, setBulkMinQty] = useState<number>(1);
  const [bulkSupplierId, setBulkSupplierId] = useState<string>('');

  // Load initial data
  const refreshData = () => {
    const depts = purchaserDeskService.getDepartments();
    setDepartments(depts);
    if (initialSelectedDept && depts.some((d) => d.id === initialSelectedDept)) {
      setSelectedDeptId(initialSelectedDept);
    } else if (depts.length > 0 && !selectedDeptId) {
      setSelectedDeptId(depts[0].id);
    }
    setMappings(purchaserDeskService.getMappings());
    setAuditLogs(purchaserDeskService.getMappingAuditLogs());
  };

  useEffect(() => {
    if (open) {
      refreshData();
    }
  }, [open]);

  const currentDept = useMemo(() => {
    return departments.find((d) => d.id === selectedDeptId);
  }, [departments, selectedDeptId]);

  // Products mapped to selected department
  const mappedRecords = useMemo(() => {
    return mappings
      .filter((m) => m.departmentId === selectedDeptId)
      .map((m) => {
        const prod = products.find((p) => p.id === m.productId);
        return {
          ...m,
          product: prod,
        };
      })
      .filter((r) => {
        if (!search) return true;
        const q = search.toLowerCase();
        return (
          r.product?.name.toLowerCase().includes(q) ||
          r.product?.sku.toLowerCase().includes(q) ||
          r.product?.category.toLowerCase().includes(q) ||
          r.preferredSupplierName?.toLowerCase().includes(q)
        );
      });
  }, [mappings, selectedDeptId, products, search]);

  // Handle single row update
  const handleUpdateRow = (productId: string, field: keyof ProductDepartmentMapping, value: any) => {
    const existing = mappings.find((m) => m.productId === productId && m.departmentId === selectedDeptId);
    if (!existing) return;

    let supplierName = existing.preferredSupplierName;
    if (field === 'preferredSupplierId') {
      const sup = suppliers.find((s) => s.id === value);
      supplierName = sup ? sup.name : '';
    }

    const updated: ProductDepartmentMapping = {
      ...existing,
      [field]: value,
      ...(field === 'preferredSupplierId' ? { preferredSupplierName: supplierName } : {}),
      updatedAt: new Date().toISOString(),
      updatedBy: user?.name || 'Authorized Purchaser',
    };

    purchaserDeskService.upsertMapping(updated, { id: user?.id || 'admin', name: user?.name || 'Admin Janani' });
    refreshData();
    message.success('Mapping updated');
  };

  // Handle deactivate / toggle active
  const handleToggleActive = (productId: string, active: boolean) => {
    handleUpdateRow(productId, 'active', active);
  };

  // Handle bulk add products
  const handleConfirmBulkAdd = () => {
    if (selectedProductIds.length === 0) {
      message.warning('Please select at least one product.');
      return;
    }
    const sup = suppliers.find((s) => s.id === bulkSupplierId);

    selectedProductIds.forEach((id) => {
      const pId = String(id);
      const prod = products.find((p) => p.id === pId);
      const newMapping: ProductDepartmentMapping = {
        productId: pId,
        departmentId: selectedDeptId,
        usualOrderQty: bulkUsualQty || 10,
        minQty: bulkMinQty || 1,
        reorderLevel: 5,
        preferredSupplierId: bulkSupplierId || (prod?.preferredSupplier ? 'SUP-001' : undefined),
        preferredSupplierName: sup?.name || prod?.preferredSupplier || 'Siemens Precision Controls',
        active: true,
        notes: `Bulk registered for ${currentDept?.name}`,
        updatedAt: new Date().toISOString(),
        updatedBy: user?.name || 'Admin',
      };
      purchaserDeskService.upsertMapping(newMapping, { id: user?.id || 'admin', name: user?.name || 'Admin Janani' });
    });

    message.success(`Successfully mapped ${selectedProductIds.length} products to ${currentDept?.name}`);
    setSelectedProductIds([]);
    setBulkAddModalOpen(false);
    refreshData();
  };

  // Export mappings to CSV
  const handleExportCsv = () => {
    const rows = mappedRecords.map((m) => ({
      Department: currentDept?.name,
      DepartmentCode: currentDept?.code,
      ProductCode: m.product?.code || m.productId,
      ProductName: m.product?.name || '',
      SKU: m.product?.sku || '',
      Category: m.product?.category || '',
      UsualOrderQty: m.usualOrderQty,
      MinQty: m.minQty,
      ReorderLevel: m.reorderLevel || '',
      PreferredSupplier: m.preferredSupplierName || '',
      Status: m.active ? 'Active' : 'Inactive',
      Notes: m.notes || '',
    }));

    if (rows.length === 0) {
      message.info('No mapped products to export for this department.');
      return;
    }

    const headers = Object.keys(rows[0]).join(',');
    const csvContent = [headers, ...rows.map((r) => Object.values(r).map((v) => `"${v}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${currentDept?.code || 'DEPT'}_Products_Mapping.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('Mapping CSV exported successfully.');
  };

  // Table columns for department products view
  const columns: ColumnsType<any> = [
    {
      title: 'Product & SKU',
      key: 'product',
      width: 260,
      render: (_, r) => (
        <div>
          <div className="font-semibold text-slate-800 text-xs">{r.product?.name || r.productId}</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
            <span className="font-mono text-purple-700 bg-purple-50 px-1 rounded">{r.product?.sku || 'SKU'}</span>
            <span>{r.product?.category}</span>
          </div>
        </div>
      ),
    },
    {
      title: 'Usual Order Qty',
      key: 'usualOrderQty',
      width: 140,
      render: (_, r) => (
        <InputNumber
          min={1}
          value={r.usualOrderQty}
          onChange={(v) => handleUpdateRow(r.productId, 'usualOrderQty', v || 1)}
          className="w-24 text-xs"
        />
      ),
    },
    {
      title: 'Min Qty',
      key: 'minQty',
      width: 120,
      render: (_, r) => (
        <InputNumber
          min={1}
          value={r.minQty}
          onChange={(v) => handleUpdateRow(r.productId, 'minQty', v || 1)}
          className="w-20 text-xs"
        />
      ),
    },
    {
      title: 'Reorder Level',
      key: 'reorderLevel',
      width: 130,
      render: (_, r) => (
        <InputNumber
          min={0}
          value={r.reorderLevel}
          onChange={(v) => handleUpdateRow(r.productId, 'reorderLevel', v || 0)}
          className="w-20 text-xs"
        />
      ),
    },
    {
      title: 'Preferred Supplier',
      key: 'preferredSupplier',
      width: 220,
      render: (_, r) => (
        <Select
          value={r.preferredSupplierId}
          placeholder="Select Supplier"
          onChange={(val) => handleUpdateRow(r.productId, 'preferredSupplierId', val)}
          className="w-full text-xs"
          options={suppliers.map((s) => ({ value: s.id, label: s.name }))}
        />
      ),
    },
    {
      title: 'Active in Dept',
      key: 'active',
      width: 110,
      align: 'center',
      render: (_, r) => (
        <Switch
          checked={r.active}
          onChange={(checked) => handleToggleActive(r.productId, checked)}
          size="small"
        />
      ),
    },
    {
      title: 'Action',
      key: 'action',
      width: 80,
      align: 'center',
      render: (_, r) => (
        <Popconfirm
          title="Deactivate mapping?"
          description="Deactivating hides this product from new purchase orders for this department without deleting history."
          onConfirm={() => {
            purchaserDeskService.removeMapping(r.productId, selectedDeptId, {
              id: user?.id || 'admin',
              name: user?.name || 'Admin',
            });
            refreshData();
            message.success('Mapping deactivated.');
          }}
          okText="Deactivate"
          cancelText="Cancel"
        >
          <Button type="text" danger icon={<Trash2 size={14} />} size="small" />
        </Popconfirm>
      ),
    },
  ];

  // Candidates for bulk add
  const unmappedProductsForDept = useMemo(() => {
    const mappedIds = new Set(mappings.filter((m) => m.departmentId === selectedDeptId && m.active).map((m) => m.productId));
    return products.filter((p) => !mappedIds.has(p.id));
  }, [products, mappings, selectedDeptId]);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      width={1050}
      title={
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-purple-700">
            <Building size={20} />
          </div>
          <div>
            <div className="text-base font-bold text-slate-900">
              Department-Product Procurement Register
            </div>
            <div className="text-xs text-slate-500 font-normal">
              Many-to-many procurement mapping: Set usual quantities, min requirements & preferred suppliers per department.
            </div>
          </div>
        </div>
      }
      footer={[
        <Button key="close" onClick={onClose}>
          Close Register
        </Button>,
      ]}
    >
      <Tabs
        activeKey={activeTab}
        onChange={(k) => setActiveTab(k as any)}
        items={[
          {
            key: 'byDept',
            label: (
              <span className="flex items-center gap-2">
                <Building size={14} /> Department Product Matrix
              </span>
            ),
            children: (
              <div className="space-y-4 pt-1">
                {/* Department Selector & Bar */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-xs font-semibold text-slate-700">Select Department:</span>
                    <Select
                      value={selectedDeptId}
                      onChange={setSelectedDeptId}
                      style={{ width: 260 }}
                      options={departments.map((d) => ({
                        value: d.id,
                        label: `${d.name} (${d.code})`,
                      }))}
                    />
                    {currentDept && (
                      <Tag color="purple" className="px-2.5 py-0.5 text-xs font-medium">
                        Head: {currentDept.headName}
                      </Tag>
                    )}
                    {currentDept && (
                      <Tag color="blue" className="px-2.5 py-0.5 text-xs font-medium">
                        Allocated Budget: ₹{(currentDept.allocatedBudgetMinor / 100).toLocaleString('en-IN')}
                      </Tag>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      icon={<FileSpreadsheet size={14} className="text-emerald-600" />}
                      onClick={handleExportCsv}
                      size="small"
                    >
                      Export CSV
                    </Button>
                    <Button
                      type="primary"
                      icon={<Plus size={14} />}
                      onClick={() => setBulkAddModalOpen(true)}
                      size="small"
                      style={{ background: '#6E56CF', borderColor: '#6E56CF' }}
                    >
                      + Bulk Map Products
                    </Button>
                  </div>
                </div>

                {/* Filter and Table */}
                <div className="flex items-center justify-between gap-2">
                  <Input
                    prefix={<Search size={14} className="text-slate-400" />}
                    placeholder="Search by product, SKU, supplier..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    allowClear
                    className="max-w-md text-xs"
                  />
                  <div className="text-xs text-slate-500">
                    Showing <strong>{mappedRecords.length}</strong> mapped items for {currentDept?.name}
                  </div>
                </div>

                <Table
                  dataSource={mappedRecords}
                  columns={columns}
                  rowKey="productId"
                  pagination={{ pageSize: 8, showSizeChanger: false }}
                  size="small"
                  locale={{
                    emptyText: (
                      <div className="py-8 text-center text-slate-400">
                        <AlertTriangle size={32} className="mx-auto mb-2 text-amber-500" />
                        <div className="font-semibold text-slate-700">No products mapped to {currentDept?.name}</div>
                        <div className="text-xs text-slate-400 mt-1">
                          Click "+ Bulk Map Products" above to register approved catalog items for this department.
                        </div>
                      </div>
                    ),
                  }}
                />
              </div>
            ),
          },
          {
            key: 'audit',
            label: (
              <span className="flex items-center gap-2">
                <History size={14} /> Mapping Audit Trail ({auditLogs.length})
              </span>
            ),
            children: (
              <div className="pt-2">
                <Table
                  dataSource={auditLogs}
                  rowKey="id"
                  size="small"
                  pagination={{ pageSize: 10 }}
                  columns={[
                    {
                      title: 'Timestamp',
                      dataIndex: 'timestamp',
                      key: 'timestamp',
                      width: 170,
                      render: (t) => <span className="font-mono text-xs">{new Date(t).toLocaleString('en-IN')}</span>,
                    },
                    {
                      title: 'User',
                      dataIndex: 'userName',
                      key: 'userName',
                      width: 140,
                      render: (u) => <Tag color="blue">{u}</Tag>,
                    },
                    {
                      title: 'Action',
                      dataIndex: 'action',
                      key: 'action',
                      width: 120,
                      render: (act) => {
                        const color = act === 'CREATE' ? 'green' : act === 'UPDATE' ? 'purple' : 'red';
                        return <Tag color={color}>{act}</Tag>;
                      },
                    },
                    {
                      title: 'Audit Details',
                      dataIndex: 'details',
                      key: 'details',
                      render: (d) => <span className="text-xs text-slate-700">{d}</span>,
                    },
                  ]}
                />
              </div>
            ),
          },
        ]}
      />

      {/* BULK ADD PRODUCTS MODAL */}
      <Modal
        open={bulkAddModalOpen}
        onCancel={() => setBulkAddModalOpen(false)}
        onOk={handleConfirmBulkAdd}
        title={`Bulk Map Products to ${currentDept?.name}`}
        width={750}
        okText={`Map ${selectedProductIds.length} Selected Products`}
        okButtonProps={{ disabled: selectedProductIds.length === 0, style: { background: '#6E56CF' } }}
      >
        <div className="space-y-4 pt-2">
          <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
            <div>
              <div className="font-semibold text-slate-600 mb-1">Default Usual Qty:</div>
              <InputNumber min={1} value={bulkUsualQty} onChange={(v) => setBulkUsualQty(v || 10)} className="w-full" />
            </div>
            <div>
              <div className="font-semibold text-slate-600 mb-1">Default Min Qty:</div>
              <InputNumber min={1} value={bulkMinQty} onChange={(v) => setBulkMinQty(v || 1)} className="w-full" />
            </div>
            <div>
              <div className="font-semibold text-slate-600 mb-1">Default Preferred Supplier:</div>
              <Select
                value={bulkSupplierId}
                onChange={setBulkSupplierId}
                placeholder="Select supplier"
                className="w-full"
                options={suppliers.map((s) => ({ value: s.id, label: s.name }))}
              />
            </div>
          </div>

          <div className="text-xs font-semibold text-slate-700">
            Select products to map ({unmappedProductsForDept.length} available):
          </div>

          <Table
            dataSource={unmappedProductsForDept}
            rowKey="id"
            size="small"
            rowSelection={{
              selectedRowKeys: selectedProductIds,
              onChange: (keys) => setSelectedProductIds(keys),
            }}
            pagination={{ pageSize: 6 }}
            columns={[
              {
                title: 'Product Name',
                dataIndex: 'name',
                key: 'name',
                render: (n, r) => (
                  <div>
                    <div className="font-semibold text-xs text-slate-800">{n}</div>
                    <div className="text-[11px] text-purple-700 font-mono">{r.sku}</div>
                  </div>
                ),
              },
              {
                title: 'Category',
                dataIndex: 'category',
                key: 'category',
                width: 140,
                render: (c) => <span className="text-xs text-slate-600">{c}</span>,
              },
              {
                title: 'Unit',
                dataIndex: 'uom',
                key: 'uom',
                width: 80,
                render: (u) => <Tag>{u}</Tag>,
              },
              {
                title: 'Available Stock',
                dataIndex: 'availableStock',
                key: 'stock',
                width: 110,
                render: (s) => (
                  <span className={`text-xs font-semibold ${s < 10 ? 'text-amber-600' : 'text-slate-700'}`}>
                    {s} in stock
                  </span>
                ),
              },
            ]}
          />
        </div>
      </Modal>
    </Modal>
  );
};
