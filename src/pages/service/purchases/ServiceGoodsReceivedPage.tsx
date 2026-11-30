import React, { useState } from 'react';
import { 
  PackageCheck, 
  Search, 
  Plus, 
  Eye, 
  Download, 
  Calendar, 
  Clock, 
  AlertTriangle,
  Building2,
  DollarSign,
  FileCheck
} from 'lucide-react';
import { Modal, Form, Input, Select, message } from 'antd';

interface GRNRecord {
  id: string;
  grnNo: string;
  poNo: string;
  supplier: string;
  receivedDate: string;
  receivedBy: string;
  totalItems: number;
  acceptedItems: number;
  rejectedItems: number;
  totalValue: number;
  status: 'Verified' | 'Pending Inspection' | 'Partial' | 'Rejected';
  invoiceNo: string;
}

const INITIAL_GRNS: GRNRecord[] = [
  {
    id: '1',
    grnNo: 'GRN-2026-089',
    poNo: 'PO-2026-1048',
    supplier: 'ABC Suppliers',
    receivedDate: '24-11-2026',
    receivedBy: 'Ramesh (Stores)',
    totalItems: 50,
    acceptedItems: 50,
    rejectedItems: 0,
    totalValue: 62500,
    status: 'Verified',
    invoiceNo: 'INV-ABC-9921'
  },
  {
    id: '2',
    grnNo: 'GRN-2026-088',
    poNo: 'PO-2026-1047',
    supplier: 'Global Tech Solutions',
    receivedDate: '23-11-2026',
    receivedBy: 'Karthik (Stores)',
    totalItems: 25,
    acceptedItems: 23,
    rejectedItems: 2,
    totalValue: 48750,
    status: 'Partial',
    invoiceNo: 'GTS-2026-4401'
  },
  {
    id: '3',
    grnNo: 'GRN-2026-087',
    poNo: 'PO-2026-1046',
    supplier: 'Precision Parts Ltd',
    receivedDate: '21-11-2026',
    receivedBy: 'Suresh (Stores)',
    totalItems: 10,
    acceptedItems: 10,
    rejectedItems: 0,
    totalValue: 35000,
    status: 'Verified',
    invoiceNo: 'PPL-90214'
  },
  {
    id: '4',
    grnNo: 'GRN-2026-086',
    poNo: 'PO-2026-1045',
    supplier: 'Metro Traders',
    receivedDate: '19-11-2026',
    receivedBy: 'Ramesh (Stores)',
    totalItems: 30,
    acceptedItems: 0,
    rejectedItems: 0,
    totalValue: 28900,
    status: 'Pending Inspection',
    invoiceNo: 'MT-5502'
  },
  {
    id: '5',
    grnNo: 'GRN-2026-085',
    poNo: 'PO-2026-1044',
    supplier: 'Elite Components',
    receivedDate: '17-11-2026',
    receivedBy: 'Dinesh (Stores)',
    totalItems: 15,
    acceptedItems: 15,
    rejectedItems: 0,
    totalValue: 41200,
    status: 'Verified',
    invoiceNo: 'EC-7822'
  }
];

