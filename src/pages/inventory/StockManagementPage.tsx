import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Select,
  Input,
  Modal,
  Form,
  InputNumber,
  Drawer,
  message,
  Dropdown,
  MenuProps,
} from 'antd';
import {
  Boxes,
  Plus,
  Download,
  Search,
  RotateCcw,
  Eye,
  Edit,
  ArrowUp,
  ArrowRight,
  MapPin,
  ChevronDown,
  Clock,
  Sparkles,
  Package,
} from 'lucide-react';
import { StockAuditReportModal } from '../../components/StockAuditReportModal';

export interface PaintProductItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  categoryColor: { bg: string; text: string; dot: string };
  image: string;
  warehouse: string;
  availableStock: number;
  reservedStock: number;
  minLevel: number;
  stockValue: number;
  unitCost: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

const INITIAL_PAINT_PRODUCTS: PaintProductItem[] = [
  {
    id: '1',
    sku: 'STP-001',
    name: 'Interior Emulsion',
    category: 'Paints',
    categoryColor: { bg: '#EFF6FF', text: '#2563EB', dot: '#3B82F6' },
    image: '/pos/products/p-1.png',
    warehouse: 'Chennai',
    availableStock: 450,
    reservedStock: 50,
    minLevel: 100,
    stockValue: 225000,
    unitCost: 500,
    status: 'In Stock',
  },
  {
    id: '2',
    sku: 'STP-002',
    name: 'Exterior Paint',
    category: 'Paints',
    categoryColor: { bg: '#EFF6FF', text: '#2563EB', dot: '#3B82F6' },
    image: '/pos/products/p-2.png',
    warehouse: 'Vellore',
    availableStock: 280,
    reservedStock: 20,
    minLevel: 50,
    stockValue: 168000,
    unitCost: 600,
    status: 'In Stock',
  },
  {
    id: '3',
    sku: 'STP-003',
    name: 'Wall Primer',
    category: 'Primers',
    categoryColor: { bg: '#FFFBEB', text: '#D97706', dot: '#F59E0B' },
    image: '/pos/products/p-3.png',
    warehouse: 'Chennai',
    availableStock: 120,
    reservedStock: 10,
    minLevel: 30,
    stockValue: 48000,
    unitCost: 400,
    status: 'Low Stock',
  },
  {
    id: '4',
    sku: 'STP-004',
    name: 'Wall Putty',
    category: 'Others',
    categoryColor: { bg: '#F1F5F9', text: '#64748B', dot: '#94A3B8' },
    image: '/pos/products/p-4.png',
    warehouse: 'Bangalore',
    availableStock: 0,
    reservedStock: 0,
    minLevel: 20,
    stockValue: 0,
    unitCost: 350,
    status: 'Out of Stock',
  },
  {
    id: '5',
    sku: 'STP-005',
    name: 'Enamel Paint',
    category: 'Paints',
    categoryColor: { bg: '#EFF6FF', text: '#2563EB', dot: '#3B82F6' },
    image: '/pos/products/p-5.png',
    warehouse: 'Chennai',
    availableStock: 75,
    reservedStock: 5,
    minLevel: 25,
    stockValue: 56250,
    unitCost: 750,
    status: 'In Stock',
  },
  {
    id: '6',
    sku: 'STP-006',
    name: 'Wood Finish',
    category: 'Finishes',
    categoryColor: { bg: '#ECFDF5', text: '#059669', dot: '#10B981' },
    image: '/pos/products/p-6.png',
    warehouse: 'Vellore',
    availableStock: 200,
    reservedStock: 15,
    minLevel: 50,
    stockValue: 140000,
    unitCost: 700,
    status: 'In Stock',
  },
  {
    id: '7',
    sku: 'STP-007',
    name: 'Waterproof Paint',
    category: 'Speciality',
    categoryColor: { bg: '#F5F3FF', text: '#7C3AED', dot: '#8B5CF6' },
    image: '/pos/products/p-7.png',
    warehouse: 'Bangalore',
    availableStock: 60,
    reservedStock: 10,
    minLevel: 30,
    stockValue: 72000,
    unitCost: 1200,
    status: 'In Stock',
  },
  {
    id: '8',
    sku: 'STP-008',
    name: 'Cement Bag',
    category: 'Construction',
    categoryColor: { bg: '#FFF7ED', text: '#EA580C', dot: '#F97316' },
    image: '/pos/products/p-8.png',
    warehouse: 'Chennai',
    availableStock: 320,
    reservedStock: 20,
    minLevel: 100,
    stockValue: 160000,
    unitCost: 500,
    status: 'In Stock',
  },
];

