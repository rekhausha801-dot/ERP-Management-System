import React, { useEffect, useState } from 'react';
import { sparePartsService } from '../../../services/sparePartsService';
import {
  Button,
  message,
  Modal,
  Select,
} from 'antd';
import {
  Wrench,
  Boxes,
  IndianRupee,
  PieChart as PieIcon,
  Calendar,
  User,
  Settings,
  Filter,
  Download,
  Eye,
  TrendingUp,
  Layers,
  Car,
} from 'lucide-react';

interface PartUsageRecord {
  id: string;
  no: number;
  serviceRequestId: string;
  customerName: string;
  technicianName: string;
  partName: string;
  quantity: number;
  unitPrice: string;
  totalAmount: string;
  date: string;
}

const INITIAL_RECORDS: PartUsageRecord[] = [
  {
    id: '1',
    no: 1,
    serviceRequestId: 'SR-2026-0145',
    customerName: 'Kumar',
    technicianName: 'Ramesh',
    partName: 'Oil Filter',
    quantity: 2,
    unitPrice: '₹150.00',
    totalAmount: '₹300.00',
    date: '24-11-2026',
  },
  {
    id: '2',
    no: 2,
    serviceRequestId: 'SR-2026-0144',
    customerName: 'Priya',
    technicianName: 'Suresh',
    partName: 'Brake Pad',
    quantity: 1,
    unitPrice: '₹200.00',
    totalAmount: '₹200.00',
    date: '23-11-2026',
  },
  {
    id: '3',
    no: 3,
    serviceRequestId: 'SR-2026-0143',
    customerName: 'Rajesh',
    technicianName: 'Karthik',
    partName: 'Air Filter',
    quantity: 3,
    unitPrice: '₹120.00',
    totalAmount: '₹360.00',
    date: '22-11-2026',
  },
  {
    id: '4',
    no: 4,
    serviceRequestId: 'SR-2026-0142',
    customerName: 'Meena',
    technicianName: 'Dinesh',
    partName: 'Spark Plug',
    quantity: 2,
    unitPrice: '₹80.00',
    totalAmount: '₹160.00',
    date: '21-11-2026',
  },
  {
    id: '5',
    no: 5,
    serviceRequestId: 'SR-2026-0141',
    customerName: 'Suresh',
    technicianName: 'Vijay',
    partName: 'Battery',
    quantity: 1,
    unitPrice: '₹1,000.00',
    totalAmount: '₹1,000.00',
    date: '20-11-2026',
  },
];

