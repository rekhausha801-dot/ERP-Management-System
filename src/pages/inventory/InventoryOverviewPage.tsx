import React, { useState } from 'react';
import {
  Button,
  message,
} from 'antd';
import {
  Boxes,
  Package,
  TrendingUp,
  AlertTriangle,
  Building2,
  Truck,
  ShieldAlert,
  SlidersHorizontal,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  Clock,
  Eye,
  ChevronRight,
  Layers,
  Lightbulb,
  FileText,
  Building,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface MovementTransaction {
  id: string;
  referenceId: string;
  typePurpose: string;
  warehouseFacility: string;
  unitsMoved: number;
  totalValue: string;
  status: 'Completed' | 'Processed' | 'Pending';
}

const SAMPLE_MOVEMENTS: MovementTransaction[] = [
  {
    id: '1',
    referenceId: 'INV-2026-1048',
    typePurpose: 'Stock In – Purchase',
    warehouseFacility: 'Main Warehouse',
    unitsMoved: 1000,
    totalValue: '₹1,20,000',
    status: 'Completed',
  },
  {
    id: '2',
    referenceId: 'INV-2026-1047',
    typePurpose: 'Stock Out – Service',
    warehouseFacility: 'Service Depot',
    unitsMoved: 250,
    totalValue: '₹32,500',
    status: 'Processed',
  },
  {
    id: '3',
    referenceId: 'INV-2026-1046',
    typePurpose: 'Transfer – Internal',
    warehouseFacility: 'Branch Warehouse',
    unitsMoved: 500,
    totalValue: '₹75,000',
    status: 'Pending',
  },
];

export const InventoryOverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'movements' | 'categories' | 'depots'>('movements');

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        minHeight: '100%',
        paddingBottom: 28,
      }}
    >
      {/* 1. TOP BANNER: Inventory & Warehouse Management (Matching Reference Image) */}
      <div
        style={{
          borderRadius: 22,
          padding: '20px 26px',
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, #F5EEFF 45%, #EADBFE 80%, #F8F4FF 100%)',
          border: '1px solid #ECE3FC',
          boxShadow: '0 4px 20px rgba(109, 40, 217, 0.06)',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: 125,
        }}
      >
        {/* Left side: Circular Icon + Headings + Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, zIndex: 2, flexWrap: 'wrap', width: '100%' }}>
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 18px rgba(75, 0, 130, 0.35)',
              color: '#FFFFFF',
              flexShrink: 0,
              border: '3px solid rgba(255, 255, 255, 0.8)',
            }}
          >
            <Boxes size={30} />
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
              Inventory & Warehouse Management
            </h1>
            <p
              style={{
                fontSize: 12.5,
                color: '#4B5563',
                margin: '4px 0 12px 0',
                fontWeight: 500,
              }}
            >
              Monitor stock, manage inventory, and track movements efficiently.
            </p>

            {/* Pill Action Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <Button
                onClick={() => navigate('/app/inventory/stock-in-out')}
                style={{
                  borderRadius: 20,
                  fontWeight: 700,
                  fontSize: 12,
                  borderColor: '#E5E7EB',
                  color: '#374151',
                  height: 34,
                  padding: '0 16px',
                  backgroundColor: '#FFFFFF',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Truck size={14} color="#7544D6" /> New Transfer
              </Button>

              <Button
                onClick={() => message.success('Exporting Inventory Master Report...')}
                style={{
                  borderRadius: 20,
                  fontWeight: 700,
                  fontSize: 12,
                  borderColor: '#E5E7EB',
                  color: '#374151',
                  height: 34,
                  padding: '0 16px',
                  backgroundColor: '#FFFFFF',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <FileSpreadsheet size={14} color="#7544D6" /> Export Report
              </Button>

              <Button
                type="primary"
                onClick={() => navigate('/app/inventory/stock-in-out')}
                style={{
                  background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
                  borderColor: '#4B0082',
                  borderRadius: 20,
                  fontWeight: 800,
                  height: 34,
                  padding: '0 18px',
                  boxShadow: '0 4px 12px rgba(75, 0, 130, 0.3)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12.5,
                }}
              >
                <Plus size={15} /> Stock In / Receive
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. TOP 4 KPI METRIC CARDS (Exact recreation with values, pill icons, and sparklines) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 14,
          width: '100%',
        }}
      >
        {/* Card 1: Total Stock Valuation */}
        <div
          style={{
            background: '#FAF8FF',
            borderRadius: 18,
            padding: '16px 18px',
            border: '1px solid #EBE4FA',
            boxShadow: '0 2px 10px rgba(117, 68, 214, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: 'linear-gradient(135deg, #5B21B6 0%, #3B0764 100%)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 10px rgba(91, 33, 182, 0.25)',
                flexShrink: 0,
              }}
            >
              <Package size={22} />
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', marginBottom: 2 }}>
                Total Stock Valuation
              </div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1 }}>
                ₹34.8 Lakhs
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#16A34A', marginTop: 4 }}>
                ↑ +186 Total Units
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Available for Dispatch */}
        <div
          style={{
            background: '#F6FDF9',
            borderRadius: 18,
            padding: '16px 18px',
            border: '1px solid #D1FAE5',
            boxShadow: '0 2px 10px rgba(16, 185, 129, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: '#10B981',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 10px rgba(16, 185, 129, 0.25)',
                flexShrink: 0,
              }}
            >
              <CheckCircle2 size={22} />
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', marginBottom: 2 }}>
                Available for Dispatch
              </div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1 }}>
                156 Units
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#059669', marginTop: 4 }}>
                ↑ 26 Units Reserved
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: In-Transit Freight */}
        <div
          style={{
            background: '#FFFBF5',
            borderRadius: 18,
            padding: '16px 18px',
            border: '1px solid #FED7AA',
            boxShadow: '0 2px 10px rgba(249, 115, 22, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: '#F97316',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 10px rgba(249, 115, 22, 0.25)',
                flexShrink: 0,
              }}
            >
              <Truck size={22} />
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', marginBottom: 2 }}>
                In-Transit Freight
              </div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1 }}>
                89 Inbound
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#16A34A', marginTop: 4 }}>
                ↑ Across 3 Transfers
              </div>
            </div>
          </div>
        </div>

        {/* Card 4: Critical Stock Alerts */}
        <div
          style={{
            background: '#F8FAFF',
            borderRadius: 18,
            padding: '16px 18px',
            border: '1px solid #DBEAFE',
            boxShadow: '0 2px 10px rgba(37, 99, 235, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: '#2563EB',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 10px rgba(37, 99, 235, 0.25)',
                flexShrink: 0,
              }}
            >
              <AlertTriangle size={22} />
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', marginBottom: 2 }}>
                Critical Stock Alerts
              </div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1 }}>
                4 SKUs
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#DC2626', marginTop: 4 }}>
                ↓ 1 Out of Stock
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. FOUR QUICK NAVIGATION PILL CARDS */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 12,
          width: '100%',
        }}
      >
        {/* Pill 1: Active Warehouses */}
        <div
          onClick={() => navigate('/app/inventory/suppliers')}
          style={{
            background: '#FFFFFF',
            borderRadius: 18,
            padding: '12px 16px',
            border: '1px solid #ECE8F6',
            boxShadow: '0 2px 6px rgba(84, 33, 168, 0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#7544D6')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#ECE8F6')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: '#F3E8FF',
                color: '#7544D6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Building2 size={18} />
            </div>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748B' }}>
                Active Warehouses
              </div>
              <div style={{ fontSize: 15, fontWeight: 900, color: '#1E1B4B' }}>
                5 Depots
              </div>
            </div>
          </div>
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              background: '#F3E8FF',
              color: '#7544D6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronRight size={13} />
          </div>
        </div>

        {/* Pill 2: Catalog SKUs Monitored */}
        <div
          onClick={() => navigate('/app/services/spare-parts')}
          style={{
            background: '#FFFFFF',
            borderRadius: 18,
            padding: '12px 16px',
            border: '1px solid #ECE8F6',
            boxShadow: '0 2px 6px rgba(84, 33, 168, 0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#7544D6')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#ECE8F6')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: '#EDE9FE',
                color: '#4C1D95',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Boxes size={18} />
            </div>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748B' }}>
                Catalog SKUs Monitored
              </div>
              <div style={{ fontSize: 15, fontWeight: 900, color: '#1E1B4B' }}>
                8 Master Items
              </div>
            </div>
          </div>
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              background: '#EDE9FE',
              color: '#4C1D95',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronRight size={13} />
          </div>
        </div>

        {/* Pill 3: Replenishment Plans */}
        <div
          onClick={() => navigate('/app/inventory/purchase-orders')}
          style={{
            background: '#FFFFFF',
            borderRadius: 18,
            padding: '12px 16px',
            border: '1px solid #ECE8F6',
            boxShadow: '0 2px 6px rgba(84, 33, 168, 0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#7544D6')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#ECE8F6')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: '#F5EEFD',
                color: '#4C1D95',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Lightbulb size={18} />
            </div>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748B' }}>
                Replenishment Plans
              </div>
              <div style={{ fontSize: 15, fontWeight: 900, color: '#4C1D95' }}>
                4 Suggestions
              </div>
            </div>
          </div>
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              background: '#F5EEFD',
              color: '#4C1D95',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronRight size={13} />
          </div>
        </div>

        {/* Pill 4: Pending Adjustments */}
        <div
          onClick={() => navigate('/app/inventory/stock-adjustments')}
          style={{
            background: '#FFFFFF',
            borderRadius: 18,
            padding: '12px 16px',
            border: '1px solid #ECE8F6',
            boxShadow: '0 2px 6px rgba(84, 33, 168, 0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#7544D6')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#ECE8F6')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: '#F3E8FF',
                color: '#4C1D95',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FileText size={18} />
            </div>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748B' }}>
                Pending Adjustments
              </div>
              <div style={{ fontSize: 15, fontWeight: 900, color: '#1E1B4B' }}>
                2 For Review
              </div>
            </div>
          </div>
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              background: '#F3E8FF',
              color: '#4C1D95',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronRight size={13} />
          </div>
        </div>
      </div>

      {/* 4. MAIN TABLE: Inventory Management & Movement Streams */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
        }}
      >
        {/* Table Header & Streamlined Tabs Switcher */}
        <div
          style={{
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
            borderBottom: '1px solid #F3F4F6',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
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
              <div style={{ fontSize: 15, fontWeight: 800, color: '#1E1B4B' }}>
                Inventory Management & Movement Streams
              </div>
              <div style={{ fontSize: 11, color: '#6B7280', marginTop: 1 }}>
                Live stock transactions, category distribution, warehouse capacities, and item velocity
              </div>
            </div>
          </div>

          {/* Segmented Pill Tabs */}
          <div
            style={{
              display: 'inline-flex',
              background: '#F8F6FD',
              padding: 3,
              borderRadius: 14,
              border: '1px solid #EFEAFD',
              gap: 4,
            }}
          >
            <button
              onClick={() => setActiveTab('movements')}
              style={{
                border: 'none',
                cursor: 'pointer',
                padding: '6px 14px',
                borderRadius: 11,
                fontSize: 12,
                fontWeight: 700,
                background: activeTab === 'movements' ? 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)' : 'transparent',
                color: activeTab === 'movements' ? '#FFFFFF' : '#4B5563',
                boxShadow: activeTab === 'movements' ? '0 2px 6px rgba(75, 0, 130, 0.25)' : 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <TrendingUp size={13} />
              Recent Movements (6)
            </button>

            <button
              onClick={() => setActiveTab('categories')}
              style={{
                border: 'none',
                cursor: 'pointer',
                padding: '6px 14px',
                borderRadius: 11,
                fontSize: 12,
                fontWeight: 700,
                background: activeTab === 'categories' ? 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)' : 'transparent',
                color: activeTab === 'categories' ? '#FFFFFF' : '#4B5563',
                boxShadow: activeTab === 'categories' ? '0 2px 6px rgba(75, 0, 130, 0.25)' : 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Layers size={13} />
              Categories (6)
            </button>

            <button
              onClick={() => setActiveTab('depots')}
              style={{
                border: 'none',
                cursor: 'pointer',
                padding: '6px 14px',
                borderRadius: 11,
                fontSize: 12,
                fontWeight: 700,
                background: activeTab === 'depots' ? 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)' : 'transparent',
                color: activeTab === 'depots' ? '#FFFFFF' : '#4B5563',
                boxShadow: activeTab === 'depots' ? '0 2px 6px rgba(75, 0, 130, 0.25)' : 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Building size={13} />
              Depots (5)
            </button>
          </div>
        </div>

        {/* High-Contrast Purple Header Table Matching Reference Design */}
        <div style={{ overflowX: 'auto', width: '100%', padding: '12px 16px 16px 16px' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, textAlign: 'left' }}>
            <thead>
              <tr
                style={{
                  background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
                  boxShadow: '0 4px 12px rgba(75, 0, 130, 0.25)',
                }}
              >
                <th
                  style={{
                    padding: '14px 18px',
                    fontSize: 11.5,
                    fontWeight: 900,
                    color: '#FFFFFF',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    borderTopLeftRadius: 12,
                    borderBottomLeftRadius: 12,
                  }}
                >
                  REFERENCE / ID
                </th>
                <th
                  style={{
                    padding: '14px 18px',
                    fontSize: 11.5,
                    fontWeight: 900,
                    color: '#FFFFFF',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                  }}
                >
                  TYPE & PURPOSE
                </th>
                <th
                  style={{
                    padding: '14px 18px',
                    fontSize: 11.5,
                    fontWeight: 900,
                    color: '#FFFFFF',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                  }}
                >
                  WAREHOUSE FACILITY
                </th>
                <th
                  style={{
                    padding: '14px 18px',
                    fontSize: 11.5,
                    fontWeight: 900,
                    color: '#FFFFFF',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    textAlign: 'center',
                  }}
                >
                  UNITS MOVED
                </th>
                <th
                  style={{
                    padding: '14px 18px',
                    fontSize: 11.5,
                    fontWeight: 900,
                    color: '#FFFFFF',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                  }}
                >
                  TOTAL VALUE
                </th>
                <th
                  style={{
                    padding: '14px 18px',
                    fontSize: 11.5,
                    fontWeight: 900,
                    color: '#FFFFFF',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    textAlign: 'center',
                  }}
                >
                  STATUS
                </th>
                <th
                  style={{
                    padding: '14px 18px',
                    fontSize: 11.5,
                    fontWeight: 900,
                    color: '#FFFFFF',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    textAlign: 'center',
                    borderTopRightRadius: 12,
                    borderBottomRightRadius: 12,
                  }}
                >
                  ACTION
                </th>
              </tr>
            </thead>
            <tbody>
              {SAMPLE_MOVEMENTS.map((item, idx) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F1EDF9',
                    backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF8FD',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F5EFFF')}
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? '#FFFFFF' : '#FAF8FD')
                  }
                >
                  {/* Reference ID Pill */}
                  <td style={{ padding: '16px 18px' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '6px 14px',
                        borderRadius: 20,
                        backgroundColor: '#F3E8FF',
                        border: '1px solid #E9D5FF',
                        color: '#4C1D95',
                        fontWeight: 800,
                        fontSize: 12.5,
                        letterSpacing: '0.2px',
                      }}
                    >
                      {item.referenceId}
                    </span>
                  </td>

                  {/* Type & Purpose */}
                  <td style={{ padding: '16px 18px', color: '#1E1B4B', fontSize: 13, fontWeight: 700 }}>
                    {item.typePurpose}
                  </td>

                  {/* Warehouse Facility */}
                  <td style={{ padding: '16px 18px', color: '#4B5563', fontSize: 13, fontWeight: 600 }}>
                    {item.warehouseFacility}
                  </td>

                  {/* Units Moved */}
                  <td
                    style={{
                      padding: '16px 18px',
                      textAlign: 'center',
                      fontWeight: 800,
                      color: '#1E1B4B',
                      fontSize: 13.5,
                    }}
                  >
                    {item.unitsMoved.toLocaleString()}
                  </td>

                  {/* Total Value */}
                  <td style={{ padding: '16px 18px', fontWeight: 800, color: '#1E1B4B', fontSize: 13.5 }}>
                    {item.totalValue}
                  </td>

                  {/* Status Badge */}
                  <td style={{ padding: '16px 18px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                    <span
                      style={{
                        backgroundColor:
                          item.status === 'Completed'
                            ? '#DCFCE7'
                            : item.status === 'Processed'
                            ? '#EFF6FF'
                            : '#FEF3C7',
                        color:
                          item.status === 'Completed'
                            ? '#15803D'
                            : item.status === 'Processed'
                            ? '#1D4ED8'
                            : '#B45309',
                        border: `1px solid ${
                          item.status === 'Completed'
                            ? '#86EFAC'
                            : item.status === 'Processed'
                            ? '#93C5FD'
                            : '#FCD34D'
                        }`,
                        padding: '5px 14px',
                        borderRadius: 20,
                        fontSize: 11.5,
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          backgroundColor:
                            item.status === 'Completed'
                              ? '#16A34A'
                              : item.status === 'Processed'
                              ? '#2563EB'
                              : '#D97706',
                          display: 'inline-block',
                        }}
                      />
                      {item.status}
                    </span>
                  </td>

                  {/* Action Button */}
                  <td style={{ padding: '16px 18px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                    <button
                      onClick={() => message.info(`Viewing Movement ${item.referenceId}`)}
                      style={{
                        backgroundColor: '#FFFFFF',
                        color: '#4C1D95',
                        border: '1.5px solid #D8B4FE',
                        fontWeight: 700,
                        borderRadius: 20,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        height: 30,
                        padding: '0 16px',
                        fontSize: 12,
                        cursor: 'pointer',
                        boxShadow: '0 1px 3px rgba(109, 40, 217, 0.08)',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#7544D6';
                        e.currentTarget.style.color = '#FFFFFF';
                        e.currentTarget.style.borderColor = '#7544D6';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#FFFFFF';
                        e.currentTarget.style.color = '#4C1D95';
                        e.currentTarget.style.borderColor = '#D8B4FE';
                      }}
                    >
                      <Eye size={13} />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Bottom Pagination Bar Matching Reference 2 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 8,
              padding: '16px 8px 6px 8px',
            }}
          >
            <button
              disabled
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                color: '#9CA3AF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
                fontSize: 12,
              }}
            >
              ‹
            </button>
            <button
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                border: 'none',
                backgroundColor: '#4B0082',
                color: '#FFFFFF',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              1
            </button>
            <button
              disabled
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                color: '#9CA3AF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
                fontSize: 12,
              }}
            >
              ›
            </button>

            <div
              style={{
                marginLeft: 10,
                fontSize: 12,
                fontWeight: 600,
                color: '#4B5563',
                border: '1px solid #E5E7EB',
                borderRadius: 8,
                padding: '4px 10px',
                backgroundColor: '#FFFFFF',
              }}
            >
              6 / page
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default InventoryOverviewPage;
