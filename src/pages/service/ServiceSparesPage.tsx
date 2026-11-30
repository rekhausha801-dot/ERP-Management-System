import React, { useState } from 'react';
import {
  Button,
  Input,
  Modal,
  Form,
  Select,
  message,
} from 'antd';
import {
  Cpu,
  Search,
  Eye,
  Edit2,
  MoreVertical,
  Plus,
  Package,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  DollarSign,
  Layers,
  Filter,
} from 'lucide-react';

interface SparePartItem {
  id: string;
  partCode: string;
  partName: string;
  category: string;
  unitPrice: number;
  currentStock: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

const INITIAL_SPARES_DATA: SparePartItem[] = [
  {
    id: '1',
    partCode: 'SP-001',
    partName: 'Oil Filter',
    category: 'Filters',
    unitPrice: 150.00,
    currentStock: 250,
    status: 'In Stock',
  },
  {
    id: '2',
    partCode: 'SP-002',
    partName: 'Brake Pad',
    category: 'Brakes',
    unitPrice: 800.00,
    currentStock: 20,
    status: 'Low Stock',
  },
  {
    id: '3',
    partCode: 'SP-003',
    partName: 'Air Filter',
    category: 'Filters',
    unitPrice: 120.00,
    currentStock: 0,
    status: 'Out of Stock',
  },
  {
    id: '4',
    partCode: 'SP-004',
    partName: 'Spark Plug',
    category: 'Engine',
    unitPrice: 250.00,
    currentStock: 120,
    status: 'In Stock',
  },
  {
    id: '5',
    partCode: 'SP-005',
    partName: 'Fuel Filter',
    category: 'Filters',
    unitPrice: 210.00,
    currentStock: 85,
    status: 'In Stock',
  },
  {
    id: '6',
    partCode: 'SP-006',
    partName: 'Timing Belt',
    category: 'Engine',
    unitPrice: 1250.00,
    currentStock: 15,
    status: 'Low Stock',
  },
  {
    id: '7',
    partCode: 'SP-007',
    partName: 'Headlight Bulb H4',
    category: 'Electrical',
    unitPrice: 180.00,
    currentStock: 140,
    status: 'In Stock',
  },
  {
    id: '8',
    partCode: 'SP-008',
    partName: 'Clutch Plate',
    category: 'Transmission',
    unitPrice: 2400.00,
    currentStock: 0,
    status: 'Out of Stock',
  },
];

export const ServiceSparesPage: React.FC = () => {
  const [spares, setSpares] = useState<SparePartItem[]>(INITIAL_SPARES_DATA);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedSpare, setSelectedSpare] = useState<SparePartItem | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();

  // Metrics
  const totalParts = spares.length;
  const inStockCount = spares.filter((s) => s.status === 'In Stock').length;
  const lowStockCount = spares.filter((s) => s.status === 'Low Stock').length;
  const outOfStockCount = spares.filter((s) => s.status === 'Out of Stock').length;
  const totalStockValue = spares.reduce((sum, s) => sum + s.unitPrice * s.currentStock, 0);

  const handleCreateNew = (values: any) => {
    const nextSeq = String(spares.length + 1).padStart(3, '0');
    const stock = Number(values.currentStock) || 0;
    const status: SparePartItem['status'] = stock === 0 ? 'Out of Stock' : stock <= 25 ? 'Low Stock' : 'In Stock';
    const newRecord: SparePartItem = {
      id: String(Date.now()),
      partCode: values.partCode || `SP-${nextSeq}`,
      partName: values.partName,
      category: values.category || 'General',
      unitPrice: Number(values.unitPrice) || 0,
      currentStock: stock,
      status,
    };

    setSpares([...spares, newRecord]);
    message.success(`Spare part ${newRecord.partName} added successfully!`);
    setIsAddModalOpen(false);
    form.resetFields();
  };