export const ServiceWisePartsUsagePage: React.FC = () => {
  const [records, setRecords] = useState<PartUsageRecord[]>([]);

  useEffect(() => {
    sparePartsService.getServicePartsUsage().then((rows) => {
      if (Array.isArray(rows)) {
        setRecords(
          rows.map((u: any, idx: number) => ({
            id: u.id,
            no: idx + 1,
            serviceReqId: u.serviceOrderId || u.workOrderId || u.usageId || '-',
            customerName: u.customerName || '-',
            technicianName: u.technicianName || '-',
            partName: u.partName || '-',
            category: 'Spare Parts',
            qty: Number(u.quantityUsed) || 0,
            unitPrice: Number(u.unitPrice) || 0,
            totalAmount: Number(u.totalAmount) || 0,
            date: u.usageDate ? String(u.usageDate).split('T')[0] : '-',
          })) as any
        );
      }
    }).catch(() => {});
  }, []);
  const [dateRange, setDateRange] = useState('Last 3 Months');
  const [serviceRequestFilter, setServiceRequestFilter] = useState('All');
  const [technicianFilter, setTechnicianFilter] = useState('All');
  const [partCategoryFilter, setPartCategoryFilter] = useState('All');
  const [activeTab, setActiveTab] = useState<'Quantity' | 'Cost'>('Quantity');
  const [showPartsUsed, setShowPartsUsed] = useState(true);
  const [showPartsCost, setShowPartsCost] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<PartUsageRecord | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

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
            <Car size={28} />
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
              Service-wise Parts Usage
            </h1>
            <p
              style={{
                fontSize: 13,
                color: '#6B7280',
                margin: '4px 0 0 0',
                fontWeight: 600,
              }}
            >
              Monitor spare parts consumption for each service request.
            </p>
          </div>
        </div>
      </div>

      {/* 2. TOP 4 KPI METRICS CARDS */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
          width: '100%',
        }}
      >
        {/* Card 1: Total Service Requests */}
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
              <Boxes size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Total Service Requests</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                {records.length}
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

        {/* Card 2: Total Parts Used */}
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
              <Wrench size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Total Parts Used</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                {records.reduce((s, r: any) => s + Number(r.qty || 0), 0)}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ +8% vs last month</div>
            {/* Blue mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#BFDBFE', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#93C5FD', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#60A5FA', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#2563EB', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 3: Total Parts Cost */}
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
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Total Parts Cost</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                ₹{records.reduce((s, r) => s + Number(r.totalAmount || 0), 0).toLocaleString('en-IN')}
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

        {/* Card 4: Avg Parts per Service */}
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
              <PieIcon size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Avg Parts per Service</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                {records.length > 0 ? (records.reduce((s, r: any) => s + Number(r.qty || 0), 0) / records.length).toFixed(1) : '0.0'}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ +6% vs last month</div>
            {/* Orange mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#FDE68A', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#FCD34D', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#FBBF24', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#F59E0B', borderRadius: 1 }} />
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          {/* Date Range Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Calendar size={15} color="#7544D6" />
            <span style={{ fontSize: 12, fontWeight: 700, color: '#4B5563' }}>Date Range:</span>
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

          {/* Service Request Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Car size={15} color="#7544D6" />
            <span style={{ fontSize: 12, fontWeight: 700, color: '#4B5563' }}>Service Request:</span>
            <Select
              value={serviceRequestFilter}
              onChange={setServiceRequestFilter}
              style={{ width: 90, height: 32 }}
              options={[
                { label: 'All', value: 'All' },
                { label: 'SR-0145', value: 'SR-0145' },
                { label: 'SR-0144', value: 'SR-0144' },
              ]}
            />
          </div>

          {/* Technician Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <User size={15} color="#7544D6" />
            <span style={{ fontSize: 12, fontWeight: 700, color: '#4B5563' }}>Technician:</span>
            <Select
              value={technicianFilter}
              onChange={setTechnicianFilter}
              style={{ width: 90, height: 32 }}
              options={[
                { label: 'All', value: 'All' },
                { label: 'Ramesh', value: 'Ramesh' },
                { label: 'Suresh', value: 'Suresh' },
                { label: 'Karthik', value: 'Karthik' },
              ]}
            />
          </div>

          {/* Part Category Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Settings size={15} color="#7544D6" />
            <span style={{ fontSize: 12, fontWeight: 700, color: '#4B5563' }}>Part Category:</span>
            <Select
              value={partCategoryFilter}
              onChange={setPartCategoryFilter}
              style={{ width: 90, height: 32 }}
              options={[
                { label: 'All', value: 'All' },
                { label: 'Filters', value: 'Filters' },
                { label: 'Brakes', value: 'Brakes' },
                { label: 'Engine', value: 'Engine' },
              ]}
            />
          </div>
        </div>

        {/* Filter Action Button */}
        <Button
          type="primary"
          style={{
            height: 32,
            borderRadius: 12,
            background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
            borderColor: '#4B0082',
            fontWeight: 800,
            fontSize: 12,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Filter size={13} />
          <span>Filter</span>
        </Button>
      </div>

      {/* 4. CHARTS SECTION: Parts Usage Trend (Left) + Top Parts Usage Donut (Right) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.8fr 1fr',
          gap: 16,
          width: '100%',
        }}
      >
        {/* Left: Parts Usage Trend */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 20,
            overflow: 'hidden',
            border: '1px solid #ECE8F6',
            boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Header Bar */}
          <div
            style={{
              background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
              padding: '12px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: '#FFFFFF',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Layers size={16} />
              <span style={{ fontSize: 13.5, fontWeight: 900 }}>Parts Usage Trend</span>
            </div>

            {/* Quantity / Cost pill switcher */}
            <div
              style={{
                display: 'inline-flex',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                borderRadius: 14,
                padding: 2,
              }}
            >
              <button
                onClick={() => {
                  setActiveTab('Quantity');
                  setShowPartsUsed(true);
                  setShowPartsCost(false);
                }}
                style={{
                  border: 'none',
                  backgroundColor: activeTab === 'Quantity' ? '#7544D6' : 'transparent',
                  color: '#FFFFFF',
                  borderRadius: 12,
                  padding: '4px 14px',
                  fontSize: 11,
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  transition: 'all 0.2s ease',
                  boxShadow: activeTab === 'Quantity' ? '0 2px 6px rgba(0,0,0,0.15)' : 'none',
                }}
              >
                <span>⚙ Quantity</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('Cost');
                  setShowPartsCost(true);
                  setShowPartsUsed(false);
                }}
                style={{
                  border: 'none',
                  backgroundColor: activeTab === 'Cost' ? '#7544D6' : 'transparent',
                  color: '#FFFFFF',
                  borderRadius: 12,
                  padding: '4px 14px',
                  fontSize: 11,
                  fontWeight: 800,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: activeTab === 'Cost' ? '0 2px 6px rgba(0,0,0,0.15)' : 'none',
                }}
              >
                Cost
              </button>
            </div>
          </div>

          <div style={{ padding: '16px 20px' }}>
            {/* Legend row with interactive toggles */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, marginBottom: 12 }}>
              <div
                onClick={() => setShowPartsUsed(!showPartsUsed)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  opacity: showPartsUsed ? 1 : 0.4,
                  userSelect: 'none',
                  padding: '2px 8px',
                  borderRadius: 6,
                  backgroundColor: showPartsUsed ? '#F3EEFE' : 'transparent',
                }}
              >
                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#7544D6' }} />
                <span style={{ color: '#4B5563' }}>Parts Used</span>
              </div>
              <div
                onClick={() => setShowPartsCost(!showPartsCost)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  opacity: showPartsCost ? 1 : 0.4,
                  userSelect: 'none',
                  padding: '2px 8px',
                  borderRadius: 6,
                  backgroundColor: showPartsCost ? '#FEF3C7' : 'transparent',
                }}
              >
                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
                <span style={{ color: '#4B5563' }}>Parts Cost (₹)</span>
              </div>
            </div>

            {/* SVG Trend Chart */}
            <div style={{ position: 'relative', width: '100%', marginTop: 12 }}>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  height: 120,
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  fontSize: 10,
                  color: '#9CA3AF',
                  fontWeight: 700,
                }}
              >
                <span>{activeTab === 'Cost' ? '₹2L' : '150'}</span>
                <span>{activeTab === 'Cost' ? '₹1.5L' : '100'}</span>
                <span>{activeTab === 'Cost' ? '₹75K' : '50'}</span>
                <span>0</span>
              </div>

              <div style={{ marginLeft: 38 }}>
                <svg viewBox="0 0 500 120" style={{ width: '100%', height: 120, overflow: 'visible' }}>
                  {/* Horizontal Guide Lines */}
                  <line x1="0" y1="10" x2="500" y2="10" stroke="#F3F4F6" strokeDasharray="3 3" />
                  <line x1="0" y1="45" x2="500" y2="45" stroke="#F3F4F6" strokeDasharray="3 3" />
                  <line x1="0" y1="80" x2="500" y2="80" stroke="#F3F4F6" strokeDasharray="3 3" />
                  <line x1="0" y1="115" x2="500" y2="115" stroke="#F3F4F6" strokeDasharray="3 3" />

                  {/* Yellow/Orange Cost Line: 72k -> 98k -> 1.48L */}
                  {showPartsCost && (
                    <g>
                      <path
                        d="M 50 82 L 250 62 L 450 35"
                        fill="none"
                        stroke="#F59E0B"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <circle cx="50" cy="82" r="4.5" fill="#F59E0B" />
                      <circle cx="250" cy="62" r="4.5" fill="#F59E0B" />
                      <circle cx="450" cy="35" r="4.5" fill="#F59E0B" />

                      {/* Cost Badges */}
                      <g transform="translate(50, 102)">
                        <rect x="-18" y="-11" width="36" height="18" rx="4" fill="#FEF3C7" />
                        <text x="0" y="2" textAnchor="middle" fill="#B45309" fontSize="9.5" fontWeight="900">₹72K</text>
                      </g>
                      <g transform="translate(250, 82)">
                        <rect x="-18" y="-11" width="36" height="18" rx="4" fill="#FEF3C7" />
                        <text x="0" y="2" textAnchor="middle" fill="#B45309" fontSize="9.5" fontWeight="900">₹98K</text>
                      </g>
                      <g transform="translate(450, 56)">
                        <rect x="-20" y="-11" width="40" height="18" rx="4" fill="#FEF3C7" />
                        <text x="0" y="2" textAnchor="middle" fill="#B45309" fontSize="9.5" fontWeight="900">₹1.48L</text>
                      </g>
                    </g>
                  )}

                  {/* Purple Parts Used Line: 80 -> 110 -> 125 */}
                  {showPartsUsed && (
                    <g>
                      <path
                        d="M 50 60 L 250 40 L 450 20"
                        fill="none"
                        stroke="#7544D6"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <circle cx="50" cy="60" r="4.5" fill="#7544D6" />
                      <circle cx="250" cy="40" r="4.5" fill="#7544D6" />
                      <circle cx="450" cy="20" r="4.5" fill="#7544D6" />

                      {/* Quantity Badges */}
                      <g transform="translate(50, 42)">
                        <rect x="-16" y="-12" width="32" height="18" rx="5" fill="#7544D6" />
                        <text x="0" y="1" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">80</text>
                      </g>
                      <g transform="translate(250, 22)">
                        <rect x="-18" y="-12" width="36" height="18" rx="5" fill="#7544D6" />
                        <text x="0" y="1" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">110</text>
                      </g>
                      <g transform="translate(450, 2)">
                        <rect x="-18" y="-12" width="36" height="18" rx="5" fill="#7544D6" />
                        <text x="0" y="1" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">125</text>
                      </g>
                    </g>
                  )}
                </svg>

                {/* Month labels aligned with data points (50px, 250px, 450px) */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 11,
                    color: '#6B7280',
                    fontWeight: 700,
                    marginTop: 10,
                    padding: '0 20px',
                  }}
                >
                  <span>Sep 2026</span>
                  <span>Oct 2026</span>
                  <span>Nov 2026</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Top Parts Usage Donut */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 20,
            overflow: 'hidden',
            border: '1px solid #ECE8F6',
            boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Header Bar */}
          <div
            style={{
              background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
              padding: '12px 18px',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Boxes size={16} />
            <span style={{ fontSize: 13.5, fontWeight: 900 }}>Top Parts Usage</span>
          </div>

          <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-around', flex: 1 }}>
            {/* Donut Chart */}
            <div style={{ position: 'relative', width: 110, height: 110 }}>
              <svg width="110" height="110" viewBox="0 0 110 110" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="55" cy="55" r="42" fill="none" stroke="#F3F0FB" strokeWidth="15" />
                {/* Purple 28% */}
                <circle cx="55" cy="55" r="42" fill="none" stroke="#7544D6" strokeWidth="15" strokeDasharray="74 264" strokeDashoffset="0" />
                {/* Orange 24% */}
                <circle cx="55" cy="55" r="42" fill="none" stroke="#F97316" strokeWidth="15" strokeDasharray="63 264" strokeDashoffset="-74" />
                {/* Blue 20% */}
                <circle cx="55" cy="55" r="42" fill="none" stroke="#0EA5E9" strokeWidth="15" strokeDasharray="53 264" strokeDashoffset="-137" />
                {/* Green 28% */}
                <circle cx="55" cy="55" r="42" fill="none" stroke="#10B981" strokeWidth="15" strokeDasharray="74 264" strokeDashoffset="-190" />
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
                <span style={{ fontSize: 17, fontWeight: 900, color: '#1E1B4B', lineHeight: 1 }}>1,250</span>
                <span style={{ fontSize: 9, color: '#6B7280', fontWeight: 700, marginTop: 2 }}>Total Parts</span>
              </div>
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#7544D6' }} />
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: '#1E1B4B' }}>Oil Filter</div>
                  <div style={{ fontSize: 10, color: '#6B7280', fontWeight: 600 }}>(28%)</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#F97316' }} />
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: '#1E1B4B' }}>Brake Pad</div>
                  <div style={{ fontSize: 10, color: '#6B7280', fontWeight: 600 }}>(24%)</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#0EA5E9' }} />
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: '#1E1B4B' }}>Air Filter</div>
                  <div style={{ fontSize: 10, color: '#6B7280', fontWeight: 600 }}>(20%)</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10B981' }} />
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: '#1E1B4B' }}>Others</div>
                  <div style={{ fontSize: 10, color: '#6B7280', fontWeight: 600 }}>(28%)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. SERVICE-WISE PARTS USAGE DETAILS TABLE CARD */}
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
        {/* Table Top Header Bar */}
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
            <Wrench size={18} color="#FFFFFF" />
            <span style={{ fontSize: 14.5, fontWeight: 900, letterSpacing: '0.2px' }}>
              Service-wise Parts Usage Details
            </span>
          </div>

          <Button
            onClick={() => message.success('Exporting Parts Usage report...')}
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
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Service Request ID</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Customer Name</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Technician Name</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Part Name</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Quantity</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Unit Price</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Total Amount</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>Date</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#6B7280', fontSize: 12 }}>
                    {r.no}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>
                    {r.serviceRequestId}
                  </td>
                  <td style={{ padding: '14px 18px', color: '#1E1B4B', fontSize: 12.5, fontWeight: 700 }}>
                    {r.customerName}
                  </td>
                  <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12.5, fontWeight: 600 }}>
                    {r.technicianName}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>
                    {r.partName}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>
                    {r.quantity}
                  </td>
                  <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12.5, fontWeight: 600 }}>
                    {r.unitPrice}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>
                    {r.totalAmount}
                  </td>
                  <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12, fontWeight: 600 }}>
                    {r.date}
                  </td>
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <button
                      onClick={() => {
                        setSelectedRecord(r);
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
          <span>Showing 1 to 5 of 245 service requests</span>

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

      {/* VIEW MODAL */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 900, color: '#1E1B4B' }}>
            <Wrench size={18} color="#7544D6" />
            <span>Usage Details: {selectedRecord?.serviceRequestId}</span>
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
        {selectedRecord && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, margin: '12px 0' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ padding: 12, backgroundColor: '#F9FAFB', borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 700 }}>Service Request ID</div>
                <div style={{ fontWeight: 800, color: '#1F2937', marginTop: 4 }}>{selectedRecord.serviceRequestId}</div>
              </div>
              <div style={{ padding: 12, backgroundColor: '#F9FAFB', borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 700 }}>Customer Name</div>
                <div style={{ fontWeight: 800, color: '#1F2937', marginTop: 4 }}>{selectedRecord.customerName}</div>
              </div>
              <div style={{ padding: 12, backgroundColor: '#F9FAFB', borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 700 }}>Technician</div>
                <div style={{ fontWeight: 800, color: '#111827', marginTop: 4 }}>{selectedRecord.technicianName}</div>
              </div>
              <div style={{ padding: 12, backgroundColor: '#F9FAFB', borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 700 }}>Part & Quantity</div>
                <div style={{ fontWeight: 800, color: '#111827', marginTop: 4 }}>
                  {selectedRecord.partName} x {selectedRecord.quantity} ({selectedRecord.totalAmount})
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ServiceWisePartsUsagePage;
