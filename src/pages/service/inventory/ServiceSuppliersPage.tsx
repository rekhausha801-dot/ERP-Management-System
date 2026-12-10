import React, { useEffect, useState } from 'react';
import { supplierService } from '../../../services/supplierService';
import { purchaseOrderService } from '../../../services/purchaseOrderService';
import {
  Button,
  message,
  Modal,
  Form,
  Input,
  Select,
} from 'antd';
import {
  Handshake,
  Users,
  ShoppingCart,
  IndianRupee,
  Star,
  Plus,
  Search,
  Eye,
  Edit2,
  Trash2,
  PieChart,
  Zap,
  ArrowRight,
  Download,
  History,
  LayoutGrid,
  List,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface SupplierItem {
  id: string;
  no: number;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  category: string;
  status: 'Active' | 'Inactive';
}

interface RecentPurchase {
  id: string;
  poNo: string;
  supplierName: string;
  purchaseDate: string;
  totalAmount: string;
  status: 'Received';
}

const INITIAL_SUPPLIERS: SupplierItem[] = [
  {
    id: 'sup-1',
    no: 1,
    name: 'ABC Suppliers',
    contactPerson: 'Ramesh Kumar',
    phone: '9876543210',
    email: 'abc@supplier.com',
    category: 'Spare Parts',
    status: 'Active',
  },
  {
    id: 'sup-2',
    no: 2,
    name: 'Global Tech Solutions',
    contactPerson: 'Suresh Babu',
    phone: '8765432109',
    email: 'info@globaltech.com',
    category: 'Filters',
    status: 'Active',
  },
  {
    id: 'sup-3',
    no: 3,
    name: 'Precision Parts Ltd',
    contactPerson: 'Karthik M',
    phone: '7654321098',
    email: 'parts@precision.com',
    category: 'Mechanical',
    status: 'Active',
  },
  {
    id: 'sup-4',
    no: 4,
    name: 'Metro Traders',
    contactPerson: 'Dinesh Kumar',
    phone: '9543210987',
    email: 'metro@traders.com',
    category: 'Electrical',
    status: 'Active',
  },
  {
    id: 'sup-5',
    no: 5,
    name: 'Elite Components',
    contactPerson: 'Vijay Raj',
    phone: '9345678901',
    email: 'elite@components.com',
    category: 'AC Parts',
    status: 'Inactive',
  },
];

const INITIAL_RECENT_PURCHASES: RecentPurchase[] = [
  {
    id: 'rp-1',
    poNo: 'PO-2026-1048',
    supplierName: 'ABC Suppliers',
    purchaseDate: '24-11-2026',
    totalAmount: '₹32,500',
    status: 'Received',
  },
];

export const ServiceSuppliersPage: React.FC = () => {
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState<SupplierItem[]>([]);
  const [recentPurchases, setRecentPurchases] = useState<RecentPurchase[]>([]);

  const fetchSuppliers = async () => {
    try {
      const rows = await supplierService.getAll();
      setSuppliers(
        (Array.isArray(rows) ? rows : []).map((s: any, idx: number) => ({
          id: s.id,
          no: idx + 1,
          name: s.name || '-',
          contactPerson: s.contactPerson || '-',
          phone: s.phone || '-',
          email: s.email || '-',
          category: s.category || 'Spare Parts',
          status: s.isActive === false ? 'Inactive' : 'Active',
        }))
      );
    } catch {
      message.error('Failed to load suppliers');
    }
  };

  useEffect(() => {
    fetchSuppliers();
    purchaseOrderService.getAll().then((rows) => {
      if (Array.isArray(rows)) {
        setRecentPurchases(
          rows.slice(0, 5).map((po: any, idx: number) => ({
            id: po.id,
            poNo: po.orderNumber || po.poNumber || `PO-${1001 + idx}`,
            supplierName: po.supplier?.name || po.supplierName || '-',
            date: po.orderDate ? String(po.orderDate).split('T')[0] : '-',
            amount: `₹${Number(po.totalAmount || 0).toLocaleString('en-IN')}`,
            status: po.status || 'Ordered',
          })) as any
        );
      }
    }).catch(() => {});
  }, []);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierItem | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();

  const handleCreateSupplier = async (values: any) => {
    try {
      await supplierService.create({
        name: values.name,
        contactPerson: values.contactPerson,
        phone: values.phone,
        email: values.email,
      });
      form.resetFields();
      setIsAddModalOpen(false);
      message.success(`Supplier ${values.name} added successfully!`);
      fetchSuppliers();
    } catch {
      message.error('Failed to add supplier');
    }
  };

  const handleUpdateSupplier = async (values: any) => {
    if (!selectedSupplier) return;
    try {
      await supplierService.update(selectedSupplier.id, {
        name: values.name,
        contactPerson: values.contactPerson,
        phone: values.phone,
        email: values.email,
      });
      setIsEditModalOpen(false);
      setSelectedSupplier(null);
      message.success('Supplier details updated successfully!');
      fetchSuppliers();
    } catch {
      message.error('Failed to update supplier');
    }
  };

  const handleDeleteSupplier = async (id: string) => {
    try {
      await supplierService.remove(id);
      message.success('Supplier removed successfully!');
      fetchSuppliers();
    } catch {
      message.error('Failed to delete supplier');
    }
  };

  const filteredSuppliers = suppliers.filter((s) => {
    const q = search.toLowerCase();
    const matchesSearch =
      s.name.toLowerCase().includes(q) ||
      s.contactPerson.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.phone.includes(q);
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || s.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. HERO TOP BANNER matching reference image */}
      <div
        style={{
          borderRadius: 22,
          padding: '20px 28px',
          background: 'linear-gradient(135deg, #F3E8FF 0%, #FAF5FF 55%, #EDE9FE 100%)',
          border: '1px solid #E9D5FF',
          position: 'relative',
          overflow: 'hidden',
          minHeight: 110,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 4px 18px rgba(117, 68, 214, 0.08)',
        }}
      >
        {/* Left side: Circular Handshake Icon + Title + Subtitle */}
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
            <Handshake size={28} />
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
              Supplier Management
            </h1>
            <p
              style={{
                fontSize: 12.5,
                color: '#4B5563',
                margin: '4px 0 0 0',
                fontWeight: 500,
              }}
            >
              Manage supplier details, track purchases and maintain strong partnerships.
            </p>
          </div>
        </div>

        {/* Right side: Handshake Business Photo in Warehouse */}
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            bottom: 0,
            width: '38%',
            minWidth: 280,
            backgroundColor: 'transparent',
            backgroundPosition: 'center right',
            backgroundRepeat: 'no-repeat',
            backgroundSize: 'cover',
            opacity: 0.95,
            maskImage: 'linear-gradient(to left, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* 2. FOUR KPI CARDS matching reference image */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 14,
          width: '100%',
        }}
      >
        {/* Card 1: Total Suppliers */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FAF8FE 0%, #FFFFFF 100%)',
            borderRadius: 20,
            padding: '16px 18px',
            border: '1px solid #ECE8F6',
            boxShadow: '0 2px 8px rgba(84, 33, 168, 0.04)',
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
                background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                boxShadow: '0 3px 8px rgba(75, 0, 130, 0.25)',
              }}
            >
              <Users size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Total Suppliers</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                {suppliers.length}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ +1 this month</div>
            {/* Soft purple mini user silhouettes / bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#E9D5FF', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#D8B4FE', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#C084FC', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#A855F7', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 2: Total Purchase Orders */}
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
                backgroundColor: '#3B82F6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
              }}
            >
              <ShoppingCart size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#4B5563', fontWeight: 700 }}>Total Purchase Orders</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                {recentPurchases.length}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ +8% this month</div>
            {/* Soft blue mini cart/bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#BFDBFE', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#93C5FD', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#60A5FA', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#3B82F6', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 3: Total Purchase Value */}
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
              <IndianRupee size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Total Purchase Value</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                ₹{recentPurchases.reduce((sum, p: any) => sum + Number(String(p.amount || '0').replace(/[^0-9.]/g, '')), 0).toLocaleString('en-IN')}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ +12% this month</div>
            {/* Soft green mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#BBF7D0', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#86EFAC', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#4ADE80', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#22C55E', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 4: Active Suppliers */}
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
              <Star size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Active Suppliers</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                {suppliers.filter((s) => s.status === 'Active').length}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ 83% of total</div>
            {/* Pie mini slice indicator */}
            <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'conic-gradient(#F59E0B 0% 83%, #FDE68A 83% 100%)' }} />
          </div>
        </div>
      </div>

      {/* 3. MIDDLE SECTION: SUPPLIER LIST (Full Width) */}
      <div style={{ width: '100%' }}>
        {/* Supplier List Table Card */}
        <div
          style={{
            borderRadius: 20,
            backgroundColor: '#FFFFFF',
            border: '1px solid #ECE8F6',
            boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Header Bar with + Add Supplier */}
          <div
            style={{
              background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
              padding: '12px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: '#FFFFFF',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Users size={16} color="#FFFFFF" />
              </div>
              <span style={{ fontSize: 14.5, fontWeight: 900, letterSpacing: '0.2px' }}>
                Supplier List
              </span>
            </div>

            <Button
              onClick={() => setIsAddModalOpen(true)}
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
                gap: 5,
              }}
            >
              <Plus size={14} /> Add Supplier
            </Button>
          </div>

          {/* Search, Filter Dropdowns, View Switcher Row */}
          <div
            style={{
              padding: '12px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              borderBottom: '1px solid #F3F4F6',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#FFFFFF',
                border: '1px solid #ECE8F6',
                borderRadius: 22,
                padding: '5px 14px',
                width: 250,
                gap: 8,
              }}
            >
              <Search size={14} color="#9CA3AF" />
              <input
                type="text"
                placeholder="Search suppliers by name, contact..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  fontSize: 12,
                  width: '100%',
                  color: '#1E1B4B',
                  background: 'transparent',
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Select
                value={statusFilter}
                onChange={setStatusFilter}
                style={{ width: 110, height: 32 }}
                options={[
                  { label: 'All Status', value: 'All' },
                  { label: 'Active', value: 'Active' },
                  { label: 'Inactive', value: 'Inactive' },
                ]}
              />

              <Select
                value={categoryFilter}
                onChange={setCategoryFilter}
                style={{ width: 130, height: 32 }}
                options={[
                  { label: 'All Categories', value: 'All' },
                  { label: 'Spare Parts', value: 'Spare Parts' },
                  { label: 'Filters', value: 'Filters' },
                  { label: 'Mechanical', value: 'Mechanical' },
                  { label: 'Electrical', value: 'Electrical' },
                  { label: 'AC Parts', value: 'AC Parts' },
                ]}
              />

              {/* View Switcher Icons */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: '#F3E8FF',
                  borderRadius: 12,
                  padding: 2,
                }}
              >
                <button
                  style={{
                    border: 'none',
                    backgroundColor: '#7544D6',
                    color: '#FFFFFF',
                    borderRadius: 9,
                    padding: 4,
                    cursor: 'pointer',
                    display: 'flex',
                  }}
                >
                  <LayoutGrid size={14} />
                </button>
                <button
                  style={{
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: '#6D28D9',
                    padding: 4,
                    cursor: 'pointer',
                    display: 'flex',
                  }}
                >
                  <List size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div style={{ overflowX: 'auto', width: '100%' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#FAF8FD', borderBottom: '1px solid #ECE8F6' }}>
                  <th style={{ padding: '12px 14px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>#</th>
                  <th style={{ padding: '12px 14px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Supplier Name</th>
                  <th style={{ padding: '12px 14px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Contact Person</th>
                  <th style={{ padding: '12px 14px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Phone</th>
                  <th style={{ padding: '12px 14px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Email</th>
                  <th style={{ padding: '12px 14px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Category</th>
                  <th style={{ padding: '12px 14px', fontSize: 11.5, fontWeight: 800, color: '#4B0082', textAlign: 'center' }}>Status</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredSuppliers.map((s, idx) => (
                  <tr
                    key={s.id}
                    style={{
                      borderBottom: '1px solid #F3F4F6',
                      backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F5EFFF')}
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE')
                    }
                  >
                    <td style={{ padding: '14px 14px', fontWeight: 800, color: '#1E1B4B', fontSize: 12 }}>
                      {s.no}
                    </td>
                    <td style={{ padding: '14px 14px', fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>
                      {s.name}
                    </td>
                    <td style={{ padding: '14px 14px', color: '#374151', fontSize: 12.5 }}>
                      {s.contactPerson}
                    </td>
                    <td style={{ padding: '14px 14px', color: '#4B5563', fontSize: 12.5 }}>
                      {s.phone}
                    </td>
                    <td style={{ padding: '14px 14px', color: '#4B5563', fontSize: 12.5 }}>
                      {s.email}
                    </td>
                    <td style={{ padding: '14px 14px' }}>
                      <span
                        style={{
                          backgroundColor: '#F3E8FF',
                          color: '#6D28D9',
                          padding: '3px 10px',
                          borderRadius: 12,
                          fontSize: 11,
                          fontWeight: 700,
                          display: 'inline-block',
                        }}
                      >
                        {s.category}
                      </span>
                    </td>
                    {/* Status */}
                    <td style={{ padding: '14px 14px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                      <span
                        style={{
                          backgroundColor: s.status === 'Active' ? '#DCFCE7' : '#FEE2E2',
                          color: s.status === 'Active' ? '#15803D' : '#B91C1C',
                          padding: '3px 12px',
                          borderRadius: 14,
                          fontSize: 11,
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            backgroundColor: s.status === 'Active' ? '#16A34A' : '#DC2626',
                          }}
                        />
                        {s.status}
                      </span>
                    </td>
                    {/* Action */}
                    <td style={{ padding: '14px 16px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <button
                          onClick={() => {
                            setSelectedSupplier(s);
                            setIsViewModalOpen(true);
                          }}
                          title="View Details"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#6D28D9',
                            cursor: 'pointer',
                            padding: 2,
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedSupplier(s);
                            editForm.setFieldsValue({
                              name: s.name,
                              contactPerson: s.contactPerson,
                              phone: s.phone,
                              email: s.email,
                              category: s.category,
                              status: s.status,
                            });
                            setIsEditModalOpen(true);
                          }}
                          title="Edit Supplier"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#6D28D9',
                            cursor: 'pointer',
                            padding: 2,
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteSupplier(s.id)}
                          title="Delete Supplier"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#EF4444',
                            cursor: 'pointer',
                            padding: 2,
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                        >
                          <Trash2 size={14} />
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
            <span>Showing 1 to {filteredSuppliers.length} of 12 suppliers</span>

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
              <span style={{ color: '#6B7280', cursor: 'pointer', fontSize: 11 }}>›</span>
              <span style={{ color: '#6B7280', cursor: 'pointer', fontSize: 11 }}>»</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. BOTTOM SECTION: RECENT PURCHASES matching reference image */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* Header Bar */}
        <div
          style={{
            background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
            padding: '12px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            color: '#FFFFFF',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <History size={16} color="#FFFFFF" />
            </div>
            <span style={{ fontSize: 14, fontWeight: 900, letterSpacing: '0.2px' }}>
              Recent Purchases
            </span>
          </div>

          <Button
            onClick={() => navigate('/app/inventory/purchase-orders')}
            style={{
              borderRadius: 18,
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              borderColor: 'rgba(255, 255, 255, 0.4)',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: 11.5,
              height: 30,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <span>View All</span>
            <ArrowRight size={13} />
          </Button>
        </div>

        {/* Table Container */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#FAF8FD', borderBottom: '1px solid #ECE8F6' }}>
                <th style={{ padding: '12px 20px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>PO No</th>
                <th style={{ padding: '12px 20px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Supplier Name</th>
                <th style={{ padding: '12px 20px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Purchase Date</th>
                <th style={{ padding: '12px 20px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Total Amount</th>
                <th style={{ padding: '12px 20px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentPurchases.map((rp) => (
                <tr key={rp.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                  <td style={{ padding: '14px 20px', fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>
                    {rp.poNo}
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>
                    {rp.supplierName}
                  </td>
                  <td style={{ padding: '14px 20px', color: '#4B5563', fontSize: 12.5 }}>
                    {rp.purchaseDate}
                  </td>
                  <td style={{ padding: '14px 20px', fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                    {rp.totalAmount}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <span
                      style={{
                        backgroundColor: '#DCFCE7',
                        color: '#15803D',
                        padding: '3px 12px',
                        borderRadius: 14,
                        fontSize: 11,
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#16A34A' }} />
                      {rp.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Right Corner Delivery Boxes Decorative Image */}
        <div
          style={{
            position: 'absolute',
            right: 18,
            bottom: 4,
            width: 70,
            height: 50,
            backgroundImage:
              'url("https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=200&auto=format&fit=crop&q=80")',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            pointerEvents: 'none',
            opacity: 0.9,
          }}
        />
      </div>

      {/* Add Supplier Modal */}
      <Modal
        title="Add New Supplier"
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        footer={null}
        width={480}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateSupplier} style={{ marginTop: 12 }}>
          <Form.Item name="name" label="Supplier / Company Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. ABC Suppliers Ltd" />
          </Form.Item>
          <Form.Item name="contactPerson" label="Contact Person" rules={[{ required: true }]}>
            <Input placeholder="e.g. Ramesh Kumar" />
          </Form.Item>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="phone" label="Phone Number" rules={[{ required: true }]}>
              <Input placeholder="9876543210" />
            </Form.Item>
            <Form.Item name="email" label="Email Address" rules={[{ required: true, type: 'email' }]}>
              <Input placeholder="contact@supplier.com" />
            </Form.Item>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="category" label="Category" initialValue="Spare Parts">
              <Select
                options={[
                  { label: 'Spare Parts', value: 'Spare Parts' },
                  { label: 'Filters', value: 'Filters' },
                  { label: 'Mechanical', value: 'Mechanical' },
                  { label: 'Electrical', value: 'Electrical' },
                  { label: 'AC Parts', value: 'AC Parts' },
                ]}
              />
            </Form.Item>
            <Form.Item name="status" label="Status" initialValue="Active">
              <Select
                options={[
                  { label: 'Active', value: 'Active' },
                  { label: 'Inactive', value: 'Inactive' },
                ]}
              />
            </Form.Item>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)', borderColor: '#4B0082' }}
            >
              Add Supplier
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Edit Supplier Modal */}
      <Modal
        title={`Edit Supplier: ${selectedSupplier?.name}`}
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        footer={null}
        width={480}
      >
        <Form form={editForm} layout="vertical" onFinish={handleUpdateSupplier} style={{ marginTop: 12 }}>
          <Form.Item name="name" label="Supplier / Company Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="contactPerson" label="Contact Person" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="phone" label="Phone Number" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="email" label="Email Address" rules={[{ required: true, type: 'email' }]}>
              <Input />
            </Form.Item>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="category" label="Category">
              <Select
                options={[
                  { label: 'Spare Parts', value: 'Spare Parts' },
                  { label: 'Filters', value: 'Filters' },
                  { label: 'Mechanical', value: 'Mechanical' },
                  { label: 'Electrical', value: 'Electrical' },
                  { label: 'AC Parts', value: 'AC Parts' },
                ]}
              />
            </Form.Item>
            <Form.Item name="status" label="Status">
              <Select
                options={[
                  { label: 'Active', value: 'Active' },
                  { label: 'Inactive', value: 'Inactive' },
                ]}
              />
            </Form.Item>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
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

      {/* View Supplier Modal */}
      <Modal
        title={`Supplier Details: ${selectedSupplier?.name}`}
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={null}
        width={420}
      >
        {selectedSupplier && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>SUPPLIER NAME</span>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>{selectedSupplier.name}</div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>CONTACT PERSON</span>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#374151' }}>{selectedSupplier.contactPerson}</div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>PHONE & EMAIL</span>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#374151' }}>
                {selectedSupplier.phone} | {selectedSupplier.email}
              </div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>CATEGORY & STATUS</span>
              <div style={{ fontSize: 13, fontWeight: 800, color: selectedSupplier.status === 'Active' ? '#16A34A' : '#DC2626' }}>
                {selectedSupplier.category} ({selectedSupplier.status})
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ServiceSuppliersPage;
