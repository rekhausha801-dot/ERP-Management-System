import React, { useEffect, useState } from 'react';
import { sparePartsService } from '../../../services/sparePartsService';
import {
  Button,
  message,
  Modal,
  Select,
} from 'antd';
import {
  History,
  Box,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  BarChart2,
  PieChart,
  Calendar,
  Filter,
  Search,
  Download,
  Eye,
} from 'lucide-react';

interface StockHistoryRecord {
  id: string;
  no: number;
  date: string;
  transactionId: string;
  type: 'Stock In' | 'Stock Out' | 'Adjustment';
  partCode: string;
  partName: string;
  quantity: number;
  unitPrice: string;
  totalAmount: string;
  remarks: string;
  badge: 'In' | 'Out' | 'Adj';
}

const INITIAL_HISTORY: StockHistoryRecord[] = [
  {
    id: '1',
    no: 1,
    date: '24-11-2026',
    transactionId: 'SI-2026-1048',
    type: 'Stock In',
    partCode: 'SP-001',
    partName: 'Oil Filter',
    quantity: 50,
    unitPrice: '₹150.00',
    totalAmount: '₹7,500.00',
    remarks: 'Purchase Order',
    badge: 'In',
  },
  {
    id: '2',
    no: 2,
    date: '23-11-2026',
    transactionId: 'SO-2026-0789',
    type: 'Stock Out',
    partCode: 'SP-002',
    partName: 'Brake Pad',
    quantity: 10,
    unitPrice: '₹200.00',
    totalAmount: '₹2,000.00',
    remarks: 'Service Request',
    badge: 'Out',
  },
  {
    id: '3',
    no: 3,
    date: '20-11-2026',
    transactionId: 'SA-2026-0047',
    type: 'Adjustment',
    partCode: 'SP-005',
    partName: 'Air Filter',
    quantity: 5,
    unitPrice: '₹120.00',
    totalAmount: '₹600.00',
    remarks: 'Stock Count',
    badge: 'Adj',
  },
  {
    id: '4',
    no: 4,
    date: '18-11-2026',
    transactionId: 'SI-2026-1047',
    type: 'Stock In',
    partCode: 'SP-008',
    partName: 'Spark Plug',
    quantity: 100,
    unitPrice: '₹80.00',
    totalAmount: '₹8,000.00',
    remarks: 'Supplier',
    badge: 'In',
  },
  {
    id: '5',
    no: 5,
    date: '17-11-2026',
    transactionId: 'SO-2026-0788',
    type: 'Stock Out',
    partCode: 'SP-010',
    partName: 'Battery',
    quantity: 15,
    unitPrice: '₹1,000.00',
    totalAmount: '₹15,000.00',
    remarks: 'Service Work',
    badge: 'Out',
  },
];

