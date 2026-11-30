import React, { useState } from 'react';
import { 
  PackageX, 
  Search, 
  Plus, 
  Eye, 
  Download, 
  Building2, 
  RotateCcw,
  DollarSign,
  CheckCircle2
} from 'lucide-react';
import { Modal, Form, Input, Select, message } from 'antd';

interface ReturnRecord {
  id: string;
  returnNo: string;
  poNo: string;
  supplier: string;
  returnDate: string;
  reason: 'Defective' | 'Wrong Specification' | 'Damaged in Transit' | 'Excess Delivery';
  itemsCount: number;
  totalRefundAmount: number;
  status: 'Initiated' | 'Dispatched' | 'Credit Note Received' | 'Resolved';
}

const INITIAL_RETURNS: ReturnRecord[] = [
  {
    id: '1',
    returnNo: 'PR-2026-012',
    poNo: 'PO-2026-1047',
    supplier: 'Global Tech Solutions',
    returnDate: '24-11-2026',
    reason: 'Defective',
    itemsCount: 2,
    totalRefundAmount: 4500,
    status: 'Initiated'
  },
  {
    id: '2',
    returnNo: 'PR-2026-011',
    poNo: 'PO-2026-1039',
    supplier: 'Precision Parts Ltd',
    returnDate: '19-11-2026',
    reason: 'Damaged in Transit',
    itemsCount: 5,
    totalRefundAmount: 7200,
    status: 'Credit Note Received'
  },
  {
    id: '3',
    returnNo: 'PR-2026-010',
    poNo: 'PO-2026-1032',
    supplier: 'Metro Traders',
    returnDate: '15-11-2026',
    reason: 'Wrong Specification',
    itemsCount: 8,
    totalRefundAmount: 11400,
    status: 'Resolved'
  }
];

