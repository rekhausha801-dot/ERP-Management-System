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
  SlidersHorizontal,
  Package,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ArrowUp,
  ArrowDown,
  RotateCw,
  Plus,
  RotateCcw,
  Eye,
  Download,
  List,
  ArrowRight,
} from 'lucide-react';

interface AdjustmentItem {
  id: string;
  adjId: string;
  date: string;
  partName: string;
  type: 'Increase' | 'Decrease' | 'Correction';
  quantity: string;
  reason: string;
  remarks: string;
  status: 'Completed' | 'Pending';
}

const INITIAL_ADJUSTMENTS: AdjustmentItem[] = [
  {
    id: 'adj-1',
    adjId: 'ADJ-2026-1048',
    date: '24-11-2026',
    partName: 'Oil Filter',
    type: 'Increase',
    quantity: '+50',
    reason: 'Stock Count',
    remarks: 'Physical count update',
    status: 'Completed',
  },
  {
    id: 'adj-2',
    adjId: 'ADJ-2026-1047',
    date: '23-11-2026',
    partName: 'Brake Pad',
    type: 'Decrease',
    quantity: '-10',
    reason: 'Damage',
    remarks: 'Damaged pieces',
    status: 'Completed',
  },
  {
    id: 'adj-3',
    adjId: 'ADJ-2026-1046',
    date: '22-11-2026',
    partName: 'Air Filter',
    type: 'Correction',
    quantity: '0',
    reason: 'Data Fix',
    remarks: 'Barcode mismatch',
    status: 'Pending',
  },
];