  const handleUpdate = (values: any) => {
    if (!selectedSpare) return;
    const stock = Number(values.currentStock) || 0;
    const status: SparePartItem['status'] = stock === 0 ? 'Out of Stock' : stock <= 25 ? 'Low Stock' : 'In Stock';

    setSpares(
      spares.map((item) =>
        item.id === selectedSpare.id
          ? {
              ...item,
              partName: values.partName,
              category: values.category,
              unitPrice: Number(values.unitPrice),
              currentStock: stock,
              status,
            }
          : item
      )
    );
    message.success(`Spare part updated successfully!`);
    setIsEditModalOpen(false);
    setSelectedSpare(null);
  };

  const filteredSpares = spares.filter((item) => {
    const q = search.toLowerCase();
    const matchSearch =
      item.partName.toLowerCase().includes(q) ||
      item.partCode.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    const matchCategory = categoryFilter === 'All' || item.category === categoryFilter;
    const matchStatus = statusFilter === 'All' || item.status === statusFilter;
    return matchSearch && matchCategory && matchStatus;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingBottom: 28, maxWidth: 1600, margin: '0 auto' }}>
      {/* 1. Hero Top Banner with Purple Theme */}
      <div
        style={{
          borderRadius: 22,
          padding: '22px 28px',
          background: 'linear-gradient(135deg, #F3E8FF 0%, #FAF5FF 55%, #EDE9FE 100%)',
          border: '1px solid #E9D5FF',
          position: 'relative',
          overflow: 'hidden',
          minHeight: 112,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 4px 18px rgba(117, 68, 214, 0.08)',
        }}
      >
        {/* Left side: Icon + Title + Description */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, zIndex: 2, maxWidth: '65%' }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 16px rgba(75, 0, 130, 0.35)',
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <Cpu size={28} />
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
              Spare Parts Management
            </h1>
            <p
              style={{
                fontSize: 12.5,
                color: '#4B5563',
                margin: '4px 0 0 0',
                fontWeight: 500,
              }}
            >
              Master catalog of automotive service parts, live stock levels, unit pricing & replenishment tracking.
            </p>
          </div>
        </div>

