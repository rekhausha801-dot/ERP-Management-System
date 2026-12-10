import React, { useEffect, useState } from 'react';
import { purchaseOrderService } from '../../../services/purchaseOrderService';
import {
  Button,
  message,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
} from 'antd';
import {
  ShoppingCart,
  IndianRupee,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Eye,
  Edit2,
  Download,
  Calendar,
  Zap,
  ArrowRight,
  Truck,
  History,
  MoreVertical,
  BarChart2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface PurchaseOrderItem {
  id: string;
  poNo: string;
  date: string;
  supplier: string;
  totalAmount: string;
  status: 'Completed' | 'Delivered' | 'Pending' | 'Ordered';
  expectedDelivery: string;
}

const INITIAL_POS: PurchaseOrderItem[] = [
  {
    id: '1',
    poNo: 'PO-2026-1048',
    date: '24-11-2026',
    supplier: 'ABC Suppliers',
    totalAmount: '₹62,500.00',
    status: 'Completed',
    expectedDelivery: '26-11-2026',
  },
  {
    id: '2',
    poNo: 'PO-2026-1047',
    date: '22-11-2026',
    supplier: 'Global Tech Solutions',
    totalAmount: '₹48,750.00',
    status: 'Delivered',
    expectedDelivery: '24-11-2026',
  },
  {
    id: '3',
    poNo: 'PO-2026-1046',
    date: '20-11-2026',
    supplier: 'Precision Parts Ltd',
    totalAmount: '₹35,000.00',
    status: 'Pending',
    expectedDelivery: '---',
  },
  {
    id: '4',
    poNo: 'PO-2026-1045',
    date: '18-11-2026',
    supplier: 'Metro Traders',
    totalAmount: '₹28,900.00',
    status: 'Ordered',
    expectedDelivery: '21-11-2026',
  },
  {
    id: '5',
    poNo: 'PO-2026-1044',
    date: '15-11-2026',
    supplier: 'Elite Components',
    totalAmount: '₹41,200.00',
    status: 'Completed',
    expectedDelivery: '17-11-2026',
  },
];

export const ServicePurchaseOrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const [poList, setPoList] = useState<PurchaseOrderItem[]>([]);

  useEffect(() => {
    purchaseOrderService.getAll().then((rows) => {
      if (Array.isArray(rows)) {
        setPoList(
          rows.map((po: any, idx: number) => ({
            id: po.id,
            poNumber: po.orderNumber || po.poNumber || `PO-${1001 + idx}`,
            supplier: po.supplier?.name || po.supplierName || '-',
            orderDate: po.orderDate ? String(po.orderDate).split('T')[0] : '-',
            expectedDate: po.expectedDate ? String(po.expectedDate).split('T')[0] : '-',
            itemsCount: po.items?.length || 1,
            totalAmount: Number(po.totalAmount) || 0,
            status: po.status || 'Draft',
          })) as any
        );
      }
    }).catch(() => {});
  }, []);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [supplierFilter, setSupplierFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedPO, setSelectedPO] = useState<PurchaseOrderItem | null>(null);

  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();

  // Filtered PO list
  const filteredList = poList.filter((item) => {
    const matchesSearch =
      item.poNo.toLowerCase().includes(searchText.toLowerCase()) ||
      item.supplier.toLowerCase().includes(searchText.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' || item.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesSupplier =
      supplierFilter === 'all' || item.supplier.toLowerCase() === supplierFilter.toLowerCase();
    return matchesSearch && matchesStatus && matchesSupplier;
  });

  const pageSize = 5;
  const totalPages = Math.ceil(filteredList.length / pageSize) || 1;
  const paginatedList = filteredList.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Status badge styling matching exact image colors
  const renderStatusBadge = (status: PurchaseOrderItem['status']) => {
    switch (status) {
      case 'Completed':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '3px 12px',
              borderRadius: 14,
              fontSize: 11.5,
              fontWeight: 700,
              backgroundColor: '#DCFCE7',
              color: '#15803D',
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#16A34A' }} />
            Completed
          </span>
        );
      case 'Delivered':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '3px 12px',
              borderRadius: 14,
              fontSize: 11.5,
              fontWeight: 700,
              backgroundColor: '#DBEAFE',
              color: '#1D4ED8',
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#2563EB' }} />
            Delivered
          </span>
        );
      case 'Pending':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '3px 12px',
              borderRadius: 14,
              fontSize: 11.5,
              fontWeight: 700,
              backgroundColor: '#FEF3C7',
              color: '#B45309',
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
            Pending
          </span>
        );
      case 'Ordered':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '3px 12px',
              borderRadius: 14,
              fontSize: 11.5,
              fontWeight: 700,
              backgroundColor: '#EDE9FE',
              color: '#6D28D9',
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#7C3AED' }} />
            Ordered
          </span>
        );
      default:
        return <span>{status}</span>;
    }
  };

  const handleCreatePO = async (values: any) => {
    try {
      await purchaseOrderService.create({
        supplierId: values.supplier || 'default-supplier',
        orderDate: values.date ? values.date.format('YYYY-MM-DD') : new Date().toISOString().split('T')[0],
        deliveryDate: values.expectedDelivery ? values.expectedDelivery.format('YYYY-MM-DD') : undefined,
        notes: values.supplier ? `Supplier: ${values.supplier}` : undefined,
        items: [
          {
            description: values.supplier ? `Purchase Order - ${values.supplier}` : 'Spare Parts Order',
            quantity: 1,
            unitPrice: Number(values.totalAmount || 0),
          },
        ],
      });
      message.success('Purchase Order created successfully!');
      setIsCreateModalOpen(false);
      createForm.resetFields();
      const rows = await purchaseOrderService.getAll();
      if (Array.isArray(rows)) {
        setPoList(
          rows.map((po: any, idx: number) => ({
            id: po.id,
            poNo: po.orderNumber || po.poNumber || `PO-${1001 + idx}`,
            supplier: po.supplier?.name || po.supplierName || '-',
            date: po.orderDate ? String(po.orderDate).split('T')[0] : '-',
            expectedDelivery: po.expectedDate ? String(po.expectedDate).split('T')[0] : '---',
            totalAmount: `₹${Number(po.totalAmount || 0).toLocaleString('en-IN')}.00`,
            status: po.status || 'Ordered',
          })) as any
        );
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to create Purchase Order');
    }
  };

  const handleEditPO = (values: any) => {
    if (!selectedPO) return;
    setPoList(
      poList.map((po) =>
        po.id === selectedPO.id
          ? {
              ...po,
              supplier: values.supplier,
              totalAmount: values.totalAmount.startsWith('₹') ? values.totalAmount : `₹${values.totalAmount}`,
              status: values.status,
              expectedDelivery: values.expectedDelivery || po.expectedDelivery,
            }
          : po
      )
    );
    message.success('Purchase Order updated successfully!');
    setIsEditModalOpen(false);
  };

  const openEditModal = (po: PurchaseOrderItem) => {
    setSelectedPO(po);
    editForm.setFieldsValue({
      poNo: po.poNo,
      supplier: po.supplier,
      totalAmount: po.totalAmount.replace('₹', '').replace(/,/g, ''),
      status: po.status,
      expectedDelivery: po.expectedDelivery !== '---' ? po.expectedDelivery : '',
    });
    setIsEditModalOpen(true);
  };

  const openViewModal = (po: PurchaseOrderItem) => {
    setSelectedPO(po);
    setIsViewModalOpen(true);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        padding: '16px 20px',
        backgroundColor: '#F8F9FE',
        minHeight: '100vh',
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* 1. HERO HEADER BANNER matching image */}
      <div
        style={{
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
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, zIndex: 2 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 6px 16px rgba(75, 0, 130, 0.28)',
            }}
          >
            <ShoppingCart size={28} />
          </div>
          <div>
            <h1
              style={{
                fontSize: 24,
                fontWeight: 900,
                color: '#1E1B4B',
                margin: 0,
                letterSpacing: '-0.3px',
              }}
            >
              Purchase Orders
            </h1>
            <p
              style={{
                fontSize: 13,
                color: '#6B7280',
                margin: '4px 0 0 0',
                fontWeight: 600,
              }}
            >
              Create and manage purchase orders for spare parts and service materials.
            </p>
          </div>
        </div>
      </div>

      {/* 2. TOP 4 KPI CARDS matching screenshot */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
          width: '100%',
        }}
      >
        {/* Card 1: Total Purchase Orders */}
        <div
          style={{
            background: 'linear-gradient(135deg, #F6F3FE 0%, #FFFFFF 100%)',
            borderRadius: 20,
            padding: '16px 18px',
            border: '1px solid #EBE4FB',
            boxShadow: '0 2px 8px rgba(117, 68, 214, 0.04)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: 102,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                backgroundColor: '#7544D6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
              }}
            >
              <ShoppingCart size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Total Purchase Orders</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                {poList.length}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ +8% vs last month</div>
            {/* Purple mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#E9D5FF', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#C084FC', borderRadius: 1 }} />
              <span style={{ width: 3, height: 13, backgroundColor: '#A855F7', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#7544D6', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 2: Total Purchase Value */}
        <div
          style={{
            background: 'linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 100%)',
            borderRadius: 20,
            padding: '16px 18px',
            border: '1px solid #DBEAFE',
            boxShadow: '0 2px 8px rgba(37, 99, 235, 0.04)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: 102,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                backgroundColor: '#2563EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
              }}
            >
              <IndianRupee size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Total Purchase Value</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                ₹{poList.reduce((sum, p: any) => sum + Number(String(p.totalAmount || '0').replace(/[^0-9.]/g, '')), 0).toLocaleString('en-IN')}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ +12% vs last month</div>
            {/* Blue mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#BFDBFE', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#93C5FD', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#60A5FA', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#2563EB', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 3: Completed Orders */}
        <div
          style={{
            background: 'linear-gradient(135deg, #F0FDF4 0%, #FFFFFF 100%)',
            borderRadius: 20,
            padding: '16px 18px',
            border: '1px solid #DCFCE7',
            boxShadow: '0 2px 8px rgba(22, 163, 74, 0.04)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: 102,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                backgroundColor: '#10B981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
              }}
            >
              <CheckCircle2 size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Completed Orders</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                {poList.filter((p: any) => String(p.status).toLowerCase().includes('receiv') || String(p.status).toLowerCase() === 'completed').length}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ +10% vs last month</div>
            {/* Green mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#BBF7D0', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#86EFAC', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#4ADE80', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#22C55E', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 4: Pending Orders */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FFFBEB 0%, #FFFFFF 100%)',
            borderRadius: 20,
            padding: '16px 18px',
            border: '1px solid #FEF3C7',
            boxShadow: '0 2px 8px rgba(217, 119, 6, 0.04)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: 102,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                backgroundColor: '#F59E0B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
              }}
            >
              <Clock size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Pending Orders</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                {poList.filter((p: any) => !String(p.status).toLowerCase().includes('receiv') && String(p.status).toLowerCase() !== 'completed').length}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#EF4444', fontWeight: 700 }}>↓ -2% vs last month</div>
            {/* Orange mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 14, backgroundColor: '#FED7AA', borderRadius: 1 }} />
              <span style={{ width: 3, height: 10, backgroundColor: '#FDBA74', borderRadius: 1 }} />
              <span style={{ width: 3, height: 6, backgroundColor: '#FB923C', borderRadius: 1 }} />
              <span style={{ width: 3, height: 4, backgroundColor: '#F59E0B', borderRadius: 1 }} />
            </div>
          </div>
        </div>
      </div>

      {/* 3. PURCHASE ORDERS LIST TABLE CARD matching screenshot */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
        }}
      >
        {/* Purple Header Bar with + Create Purchase Order button */}
        <div
          style={{
            background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            color: '#FFFFFF',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingCart size={18} color="#FFFFFF" />
            <span style={{ fontSize: 14.5, fontWeight: 900, letterSpacing: '0.2px' }}>
              Purchase Orders List
            </span>
          </div>

          <Button
            onClick={() => setIsCreateModalOpen(true)}
            style={{
              borderRadius: 18,
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              borderColor: 'rgba(255, 255, 255, 0.4)',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: 12,
              height: 32,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Plus size={14} />
            <span>Create Purchase Order</span>
          </Button>
        </div>

        {/* Filter Controls Bar */}
        <div
          style={{
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            borderBottom: '1px solid #F3F4F6',
            backgroundColor: '#FAF8FD',
            flexWrap: 'wrap',
          }}
        >
          {/* Search Box */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: 12,
              padding: '6px 14px',
              minWidth: 230,
              height: 34,
            }}
          >
            <Search size={14} color="#9CA3AF" />
            <input
              type="text"
              placeholder="Search PO number, supplier..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                fontSize: 12,
                color: '#374151',
                width: '100%',
                backgroundColor: 'transparent',
              }}
            />
          </div>

          {/* Status Filter */}
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 130, height: 34 }}
            options={[
              { label: 'All Status', value: 'all' },
              { label: 'Completed', value: 'completed' },
              { label: 'Delivered', value: 'delivered' },
              { label: 'Pending', value: 'pending' },
              { label: 'Ordered', value: 'ordered' },
            ]}
          />

          {/* Suppliers Filter */}
          <Select
            value={supplierFilter}
            onChange={setSupplierFilter}
            style={{ width: 150, height: 34 }}
            options={[
              { label: 'All Suppliers', value: 'all' },
              { label: 'ABC Suppliers', value: 'ABC Suppliers' },
              { label: 'Global Tech Solutions', value: 'Global Tech Solutions' },
              { label: 'Precision Parts Ltd', value: 'Precision Parts Ltd' },
              { label: 'Metro Traders', value: 'Metro Traders' },
              { label: 'Elite Components', value: 'Elite Components' },
            ]}
          />

          {/* Date Range Picker Placeholder */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: 12,
              padding: '6px 14px',
              height: 34,
              fontSize: 12,
              color: '#374151',
              cursor: 'pointer',
            }}
          >
            <Calendar size={14} color="#7544D6" />
            <span>Select Date Range</span>
          </div>
        </div>

        {/* Table Container */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#FAF8FD', borderBottom: '1px solid #ECE8F6' }}>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>PO No</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Date</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Supplier</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Total Amount</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Status</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Expected Delivery</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedList.map((po) => (
                <tr key={po.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>
                    {po.poNo}
                  </td>
                  <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12.5, fontWeight: 600 }}>
                    {po.date}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>
                    {po.supplier}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                    {po.totalAmount}
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    {renderStatusBadge(po.status)}
                  </td>
                  <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12.5, fontWeight: 600 }}>
                    {po.expectedDelivery}
                  </td>
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                      <button
                        onClick={() => openViewModal(po)}
                        title="View Details"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#7544D6',
                          cursor: 'pointer',
                          padding: 2,
                          display: 'inline-flex',
                          alignItems: 'center',
                        }}
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        onClick={() => message.success(`Downloading ${po.poNo} voucher...`)}
                        title="Download Voucher"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#7544D6',
                          cursor: 'pointer',
                          padding: 2,
                          display: 'inline-flex',
                          alignItems: 'center',
                        }}
                      >
                        <Download size={15} />
                      </button>
                      <button
                        onClick={() => openEditModal(po)}
                        title="Edit PO"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#7544D6',
                          cursor: 'pointer',
                          padding: 2,
                          display: 'inline-flex',
                          alignItems: 'center',
                        }}
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        title="More Options"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#9CA3AF',
                          cursor: 'pointer',
                          padding: 2,
                          display: 'inline-flex',
                          alignItems: 'center',
                        }}
                      >
                        <MoreVertical size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Table Footer with Pagination matching screenshot */}
        <div
          style={{
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #F3F4F6',
            fontSize: 12,
            fontWeight: 600,
            color: '#4B5563',
          }}
        >
          <span>Showing 1 to {paginatedList.length} of 28 Purchase Orders</span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ color: '#D1D5DB', cursor: 'not-allowed', fontSize: 11 }}>«</span>
            <span style={{ color: '#D1D5DB', cursor: 'not-allowed', fontSize: 11 }}>‹</span>
            <button
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                backgroundColor: '#7544D6',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 800,
                fontSize: 11,
                cursor: 'pointer',
              }}
            >
              1
            </button>
            <button
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                backgroundColor: 'transparent',
                color: '#374151',
                border: 'none',
                fontWeight: 600,
                fontSize: 11,
                cursor: 'pointer',
              }}
            >
              2
            </button>
            <button
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                backgroundColor: 'transparent',
                color: '#374151',
                border: 'none',
                fontWeight: 600,
                fontSize: 11,
                cursor: 'pointer',
              }}
            >
              3
            </button>
            <button
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                backgroundColor: 'transparent',
                color: '#374151',
                border: 'none',
                fontWeight: 600,
                fontSize: 11,
                cursor: 'pointer',
              }}
            >
              4
            </button>
            <button
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                backgroundColor: 'transparent',
                color: '#374151',
                border: 'none',
                fontWeight: 600,
                fontSize: 11,
                cursor: 'pointer',
              }}
            >
              5
            </button>
            <span style={{ color: '#6B7280', cursor: 'pointer', fontSize: 11 }}>›</span>
            <span style={{ color: '#6B7280', cursor: 'pointer', fontSize: 11 }}>»</span>
          </div>
        </div>
      </div>

      {/* CREATE PURCHASE ORDER MODAL */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 900, color: '#1E1B4B' }}>
            <ShoppingCart size={18} color="#7544D6" />
            <span>Create New Purchase Order</span>
          </div>
        }
        open={isCreateModalOpen}
        onCancel={() => setIsCreateModalOpen(false)}
        footer={null}
        destroyOnHidden
        width={480}
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreatePO} style={{ marginTop: 14 }}>
          <Form.Item
            name="supplier"
            label={<span style={{ fontWeight: 700, color: '#374151' }}>Supplier Name</span>}
            rules={[{ required: true, message: 'Please select or enter supplier' }]}
          >
            <Select
              placeholder="Select Supplier"
              options={[
                { value: 'ABC Suppliers', label: 'ABC Suppliers' },
                { value: 'Global Tech Solutions', label: 'Global Tech Solutions' },
                { value: 'Precision Parts Ltd', label: 'Precision Parts Ltd' },
                { value: 'Metro Traders', label: 'Metro Traders' },
                { value: 'Elite Components', label: 'Elite Components' },
              ]}
            />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="totalAmount"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Total Amount (₹)</span>}
              rules={[{ required: true, message: 'Enter total amount' }]}
            >
              <Input type="number" placeholder="e.g. 45000" />
            </Form.Item>
            <Form.Item
              name="status"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Status</span>}
              initialValue="Ordered"
            >
              <Select
                options={[
                  { value: 'Ordered', label: 'Ordered' },
                  { value: 'Pending', label: 'Pending' },
                  { value: 'Delivered', label: 'Delivered' },
                  { value: 'Completed', label: 'Completed' },
                ]}
              />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="date"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Order Date</span>}
            >
              <DatePicker style={{ width: '100%' }} format="DD-MM-YYYY" />
            </Form.Item>
            <Form.Item
              name="expectedDelivery"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Expected Delivery</span>}
            >
              <DatePicker style={{ width: '100%' }} format="DD-MM-YYYY" />
            </Form.Item>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button onClick={() => setIsCreateModalOpen(false)}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                backgroundColor: '#7544D6',
                borderColor: '#7544D6',
                color: '#FFFFFF',
                fontWeight: 700,
              }}
            >
              Save Purchase Order
            </Button>
          </div>
        </Form>
      </Modal>

      {/* EDIT PURCHASE ORDER MODAL */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 900, color: '#1E1B4B' }}>
            <Edit2 size={18} color="#7544D6" />
            <span>Edit Purchase Order ({selectedPO?.poNo})</span>
          </div>
        }
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        footer={null}
        destroyOnHidden
        width={480}
      >
        <Form form={editForm} layout="vertical" onFinish={handleEditPO} style={{ marginTop: 14 }}>
          <Form.Item
            name="supplier"
            label={<span style={{ fontWeight: 700, color: '#374151' }}>Supplier Name</span>}
            rules={[{ required: true, message: 'Please select supplier' }]}
          >
            <Select
              options={[
                { value: 'ABC Suppliers', label: 'ABC Suppliers' },
                { value: 'Global Tech Solutions', label: 'Global Tech Solutions' },
                { value: 'Precision Parts Ltd', label: 'Precision Parts Ltd' },
                { value: 'Metro Traders', label: 'Metro Traders' },
                { value: 'Elite Components', label: 'Elite Components' },
              ]}
            />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="totalAmount"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Total Amount</span>}
              rules={[{ required: true, message: 'Enter total amount' }]}
            >
              <Input placeholder="e.g. 45000" />
            </Form.Item>
            <Form.Item
              name="status"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Status</span>}
            >
              <Select
                options={[
                  { value: 'Ordered', label: 'Ordered' },
                  { value: 'Pending', label: 'Pending' },
                  { value: 'Delivered', label: 'Delivered' },
                  { value: 'Completed', label: 'Completed' },
                ]}
              />
            </Form.Item>
          </div>

          <Form.Item
            name="expectedDelivery"
            label={<span style={{ fontWeight: 700, color: '#374151' }}>Expected Delivery (DD-MM-YYYY)</span>}
          >
            <Input placeholder="e.g. 26-11-2026" />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                backgroundColor: '#7544D6',
                borderColor: '#7544D6',
                color: '#FFFFFF',
                fontWeight: 700,
              }}
            >
              Update Order
            </Button>
          </div>
        </Form>
      </Modal>

      {/* VIEW PURCHASE ORDER DETAILS MODAL */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 900, color: '#1E1B4B' }}>
            <Eye size={18} color="#7544D6" />
            <span>Purchase Order Details</span>
          </div>
        }
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsViewModalOpen(false)}>
            Close
          </Button>,
          <Button
            key="download"
            type="primary"
            style={{
              backgroundColor: '#7544D6',
              borderColor: '#7544D6',
              color: '#FFFFFF',
              fontWeight: 700,
            }}
            onClick={() => {
              message.success(`Downloaded Purchase Order ${selectedPO?.poNo}`);
              setIsViewModalOpen(false);
            }}
          >
            Download PDF
          </Button>,
        ]}
      >
        {selectedPO && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, margin: '12px 0' }}>
            <div
              style={{
                padding: '14px 18px',
                backgroundColor: '#F3EEFE',
                borderRadius: 14,
                border: '1px solid #EBE4FB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: 11, color: '#7544D6', fontWeight: 800, textTransform: 'uppercase' }}>
                  PO Number
                </div>
                <div style={{ fontSize: 18, fontWeight: 900, color: '#1E1B4B' }}>{selectedPO.poNo}</div>
              </div>
              <div>{renderStatusBadge(selectedPO.status)}</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ padding: 12, backgroundColor: '#F9FAFB', borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 700 }}>Supplier Name</div>
                <div style={{ fontWeight: 800, color: '#1F2937', marginTop: 4 }}>{selectedPO.supplier}</div>
              </div>
              <div style={{ padding: 12, backgroundColor: '#F9FAFB', borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 700 }}>Total Amount</div>
                <div style={{ fontWeight: 900, color: '#111827', marginTop: 4, fontSize: 15 }}>{selectedPO.totalAmount}</div>
              </div>
              <div style={{ padding: 12, backgroundColor: '#F9FAFB', borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 700 }}>Order Date</div>
                <div style={{ fontWeight: 700, color: '#374151', marginTop: 4 }}>{selectedPO.date}</div>
              </div>
              <div style={{ padding: 12, backgroundColor: '#F9FAFB', borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 700 }}>Expected Delivery</div>
                <div style={{ fontWeight: 700, color: '#374151', marginTop: 4 }}>{selectedPO.expectedDelivery}</div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ServicePurchaseOrdersPage;
