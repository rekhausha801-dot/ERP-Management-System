import React, { useEffect, useState } from 'react';
import { sparePartsService } from '../../../services/sparePartsService';
import {
  Button,
  message,
  Modal,
  Form,
  Input,
  Select,
} from 'antd';
import {
  Package,
  Settings,
  Download,
  Eye,
  Plus,
  Calendar,
  Layers,
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  TrendingUp,
  RotateCw,
} from 'lucide-react';

interface StockInItem {
  id: string;
  grnNo: string;
  date: string;
  supplier: string;
  partName: string;
  category: string;
  quantity: number;
  unitPrice: number;
  totalValue: number;
  status: 'Received';
}

interface StockOutItem {
  id: string;
  issueNo: string;
  date: string;
  serviceRequest: string;
  technician: string;
  partName: string;
  quantity: number;
  unitPrice: number;
  totalValue: number;
  status: 'Issued';
}

const INITIAL_STOCK_IN_LIST: StockInItem[] = [
  {
    id: 'in-1',
    grnNo: 'GRN-2026-1048',
    date: '2026-11-17',
    supplier: 'Siemens Industrial',
    partName: 'Oil Filter',
    category: 'Filters',
    quantity: 250,
    unitPrice: 150.00,
    totalValue: 37500.00,
    status: 'Received',
  },
  {
    id: 'in-2',
    grnNo: 'GRN-2026-1047',
    date: '2026-11-16',
    supplier: 'ABC Bearings Pvt Ltd',
    partName: 'Brake Pad',
    category: 'Brakes',
    quantity: 100,
    unitPrice: 800.00,
    totalValue: 80000.00,
    status: 'Received',
  },
  {
    id: 'in-3',
    grnNo: 'GRN-2026-1046',
    date: '2026-11-15',
    supplier: 'Global Tech Solutions',
    partName: 'Air Filter',
    category: 'Filters',
    quantity: 300,
    unitPrice: 120.00,
    totalValue: 36000.00,
    status: 'Received',
  },
];

const INITIAL_STOCK_OUT_LIST: StockOutItem[] = [
  {
    id: 'out-1',
    issueNo: 'SO-2026-0789',
    date: '2026-11-17',
    serviceRequest: 'SR-2026-1456',
    technician: 'Ramesh Kumar',
    partName: 'Brake Pad',
    quantity: 2,
    unitPrice: 800.00,
    totalValue: 1600.00,
    status: 'Issued',
  },
  {
    id: 'out-2',
    issueNo: 'SO-2026-0788',
    date: '2026-11-16',
    serviceRequest: 'SR-2026-1455',
    technician: 'Suresh Babu',
    partName: 'Oil Filter',
    quantity: 1,
    unitPrice: 150.00,
    totalValue: 150.00,
    status: 'Issued',
  },
  {
    id: 'out-3',
    issueNo: 'SO-2026-0787',
    date: '2026-11-15',
    serviceRequest: 'SR-2026-1454',
    technician: 'Karthik M',
    partName: 'Air Filter',
    quantity: 3,
    unitPrice: 120.00,
    totalValue: 360.00,
    status: 'Issued',
  },
];