        {/* Right side: Auto parts illustration */}
        <div
          style={{
            position: 'absolute',
            right: 16,
            top: 0,
            bottom: 0,
            width: '35%',
            minWidth: 260,
            backgroundImage:
              'url("https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=700&auto=format&fit=crop&q=80")',
            backgroundPosition: 'center right',
            backgroundRepeat: 'no-repeat',
            backgroundSize: 'contain',
            opacity: 0.95,
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* 2. KPI Summary Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 14,
          width: '100%',
        }}
      >
        {/* Card 1: Total Catalog Items */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FAF8FE 0%, #FFFFFF 100%)',
            borderRadius: 18,
            padding: '16px 18px',
            border: '1px solid #ECE8F6',
            boxShadow: '0 2px 8px rgba(84, 33, 168, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                boxShadow: '0 4px 10px rgba(75, 0, 130, 0.25)',
              }}
            >
              <Package size={22} />
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 600 }}>Total Parts</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.2 }}>
                {totalParts}
              </div>
            </div>
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#4C1D95', backgroundColor: '#F3E8FF', padding: '3px 8px', borderRadius: 10 }}>
            Catalog
          </span>
        </div>

        {/* Card 2: Total Inventory Value */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FAF5FF 0%, #FFFFFF 100%)',
            borderRadius: 18,
            padding: '16px 18px',
            border: '1px solid #F3E8FF',
            boxShadow: '0 2px 8px rgba(84, 33, 168, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: '#4C1D95',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
              }}
            >
              <DollarSign size={22} />
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 600 }}>Total Stock Value</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#4C1D95', lineHeight: 1.2 }}>
                ₹{totalStockValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
            </div>
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#16A34A', backgroundColor: '#DCFCE7', padding: '3px 8px', borderRadius: 10 }}>
            Asset
          </span>
        </div>

        {/* Card 3: In Stock */}
        <div
          style={{
            background: 'linear-gradient(135deg, #F0FDF4 0%, #FFFFFF 100%)',
            borderRadius: 18,
            padding: '16px 18px',
            border: '1px solid #DCFCE7',
            boxShadow: '0 2px 8px rgba(22, 163, 74, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: '#10B981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
              }}
            >
              <CheckCircle2 size={22} />
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#4B5563', fontWeight: 600 }}>In Stock</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#065F46', lineHeight: 1.2 }}>
                {inStockCount}
              </div>
            </div>
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#15803D', backgroundColor: '#DCFCE7', padding: '3px 8px', borderRadius: 10 }}>
            Healthy
          </span>
        </div>

        {/* Card 4: Low Stock Alert */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FFFBEB 0%, #FFFFFF 100%)',
            borderRadius: 18,
            padding: '16px 18px',
            border: '1px solid #FEF3C7',
            boxShadow: '0 2px 8px rgba(217, 119, 6, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: '#F59E0B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
              }}
            >
              <AlertTriangle size={22} />
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 600 }}>Low / Out of Stock</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#92400E', lineHeight: 1.2 }}>
                {lowStockCount + outOfStockCount}
              </div>
            </div>
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#B45309', backgroundColor: '#FEF3C7', padding: '3px 8px', borderRadius: 10 }}>
            {outOfStockCount} critical
          </span>
        </div>
      </div>

      {/* 3. Main Card with Dark Purple Card Header & Light Table Column Header */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
        }}
      >
        {/* Card Top Header - Dark Purple Gradient Header */}
        <div
          style={{
            padding: '18px 24px',
            background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
          }}
        >
          {/* Left Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
              }}
            >
              <Cpu size={20} />
            </div>
            <div>
              <h2
                style={{
                  fontSize: 17,
                  fontWeight: 800,
                  color: '#FFFFFF',
                  margin: 0,
                  letterSpacing: '-0.2px',
                }}
              >
                Spare Parts Catalog
              </h2>
              <span style={{ fontSize: 11.5, color: '#DDD6FE', fontWeight: 500 }}>
                {filteredSpares.length} items found
              </span>
            </div>
          </div>

          {/* Right Action Controls: Filter & + Add Spare Part */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              onClick={() => setIsAddModalOpen(true)}
              style={{
                background: '#FFFFFF',
                color: '#4C1D95',
                border: 'none',
                borderRadius: 10,
                fontWeight: 800,
                height: 36,
                padding: '0 18px',
                boxShadow: '0 3px 10px rgba(0, 0, 0, 0.12)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 13,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <Plus size={16} color="#4C1D95" />
              <span>+ Add Spare Part</span>
            </button>
          </div>
        </div>

        {/* Filter and Search Bar Row (Clean White Bar) */}
        <div
          style={{
            padding: '14px 24px',
            backgroundColor: '#FAFAFD',
            borderBottom: '1px solid #ECE8F6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          {/* Search Box */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: 10,
              padding: '6px 14px',
              width: 300,
              gap: 8,
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.02)',
            }}
          >
            <Search size={14} color="#94A3B8" />
            <input
              type="text"
              placeholder="Search part name, code or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                fontSize: 13,
                width: '100%',
                color: '#0F172A',
                background: 'transparent',
              }}
            />
          </div>

          {/* Quick Filters */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Category Select */}
            <Select
              value={categoryFilter}
              onChange={(val) => setCategoryFilter(val)}
              style={{ width: 140 }}
              options={[
                { label: 'All Categories', value: 'All' },
                { label: 'Filters', value: 'Filters' },
                { label: 'Brakes', value: 'Brakes' },
                { label: 'Engine', value: 'Engine' },
                { label: 'Electrical', value: 'Electrical' },
                { label: 'Transmission', value: 'Transmission' },
              ]}
            />

            {/* Status Select */}
            <Select
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              style={{ width: 130 }}
              options={[
                { label: 'All Status', value: 'All' },
                { label: 'In Stock', value: 'In Stock' },
                { label: 'Low Stock', value: 'Low Stock' },
                { label: 'Out of Stock', value: 'Out of Stock' },
              ]}
            />
          </div>
        </div>

        {/* 4. Table with Light Column Header Row & Dark Purple Header Text */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#4C1D95' }}>
                <th
                  style={{
                    padding: '14px 22px',
                    fontSize: 12,
                    fontWeight: 800,
                    color: '#4C1D95',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    width: 70,
                  }}
                >
                  #
                </th>
                <th
                  style={{
                    padding: '14px 20px',
                    fontSize: 12,
                    fontWeight: 800,
                    color: '#4C1D95',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  Part Code
                </th>
                <th
                  style={{
                    padding: '14px 20px',
                    fontSize: 12,
                    fontWeight: 800,
                    color: '#4C1D95',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  Part Name
                </th>
                <th
                  style={{
                    padding: '14px 20px',
                    fontSize: 12,
                    fontWeight: 800,
                    color: '#4C1D95',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  Category
                </th>
                <th
                  style={{
                    padding: '14px 20px',
                    fontSize: 12,
                    fontWeight: 800,
                    color: '#4C1D95',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  Unit Price
                </th>
                <th
                  style={{
                    padding: '14px 20px',
                    fontSize: 12,
                    fontWeight: 800,
                    color: '#4C1D95',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  Current Stock
                </th>
                <th
                  style={{
                    padding: '14px 20px',
                    fontSize: 12,
                    fontWeight: 800,
                    color: '#4C1D95',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    padding: '14px 22px',
                    fontSize: 12,
                    fontWeight: 800,
                    color: '#4C1D95',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    textAlign: 'center',
                    width: 120,
                  }}
                >
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredSpares.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: index === filteredSpares.length - 1 ? 'none' : '1px solid #F1F5F9',
                    backgroundColor: '#FFFFFF',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                >
                  {/* Row Number */}
                  <td style={{ padding: '14px 22px', fontSize: 13, color: '#64748B', fontWeight: 600 }}>
                    {index + 1}
                  </td>

                  {/* Part Code */}
                  <td style={{ padding: '14px 20px', fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: 6,
                        backgroundColor: '#F1F5F9',
                        color: '#0F172A',
                        fontWeight: 700,
                        fontSize: 12.5,
                        letterSpacing: '0.3px',
                      }}
                    >
                      {item.partCode}
                    </span>
                  </td>

                  {/* Part Name */}
                  <td style={{ padding: '14px 20px', fontWeight: 700, color: '#0F172A', fontSize: 13.5 }}>
                    {item.partName}
                  </td>

                  {/* Category */}
                  <td style={{ padding: '14px 20px', color: '#475569', fontSize: 13, fontWeight: 500 }}>
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: 12,
                        backgroundColor: '#FAF5FF',
                        color: '#4C1D95',
                        fontWeight: 600,
                        fontSize: 12,
                        border: '1px solid #EDE9FE',
                      }}
                    >
                      {item.category}
                    </span>
                  </td>

                  {/* Unit Price */}
                  <td style={{ padding: '14px 20px', fontWeight: 800, color: '#0F172A', fontSize: 13.5 }}>
                    ₹{item.unitPrice.toFixed(2)}
                  </td>

                  {/* Current Stock with Dot Indicator */}
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor:
                            item.currentStock === 0
                              ? '#EF4444'
                              : item.currentStock <= 25
                              ? '#F59E0B'
                              : '#10B981',
                        }}
                      />
                      <span style={{ fontWeight: 800, color: '#0F172A', fontSize: 13.5 }}>
                        {item.currentStock}
                      </span>
                    </div>
                  </td>

                  {/* Status Pill Badge */}
                  <td style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>
                    <span
                      style={{
                        padding: '4px 12px',
                        borderRadius: 20,
                        fontSize: 12,
                        fontWeight: 700,
                        backgroundColor:
                          item.status === 'In Stock'
                            ? '#DCFCE7'
                            : item.status === 'Low Stock'
                            ? '#FEF3C7'
                            : '#FEE2E2',
                        color:
                          item.status === 'In Stock'
                            ? '#15803D'
                            : item.status === 'Low Stock'
                            ? '#B45309'
                            : '#B91C1C',
                        border:
                          item.status === 'In Stock'
                            ? '1px solid #BBF7D0'
                            : item.status === 'Low Stock'
                            ? '1px solid #FDE68A'
                            : '1px solid #FECACA',
                        display: 'inline-block',
                      }}
                    >
                      {item.status}
                    </span>
                  </td>

                  {/* Action Icons: View, Edit, More */}
                  <td style={{ padding: '14px 22px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <button
                        onClick={() => {
                          setSelectedSpare(item);
                          setIsViewModalOpen(true);
                        }}
                        title="View details"
                        style={{
                          background: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          borderRadius: 8,
                          color: '#4C1D95',
                          cursor: 'pointer',
                          padding: '6px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#EDE9FE';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#F8FAFC';
                        }}
                      >
                        <Eye size={15} />
                      </button>

                      <button
                        onClick={() => {
                          setSelectedSpare(item);
                          editForm.setFieldsValue({
                            partName: item.partName,
                            category: item.category,
                            unitPrice: item.unitPrice,
                            currentStock: item.currentStock,
                          });
                          setIsEditModalOpen(true);
                        }}
                        title="Edit spare part"
                        style={{
                          background: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          borderRadius: 8,
                          color: '#4C1D95',
                          cursor: 'pointer',
                          padding: '6px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#EDE9FE';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#F8FAFC';
                        }}
                      >
                        <Edit2 size={15} />
                      </button>

                      <button
                        onClick={() => message.info(`Options for ${item.partCode}`)}
                        title="More options"
                        style={{
                          background: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          borderRadius: 8,
                          color: '#64748B',
                          cursor: 'pointer',
                          padding: '6px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <MoreVertical size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      <Modal
        title={`Spare Part: ${selectedSpare?.partCode}`}
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={null}
        width={420}
      >
        {selectedSpare && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 12 }}>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>PART CODE & NAME</span>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
                {selectedSpare.partCode} - {selectedSpare.partName}
              </div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>CATEGORY</span>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#374151' }}>{selectedSpare.category}</div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>UNIT PRICE</span>
              <div style={{ fontSize: 15, fontWeight: 800, color: '#1E1B4B' }}>
                ₹{selectedSpare.unitPrice.toFixed(2)}
              </div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>CURRENT STOCK & STATUS</span>
              <div style={{ fontSize: 14, fontWeight: 800, color: selectedSpare.currentStock === 0 ? '#EF4444' : '#10B981' }}>
                {selectedSpare.currentStock} Units ({selectedSpare.status})
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        title={`Edit Spare Part: ${selectedSpare?.partCode}`}
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        footer={null}
        width={460}
      >
        <Form form={editForm} layout="vertical" onFinish={handleUpdate} style={{ marginTop: 12 }}>
          <Form.Item name="partName" label="Part Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="category" label="Category" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="unitPrice" label="Unit Price (₹)" rules={[{ required: true }]}>
            <Input type="number" step="0.01" />
          </Form.Item>
          <Form.Item name="currentStock" label="Current Stock" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
            <Button onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)', borderColor: '#4B0082' }}
            >
              Save Changes
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Add New Spare Part Modal */}
      <Modal
        title="Add New Spare Part"
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        footer={null}
        width={460}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateNew} style={{ marginTop: 12 }}>
          <Form.Item name="partCode" label="Part Code">
            <Input placeholder="e.g. SP-009" />
          </Form.Item>
          <Form.Item name="partName" label="Part Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Fuel Filter" />
          </Form.Item>
          <Form.Item name="category" label="Category" initialValue="Filters">
            <Select
              options={[
                { label: 'Filters', value: 'Filters' },
                { label: 'Brakes', value: 'Brakes' },
                { label: 'Engine', value: 'Engine' },
                { label: 'Electrical', value: 'Electrical' },
                { label: 'Transmission', value: 'Transmission' },
              ]}
            />
          </Form.Item>
          <Form.Item name="unitPrice" label="Unit Price (₹)" rules={[{ required: true }]}>
            <Input type="number" step="0.01" placeholder="250.00" />
          </Form.Item>
          <Form.Item name="currentStock" label="Initial Stock" rules={[{ required: true }]}>
            <Input type="number" placeholder="50" />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
            <Button onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)', borderColor: '#4B0082' }}
            >
              Add Part
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default ServiceSparesPage;

