import React, { useEffect, useState } from 'react';
import { sparePartsService } from '../../../services/sparePartsService';
import {
  Button,
  message,
  Modal,
} from 'antd';
import {
  Bell,
  Package,
  AlertTriangle,
  CheckCircle2,
  ShoppingCart,
  RefreshCw,
  Eye,
  SlidersHorizontal,
  TrendingUp,
  Lightbulb,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface LowStockItem {
  id: string;
  no: number;
  partCode: string;
  partName: string;
  category: string;
  currentStock: number;
  minimumStock: number;
  status: 'Low Stock';
}

const INITIAL_LOW_STOCK_ITEMS: LowStockItem[] = [
  {
    id: 'ls-1',
    no: 1,
    partCode: 'SP-001',
    partName: 'Oil Filter',
    category: 'Filters',
    currentStock: 5,
    minimumStock: 20,
    status: 'Low Stock',
  },
  {
    id: 'ls-2',
    no: 2,
    partCode: 'SP-002',
    partName: 'Brake Pad',
    category: 'Brakes',
    currentStock: 8,
    minimumStock: 15,
    status: 'Low Stock',
  },
  {
    id: 'ls-3',
    no: 3,
    partCode: 'SP-005',
    partName: 'Air Filter',
    category: 'Filters',
    currentStock: 10,
    minimumStock: 20,
    status: 'Low Stock',
  },
  {
    id: 'ls-4',
    no: 4,
    partCode: 'SP-008',
    partName: 'Spark Plug',
    category: 'Engine',
    currentStock: 12,
    minimumStock: 25,
    status: 'Low Stock',
  },
  {
    id: 'ls-5',
    no: 5,
    partCode: 'SP-010',
    partName: 'Battery',
    category: 'Electrical',
    currentStock: 15,
    minimumStock: 30,
    status: 'Low Stock',
  },
];

export const ServiceLowStockAlertsPage: React.FC = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<LowStockItem[]>([]);
  const [totalPartsCount, setTotalPartsCount] = useState(0);
  const [totalStockValue, setTotalStockValue] = useState(0);
  const [selectedItem, setSelectedItem] = useState<LowStockItem | null>(null);

  const fetchAlerts = async () => {
    try {
      const all = await sparePartsService.getAll();
      const list = Array.isArray(all) ? all : [];
      setTotalPartsCount(list.length);
      setTotalStockValue(list.reduce((s: number, p: any) => s + Number(p.availableStock || 0) * Number(p.unitPrice || 0), 0));
      const alerts = list
        .filter((p: any) => Number(p.availableStock) <= Number(p.minimumStock))
        .map((p: any) => ({
          id: p.id,
          partCode: p.partCode,
          partName: p.partName,
          category: p.category || '-',
          currentStock: Number(p.availableStock) || 0,
          minLevel: Number(p.minimumStock) || 0,
          supplier: p.supplier || '-',
          unitPrice: Number(p.unitPrice) || 0,
          status: Number(p.availableStock) <= 0 ? 'Out of Stock' : 'Low Stock',
        }));
      setItems(alerts as any);
    } catch {
      message.error('Failed to load low stock alerts');
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleRefresh = () => {
    fetchAlerts();
    message.success('Stock alerts refreshed with latest inventory counts!');
  };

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
        {/* Left side: Circular Bell Icon + Title + Subtitle */}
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
            <Bell size={26} />
            <span
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                width: 14,
                height: 14,
                borderRadius: '50%',
                backgroundColor: '#EF4444',
                color: '#FFFFFF',
                fontSize: 9,
                fontWeight: 900,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid #FFFFFF',
              }}
            >
              !
            </span>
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
              Low Stock Alert
            </h1>
            <p
              style={{
                fontSize: 12.5,
                color: '#4B5563',
                margin: '4px 0 0 0',
                fontWeight: 500,
              }}
            >
              Stay informed about spare parts with low stock levels.
            </p>
          </div>
        </div>

        {/* Right side: Automotive Spare Parts 3D Render with Low Stock Badge */}
        <div
          style={{
            position: 'absolute',
            right: 16,
            top: 0,
            bottom: 0,
            width: '38%',
            minWidth: 280,
            backgroundImage:
              'url("https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=700&auto=format&fit=crop&q=80")',
            backgroundPosition: 'center right',
            backgroundRepeat: 'no-repeat',
            backgroundSize: 'contain',
            opacity: 0.95,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'flex-start',
            paddingTop: 16,
          }}
        >
          {/* Red Alert Pill Tag */}
          <div
            style={{
              backgroundColor: '#FEE2E2',
              color: '#B91C1C',
              border: '1px solid #FECACA',
              padding: '4px 12px',
              borderRadius: 14,
              fontSize: 11,
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              boxShadow: '0 2px 6px rgba(185, 28, 28, 0.15)',
            }}
          >
            <AlertTriangle size={12} color="#DC2626" />
            <span>Low Stock!</span>
          </div>
        </div>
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
        {/* Card 1: Total Spare Parts */}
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
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Total Spare Parts</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                {totalPartsCount}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>↑ +12% vs last month</div>
            {/* Soft purple mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#E9D5FF', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#D8B4FE', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#C084FC', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#A855F7', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 2: Low Stock Items */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FFF1F2 0%, #FFFFFF 100%)',
            borderRadius: 20,
            padding: '16px 18px',
            border: '1px solid #FFE4E6',
            boxShadow: '0 2px 8px rgba(225, 29, 72, 0.04)',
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
                backgroundColor: '#FFE4E6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#E11D48',
              }}
            >
              <AlertTriangle size={18} color="#E11D48" />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#4B5563', fontWeight: 700 }}>Low Stock Items</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#E11D48', lineHeight: 1.1, marginTop: 2 }}>
                {items.filter((i) => i.currentStock > 0).length}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#DC2626', fontWeight: 700 }}>↓ Need Attention</div>
            {/* Soft red mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#FECDD3', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#FDA4AF', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#FB7185', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#E11D48', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 3: Out of Stock Items */}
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
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Out of Stock Items</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                {items.filter((i) => i.currentStock <= 0).length}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#DC2626', fontWeight: 700 }}>↓ Immediate Action</div>
            {/* Soft green mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#BBF7D0', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#86EFAC', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#4ADE80', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#22C55E', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 4: Total Stock Value */}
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
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Total Stock Value</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                ₹{totalStockValue.toLocaleString('en-IN')}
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

      {/* 3. MIDDLE SECTION: LOW STOCK ALERT TABLE (Full Width) */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
          width: '100%',
        }}
      >
        {/* Header Banner */}
        <div
          style={{
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #F3F4F6',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                backgroundColor: '#FEE2E2',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AlertTriangle size={18} color="#DC2626" />
            </div>
            <span style={{ fontSize: 15, fontWeight: 900, color: '#DC2626' }}>
              Low Stock Alert - {items.length} Items
            </span>
          </div>

          <Button
            onClick={handleRefresh}
            style={{
              borderRadius: 18,
              backgroundColor: '#FFFFFF',
              borderColor: '#ECE8F6',
              color: '#374151',
              fontWeight: 700,
              fontSize: 12,
              height: 32,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <RefreshCw size={13} color="#7544D6" /> Refresh
          </Button>
        </div>

        {/* Table Container with Purple Gradient Header */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr
                style={{
                  background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
                  color: '#FFFFFF',
                }}
              >
                <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800 }}>#</th>
                <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800 }}>Part Code</th>
                <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800 }}>Part Name</th>
                <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800 }}>Category</th>
                <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, textAlign: 'center' }}>Current Stock</th>
                <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, textAlign: 'center' }}>Minimum Stock</th>
                <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, textAlign: 'center' }}>Status</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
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
                  <td style={{ padding: '14px 16px', fontWeight: 800, color: '#1E1B4B', fontSize: 12 }}>
                    {item.no}
                  </td>
                  <td style={{ padding: '14px 16px', fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>
                    {item.partCode}
                  </td>
                  <td style={{ padding: '14px 16px', fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>
                    {item.partName}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#4B5563', fontSize: 12.5 }}>
                    {item.category}
                  </td>
                  {/* Current Stock highlighted in RED */}
                  <td style={{ padding: '14px 16px', textAlign: 'center', fontWeight: 900, color: '#DC2626', fontSize: 13 }}>
                    {item.currentStock}
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'center', fontWeight: 700, color: '#4B5563', fontSize: 12.5 }}>
                    {item.minimumStock}
                  </td>
                  {/* Status Pill Badge with Amber Dot */}
                  <td style={{ padding: '14px 16px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                    <span
                      style={{
                        backgroundColor: '#FFFBEB',
                        color: '#B45309',
                        border: '1px solid #FEF3C7',
                        padding: '3px 12px',
                        borderRadius: 14,
                        fontSize: 11,
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
                      {item.status}
                    </span>
                  </td>
                  {/* Action Button */}
                  <td style={{ padding: '14px 18px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                    <button
                      onClick={() => setSelectedItem(item)}
                      style={{
                        backgroundColor: '#F3E8FF',
                        color: '#6D28D9',
                        border: '1px solid #E9D5FF',
                        fontWeight: 700,
                        borderRadius: 16,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 4,
                        height: 26,
                        padding: '0 10px',
                        fontSize: 11,
                        cursor: 'pointer',
                      }}
                    >
                      <Eye size={12} />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. BOTTOM BANNER: ALERT INFO */}
      <div
        style={{
          borderRadius: 20,
          background: 'linear-gradient(135deg, #F3E8FF 0%, #FAF5FF 100%)',
          border: '1px solid #E9D5FF',
          padding: '14px 22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              backgroundColor: '#FEF3C7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Lightbulb size={20} color="#D97706" />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 900, color: '#1E1B4B' }}>Alert Info</div>
            <div style={{ fontSize: 12, color: '#4B5563', marginTop: 1 }}>
              Total {items.length} spare parts are running low. Please consider restocking soon to avoid service delays.
            </div>
          </div>
        </div>

        <Button
          type="primary"
          onClick={() => navigate('/app/inventory/purchase-orders')}
          style={{
            background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
            borderColor: '#4B0082',
            borderRadius: 20,
            fontWeight: 800,
            height: 34,
            padding: '0 18px',
            boxShadow: '0 3px 10px rgba(75, 0, 130, 0.25)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 12.5,
          }}
        >
          <span>View All Low Stock Items</span>
          <ArrowRight size={14} />
        </Button>
      </div>

      {/* Item Detail Modal */}
      <Modal
        title={`Part Stock Details: ${selectedItem?.partCode}`}
        open={!!selectedItem}
        onCancel={() => setSelectedItem(null)}
        footer={null}
        width={420}
      >
        {selectedItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>PART CODE & NAME</span>
              <div style={{ fontSize: 15, fontWeight: 800, color: '#1E1B4B' }}>
                {selectedItem.partCode} — {selectedItem.partName}
              </div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>CATEGORY</span>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#374151' }}>{selectedItem.category}</div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>STOCK STATUS</span>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#DC2626' }}>
                Current: {selectedItem.currentStock} Units (Min Threshold: {selectedItem.minimumStock} Units)
              </div>
            </div>
            <div style={{ marginTop: 8 }}>
              <Button
                type="primary"
                onClick={() => {
                  setSelectedItem(null);
                  navigate('/app/inventory/purchase-orders');
                }}
                style={{
                  background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
                  borderRadius: 16,
                  fontWeight: 800,
                  width: '100%',
                }}
              >
                Create Purchase Order for {selectedItem.partName}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ServiceLowStockAlertsPage;
