import React, { useState } from 'react';
import { Button, message, Tag } from 'antd';
import { FileCheck2, CheckCircle2, XCircle, Clock } from 'lucide-react';

export const ServicePurchaseApprovalsPage: React.FC = () => {
  const [items, setItems] = useState([
    {
      id: '1',
      type: 'Requisition',
      refNo: 'REQ-2026-089',
      serviceOrder: 'SR-2026-0145',
      requester: 'Ramesh (Technician)',
      item: '600V Dual IGBT Power Module',
      qty: 4,
      amount: '₹34,000.00',
      status: 'Pending',
    },
    {
      id: '2',
      type: 'Purchase Order',
      refNo: 'PO-2026-1049',
      serviceOrder: 'Stock Replenishment',
      requester: 'Service Inventory Head',
      item: 'Deep Groove Ball Bearing 6205',
      qty: 50,
      amount: '₹60,000.00',
      status: 'Pending',
    },
  ]);

  const handleAction = (id: string, action: 'Approve' | 'Reject') => {
    setItems(items.filter((it) => it.id !== id));
    message.success(`${action === 'Approve' ? 'Approved' : 'Rejected'} request successfully!`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, padding: '20px 24px', backgroundColor: '#F8F9FE', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      <div style={{ borderRadius: 24, padding: '24px 30px', background: 'linear-gradient(135deg, #F3EEFE 0%, #FFFFFF 50%, #EDE9FE 100%)', border: '1px solid #ECE8F6', display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ width: 58, height: 58, borderRadius: '50%', background: 'linear-gradient(135deg, #0D9488 0%, #0F766E 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}>
          <FileCheck2 size={28} />
        </div>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: '#1E1B4B', margin: 0 }}>Purchase Approval</h1>
          <p style={{ fontSize: 13, color: '#6B7280', margin: '4px 0 0 0', fontWeight: 600 }}>Review, authorize or reject spare parts purchase requisitions and supplier orders.</p>
        </div>
      </div>

      <div style={{ borderRadius: 20, backgroundColor: '#FFFFFF', border: '1px solid #ECE8F6', overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', background: 'linear-gradient(135deg, #0D9488 0%, #0F766E 100%)', color: '#FFFFFF', fontWeight: 900, fontSize: 14.5 }}>
          Pending Authorizations ({items.length})
        </div>
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#FAF8FD', borderBottom: '1px solid #ECE8F6' }}>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#0D9488' }}>Ref ID</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#0D9488' }}>Type</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#0D9488' }}>Service Ref</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#0D9488' }}>Requester</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#0D9488' }}>Item Required</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#0D9488' }}>Qty</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#0D9488' }}>Est. Amount</th>
                <th style={{ padding: '12px 18px', fontSize: 11.5, fontWeight: 800, color: '#0D9488', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>{it.refNo}</td>
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#0D9488', fontSize: 12 }}>{it.type}</td>
                  <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12 }}>{it.serviceOrder}</td>
                  <td style={{ padding: '14px 18px', color: '#1E1B4B', fontSize: 12, fontWeight: 600 }}>{it.requester}</td>
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>{it.item}</td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>{it.qty}</td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>{it.amount}</td>
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', gap: 8 }}>
                      <Button onClick={() => handleAction(it.id, 'Approve')} type="primary" style={{ backgroundColor: '#16A34A', borderColor: '#16A34A', fontSize: 11, height: 28, borderRadius: 8 }}>
                        Approve
                      </Button>
                      <Button onClick={() => handleAction(it.id, 'Reject')} danger style={{ fontSize: 11, height: 28, borderRadius: 8 }}>
                        Reject
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ padding: 28, textAlign: 'center', color: '#9CA3AF' }}>All pending purchase approvals have been processed.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ServicePurchaseApprovalsPage;