export const ServiceStockAdjustmentPage: React.FC = () => {
  const [adjustments, setAdjustments] = useState<AdjustmentItem[]>([]);

  useEffect(() => {
    sparePartsService.getAdjustments().then((rows) => {
      if (Array.isArray(rows)) {
        setAdjustments(
          rows.map((a: any) => ({
            id: a.id,
            adjId: a.adjustmentId,
            date: a.adjustmentDate ? String(a.adjustmentDate).split('T')[0] : '-',
            partName: a.partName,
            type: a.adjustmentType,
            quantity: a.adjustmentType === 'Decrease' ? `-${a.adjustmentQty}` : `+${a.adjustmentQty}`,
            reason: a.reason || '-',
            status: 'Approved',
            remarks: a.remarks || '',
          })) as any
        );
      }
    }).catch(() => {});
  }, []);
  const [adjustmentType, setAdjustmentType] = useState<'Increase' | 'Decrease' | 'Correction'>('Correction');
  const [selectedAdjustment, setSelectedAdjustment] = useState<AdjustmentItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleSaveAdjustment = (values: any) => {
    const qtyNum = Number(values.quantity) || 0;
    const qtyStr =
      adjustmentType === 'Increase'
        ? `+${qtyNum}`
        : adjustmentType === 'Decrease'
        ? `-${qtyNum}`
        : `${qtyNum}`;

    const newRecord: AdjustmentItem = {
      id: `adj-${Date.now()}`,
      adjId: `ADJ-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
      partName: values.partName || 'Oil Filter',
      type: adjustmentType,
      quantity: qtyStr,
      reason: values.reason || 'Stock Count',
      remarks: values.remarks || 'Standard adjustment',
      status: 'Completed',
    };

    setAdjustments([newRecord, ...adjustments]);
    form.resetFields();
    setIsAddModalOpen(false);
    message.success(`Stock adjustment ${newRecord.adjId} saved successfully!`);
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
            }}
          >
            <SlidersHorizontal size={26} />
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
              Stock Adjustment
            </h1>
            <p
              style={{
                fontSize: 12.5,
                color: '#4B5563',
                margin: '4px 0 0 0',
                fontWeight: 500,
              }}
            >
              Update stock due to damage, expiry, loss, or other reasons.
            </p>
          </div>
        </div>

        {/* Right side: Automotive Spare Parts & Shelves 3D Image Render */}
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

      {/* 2. FOUR KPI CARDS matching reference image */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 14,
          width: '100%',
        }}
      >
        {/* Card 1: Total Stock Items */}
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
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Total Stock Items</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                1,250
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

        {/* Card 2: Adjustment This Month */}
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
              <div style={{ fontSize: 11.5, color: '#4B5563', fontWeight: 700 }}>Adjustment This Month</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                24
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#059669', fontWeight: 700 }}>↑ +8% vs last month</div>
            {/* Soft green mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#BBF7D0', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#86EFAC', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#4ADE80', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#22C55E', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 3: Pending Approval */}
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
              <AlertTriangle size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Pending Approval</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                5
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <div style={{ fontSize: 11, color: '#DC2626', fontWeight: 700 }}>↓ -2% vs last month</div>
            {/* Soft amber mini bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
              <span style={{ width: 3, height: 6, backgroundColor: '#FDE68A', borderRadius: 1 }} />
              <span style={{ width: 3, height: 9, backgroundColor: '#FCD34D', borderRadius: 1 }} />
              <span style={{ width: 3, height: 12, backgroundColor: '#FBBF24', borderRadius: 1 }} />
              <span style={{ width: 3, height: 16, backgroundColor: '#F59E0B', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Card 4: Total Adjusted Value */}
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
              <FileText size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 700 }}>Total Adjusted Value</div>
              <div style={{ fontSize: 21, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1, marginTop: 2 }}>
                ₹48,750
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

      {/* 3. TABLE: RECENT STOCK ADJUSTMENTS */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
        }}
      >
        {/* Table Header Bar with + Add Stock Adjustment Button */}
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
              <List size={16} color="#FFFFFF" />
            </div>
            <span style={{ fontSize: 14, fontWeight: 900, letterSpacing: '0.2px' }}>
              Recent Stock Adjustments
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Button
              type="primary"
              onClick={() => setIsAddModalOpen(true)}
              style={{
                borderRadius: 18,
                backgroundColor: '#FFFFFF',
                borderColor: '#FFFFFF',
                color: '#4B0082',
                fontWeight: 800,
                fontSize: 12,
                height: 32,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              }}
            >
              <Plus size={14} color="#4B0082" /> Add Adjustment
            </Button>

            <Button
              style={{
                borderRadius: 18,
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                borderColor: 'rgba(255, 255, 255, 0.4)',
                color: '#FFFFFF',
                fontWeight: 800,
                fontSize: 11.5,
                height: 32,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <span>View All</span>
              <ArrowRight size={13} />
            </Button>
          </div>
        </div>

        {/* Table Content */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#FAF8FD', borderBottom: '1px solid #ECE8F6' }}>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>ADJ. ID</th>
                <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>DATE</th>
                <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>PART NAME</th>
                <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>TYPE</th>
                <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>QUANTITY</th>
                <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>REASON</th>
                <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082' }}>REMARKS</th>
                <th style={{ padding: '12px 16px', fontSize: 11.5, fontWeight: 800, color: '#4B0082', textAlign: 'center' }}>STATUS</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#4B0082', textAlign: 'center' }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {adjustments.map((item, idx) => (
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
                    {item.adjId}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#4B5563', fontSize: 12.5 }}>
                    {item.date}
                  </td>
                  <td style={{ padding: '14px 16px', fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>
                    {item.partName}
                  </td>
                  {/* Type Pill */}
                  <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                    <span
                      style={{
                        backgroundColor:
                          item.type === 'Increase'
                            ? '#DCFCE7'
                            : item.type === 'Decrease'
                            ? '#FEE2E2'
                            : '#F3E8FF',
                        color:
                          item.type === 'Increase'
                            ? '#15803D'
                            : item.type === 'Decrease'
                            ? '#B91C1C'
                            : '#6D28D9',
                        padding: '3px 10px',
                        borderRadius: 14,
                        fontSize: 11,
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      {item.type === 'Increase' && <ArrowUp size={12} />}
                      {item.type === 'Decrease' && <ArrowDown size={12} />}
                      {item.type === 'Correction' && <RotateCw size={11} />}
                      {item.type}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                    {item.quantity}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#1E1B4B', fontSize: 12.5, fontWeight: 600 }}>
                    {item.reason}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#4B5563', fontSize: 12.5 }}>
                    {item.remarks}
                  </td>
                  {/* Status */}
                  <td style={{ padding: '14px 16px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                    <span
                      style={{
                        backgroundColor: item.status === 'Completed' ? '#DCFCE7' : '#EFF6FF',
                        color: item.status === 'Completed' ? '#15803D' : '#2563EB',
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
                          backgroundColor: item.status === 'Completed' ? '#16A34A' : '#2563EB',
                        }}
                      />
                      {item.status}
                    </span>
                  </td>
                  {/* Action */}
                  <td style={{ padding: '14px 18px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                      <button
                        onClick={() => setSelectedAdjustment(item)}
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
                        onClick={() => message.success(`Downloading voucher for ${item.adjId}`)}
                        title="Download Voucher"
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

      {/* Add Adjustment Modal matching user screenshot */}
      <Modal
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        footer={null}
        width={720}
        styles={{
          body: { padding: 0 },
        }}
      >
        <div
          style={{
            borderRadius: 16,
            backgroundColor: '#FFFFFF',
            overflow: 'hidden',
          }}
        >
          {/* Purple Modal Header */}
          <div
            style={{
              background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
              padding: '14px 22px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: '#FFFFFF',
            }}
          >
            <Plus size={16} />
            <span style={{ fontSize: 14.5, fontWeight: 900, letterSpacing: '0.2px' }}>
              New Stock Adjustment
            </span>
          </div>

          {/* Form Content matching the screenshot layout */}
          <div style={{ padding: '22px 24px' }}>
            <Form form={form} layout="vertical" onFinish={handleSaveAdjustment}>
              {/* Row 1: Adjustment Type buttons + Part Name + Category */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: '#1E1B4B', marginBottom: 6 }}>
                    Adjustment Type <span style={{ color: '#EF4444' }}>*</span>
                  </label>
                  <div
                    style={{
                      display: 'inline-flex',
                      background: '#F8F6FD',
                      padding: 3,
                      borderRadius: 14,
                      border: '1px solid #EFEAFD',
                      gap: 4,
                      width: '100%',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setAdjustmentType('Increase')}
                      style={{
                        flex: 1,
                        border: 'none',
                        cursor: 'pointer',
                        padding: '6px 8px',
                        borderRadius: 10,
                        fontSize: 11.5,
                        fontWeight: 800,
                        background: adjustmentType === 'Increase' ? 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)' : 'transparent',
                        color: adjustmentType === 'Increase' ? '#FFFFFF' : '#4B5563',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 4,
                      }}
                    >
                      <ArrowUp size={13} /> Increase
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustmentType('Decrease')}
                      style={{
                        flex: 1,
                        border: 'none',
                        cursor: 'pointer',
                        padding: '6px 8px',
                        borderRadius: 10,
                        fontSize: 11.5,
                        fontWeight: 800,
                        background: adjustmentType === 'Decrease' ? 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)' : 'transparent',
                        color: adjustmentType === 'Decrease' ? '#FFFFFF' : '#4B5563',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 4,
                      }}
                    >
                      <ArrowDown size={13} /> Decrease
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustmentType('Correction')}
                      style={{
                        flex: 1,
                        border: 'none',
                        cursor: 'pointer',
                        padding: '6px 8px',
                        borderRadius: 10,
                        fontSize: 11.5,
                        fontWeight: 800,
                        background: adjustmentType === 'Correction' ? 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)' : 'transparent',
                        color: adjustmentType === 'Correction' ? '#FFFFFF' : '#4B5563',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 4,
                      }}
                    >
                      <RotateCw size={12} /> Correction
                    </button>
                  </div>
                </div>

                <Form.Item
                  name="partName"
                  label={<span style={{ fontWeight: 800, fontSize: 12, color: '#1E1B4B' }}>* Part Name <span style={{ color: '#EF4444' }}>*</span></span>}
                  rules={[{ required: true, message: 'Please select part' }]}
                  style={{ marginBottom: 12 }}
                >
                  <Select
                    placeholder="Select Part"
                    options={[
                      { label: 'Oil Filter', value: 'Oil Filter' },
                      { label: 'Brake Pad', value: 'Brake Pad' },
                      { label: 'Air Filter', value: 'Air Filter' },
                      { label: 'Spark Plug', value: 'Spark Plug' },
                      { label: 'Battery', value: 'Battery' },
                    ]}
                    style={{ height: 38 }}
                  />
                </Form.Item>

                <Form.Item
                  name="category"
                  label={<span style={{ fontWeight: 800, fontSize: 12, color: '#1E1B4B' }}>Category</span>}
                  initialValue="Filters"
                  style={{ marginBottom: 12 }}
                >
                  <Select
                    options={[
                      { label: 'Filters', value: 'Filters' },
                      { label: 'Brakes', value: 'Brakes' },
                      { label: 'Engine', value: 'Engine' },
                      { label: 'Electrical', value: 'Electrical' },
                    ]}
                    style={{ height: 38 }}
                  />
                </Form.Item>
              </div>

              {/* Row 2: Quantity, Reason, Remarks */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.3fr', gap: 14, marginTop: 4 }}>
                <Form.Item
                  name="quantity"
                  label={<span style={{ fontWeight: 800, fontSize: 12, color: '#1E1B4B' }}>* Quantity <span style={{ color: '#EF4444' }}>*</span></span>}
                  rules={[{ required: true, message: 'Enter quantity' }]}
                  style={{ marginBottom: 12 }}
                >
                  <Input placeholder="Enter Quantity" type="number" style={{ height: 38, borderRadius: 10 }} />
                </Form.Item>

                <Form.Item
                  name="reason"
                  label={<span style={{ fontWeight: 800, fontSize: 12, color: '#1E1B4B' }}>Reason <span style={{ color: '#EF4444' }}>*</span></span>}
                  initialValue="Stock Count"
                  style={{ marginBottom: 12 }}
                >
                  <Select
                    options={[
                      { label: 'Stock Count', value: 'Stock Count' },
                      { label: 'Damage', value: 'Damage' },
                      { label: 'Data Fix', value: 'Data Fix' },
                      { label: 'Expired', value: 'Expired' },
                    ]}
                    style={{ height: 38 }}
                  />
                </Form.Item>

                <Form.Item
                  name="remarks"
                  label={<span style={{ fontWeight: 800, fontSize: 12, color: '#1E1B4B' }}>Remarks</span>}
                  style={{ marginBottom: 12 }}
                >
                  <Input placeholder="Enter Remarks..." style={{ height: 38, borderRadius: 10 }} />
                </Form.Item>
              </div>

              {/* Form Action Buttons: Save Adjustment + Reset */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  style={{
                    background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
                    borderColor: '#4B0082',
                    borderRadius: 20,
                    fontWeight: 800,
                    height: 38,
                    padding: '0 22px',
                    boxShadow: '0 4px 12px rgba(75, 0, 130, 0.25)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 13,
                  }}
                >
                  <CheckCircle2 size={16} /> Save Adjustment
                </Button>

                <Button
                  onClick={() => form.resetFields()}
                  style={{
                    borderRadius: 20,
                    borderColor: '#ECE8F6',
                    backgroundColor: '#FFFFFF',
                    color: '#374151',
                    fontWeight: 700,
                    height: 38,
                    padding: '0 18px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 13,
                  }}
                >
                  <RotateCcw size={15} color="#7544D6" /> Reset
                </Button>
              </div>
            </Form>
          </div>
        </div>
      </Modal>

      {/* Details Modal */}
      <Modal
        title={`Adjustment Details: ${selectedAdjustment?.adjId}`}
        open={!!selectedAdjustment}
        onCancel={() => setSelectedAdjustment(null)}
        footer={null}
        width={420}
      >
        {selectedAdjustment && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>ADJUSTMENT ID & DATE</span>
              <div style={{ fontSize: 15, fontWeight: 800, color: '#1E1B4B' }}>
                {selectedAdjustment.adjId} ({selectedAdjustment.date})
              </div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>PART NAME & TYPE</span>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#374151' }}>
                {selectedAdjustment.partName} — {selectedAdjustment.type} ({selectedAdjustment.quantity})
              </div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>REASON & REMARKS</span>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#374151' }}>
                {selectedAdjustment.reason}: {selectedAdjustment.remarks}
              </div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>STATUS</span>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#16A34A' }}>
                {selectedAdjustment.status}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ServiceStockAdjustmentPage;