export const ServicePurchaseReturnsPage: React.FC = () => {
  const [returnsList, setReturnsList] = useState<ReturnRecord[]>(INITIAL_RETURNS);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [createForm] = Form.useForm();

  const filteredReturns = returnsList.filter(r => {
    const matchesSearch = 
      r.returnNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.poNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.supplier.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: ReturnRecord['status']) => {
    switch (status) {
      case 'Initiated':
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
            Initiated
          </span>
        );
      case 'Dispatched':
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
            Dispatched
          </span>
        );
      case 'Credit Note Received':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '3px 12px',
            borderRadius: 14,
            fontSize: 11.5,
            fontWeight: 700,
            backgroundColor: '#EDE9FE',
            color: '#7544D6'
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#7C3AED' }} />
            Credit Note Recv
          </span>
        );
      case 'Resolved':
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
            Resolved
          </span>
        );
    }
  };

  const handleCreateReturn = (values: any) => {
    const newReturn: ReturnRecord = {
      id: String(Date.now()),
      returnNo: `PR-2026-0${Math.floor(13 + Math.random() * 80)}`,
      poNo: values.poNo,
      supplier: 'Global Tech Solutions',
      returnDate: '24-11-2026',
      reason: values.reason,
      itemsCount: Number(values.items || 1),
      totalRefundAmount: Number(values.amount || 2500),
      status: 'Initiated'
    };
    setReturnsList([newReturn, ...returnsList]);
    message.success('Purchase Return recorded successfully!');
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
            <PackageX size={28} />
          </div>
          <div>
            <h1 style={{
              fontSize: 24,
              fontWeight: 900,
              color: '#1E1B4B',
              margin: 0,
              letterSpacing: '-0.3px',
            }}>
              Purchase Returns (Debit Note)
            </h1>
            <p style={{
              fontSize: 13,
              color: '#6B7280',
              margin: '4px 0 0 0',
              fontWeight: 600,
            }}>
              Manage defective goods return to suppliers, credit notes tracking, and replacement orders.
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
          Create Purchase Return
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
              Total Returns
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#1E1B4B', marginTop: 4 }}>
              15
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#6B7280', marginTop: 4 }}>
              Current Financial Year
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
            <RotateCcw size={24} />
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
              Pending Refund / Credit
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#D97706', marginTop: 4 }}>
              ₹11,700
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#D97706', marginTop: 4 }}>
              2 Pending Supplier Notes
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
              Settled Returns
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#16A34A', marginTop: 4 }}>
              ₹45,200
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#16A34A', marginTop: 4 }}>
              100% Credit Realized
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
            <CheckCircle2 size={24} />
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
              Avg Return Cycle
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#1E1B4B', marginTop: 4 }}>
              4.2 Days
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#16A34A', marginTop: 4 }}>
              Fast resolution
            </div>
          </div>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: '#DBEAFE',
            color: '#1D4ED8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <RotateCcw size={24} />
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
            <PackageX size={20} />
            <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0, color: '#FFFFFF' }}>
              Purchase Returns List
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
                placeholder="Search Return, PO, Supplier..."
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
              <option value="Initiated">Initiated</option>
              <option value="Dispatched">Dispatched</option>
              <option value="Credit Note Received">Credit Note Received</option>
              <option value="Resolved">Resolved</option>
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
                <th style={{ padding: '14px 18px' }}>Return No</th>
                <th style={{ padding: '14px 18px' }}>PO Ref</th>
                <th style={{ padding: '14px 18px' }}>Supplier</th>
                <th style={{ padding: '14px 18px' }}>Return Date</th>
                <th style={{ padding: '14px 18px' }}>Reason</th>
                <th style={{ padding: '14px 18px' }}>Items Count</th>
                <th style={{ padding: '14px 18px' }}>Refund Claim</th>
                <th style={{ padding: '14px 18px' }}>Status</th>
                <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReturns.map((item) => (
                <tr 
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F3F1F8',
                    transition: 'background-color 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FAF9FD')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#7544D6' }}>
                    {item.returnNo}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 600, color: '#1E1B4B' }}>
                    {item.poNo}
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#374151', fontWeight: 600 }}>
                      <Building2 size={15} color="#9CA3AF" />
                      {item.supplier}
                    </div>
                  </td>
                  <td style={{ padding: '14px 18px', color: '#6B7280', fontSize: 12 }}>
                    {item.returnDate}
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '2px 10px',
                      borderRadius: 12,
                      fontSize: 11.5,
                      fontWeight: 600,
                      backgroundColor: '#F3F4F6',
                      color: '#4B5563',
                    }}>
                      {item.reason}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1E1B4B' }}>
                    {item.itemsCount} units
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B' }}>
                    ₹{item.totalRefundAmount.toLocaleString('en-IN')}.00
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    {getStatusBadge(item.status)}
                  </td>
                  <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
                      <button
                        onClick={() => message.info(`Viewing ${item.returnNo}`)}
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
                        onClick={() => message.success(`Downloading Note for ${item.returnNo}`)}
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
            Create Purchase Return
          </div>
        }
        open={showModal}
        onCancel={() => setShowModal(false)}
        footer={null}
        width={500}
        destroyOnHidden
      >
        <Form
          form={createForm}
          layout="vertical"
          onFinish={handleCreateReturn}
          style={{ marginTop: 14 }}
        >
          <Form.Item name="poNo" label="Reference PO / GRN" rules={[{ required: true }]}>
            <Select placeholder="Select PO">
              <Select.Option value="PO-2026-1047">PO-2026-1047 (Global Tech Solutions)</Select.Option>
              <Select.Option value="PO-2026-1045">PO-2026-1045 (Metro Traders)</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="reason" label="Return Reason" rules={[{ required: true }]}>
            <Select placeholder="Select Reason">
              <Select.Option value="Defective">Defective / Manufacturing Fault</Select.Option>
              <Select.Option value="Damaged in Transit">Damaged in Transit</Select.Option>
              <Select.Option value="Wrong Specification">Wrong Specification</Select.Option>
              <Select.Option value="Excess Delivery">Excess Quantity Delivered</Select.Option>
            </Select>
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="items" label="Quantity to Return" rules={[{ required: true }]}>
              <Input type="number" placeholder="2" />
            </Form.Item>
            <Form.Item name="amount" label="Claim Amount (₹)" rules={[{ required: true }]}>
              <Input type="number" placeholder="4500" />
            </Form.Item>
          </div>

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
              Issue Return Note
            </button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default ServicePurchaseReturnsPage;