export const ServiceStockHistoryPage: React.FC = () => {
  const [historyList, setHistoryList] = useState<StockHistoryRecord[]>([]);

  useEffect(() => {
    Promise.all([
      sparePartsService.getStockInList(),
      sparePartsService.getStockOutList(),
      sparePartsService.getAdjustments(),
    ]).then(([inRows, outRows, adjRows]) => {
      const combined: any[] = [
        ...(Array.isArray(inRows) ? inRows : []).map((r: any) => ({
          id: r.id,
          date: r.date ? String(r.date).split('T')[0] : '-',
          transactionId: r.grnNo,
          type: 'Stock In' as const,
          partCode: r.partId || '-',
          partName: r.partName,
          category: r.category || 'Spare Parts',
          quantity: Number(r.quantity) || 0,
          unitPrice: Number(r.unitPrice) || 0,
          totalAmount: Number(r.totalValue) || 0,
          remarks: r.notes || `Supplier: ${r.supplier}`,
          status: r.status || 'Completed',
        })),
        ...(Array.isArray(outRows) ? outRows : []).map((r: any) => ({
          id: r.id,
          date: r.date ? String(r.date).split('T')[0] : '-',
          transactionId: r.issueNo,
          type: 'Stock Out' as const,
          partCode: r.partId || '-',
          partName: r.partName,
          category: 'Spare Parts',
          quantity: Number(r.quantity) || 0,
          unitPrice: Number(r.unitPrice) || 0,
          totalAmount: Number(r.totalValue) || 0,
          remarks: r.notes || `Technician: ${r.technician}`,
          status: r.status || 'Completed',
        })),
        ...(Array.isArray(adjRows) ? adjRows : []).map((r: any) => ({
          id: r.id,
          date: r.adjustmentDate ? String(r.adjustmentDate).split('T')[0] : '-',
          transactionId: r.adjustmentId,
          type: 'Stock Adjustment' as any,
          partCode: r.partId || '-',
          partName: r.partName,
          category: 'Spare Parts',
          quantity: Number(r.adjustmentQty) || 0,
          unitPrice: 0,
          totalAmount: 0,
          remarks: r.reason || r.remarks || '-',
          status: 'Completed',
        })),
      ].sort((a, b) => b.date.localeCompare(a.date));
      setHistoryList(combined as any);
    }).catch(() => {});
  }, []);
  const [searchText, setSearchText] = useState('');
  const [dateRange, setDateRange] = useState('Last 3 Months');
  const [transactionType, setTransactionType] = useState('All Types');
  const [partCategory, setPartCategory] = useState('All Categories');
  const [selectedItem, setSelectedItem] = useState<StockHistoryRecord | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [showStockIn, setShowStockIn] = useState(true);
  const [showStockOut, setShowStockOut] = useState(true);
  const [hoveredPoint, setHoveredPoint] = useState<{ month: string; inVal: number; outVal: number } | null>(null);
  const [activeDonutFilter, setActiveDonutFilter] = useState<'all' | 'in' | 'out'>('all');

  // Filter logic
  const filteredList = historyList.filter((item) => {
    const matchesSearch =
      item.partName.toLowerCase().includes(searchText.toLowerCase()) ||
      item.partCode.toLowerCase().includes(searchText.toLowerCase()) ||
      item.transactionId.toLowerCase().includes(searchText.toLowerCase());
    const matchesType =
      transactionType === 'All Types' ||
      item.type.toLowerCase().includes(transactionType.toLowerCase());
    const matchesDonut =
      activeDonutFilter === 'all'
        ? true
        : activeDonutFilter === 'in'
        ? item.type === 'Stock In'
        : item.type === 'Stock Out';
    return matchesSearch && matchesType && matchesDonut;
  });

  const renderBadge = (badge: StockHistoryRecord['badge']) => {
    switch (badge) {
      case 'In':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '3px 12px',
              borderRadius: 14,
              fontSize: 11.5,
              fontWeight: 700,
              backgroundColor: '#DCFCE7',
              color: '#15803D',
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#16A34A' }} />
            In
          </span>
        );
      case 'Out':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '3px 12px',
              borderRadius: 14,
              fontSize: 11.5,
              fontWeight: 700,
              backgroundColor: '#FEE2E2',
              color: '#DC2626',
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#EF4444' }} />
            Out
          </span>
        );
      case 'Adj':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '3px 12px',
              borderRadius: 14,
              fontSize: 11.5,
              fontWeight: 700,
              backgroundColor: '#EDE9FE',
              color: '#6D28D9',
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#7C3AED' }} />
            Adj
          </span>
        );
      default:
        return null;
    }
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
            <History size={28} />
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
              Stock History
            </h1>
            <p
              style={{
                fontSize: 13,
                color: '#6B7280',
                margin: '4px 0 0 0',
                fontWeight: 600,
              }}
            >
              View complete inventory transaction history for spare parts and materials.
            </p>
          </div>
        </div>
      </div>

      {/* 2. TOP 4 KPI CARDS */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
          width: '100%',
        }}
      >
        {/* Card 1: Total Transactions */}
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
              <Box size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Total Transactions</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                {historyList.length}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ +12% vs last month</div>
            {/* Purple mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#E9D5FF', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#C084FC', borderRadius: 1 }} />
              <span style={{ width: 3, height: 13, backgroundColor: '#A855F7', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#7544D6', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 2: Total Stock In */}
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
              <ArrowUpRight size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Total Stock In</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                ₹{historyList.filter((h) => h.type === 'Stock In').reduce((s, h) => s + Number(h.totalAmount || 0), 0).toLocaleString('en-IN')}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ +18% vs last month</div>
            {/* Blue mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#BFDBFE', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#93C5FD', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#60A5FA', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#2563EB', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 3: Total Stock Out */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FFF7ED 0%, #FFFFFF 100%)',
            borderRadius: 20,
            padding: '16px 18px',
            border: '1px solid #FFEDD5',
            boxShadow: '0 2px 8px rgba(234, 88, 12, 0.04)',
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
                backgroundColor: '#F97316',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
              }}
            >
              <ArrowDownRight size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Total Stock Out</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                ₹{historyList.filter((h) => h.type === 'Stock Out').reduce((s, h) => s + Number(h.totalAmount || 0), 0).toLocaleString('en-IN')}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ +10% vs last month</div>
            {/* Orange mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#FED7AA', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#FDBA74', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#FB923C', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#F97316', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 4: Current Stock Value */}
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
              <TrendingUp size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Current Stock Value</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                ₹{(historyList.filter((h) => h.type === 'Stock In').reduce((s, h) => s + Number(h.totalAmount || 0), 0) - historyList.filter((h) => h.type === 'Stock Out').reduce((s, h) => s + Number(h.totalAmount || 0), 0)).toLocaleString('en-IN')}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ +6% vs last month</div>
            {/* Green mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#BBF7D0', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#86EFAC', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#4ADE80', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#22C55E', borderRadius: 1 }} />
            </div>
          </div>
        </div>
      </div>

      {/* 3. FILTER CONTROLS BAR matching reference */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          backgroundColor: '#FFFFFF',
          borderRadius: 16,
          padding: '10px 16px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(84, 33, 168, 0.03)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {/* Date Range Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Calendar size={15} color="#7544D6" />
            <span style={{ fontSize: 11.5, fontWeight: 700, color: '#4B5563' }}>Date Range</span>
            <Select
              value={dateRange}
              onChange={setDateRange}
              style={{ width: 140, height: 32 }}
              options={[
                { label: 'Last 3 Months', value: 'Last 3 Months' },
                { label: 'This Month', value: 'This Month' },
                { label: 'This Year', value: 'This Year' },
              ]}
            />
          </div>

          {/* Transaction Type */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Box size={15} color="#7544D6" />
            <span style={{ fontSize: 11.5, fontWeight: 700, color: '#4B5563' }}>Transaction Type</span>
            <Select
              value={transactionType}
              onChange={setTransactionType}
              style={{ width: 130, height: 32 }}
              options={[
                { label: 'All Types', value: 'All Types' },
                { label: 'Stock In', value: 'Stock In' },
                { label: 'Stock Out', value: 'Stock Out' },
                { label: 'Adjustment', value: 'Adjustment' },
              ]}
            />
          </div>

          {/* Part Category */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Box size={15} color="#7544D6" />
            <span style={{ fontSize: 11.5, fontWeight: 700, color: '#4B5563' }}>Part Category</span>
            <Select
              value={partCategory}
              onChange={setPartCategory}
              style={{ width: 140, height: 32 }}
              options={[
                { label: 'All Categories', value: 'All Categories' },
                { label: 'Filters', value: 'Filters' },
                { label: 'Brakes', value: 'Brakes' },
                { label: 'Engine', value: 'Engine' },
                { label: 'Electrical', value: 'Electrical' },
              ]}
            />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Search Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              backgroundColor: '#F9FAFB',
              border: '1px solid #E5E7EB',
              borderRadius: 12,
              padding: '6px 12px',
              height: 32,
              minWidth: 220,
            }}
          >
            <Search size={14} color="#9CA3AF" />
            <input
              type="text"
              placeholder="Search part name or code..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                fontSize: 11.5,
                color: '#374151',
                width: '100%',
                backgroundColor: 'transparent',
              }}
            />
          </div>

          {/* Filter Button */}
          <Button
            type="primary"
            style={{
              height: 32,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
              borderColor: '#4B0082',
              fontWeight: 800,
              fontSize: 11.5,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Filter size={13} />
            <span>Filter</span>
          </Button>
        </div>
      </div>

      {/* 4. CHARTS SECTION: Stock Movement Trend (Left) + Transaction Summary Donut (Right) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.8fr 1fr',
          gap: 16,
          width: '100%',
        }}
      >
        {/* Left: Stock Movement Trend (Multi-line Chart) */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 20,
            padding: '18px 22px',
            border: '1px solid #ECE8F6',
            boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 900, color: '#1E1B4B', fontSize: 14 }}>
                <BarChart2 size={18} color="#7544D6" />
                <span>Stock Movement Trend</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 11, fontWeight: 700 }}>
                <div
                  onClick={() => setShowStockIn(!showStockIn)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    cursor: 'pointer',
                    userSelect: 'none',
                    padding: '3px 8px',
                    borderRadius: 8,
                    backgroundColor: showStockIn ? '#F3EEFE' : 'transparent',
                    opacity: showStockIn ? 1 : 0.4,
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#7544D6' }} />
                  <span style={{ color: '#4B5563' }}>Stock In</span>
                </div>
                <div
                  onClick={() => setShowStockOut(!showStockOut)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    cursor: 'pointer',
                    userSelect: 'none',
                    padding: '3px 8px',
                    borderRadius: 8,
                    backgroundColor: showStockOut ? '#FFF7ED' : 'transparent',
                    opacity: showStockOut ? 1 : 0.4,
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#F97316' }} />
                  <span style={{ color: '#4B5563' }}>Stock Out</span>
                </div>
              </div>
            </div>

            {/* SVG Trend Chart */}
            <div style={{ position: 'relative', width: '100%', marginTop: 8 }}>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  height: 100,
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  fontSize: 9.5,
                  color: '#9CA3AF',
                  fontWeight: 700,
                }}
              >
                <span>150</span>
                <span>100</span>
                <span>50</span>
                <span>0</span>
              </div>

              <div style={{ marginLeft: 32 }}>
                <svg viewBox="0 0 460 100" style={{ width: '100%', height: 100, overflow: 'visible' }}>
                  <defs>
                    <linearGradient id="stockInGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7544D6" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#7544D6" stopOpacity="0.01" />
                    </linearGradient>
                    <linearGradient id="stockOutGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F97316" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#F97316" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Guide Lines */}
                  <line x1="0" y1="5" x2="460" y2="5" stroke="#F3F4F6" strokeDasharray="3 3" />
                  <line x1="0" y1="36" x2="460" y2="36" stroke="#F3F4F6" strokeDasharray="3 3" />
                  <line x1="0" y1="68" x2="460" y2="68" stroke="#F3F4F6" strokeDasharray="3 3" />
                  <line x1="0" y1="98" x2="460" y2="98" stroke="#F3F4F6" strokeDasharray="3 3" />

                  {/* Stock Out Fill & Line (Orange) */}
                  {showStockOut && (
                    <g>
                      <path
                        d="M 10 70 L 230 40 L 450 65 L 450 98 L 10 98 Z"
                        fill="url(#stockOutGrad)"
                      />
                      <path
                        d="M 10 70 L 230 40 L 450 65"
                        fill="none"
                        stroke="#F97316"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="10"
                        cy="70"
                        r={hoveredPoint?.month === 'Sep 2026' ? 6 : 4}
                        fill="#F97316"
                        style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                        onMouseEnter={() => setHoveredPoint({ month: 'Sep 2026', inVal: 85, outVal: 40 })}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                      <circle
                        cx="230"
                        cy="40"
                        r={hoveredPoint?.month === 'Oct 2026' ? 6 : 4}
                        fill="#F97316"
                        style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                        onMouseEnter={() => setHoveredPoint({ month: 'Oct 2026', inVal: 125, outVal: 90 })}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                      <circle
                        cx="450"
                        cy="65"
                        r={hoveredPoint?.month === 'Nov 2026' ? 6 : 4}
                        fill="#F97316"
                        style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                        onMouseEnter={() => setHoveredPoint({ month: 'Nov 2026', inVal: 90, outVal: 50 })}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                    </g>
                  )}

                  {/* Stock In Fill & Line (Purple) */}
                  {showStockIn && (
                    <g>
                      <path
                        d="M 10 45 L 230 20 L 450 42 L 450 98 L 10 98 Z"
                        fill="url(#stockInGrad)"
                      />
                      <path
                        d="M 10 45 L 230 20 L 450 42"
                        fill="none"
                        stroke="#7544D6"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="10"
                        cy="45"
                        r={hoveredPoint?.month === 'Sep 2026' ? 6 : 4}
                        fill="#7544D6"
                        style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                        onMouseEnter={() => setHoveredPoint({ month: 'Sep 2026', inVal: 85, outVal: 40 })}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                      <circle
                        cx="230"
                        cy="20"
                        r={hoveredPoint?.month === 'Oct 2026' ? 6 : 4}
                        fill="#7544D6"
                        style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                        onMouseEnter={() => setHoveredPoint({ month: 'Oct 2026', inVal: 125, outVal: 90 })}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                      <circle
                        cx="450"
                        cy="42"
                        r={hoveredPoint?.month === 'Nov 2026' ? 6 : 4}
                        fill="#7544D6"
                        style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                        onMouseEnter={() => setHoveredPoint({ month: 'Nov 2026', inVal: 90, outVal: 50 })}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                    </g>
                  )}
                </svg>

                {/* Floating interactive tooltip */}
                {hoveredPoint && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -10,
                      left: hoveredPoint.month === 'Sep 2026' ? 30 : hoveredPoint.month === 'Oct 2026' ? 200 : 360,
                      backgroundColor: '#1E1B4B',
                      color: '#FFFFFF',
                      padding: '4px 10px',
                      borderRadius: 8,
                      fontSize: 11,
                      fontWeight: 700,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                      pointerEvents: 'none',
                      zIndex: 10,
                    }}
                  >
                    <div>{hoveredPoint.month}</div>
                    <div style={{ color: '#C084FC' }}>In: {hoveredPoint.inVal} units</div>
                    <div style={{ color: '#FB923C' }}>Out: {hoveredPoint.outVal} units</div>
                  </div>
                )}

                {/* Month labels */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 10.5,
                    color: '#6B7280',
                    fontWeight: 700,
                    marginTop: 6,
                  }}
                >
                  <span
                    onClick={() => message.info('Filtered by Sep 2026')}
                    style={{ cursor: 'pointer' }}
                  >
                    Sep 2026
                  </span>
                  <span
                    onClick={() => message.info('Filtered by Oct 2026')}
                    style={{ cursor: 'pointer' }}
                  >
                    Oct 2026
                  </span>
                  <span
                    onClick={() => message.info('Filtered by Nov 2026')}
                    style={{ cursor: 'pointer' }}
                  >
                    Nov 2026
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Transaction Summary Donut Chart */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 20,
            padding: '18px 22px',
            border: '1px solid #ECE8F6',
            boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 900, color: '#1E1B4B', fontSize: 14 }}>
                <PieChart size={18} color="#7544D6" />
                <span>Transaction Summary</span>
              </div>
              {activeDonutFilter !== 'all' && (
                <button
                  onClick={() => setActiveDonutFilter('all')}
                  style={{
                    border: 'none',
                    background: 'none',
                    color: '#7544D6',
                    fontSize: 10.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  Reset Filter
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '10px 0' }}>
              {/* Donut Chart with click interaction */}
              <div
                style={{ position: 'relative', width: 110, height: 110, cursor: 'pointer' }}
                onClick={() => setActiveDonutFilter(activeDonutFilter === 'in' ? 'out' : activeDonutFilter === 'out' ? 'all' : 'in')}
                title="Click to toggle filter"
              >
                <svg width="110" height="110" viewBox="0 0 110 110" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="55" cy="55" r="42" fill="none" stroke="#F3F0FB" strokeWidth="15" />
                  {/* Stock In 54% Purple */}
                  <circle
                    cx="55"
                    cy="55"
                    r="42"
                    fill="none"
                    stroke="#7544D6"
                    strokeWidth={activeDonutFilter === 'in' ? 18 : 15}
                    strokeDasharray="142 264"
                    strokeDashoffset="0"
                    opacity={activeDonutFilter === 'out' ? 0.3 : 1}
                  />
                  {/* Stock Out 46% Orange */}
                  <circle
                    cx="55"
                    cy="55"
                    r="42"
                    fill="none"
                    stroke="#F97316"
                    strokeWidth={activeDonutFilter === 'out' ? 18 : 15}
                    strokeDasharray="122 264"
                    strokeDashoffset="-142"
                    opacity={activeDonutFilter === 'in' ? 0.3 : 1}
                  />
                </svg>
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <span style={{ fontSize: 18, fontWeight: 900, color: '#1E1B4B', lineHeight: 1 }}>245</span>
                  <span style={{ fontSize: 9, color: '#6B7280', fontWeight: 700, marginTop: 2 }}>
                    {activeDonutFilter === 'all' ? 'Total' : activeDonutFilter.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Legend with click to filter table */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div
                  onClick={() => setActiveDonutFilter(activeDonutFilter === 'in' ? 'all' : 'in')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    cursor: 'pointer',
                    padding: '4px 8px',
                    borderRadius: 8,
                    backgroundColor: activeDonutFilter === 'in' ? '#F3EEFE' : 'transparent',
                    border: activeDonutFilter === 'in' ? '1px solid #DDD6FE' : '1px solid transparent',
                    transition: 'all 0.2s',
                  }}
                >
                  <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#7544D6' }} />
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: '#1E1B4B' }}>Stock In</div>
                    <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>132 (54%)</div>
                  </div>
                </div>

                <div
                  onClick={() => setActiveDonutFilter(activeDonutFilter === 'out' ? 'all' : 'out')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    cursor: 'pointer',
                    padding: '4px 8px',
                    borderRadius: 8,
                    backgroundColor: activeDonutFilter === 'out' ? '#FFF7ED' : 'transparent',
                    border: activeDonutFilter === 'out' ? '1px solid #FFEDD5' : '1px solid transparent',
                    transition: 'all 0.2s',
                  }}
                >
                  <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#F97316' }} />
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: '#1E1B4B' }}>Stock Out</div>
                    <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>113 (46%)</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. STOCK HISTORY DETAILS TABLE CARD */}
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
        {/* Header Bar */}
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
            <History size={18} color="#FFFFFF" />
            <span style={{ fontSize: 14.5, fontWeight: 900, letterSpacing: '0.2px' }}>
              Stock History Details
            </span>
          </div>

          <Button
            onClick={() => message.success('Exporting Stock History report...')}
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
            <Download size={14} />
            <span>Export Report</span>
          </Button>
        </div>

        {/* Table Container */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#FAF8FD', borderBottom: '1px solid #ECE8F6' }}>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>#</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Date</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Transaction ID</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Type</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Part Code</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Part Name</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Quantity</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Unit Price</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Total Amount</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Remarks</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Status</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredList.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#6B7280', fontSize: 12 }}>
                    {item.no}
                  </td>
                  <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12, fontWeight: 600 }}>
                    {item.date}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>
                    {item.transactionId}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#374151', fontSize: 12 }}>
                    {item.type}
                  </td>
                  <td style={{ padding: '14px 18px', color: '#6B7280', fontSize: 12, fontWeight: 600 }}>
                    {item.partCode}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>
                    {item.partName}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>
                    {item.quantity}
                  </td>
                  <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12, fontWeight: 600 }}>
                    {item.unitPrice}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>
                    {item.totalAmount}
                  </td>
                  <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12, fontWeight: 600 }}>
                    {item.remarks}
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    {renderBadge(item.badge)}
                  </td>
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <button
                      onClick={() => {
                        setSelectedItem(item);
                        setIsViewModalOpen(true);
                      }}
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
          <span>Showing 1 to {filteredList.length} of 245 transactions</span>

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
            <span style={{ color: '#9CA3AF', fontSize: 11 }}>...</span>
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
              50
            </button>
            <span style={{ color: '#6B7280', cursor: 'pointer', fontSize: 11 }}>›</span>
            <span style={{ color: '#6B7280', cursor: 'pointer', fontSize: 11 }}>»</span>
          </div>
        </div>
      </div>

      {/* VIEW TRANSACTION MODAL */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 900, color: '#1E1B4B' }}>
            <History size={18} color="#7544D6" />
            <span>Transaction Details: {selectedItem?.transactionId}</span>
          </div>
        }
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsViewModalOpen(false)}>
            Close
          </Button>,
        ]}
      >
        {selectedItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, margin: '12px 0' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ padding: 12, backgroundColor: '#F9FAFB', borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 700 }}>Transaction ID</div>
                <div style={{ fontWeight: 800, color: '#1F2937', marginTop: 4 }}>{selectedItem.transactionId}</div>
              </div>
              <div style={{ padding: 12, backgroundColor: '#F9FAFB', borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 700 }}>Transaction Date</div>
                <div style={{ fontWeight: 700, color: '#374151', marginTop: 4 }}>{selectedItem.date}</div>
              </div>
              <div style={{ padding: 12, backgroundColor: '#F9FAFB', borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 700 }}>Part Code & Name</div>
                <div style={{ fontWeight: 800, color: '#111827', marginTop: 4 }}>
                  {selectedItem.partCode} - {selectedItem.partName}
                </div>
              </div>
              <div style={{ padding: 12, backgroundColor: '#F9FAFB', borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 700 }}>Quantity & Amount</div>
                <div style={{ fontWeight: 800, color: '#111827', marginTop: 4 }}>
                  {selectedItem.quantity} units ({selectedItem.totalAmount})
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ServiceStockHistoryPage;