export const StockManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<PaintProductItem[]>(INITIAL_PAINT_PRODUCTS);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [warehouseFilter, setWarehouseFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('Recently Updated');
  const [currentPage, setCurrentPage] = useState(1);

  // Modals & Drawers
  const [selectedProduct, setSelectedProduct] = useState<PaintProductItem | null>(null);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [isAddStockModalOpen, setIsAddStockModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);

  const [addForm] = Form.useForm();
  const [editForm] = Form.useForm();

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      search === '' ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = categoryFilter === 'ALL' || p.category === categoryFilter;
    const matchesWarehouse = warehouseFilter === 'ALL' || p.warehouse === warehouseFilter;
    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;

    return matchesSearch && matchesCategory && matchesWarehouse && matchesStatus;
  });

  const handleResetFilters = () => {
    setSearch('');
    setCategoryFilter('ALL');
    setWarehouseFilter('ALL');
    setStatusFilter('ALL');
    setSortBy('Recently Updated');
  };

  const handleSaveAddStock = (values: any) => {
    const newProd: PaintProductItem = {
      id: String(Date.now()),
      sku: values.sku.toUpperCase(),
      name: values.name,
      category: values.category || 'Paints',
      categoryColor: { bg: '#EFF6FF', text: '#2563EB', dot: '#3B82F6' },
      image: '/pos/products/p-1.png',
      warehouse: values.warehouse || 'Chennai',
      availableStock: Number(values.availableStock) || 0,
      reservedStock: Number(values.reservedStock) || 0,
      minLevel: Number(values.minLevel) || 10,
      stockValue: (Number(values.availableStock) || 0) * (Number(values.unitCost) || 0),
      unitCost: Number(values.unitCost) || 0,
      status: Number(values.availableStock) <= 0 ? 'Out of Stock' : Number(values.availableStock) <= Number(values.minLevel) ? 'Low Stock' : 'In Stock',
    };

    setProducts([newProd, ...products]);
    setIsAddStockModalOpen(false);
    addForm.resetFields();
    message.success(`Product ${newProd.name} added successfully!`);
  };

  const handleSaveEdit = (values: any) => {
    if (!selectedProduct) return;
    const updated = products.map((p) => {
      if (p.id === selectedProduct.id) {
        const avail = Number(values.availableStock);
        const min = Number(values.minLevel);
        return {
          ...p,
          name: values.name,
          category: values.category,
          warehouse: values.warehouse,
          availableStock: avail,
          reservedStock: Number(values.reservedStock),
          minLevel: min,
          unitCost: Number(values.unitCost),
          stockValue: avail * Number(values.unitCost),
          status: avail <= 0 ? ('Out of Stock' as const) : avail <= min ? ('Low Stock' as const) : ('In Stock' as const),
        };
      }
      return p;
    });

    setProducts(updated);
    setIsEditModalOpen(false);
    message.success('Stock parameters updated successfully!');
  };

  // Top metric calculations
  const totalProductsCount = 245;
  const totalStockQty = '12,450';
  const totalStockValue = '₹24,75,000';
  const lowStockCount = 18;
  const outOfStockCount = 7;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, backgroundColor: '#F8FAFC', minHeight: '100vh', padding: '4px 0 24px' }}>
      {/* 1. Header Row - Single Unified Line */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'nowrap',
          gap: 16,
          width: '100%',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flexShrink: 1 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: '#2563EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
              flexShrink: 0,
            }}
          >
            <Boxes size={22} />
          </div>
          <div style={{ minWidth: 0 }}>
            <h1
              style={{
                margin: 0,
                fontSize: 22,
                fontWeight: 800,
                color: '#0F172A',
                letterSpacing: '-0.4px',
                whiteSpace: 'nowrap',
              }}
            >
              Stock Management
            </h1>
            <p
              style={{
                margin: '2px 0 0 0',
                fontSize: 13,
                color: '#64748B',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              View current product inventory, storage bins, and stock levels.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, whiteSpace: 'nowrap' }}>
          <Button
            icon={<Sparkles size={14} color="#7C3AED" />}
            onClick={() => setIsAuditModalOpen(true)}
            style={{
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 13,
              borderColor: '#E2E8F0',
              color: '#0F172A',
              backgroundColor: '#FFFFFF',
              height: 40,
              padding: '0 16px',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            Stock Audit
          </Button>
          <Button
            icon={<Clock size={14} color="#D97706" />}
            onClick={() => navigate('/app/sales/expiry-tracking')}
            style={{
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 13,
              borderColor: '#E2E8F0',
              color: '#0F172A',
              backgroundColor: '#FFFFFF',
              height: 40,
              padding: '0 16px',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            Expiry Tracking
          </Button>
          <Button
            icon={<Download size={15} />}
            onClick={() => message.success('Exporting Stock Management Report...')}
            style={{
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 13,
              borderColor: '#E2E8F0',
              color: '#0F172A',
              backgroundColor: '#FFFFFF',
              height: 40,
              padding: '0 16px',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            Export Report
          </Button>
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setIsAddStockModalOpen(true)}
            style={{
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 13,
              background: '#2563EB',
              borderColor: '#2563EB',
              color: '#FFFFFF',
              height: 40,
              padding: '0 18px',
              boxShadow: '0 2px 8px rgba(37, 99, 235, 0.25)',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            Add Stock
          </Button>
        </div>
      </div>

      {/* 2. Top 4 Clean Stat Cards Row - Perfectly Aligned */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 16,
        }}
      >
        {/* Card 1: Total Products */}
        <div
          style={{
            background: '#F0F9FF',
            border: '1px solid #BAE6FD',
            borderRadius: 14,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            minHeight: 88,
          }}
        >
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 12,
              background: '#2563EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <Boxes size={22} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#475569', whiteSpace: 'nowrap' }}>Total Products</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#16A34A', display: 'inline-flex', alignItems: 'center', gap: 2, whiteSpace: 'nowrap' }}>
                <ArrowUp size={12} /> +2%
              </span>
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#0F172A', marginTop: 3, lineHeight: 1.1 }}>
              {totalProductsCount}
            </div>
          </div>
        </div>

        {/* Card 2: Total Stock Quantity */}
        <div
          style={{
            background: '#F0FDF4',
            border: '1px solid #BBF7D0',
            borderRadius: 14,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            minHeight: 88,
          }}
        >
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 12,
              background: '#16A34A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <Package size={22} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#475569', whiteSpace: 'nowrap' }}>Total Stock Qty</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#16A34A', display: 'inline-flex', alignItems: 'center', gap: 2, whiteSpace: 'nowrap' }}>
                <ArrowUp size={12} /> +5%
              </span>
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#0F172A', marginTop: 3, lineHeight: 1.1 }}>
              {totalStockQty}
            </div>
          </div>
        </div>

        {/* Card 3: Stock Value */}
        <div
          style={{
            background: '#FAF5FF',
            border: '1px solid #E9D5FF',
            borderRadius: 14,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            minHeight: 88,
          }}
        >
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 12,
              background: '#9333EA',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: 18,
              flexShrink: 0,
            }}
          >
            ₹
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#475569', whiteSpace: 'nowrap' }}>Stock Value</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#16A34A', display: 'inline-flex', alignItems: 'center', gap: 2, whiteSpace: 'nowrap' }}>
                <ArrowUp size={12} /> +8%
              </span>
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', marginTop: 3, lineHeight: 1.1, whiteSpace: 'nowrap' }}>
              {totalStockValue}
            </div>
          </div>
        </div>

        {/* Card 4: Low Stock Items */}
        <div
          style={{
            background: '#FFFBEB',
            border: '1px solid #FDE68A',
            borderRadius: 14,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            minHeight: 88,
            cursor: 'pointer',
          }}
          onClick={() => navigate('/app/sales/reorder-levels')}
          title="Click to view Low Stock & Reorders"
        >
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 12,
              background: '#F59E0B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: 18,
              flexShrink: 0,
            }}
          >
            !
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#475569', whiteSpace: 'nowrap' }}>Low Stock Items</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 2 }}>
              <span style={{ fontSize: 24, fontWeight: 800, color: '#D97706', lineHeight: 1.1 }}>{lowStockCount}</span>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: '#B45309' }}>Items need reorder</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Filter Bar - Responsive Filter Controls */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 14,
          padding: '16px 20px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flex: 1, minWidth: 280, flexWrap: 'wrap' }}>
          {/* Search */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 200px', minWidth: 180 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: '#475569', whiteSpace: 'nowrap' }}>Search Product...</label>
            <Input
              prefix={<Search size={14} color="#94A3B8" style={{ marginRight: 6 }} />}
              placeholder="Enter product name or code"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ height: 38, borderRadius: 8, fontSize: 13 }}
            />
          </div>

          {/* Category */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 130px', minWidth: 120 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: '#475569', whiteSpace: 'nowrap' }}>Category</label>
            <Select
              value={categoryFilter}
              onChange={setCategoryFilter}
              style={{ width: '100%', height: 38 }}
              options={[
                { label: 'All Categories', value: 'ALL' },
                { label: 'Paints', value: 'Paints' },
                { label: 'Primers', value: 'Primers' },
                { label: 'Finishes', value: 'Finishes' },
                { label: 'Speciality', value: 'Speciality' },
                { label: 'Construction', value: 'Construction' },
                { label: 'Others', value: 'Others' },
              ]}
            />
          </div>

          {/* Warehouse */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 130px', minWidth: 120 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: '#475569', whiteSpace: 'nowrap' }}>Warehouse</label>
            <Select
              value={warehouseFilter}
              onChange={setWarehouseFilter}
              style={{ width: '100%', height: 38 }}
              options={[
                { label: 'All Warehouses', value: 'ALL' },
                { label: 'Chennai', value: 'Chennai' },
                { label: 'Vellore', value: 'Vellore' },
                { label: 'Bangalore', value: 'Bangalore' },
              ]}
            />
          </div>

          {/* Stock Status */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 130px', minWidth: 120 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: '#475569', whiteSpace: 'nowrap' }}>Stock Status</label>
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: '100%', height: 38 }}
              options={[
                { label: 'All Status', value: 'ALL' },
                { label: 'In Stock', value: 'In Stock' },
                { label: 'Low Stock', value: 'Low Stock' },
                { label: 'Out of Stock', value: 'Out of Stock' },
              ]}
            />
          </div>

          {/* Sort By */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 160px', minWidth: 150 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: '#475569', whiteSpace: 'nowrap' }}>Sort By</label>
            <Select
              value={sortBy}
              onChange={setSortBy}
              style={{ width: '100%', height: 38 }}
              options={[
                { label: 'Recently Updated', value: 'Recently Updated' },
                { label: 'Stock: High to Low', value: 'Stock: High to Low' },
                { label: 'Stock: Low to High', value: 'Stock: Low to High' },
                { label: 'Value: High to Low', value: 'Value: High to Low' },
              ]}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <Button
            type="primary"
            style={{
              background: '#2563EB',
              borderColor: '#2563EB',
              height: 38,
              borderRadius: 8,
              fontWeight: 600,
              padding: '0 16px',
              whiteSpace: 'nowrap',
            }}
          >
            Apply Filters
          </Button>
          <Button
            icon={<RotateCcw size={13} />}
            onClick={handleResetFilters}
            style={{
              height: 38,
              borderRadius: 8,
              fontWeight: 600,
              borderColor: '#E2E8F0',
              color: '#475569',
              padding: '0 12px',
              whiteSpace: 'nowrap',
            }}
          >
            Reset
          </Button>
        </div>
      </div>

      {/* 4. Two-Column Main Content (Table + Right Stock Summary Sidebar) - Equal Height */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 310px', gap: 16, alignItems: 'stretch' }}>
        {/* Left: Product Table Card */}
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 16,
            border: '1px solid #E2E8F0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            height: '100%',
          }}
        >
          <div style={{ overflowX: 'auto', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', flex: 1 }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                  <th style={{ padding: '14px 16px', fontSize: 12, fontWeight: 700, color: '#475569', width: 40 }}>#</th>
                  <th style={{ padding: '14px 16px', fontSize: 12, fontWeight: 700, color: '#475569' }}>Product</th>
                  <th style={{ padding: '14px 14px', fontSize: 12, fontWeight: 700, color: '#475569' }}>Category</th>
                  <th style={{ padding: '14px 14px', fontSize: 12, fontWeight: 700, color: '#475569' }}>Warehouse</th>
                  <th style={{ padding: '14px 14px', fontSize: 12, fontWeight: 700, color: '#475569' }}>Available Stock</th>
                  <th style={{ padding: '14px 14px', fontSize: 12, fontWeight: 700, color: '#475569' }}>Reserved</th>
                  <th style={{ padding: '14px 14px', fontSize: 12, fontWeight: 700, color: '#475569' }}>Min Level</th>
                  <th style={{ padding: '14px 16px', fontSize: 12, fontWeight: 700, color: '#475569' }}>Stock Value</th>
                  <th style={{ padding: '14px 16px', fontSize: 12, fontWeight: 700, color: '#475569' }}>Status</th>
                  <th style={{ padding: '14px 16px', fontSize: 12, fontWeight: 700, color: '#475569', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={10} style={{ padding: '40px', textAlign: 'center', color: '#94A3B8' }}>
                      No products found.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((p, idx) => {
                    const actionItems: MenuProps['items'] = [
                      {
                        key: 'view',
                        label: 'View Details',
                        icon: <Eye size={14} />,
                        onClick: () => {
                          setSelectedProduct(p);
                          setIsDetailDrawerOpen(true);
                        },
                      },
                      {
                        key: 'edit',
                        label: 'Edit Parameters',
                        icon: <Edit size={14} />,
                        onClick: () => {
                          setSelectedProduct(p);
                          editForm.setFieldsValue(p);
                          setIsEditModalOpen(true);
                        },
                      },
                    ];

                    return (
                      <tr
                        key={p.id}
                        style={{
                          borderBottom: '1px solid #F1F5F9',
                          transition: 'background-color 0.15s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                      >
                        {/* # */}
                        <td style={{ padding: '14px 16px', fontSize: 13, color: '#64748B', fontWeight: 600 }}>
                          {idx + 1}
                        </td>

                        {/* Product with thumbnail */}
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div
                              style={{
                                width: 38,
                                height: 38,
                                borderRadius: 8,
                                background: '#F8FAFC',
                                border: '1px solid #E2E8F0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                overflow: 'hidden',
                                flexShrink: 0,
                              }}
                            >
                              <img
                                src={p.image}
                                alt={p.name}
                                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                onError={(e) => {
                                  // Fallback to initial box icon if image missing
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                              />
                            </div>
                            <div>
                              <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A' }}>{p.name}</div>
                              <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 1 }}>{p.sku}</div>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td style={{ padding: '14px 14px' }}>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              padding: '3px 10px',
                              borderRadius: 14,
                              fontSize: 11.5,
                              fontWeight: 600,
                              backgroundColor: p.categoryColor.bg,
                              color: p.categoryColor.text,
                            }}
                          >
                            <span
                              style={{
                                width: 6,
                                height: 6,
                                borderRadius: '50%',
                                backgroundColor: p.categoryColor.dot,
                              }}
                            />
                            {p.category}
                          </span>
                        </td>

                        {/* Warehouse */}
                        <td style={{ padding: '14px 14px', fontSize: 13, color: '#334155', fontWeight: 600 }}>
                          {p.warehouse}
                        </td>

                        {/* Available Stock */}
                        <td style={{ padding: '14px 14px', fontSize: 13.5, color: '#0F172A', fontWeight: 700 }}>
                          {p.availableStock}
                        </td>

                        {/* Reserved */}
                        <td style={{ padding: '14px 14px', fontSize: 13, color: '#64748B', fontWeight: 600 }}>
                          {p.reservedStock}
                        </td>

                        {/* Min Level */}
                        <td style={{ padding: '14px 14px', fontSize: 13, color: '#64748B', fontWeight: 600 }}>
                          {p.minLevel}
                        </td>

                        {/* Stock Value */}
                        <td style={{ padding: '14px 16px', fontSize: 13.5, color: '#0F172A', fontWeight: 700 }}>
                          ₹{p.stockValue.toLocaleString()}
                        </td>

                        {/* Status */}
                        <td style={{ padding: '14px 16px' }}>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              fontSize: 12,
                              fontWeight: 700,
                              color:
                                p.status === 'In Stock'
                                  ? '#16A34A'
                                  : p.status === 'Low Stock'
                                  ? '#D97706'
                                  : '#DC2626',
                            }}
                          >
                            <span
                              style={{
                                width: 7,
                                height: 7,
                                borderRadius: '50%',
                                backgroundColor:
                                  p.status === 'In Stock'
                                    ? '#16A34A'
                                    : p.status === 'Low Stock'
                                    ? '#F59E0B'
                                    : '#EF4444',
                              }}
                            />
                            {p.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                          <Dropdown menu={{ items: actionItems }} trigger={['click']}>
                            <Button
                              type="text"
                              style={{
                                color: '#2563EB',
                                fontWeight: 700,
                                fontSize: 12.5,
                                padding: '4px 10px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                height: 30,
                              }}
                            >
                              View <ChevronDown size={13} />
                            </Button>
                          </Dropdown>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Table Pagination & Count */}
          <div
            style={{
              padding: '14px 20px',
              borderTop: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 12.5,
              color: '#64748B',
              background: '#FFFFFF',
            }}
          >
            <div>
              Showing <strong>1 – {filteredProducts.length}</strong> of <strong>245</strong> products
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 6,
                  border: '1px solid #E2E8F0',
                  background: '#FFFFFF',
                  color: '#64748B',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                }}
              >
                ←
              </button>
              <button
                type="button"
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 6,
                  border: '1px solid #2563EB',
                  background: '#2563EB',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                1
              </button>
              <button
                type="button"
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 6,
                  border: '1px solid #E2E8F0',
                  background: '#FFFFFF',
                  color: '#475569',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                2
              </button>
              <button
                type="button"
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 6,
                  border: '1px solid #E2E8F0',
                  background: '#FFFFFF',
                  color: '#475569',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                3
              </button>
              <span style={{ color: '#94A3B8', padding: '0 4px' }}>...</span>
              <button
                type="button"
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 6,
                  border: '1px solid #E2E8F0',
                  background: '#FFFFFF',
                  color: '#475569',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                31
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage(currentPage + 1)}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 6,
                  border: '1px solid #E2E8F0',
                  background: '#FFFFFF',
                  color: '#64748B',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                }}
              >
                →
              </button>
            </div>
          </div>
        </div>

        {/* Right: Stock Summary & Warehouse Breakdown Sidebar */}
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 16,
            border: '1px solid #E2E8F0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
          }}
        >
          {/* Top Header with Wave Banner */}
          <div
            style={{
              padding: '18px 20px 24px',
              background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
              color: '#FFFFFF',
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 800 }}>
              <Boxes size={18} />
              Stock Summary
            </div>
          </div>

          {/* Donut Chart Content Area */}
          <div style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* SVG Circular Donut Chart */}
            <div style={{ position: 'relative', width: 150, height: 150 }}>
              <svg width="150" height="150" viewBox="0 0 100 100">
                {/* Available 82% (Green #10B981) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#10B981"
                  strokeWidth="14"
                  strokeDasharray="195 240"
                  strokeDashoffset="0"
                  transform="rotate(-90 50 50)"
                />
                {/* Reserved 8% (Orange #F59E0B) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#F59E0B"
                  strokeWidth="14"
                  strokeDasharray="20 240"
                  strokeDashoffset="-195"
                  transform="rotate(-90 50 50)"
                />
                {/* Others 10% (Coral Red #EF4444) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="transparent"
                  stroke="#EF4444"
                  strokeWidth="14"
                  strokeDasharray="25 240"
                  strokeDashoffset="-215"
                  transform="rotate(-90 50 50)"
                />
              </svg>
              {/* Center Center Text */}
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 18, fontWeight: 900, color: '#0F172A', lineHeight: 1.1 }}>12.4K</div>
                <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, marginTop: 2 }}>Total Qty</div>
              </div>
            </div>

            {/* Legend Stats */}
            <div style={{ width: '100%', marginTop: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12.5 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#475569', fontWeight: 600 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10B981' }} />
                  Available
                </span>
                <span style={{ color: '#0F172A', fontWeight: 700 }}>
                  10,210 <span style={{ color: '#94A3B8', fontWeight: 500, fontSize: 11, marginLeft: 6 }}>82%</span>
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12.5 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#475569', fontWeight: 600 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
                  Reserved
                </span>
                <span style={{ color: '#0F172A', fontWeight: 700 }}>
                  1,010 <span style={{ color: '#94A3B8', fontWeight: 500, fontSize: 11, marginLeft: 6 }}>8%</span>
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12.5 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#475569', fontWeight: 600 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#EF4444' }} />
                  Others
                </span>
                <span style={{ color: '#0F172A', fontWeight: 700 }}>
                  1,230 <span style={{ color: '#94A3B8', fontWeight: 500, fontSize: 11, marginLeft: 6 }}>10%</span>
                </span>
              </div>
            </div>

            {/* Divider */}
            <div style={{ width: '100%', height: 1, backgroundColor: '#E2E8F0', margin: '22px 0 18px' }} />

            {/* Warehouse Stock List */}
            <div style={{ width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>
                <MapPin size={15} color="#2563EB" />
                Warehouse Stock
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12.5 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#475569', fontWeight: 600 }}>
                    <MapPin size={13} color="#3B82F6" />
                    Chennai
                  </span>
                  <span style={{ color: '#0F172A', fontWeight: 700 }}>4,200</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12.5 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#475569', fontWeight: 600 }}>
                    <MapPin size={13} color="#3B82F6" />
                    Vellore
                  </span>
                  <span style={{ color: '#0F172A', fontWeight: 700 }}>3,800</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12.5 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#475569', fontWeight: 600 }}>
                    <MapPin size={13} color="#3B82F6" />
                    Bangalore
                  </span>
                  <span style={{ color: '#0F172A', fontWeight: 700 }}>4,450</span>
                </div>
              </div>

              <div style={{ textAlign: 'right', marginTop: 14 }}>
                <button
                  type="button"
                  onClick={() => navigate('/app/sales/warehouses')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#2563EB',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  View All Warehouses →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Product Detail Drawer */}
      <Drawer
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Boxes size={18} color="#2563EB" />
            <span>Product Details: {selectedProduct?.sku}</span>
          </div>
        }
        placement="right"
        width={540}
        open={isDetailDrawerOpen}
        onClose={() => setIsDetailDrawerOpen(false)}
      >
        {selectedProduct && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 14, background: '#F8FAFC', borderRadius: 12, border: '1px solid #E2E8F0' }}>
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                style={{ width: 64, height: 64, objectFit: 'contain', background: '#FFFFFF', borderRadius: 8, padding: 4, border: '1px solid #E2E8F0' }}
              />
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A' }}>{selectedProduct.name}</div>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                  SKU: <strong>{selectedProduct.sku}</strong> • Category: <strong>{selectedProduct.category}</strong>
                </div>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                  Warehouse: <strong>{selectedProduct.warehouse}</strong>
                </div>
              </div>
            </div>

            <div style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: '14px' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>Stock Metrics</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5 }}>
                <div>Available: <strong style={{ color: '#16A34A' }}>{selectedProduct.availableStock}</strong></div>
                <div>Reserved: <strong>{selectedProduct.reservedStock}</strong></div>
                <div>Min Safe Level: <strong>{selectedProduct.minLevel}</strong></div>
                <div>Unit Cost: <strong>₹{selectedProduct.unitCost}</strong></div>
                <div style={{ gridColumn: 'span 2' }}>
                  Total Stock Value: <strong style={{ color: '#2563EB', fontSize: 14 }}>₹{selectedProduct.stockValue.toLocaleString()}</strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* 6. Add Stock Modal */}
      <Modal
        title="Add New Stock Item"
        open={isAddStockModalOpen}
        onCancel={() => setIsAddStockModalOpen(false)}
        footer={null}
        width={540}
      >
        <Form form={addForm} layout="vertical" onFinish={handleSaveAddStock} style={{ marginTop: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="name" label="Product Name" rules={[{ required: true, message: 'Required' }]}>
              <Input placeholder="e.g. Interior Emulsion 20L" />
            </Form.Item>
            <Form.Item name="sku" label="SKU / Code" rules={[{ required: true, message: 'Required' }]}>
              <Input placeholder="e.g. STP-009" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="category" label="Category" initialValue="Paints">
              <Select
                options={[
                  { label: 'Paints', value: 'Paints' },
                  { label: 'Primers', value: 'Primers' },
                  { label: 'Finishes', value: 'Finishes' },
                  { label: 'Speciality', value: 'Speciality' },
                  { label: 'Construction', value: 'Construction' },
                  { label: 'Others', value: 'Others' },
                ]}
              />
            </Form.Item>
            <Form.Item name="warehouse" label="Warehouse" initialValue="Chennai">
              <Select
                options={[
                  { label: 'Chennai', value: 'Chennai' },
                  { label: 'Vellore', value: 'Vellore' },
                  { label: 'Bangalore', value: 'Bangalore' },
                ]}
              />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <Form.Item name="availableStock" label="Available Stock" rules={[{ required: true }]}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="reservedStock" label="Reserved" initialValue={0}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="minLevel" label="Min Level" initialValue={20}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </div>

          <Form.Item name="unitCost" label="Unit Cost (₹)" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
            <Button onClick={() => setIsAddStockModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#2563EB', borderColor: '#2563EB' }}>
              Add Stock
            </Button>
          </div>
        </Form>
      </Modal>

      {/* 7. Edit Stock Parameters Modal */}
      <Modal
        title={`Edit Stock Parameters: ${selectedProduct?.name}`}
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        footer={null}
        width={500}
      >
        <Form form={editForm} layout="vertical" onFinish={handleSaveEdit} style={{ marginTop: 12 }}>
          <Form.Item name="name" label="Product Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="category" label="Category">
              <Input />
            </Form.Item>
            <Form.Item name="warehouse" label="Warehouse">
              <Select
                options={[
                  { label: 'Chennai', value: 'Chennai' },
                  { label: 'Vellore', value: 'Vellore' },
                  { label: 'Bangalore', value: 'Bangalore' },
                ]}
              />
            </Form.Item>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <Form.Item name="availableStock" label="Available Stock">
              <InputNumber style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="reservedStock" label="Reserved">
              <InputNumber style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="minLevel" label="Min Level">
              <InputNumber style={{ width: '100%' }} />
            </Form.Item>
          </div>
          <Form.Item name="unitCost" label="Unit Cost (₹)">
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
            <Button onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#2563EB', borderColor: '#2563EB' }}>
              Save Changes
            </Button>
          </div>
        </Form>
      </Modal>

      {/* 8. Period Stock Audit & Bill Modal */}
      <StockAuditReportModal
        open={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
        initialWarehouse={warehouseFilter}
      />
    </div>
  );
};