export const ServiceStockInOutPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'in' | 'out' | 'history'>('all');
  const [timeFilter, setTimeFilter] = useState('This Month');
  const [stockInList, setStockInList] = useState<StockInItem[]>([]);
  const [stockOutList, setStockOutList] = useState<StockOutItem[]>([]);

  const fetchStockData = async () => {
    try {
      const [inRows, outRows] = await Promise.all([
        sparePartsService.getStockInList(),
        sparePartsService.getStockOutList(),
      ]);
      setStockInList(
        (Array.isArray(inRows) ? inRows : []).map((r: any) => ({
          id: r.id,
          grnNo: r.grnNo,
          date: r.date ? String(r.date).split('T')[0] : '-',
          supplier: r.supplier,
          partName: r.partName,
          category: r.category || '-',
          quantity: Number(r.quantity) || 0,
          unitPrice: `₹${Number(r.unitPrice || 0).toFixed(2)}`,
          totalValue: `₹${Number(r.totalValue || 0).toLocaleString('en-IN')}.00`,
          status: r.status || 'Received',
        })) as any
      );
      setStockOutList(
        (Array.isArray(outRows) ? outRows : []).map((r: any) => ({
          id: r.id,
          issueNo: r.issueNo,
          date: r.date ? String(r.date).split('T')[0] : '-',
          serviceRequest: r.serviceRequest || '-',
          technician: r.technician,
          partName: r.partName,
          quantity: Number(r.quantity) || 0,
          unitPrice: `₹${Number(r.unitPrice || 0).toFixed(2)}`,
          totalValue: `₹${Number(r.totalValue || 0).toLocaleString('en-IN')}.00`,
          status: r.status || 'Issued',
        })) as any
      );
    } catch {}
  };

  useEffect(() => {
    fetchStockData();
  }, []);

  // Modals
  const [isStockInModalOpen, setIsStockInModalOpen] = useState(false);
  const [isStockOutModalOpen, setIsStockOutModalOpen] = useState(false);
  const [selectedStockIn, setSelectedStockIn] = useState<StockInItem | null>(null);
  const [selectedStockOut, setSelectedStockOut] = useState<StockOutItem | null>(null);
  const [stockInForm] = Form.useForm();
  const [stockOutForm] = Form.useForm();

  const handleAddStockIn = (values: any) => {
    const qty = Number(values.quantity) || 1;
    const price = Number(values.unitPrice) || 0;
    const newItem: StockInItem = {
      id: `in-${Date.now()}`,
      grnNo: values.grnNo || `GRN-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      supplier: values.supplier,
      partName: values.partName,
      category: values.category || 'Filters',
      quantity: qty,
      unitPrice: price,
      totalValue: qty * price,
      status: 'Received',
    };
    setStockInList([newItem, ...stockInList]);
    setIsStockInModalOpen(false);
    stockInForm.resetFields();
    message.success(`Stock In ${newItem.grnNo} recorded successfully!`);
  };

  const handleAddStockOut = (values: any) => {
    const qty = Number(values.quantity) || 1;
    const price = Number(values.unitPrice) || 0;
    const newItem: StockOutItem = {
      id: `out-${Date.now()}`,
      issueNo: values.issueNo || `SO-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      serviceRequest: values.serviceRequest || `SR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      technician: values.technician,
      partName: values.partName,
      quantity: qty,
      unitPrice: price,
      totalValue: qty * price,
      status: 'Issued',
    };
    setStockOutList([newItem, ...stockOutList]);
    setIsStockOutModalOpen(false);
    stockOutForm.resetFields();
    message.success(`Stock Out ${newItem.issueNo} issued successfully!`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. HERO TOP BANNER matching screenshot */}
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
        {/* Left side: Circular Icon + Title + Subtitle */}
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
              position: 'relative',
            }}
          >
            <Package size={26} />
            <Settings
              size={14}
              style={{
                position: 'absolute',
                bottom: 10,
                right: 10,
                backgroundColor: '#4B0082',
                borderRadius: '50%',
              }}
            />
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
              Service Stock In & Stock Out
            </h1>
            <p
              style={{
                fontSize: 12.5,
                color: '#4B5563',
                margin: '4px 0 0 0',
                fontWeight: 500,
              }}
            >
              Manage service spare parts received and issued for service operations.
            </p>
          </div>
        </div>

        {/* Right side: Spare Parts 3D Render (Battery, Brake Disc, Oil Filters, Bearings) */}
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

      {/* 2. FOUR KPI CARDS matching screenshot */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 14,
          width: '100%',
        }}
      >
        {/* Card 1: Total Stock Value */}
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
              <Package size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Total Stock Value</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                ₹2,48,750
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ +8.5% vs last month</div>
            {/* Soft purple mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#E9D5FF', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#D8B4FE', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#C084FC', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#A855F7', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 2: Stock In (This Month) */}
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
              <ArrowDownToLine size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#4B5563', fontWeight: 700 }}>Stock In (This Month)</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                ₹85,000
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#059669', fontWeight: 700 }}>↑ +12.3% vs last month</div>
            {/* Soft green mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#BBF7D0', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#86EFAC', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#4ADE80', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#22C55E', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 3: Stock Out (This Month) */}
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
              <RotateCw size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Stock Out (This Month)</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                ₹52,300
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ +6.7% vs last month</div>
            {/* Soft amber mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#FDE68A', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#FCD34D', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#FBBF24', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#F59E0B', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 4: Current Stock Items */}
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
              <Package size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Current Stock Items</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                1,250
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ +10% vs last month</div>
            {/* Soft blue mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#BFDBFE', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#93C5FD', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#60A5FA', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#3B82F6', borderRadius: 1 }} />
            </div>
          </div>
        </div>
      </div>

      {/* 3. SUB NAVIGATION PILLS & DATE DROPDOWN matching screenshot */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {/* Stock In Pill Button */}
          <button
            onClick={() => setActiveTab(activeTab === 'in' ? 'all' : 'in')}
            style={{
              borderRadius: 22,
              padding: '8px 18px',
              fontSize: 12.5,
              fontWeight: 800,
              cursor: 'pointer',
              border: activeTab === 'in' ? 'none' : '1px solid #ECE8F6',
              background: activeTab === 'in' ? 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)' : '#FFFFFF',
              color: activeTab === 'in' ? '#FFFFFF' : '#374151',
              boxShadow: activeTab === 'in' ? '0 4px 12px rgba(75, 0, 130, 0.25)' : '0 2px 4px rgba(0,0,0,0.02)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              transition: 'all 0.15s ease',
            }}
          >
            <ArrowDownToLine size={15} />
            <span>Stock In</span>
          </button>

          {/* Stock Out Pill Button */}
          <button
            onClick={() => setActiveTab(activeTab === 'out' ? 'all' : 'out')}
            style={{
              borderRadius: 22,
              padding: '8px 18px',
              fontSize: 12.5,
              fontWeight: 800,
              cursor: 'pointer',
              border: activeTab === 'out' ? 'none' : '1px solid #ECE8F6',
              background: activeTab === 'out' ? 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)' : '#FFFFFF',
              color: activeTab === 'out' ? '#FFFFFF' : '#374151',
              boxShadow: activeTab === 'out' ? '0 4px 12px rgba(75, 0, 130, 0.25)' : '0 2px 4px rgba(0,0,0,0.02)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              transition: 'all 0.15s ease',
            }}
          >
            <ArrowUpFromLine size={15} />
            <span>Stock Out</span>
          </button>

          {/* Transaction History Pill Button */}
          <button
            onClick={() => setActiveTab(activeTab === 'history' ? 'all' : 'history')}
            style={{
              borderRadius: 22,
              padding: '8px 18px',
              fontSize: 12.5,
              fontWeight: 800,
              cursor: 'pointer',
              border: activeTab === 'history' ? 'none' : '1px solid #ECE8F6',
              background: activeTab === 'history' ? 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)' : '#FFFFFF',
              color: activeTab === 'history' ? '#FFFFFF' : '#374151',
              boxShadow: activeTab === 'history' ? '0 4px 12px rgba(75, 0, 130, 0.25)' : '0 2px 4px rgba(0,0,0,0.02)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              transition: 'all 0.15s ease',
            }}
          >
            <History size={15} />
            <span>Transaction History</span>
          </button>
        </div>

        {/* Date Filter Dropdown matching screenshot */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            backgroundColor: '#FFFFFF',
            border: '1px solid #ECE8F6',
            borderRadius: 20,
            padding: '7px 16px',
            fontSize: 12,
            fontWeight: 700,
            color: '#374151',
            cursor: 'pointer',
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          }}
          onClick={() => message.info('Date Filter: Current Month Selected')}
        >
          <Calendar size={14} color="#7544D6" />
          <span>{timeFilter}</span>
          <span style={{ fontSize: 10, color: '#9CA3AF' }}>▼</span>
        </div>
      </div>

      {/* 4. TABLE 1: RECENT STOCK IN */}
      {(activeTab === 'all' || activeTab === 'in') && (
        <div
          style={{
            borderRadius: 20,
            backgroundColor: '#FFFFFF',
            border: '1px solid #ECE8F6',
            boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
            overflow: 'hidden',
          }}
        >
          {/* Header Banner: Recent Stock In with + New Stock In */}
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
                <ArrowDownToLine size={16} color="#FFFFFF" />
              </div>
              <span style={{ fontSize: 14, fontWeight: 900, letterSpacing: '0.2px' }}>
                Recent Stock In
              </span>
            </div>

            <Button
              onClick={() => setIsStockInModalOpen(true)}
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
              <Plus size={13} /> New Stock In
            </Button>
          </div>

          {/* Table Data */}
          <div style={{ overflowX: 'auto', width: '100%' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#FAF8FD', borderBottom: '1px solid #ECE8F6' }}>
                  <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>GRN No</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Date</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Supplier</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Part Name</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Category</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Quantity</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Unit Price</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Total Value</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082', textAlign: 'center' }}>Status</th>
                  <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {stockInList.map((item, idx) => (
                  <tr
                    key={item.id}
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
                    <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>
                      {item.grnNo}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#4B5563', fontSize: 12.5 }}>
                      {item.date}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>
                      {item.supplier}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#1E1B4B', fontSize: 12.5, fontWeight: 600 }}>
                      {item.partName}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#4B5563', fontSize: 12.5 }}>
                      {item.category}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                      {item.quantity}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>
                      ₹{item.unitPrice.toFixed(2)}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                      ₹{item.totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'center', whiteSpace: 'nowrap' }}>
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
                        {item.status}
                      </span>
                    </td>
                    <td style={{ padding: '14px 18px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                        <button
                          onClick={() => {
                            setSelectedStockIn(item);
                          }}
                          title="View Details"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#6D28D9',
                            cursor: 'pointer',
                            padding: 3,
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => message.success(`Downloading invoice for ${item.grnNo}`)}
                          title="Download GRN Receipt"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#6D28D9',
                            cursor: 'pointer',
                            padding: 3,
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                        >
                          <Download size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. TABLE 2: RECENT STOCK OUT */}
      {(activeTab === 'all' || activeTab === 'out') && (
        <div
          style={{
            borderRadius: 20,
            backgroundColor: '#FFFFFF',
            border: '1px solid #ECE8F6',
            boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
            overflow: 'hidden',
          }}
        >
          {/* Header Banner: Recent Stock Out with + New Stock Out */}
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
                <ArrowUpFromLine size={16} color="#FFFFFF" />
              </div>
              <span style={{ fontSize: 14, fontWeight: 900, letterSpacing: '0.2px' }}>
                Recent Stock Out
              </span>
            </div>

            <Button
              onClick={() => setIsStockOutModalOpen(true)}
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
              <Plus size={13} /> New Stock Out
            </Button>
          </div>

          {/* Table Data */}
          <div style={{ overflowX: 'auto', width: '100%' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#FAF8FD', borderBottom: '1px solid #ECE8F6' }}>
                  <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Issue No</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Date</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Service Request</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Technician</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Part Name</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Quantity</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Unit Price</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Total Value</th>
                  <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082', textAlign: 'center' }}>Status</th>
                  <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {stockOutList.map((item, idx) => (
                  <tr
                    key={item.id}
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
                    <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>
                      {item.issueNo}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#4B5563', fontSize: 12.5 }}>
                      {item.date}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>
                      {item.serviceRequest}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#1E1B4B', fontSize: 12.5, fontWeight: 600 }}>
                      {item.technician}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#4B5563', fontSize: 12.5 }}>
                      {item.partName}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                      {item.quantity}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>
                      ₹{item.unitPrice.toFixed(2)}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                      ₹{item.totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                      <span
                        style={{
                          backgroundColor: '#EFF6FF',
                          color: '#2563EB',
                          padding: '3px 12px',
                          borderRadius: 14,
                          fontSize: 11,
                          fontWeight: 700,
                          display: 'inline-block',
                        }}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td style={{ padding: '14px 18px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                        <button
                          onClick={() => {
                            setSelectedStockOut(item);
                          }}
                          title="View Details"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#6D28D9',
                            cursor: 'pointer',
                            padding: 3,
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => message.success(`Downloading issue voucher for ${item.issueNo}`)}
                          title="Download Dispatch Voucher"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#6D28D9',
                            cursor: 'pointer',
                            padding: 3,
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                        >
                          <Download size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stock In Detail Modal */}
      <Modal
        title={`Stock In Details: ${selectedStockIn?.grnNo}`}
        open={!!selectedStockIn}
        onCancel={() => setSelectedStockIn(null)}
        footer={null}
        width={420}
      >
        {selectedStockIn && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>GRN NUMBER & DATE</span>
              <div style={{ fontSize: 15, fontWeight: 800, color: '#1E1B4B' }}>
                {selectedStockIn.grnNo} ({selectedStockIn.date})
              </div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>SUPPLIER</span>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#374151' }}>{selectedStockIn.supplier}</div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>PART & CATEGORY</span>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#374151' }}>
                {selectedStockIn.partName} ({selectedStockIn.category})
              </div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>QUANTITY & AMOUNT</span>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#16A34A' }}>
                +{selectedStockIn.quantity} Units @ ₹{selectedStockIn.unitPrice} = ₹{selectedStockIn.totalValue.toLocaleString()}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Stock Out Detail Modal */}
      <Modal
        title={`Stock Out Details: ${selectedStockOut?.issueNo}`}
        open={!!selectedStockOut}
        onCancel={() => setSelectedStockOut(null)}
        footer={null}
        width={420}
      >
        {selectedStockOut && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>ISSUE NUMBER & DATE</span>
              <div style={{ fontSize: 15, fontWeight: 800, color: '#1E1B4B' }}>
                {selectedStockOut.issueNo} ({selectedStockOut.date})
              </div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>SERVICE REQUEST & TECHNICIAN</span>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#374151' }}>
                {selectedStockOut.serviceRequest} — {selectedStockOut.technician}
              </div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>PART NAME</span>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#374151' }}>{selectedStockOut.partName}</div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>QUANTITY & TOTAL DISPATCH VALUE</span>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#2563EB' }}>
                {selectedStockOut.quantity} Units @ ₹{selectedStockOut.unitPrice} = ₹{selectedStockOut.totalValue.toLocaleString()}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* New Stock In Modal */}
      <Modal
        title="Record New Stock In (GRN)"
        open={isStockInModalOpen}
        onCancel={() => setIsStockInModalOpen(false)}
        footer={null}
        width={480}
      >
        <Form form={stockInForm} layout="vertical" onFinish={handleAddStockIn} style={{ marginTop: 12 }}>
          <Form.Item name="supplier" label="Supplier" rules={[{ required: true }]}>
            <Input placeholder="e.g. Siemens Industrial" />
          </Form.Item>
          <Form.Item name="partName" label="Part Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Oil Filter" />
          </Form.Item>
          <Form.Item name="category" label="Category" initialValue="Filters">
            <Select
              options={[
                { label: 'Filters', value: 'Filters' },
                { label: 'Brakes', value: 'Brakes' },
                { label: 'Engine', value: 'Engine' },
                { label: 'Electrical', value: 'Electrical' },
              ]}
            />
          </Form.Item>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="quantity" label="Quantity" rules={[{ required: true }]}>
              <Input type="number" placeholder="250" />
            </Form.Item>
            <Form.Item name="unitPrice" label="Unit Price (₹)" rules={[{ required: true }]}>
              <Input type="number" step="0.01" placeholder="150.00" />
            </Form.Item>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsStockInModalOpen(false)}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)', borderColor: '#4B0082' }}
            >
              Save Stock In
            </Button>
          </div>
        </Form>
      </Modal>

      {/* New Stock Out Modal */}
      <Modal
        title="Record New Stock Out (Issue)"
        open={isStockOutModalOpen}
        onCancel={() => setIsStockOutModalOpen(false)}
        footer={null}
        width={480}
      >
        <Form form={stockOutForm} layout="vertical" onFinish={handleAddStockOut} style={{ marginTop: 12 }}>
          <Form.Item name="serviceRequest" label="Service Request No" rules={[{ required: true }]}>
            <Input placeholder="e.g. SR-2026-1456" />
          </Form.Item>
          <Form.Item name="technician" label="Technician Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Ramesh Kumar" />
          </Form.Item>
          <Form.Item name="partName" label="Part Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Brake Pad" />
          </Form.Item>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="quantity" label="Quantity" rules={[{ required: true }]}>
              <Input type="number" placeholder="2" />
            </Form.Item>
            <Form.Item name="unitPrice" label="Unit Price (₹)" rules={[{ required: true }]}>
              <Input type="number" step="0.01" placeholder="800.00" />
            </Form.Item>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsStockOutModalOpen(false)}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)', borderColor: '#4B0082' }}
            >
              Save Stock Out
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default ServiceStockInOutPage;