export const ServiceGoodsReceivedPage: React.FC = () => {
  const [grnList, setGrnList] = useState<GRNRecord[]>(INITIAL_GRNS);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [createForm] = Form.useForm();

  const filteredGRNs = grnList.filter(g => {
    const matchesSearch = 
      g.grnNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.poNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.supplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || g.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: GRNRecord['status']) => {
    switch (status) {
      case 'Verified':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '3px 12px',
            borderRadius: 14,
            fontSize: 11.5,
            fontWeight: 700,
            backgroundColor: '#DCFCE7',
            color: '#15803D'
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#16A34A' }} />
            Verified
          </span>
        );
      case 'Pending Inspection':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '3px 12px',
            borderRadius: 14,
            fontSize: 11.5,
            fontWeight: 700,
            backgroundColor: '#FEF3C7',
            color: '#D97706'
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
            Pending QA
          </span>
        );
      case 'Partial':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '3px 12px',
            borderRadius: 14,
            fontSize: 11.5,
            fontWeight: 700,
            backgroundColor: '#DBEAFE',
            color: '#1D4ED8'
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#2563EB' }} />
            Partial Match
          </span>
        );
      case 'Rejected':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '3px 12px',
            borderRadius: 14,
            fontSize: 11.5,
            fontWeight: 700,
            backgroundColor: '#FEE2E2',
            color: '#DC2626'
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#EF4444' }} />
            Rejected
          </span>
        );
    }
  };

  const handleCreateGRN = (values: any) => {
    const newGRN: GRNRecord = {
      id: String(Date.now()),
      grnNo: `GRN-2026-0${Math.floor(90 + Math.random() * 90)}`,
      poNo: values.poNo,
      supplier: values.supplier || 'ABC Suppliers',
      receivedDate: values.receivedDate ? values.receivedDate.format('DD-MM-YYYY') : '24-11-2026',
      receivedBy: 'Ramesh (Stores)',
      totalItems: Number(values.items || 20),
      acceptedItems: Number(values.items || 20),
      rejectedItems: 0,
      totalValue: 45000,
      status: 'Verified',
      invoiceNo: values.invoiceNo || 'INV-2026-NEW'
    };
    setGrnList([newGRN, ...grnList]);
    message.success('GRN inward recorded successfully!');
    setShowModal(false);
    createForm.resetFields();
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      padding: '16px 20px',
      backgroundColor: '#F8F9FE',
      minHeight: '100vh',
      fontFamily: "'Inter', sans-serif",
    }}>
      {/* 1. HERO HEADER BANNER */}
      <div style={{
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
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, zIndex: 2 }}>
          <div style={{
            width: 58,
            height: 58,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            boxShadow: '0 6px 16px rgba(75, 0, 130, 0.28)',
          }}>
            <PackageCheck size={28} />
          </div>
          <div>
            <h1 style={{
              fontSize: 24,
              fontWeight: 900,
              color: '#1E1B4B',
              margin: 0,
              letterSpacing: '-0.3px',
            }}>
              Goods Received Note (GRN)
            </h1>
            <p style={{
              fontSize: 13,
              color: '#6B7280',
              margin: '4px 0 0 0',
              fontWeight: 600,
            }}>
              Verify incoming spare parts, record inward batches, and maintain audit records for service inventory.
            </p>
          </div>
        </div>

        <button 
          onClick={() => setShowModal(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 20px',
            borderRadius: 12,
            background: 'linear-gradient(135deg, #7544D6 0%, #6335C2 100%)',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: 13,
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(117, 68, 214, 0.35)',
            zIndex: 2,
          }}
        >
          <Plus size={16} />
          New GRN Inward
        </button>
      </div>

      {/* 2. STATS / KPI CARDS */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
        gap: 16,
      }}>
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Total GRNs This Month
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#1E1B4B', marginTop: 4 }}>
              48
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#16A34A', marginTop: 4 }}>
              ↑ 14% vs last month
            </div>
          </div>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: '#EDE9FE',
            color: '#7544D6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <PackageCheck size={24} />
          </div>
        </div>

        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Received Value
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#1E1B4B', marginTop: 4 }}>
              ₹3,84,200
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#16A34A', marginTop: 4 }}>
              100% matched to POs
            </div>
          </div>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: '#DCFCE7',
            color: '#16A34A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <DollarSign size={24} />
          </div>
        </div>

        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Pending QA Checks
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#D97706', marginTop: 4 }}>
              3
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#D97706', marginTop: 4 }}>
              Waiting physical inspection
            </div>
          </div>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: '#FEF3C7',
            color: '#D97706',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Clock size={24} />
          </div>
        </div>

        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Damaged / Discrepant
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#DC2626', marginTop: 4 }}>
              2
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#DC2626', marginTop: 4 }}>
              Sent to Return Workflow
            </div>
          </div>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: '#FEE2E2',
            color: '#DC2626',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <AlertTriangle size={24} />
          </div>
        </div>
      </div>

      {/* 3. MAIN TABLE CARD */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        border: '1px solid #ECE8F6',
        overflow: 'hidden',
        boxShadow: '0 2px 12px rgba(0, 0, 0, 0.03)',
      }}>
        <div style={{
          padding: '14px 20px',
          background: 'linear-gradient(135deg, #7544D6 0%, #6335C2 100%)',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileCheck size={20} />
            <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0, color: '#FFFFFF' }}>
              Goods Receipt Inward Log
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              borderRadius: 10,
              padding: '6px 12px',
              gap: 8,
              width: 240,
            }}>
              <Search size={14} color="#9CA3AF" />
              <input
                type="text"
                placeholder="Search GRN, PO, Supplier..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  fontSize: 12.5,
                  width: '100%',
                  color: '#1E1B4B',
                }}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 10,
                padding: '6px 12px',
                border: 'none',
                outline: 'none',
                fontSize: 12.5,
                fontWeight: 600,
                color: '#374151',
                cursor: 'pointer',
              }}
            >
              <option value="ALL">All Status</option>
              <option value="Verified">Verified</option>
              <option value="Pending Inspection">Pending QA</option>
              <option value="Partial">Partial</option>
            </select>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
            fontSize: 13,
            fontFamily: "'Inter', sans-serif",
          }}>
            <thead>
              <tr style={{
                backgroundColor: '#F9F8FD',
                borderBottom: '1px solid #ECE8F6',
                color: '#6B7280',
                fontSize: 11.5,
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.4px',
              }}>
                <th style={{ padding: '14px 18px' }}>GRN No</th>
                <th style={{ padding: '14px 18px' }}>PO Reference</th>
                <th style={{ padding: '14px 18px' }}>Supplier</th>
                <th style={{ padding: '14px 18px' }}>Received Date</th>
                <th style={{ padding: '14px 18px' }}>Invoice No</th>
                <th style={{ padding: '14px 18px' }}>Items (Recv / Rej)</th>
                <th style={{ padding: '14px 18px' }}>Total Value</th>
                <th style={{ padding: '14px 18px' }}>Status</th>
                <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredGRNs.map((grn) => (
                <tr 
                  key={grn.id}
                  style={{
                    borderBottom: '1px solid #F3F1F8',
                    transition: 'background-color 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FAF9FD')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#7544D6' }}>
                    {grn.grnNo}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 600, color: '#1E1B4B' }}>
                    {grn.poNo}
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#374151', fontWeight: 600 }}>
                      <Building2 size={15} color="#9CA3AF" />
                      {grn.supplier}
                    </div>
                  </td>
                  <td style={{ padding: '14px 18px', color: '#6B7280', fontSize: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Calendar size={13} />
                      {grn.receivedDate}
                    </div>
                  </td>
                  <td style={{ padding: '14px 18px', color: '#6B7280', fontSize: 12, fontFamily: 'monospace' }}>
                    {grn.invoiceNo}
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 700, color: '#15803D' }}>{grn.acceptedItems} accepted</span>
                    {grn.rejectedItems > 0 && (
                      <span style={{ fontWeight: 700, color: '#DC2626', marginLeft: 6 }}>
                        ({grn.rejectedItems} rejected)
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B' }}>
                    ₹{grn.totalValue.toLocaleString('en-IN')}.00
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    {getStatusBadge(grn.status)}
                  </td>
                  <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
                      <button
                        onClick={() => message.info(`Viewing ${grn.grnNo}`)}
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 8,
                          backgroundColor: '#EDE9FE',
                          color: '#7544D6',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        onClick={() => message.success(`Downloading PDF for ${grn.grnNo}`)}
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 8,
                          backgroundColor: '#F3F4F6',
                          color: '#4B5563',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        <Download size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <Modal
        title={
          <div style={{ fontSize: 17, fontWeight: 800, color: '#1E1B4B' }}>
            New Goods Received Note (GRN)
          </div>
        }
        open={showModal}
        onCancel={() => setShowModal(false)}
        footer={null}
        width={520}
        destroyOnHidden
      >
        <Form
          form={createForm}
          layout="vertical"
          onFinish={handleCreateGRN}
          style={{ marginTop: 14 }}
        >
          <Form.Item name="poNo" label="Purchase Order" rules={[{ required: true }]}>
            <Select placeholder="Select PO Reference">
              <Select.Option value="PO-2026-1048">PO-2026-1048 (ABC Suppliers - ₹62,500)</Select.Option>
              <Select.Option value="PO-2026-1047">PO-2026-1047 (Global Tech Solutions - ₹48,750)</Select.Option>
              <Select.Option value="PO-2026-1046">PO-2026-1046 (Precision Parts Ltd - ₹35,000)</Select.Option>
            </Select>
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="invoiceNo" label="Supplier Invoice No" rules={[{ required: true }]}>
              <Input placeholder="INV-2026-XXXX" />
            </Form.Item>
            <Form.Item name="items" label="Received Items Count" rules={[{ required: true }]}>
              <Input type="number" placeholder="50" />
            </Form.Item>
          </div>

          <Form.Item name="remarks" label="Inspection Remarks">
            <Input.TextArea rows={3} placeholder="Packages intact without physical seal break..." />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              style={{
                padding: '8px 16px',
                borderRadius: 10,
                border: '1px solid #D1D5DB',
                backgroundColor: '#FFFFFF',
                color: '#374151',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: '8px 20px',
                borderRadius: 10,
                border: 'none',
                backgroundColor: '#7544D6',
                color: '#FFFFFF',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(117, 68, 214, 0.3)',
              }}
            >
              Save & Inspect
            </button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default ServiceGoodsReceivedPage;
