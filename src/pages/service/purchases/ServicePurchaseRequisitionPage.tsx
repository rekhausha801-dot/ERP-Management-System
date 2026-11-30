import React, { useState } from 'react';
import { Button, message, Modal, Form, Input, Select } from 'antd';
import {
  FilePlus2,
  Plus,
} from 'lucide-react';

interface RequisitionItem {
  id: string;
  reqNo: string;
  date: string;
  serviceJobNo: string;
  requestedBy: string;
  partName: string;
  quantity: number;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending Approval' | 'Approved' | 'PO Created' | 'Rejected';
}

const INITIAL_REQS: RequisitionItem[] = [
  {
    id: '1',
    reqNo: 'REQ-2026-089',
    date: '24-11-2026',
    serviceJobNo: 'SR-2026-0145',
    requestedBy: 'Ramesh (Technician)',
    partName: '600V Dual IGBT Power Module',
    quantity: 4,
    priority: 'High',
    status: 'Pending Approval',
  },
  {
    id: '2',
    reqNo: 'REQ-2026-088',
    date: '23-11-2026',
    serviceJobNo: 'SR-2026-0144',
    requestedBy: 'Suresh (Technician)',
    partName: 'Deep Groove Ball Bearing 6205',
    quantity: 10,
    priority: 'Medium',
    status: 'Approved',
  },
  {
    id: '3',
    reqNo: 'REQ-2026-087',
    date: '22-11-2026',
    serviceJobNo: 'SR-2026-0140',
    requestedBy: 'Karthik (Lead Engineer)',
    partName: 'Schneider VFD Series 3 Cooling Fan',
    quantity: 2,
    priority: 'Low',
    status: 'PO Created',
  },
];

export const ServicePurchaseRequisitionPage: React.FC = () => {
  const [reqs, setReqs] = useState<RequisitionItem[]>(INITIAL_REQS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleCreate = (values: any) => {
    const newReq: RequisitionItem = {
      id: String(Date.now()),
      reqNo: `REQ-2026-${Math.floor(100 + Math.random() * 900)}`,
      date: '24-11-2026',
      serviceJobNo: values.serviceJobNo,
      requestedBy: values.requestedBy,
      partName: values.partName,
      quantity: Number(values.quantity || 1),
      priority: values.priority || 'Medium',
      status: 'Pending Approval',
    };
    setReqs([newReq, ...reqs]);
    message.success('Purchase Requisition submitted for approval!');
    setIsModalOpen(false);
    form.resetFields();
  };

  const renderPriorityBadge = (priority: RequisitionItem['priority']) => {
    switch (priority) {
      case 'High':
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '4px 14px',
              borderRadius: 14,
              fontSize: 11.5,
              fontWeight: 700,
              backgroundColor: '#FEE2E2',
              color: '#DC2626',
            }}
          >
            High
          </span>
        );
      case 'Medium':
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '4px 14px',
              borderRadius: 14,
              fontSize: 11.5,
              fontWeight: 700,
              backgroundColor: '#FEF3C7',
              color: '#D97706',
            }}
          >
            Medium
          </span>
        );
      case 'Low':
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '4px 14px',
              borderRadius: 14,
              fontSize: 11.5,
              fontWeight: 700,
              backgroundColor: '#FEF9C3',
              color: '#CA8A04',
            }}
          >
            Low
          </span>
        );
    }
  };

  const renderStatusBadge = (status: RequisitionItem['status']) => {
    switch (status) {
      case 'Pending Approval':
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '4px 14px',
              borderRadius: 14,
              fontSize: 11.5,
              fontWeight: 700,
              backgroundColor: '#EDE9FE',
              color: '#6D28D9',
              textAlign: 'center',
              lineHeight: 1.2,
            }}
          >
            Pending<br />Approval
          </span>
        );
      case 'Approved':
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '4px 14px',
              borderRadius: 14,
              fontSize: 11.5,
              fontWeight: 700,
              backgroundColor: '#DCFCE7',
              color: '#16A34A',
            }}
          >
            Approved
          </span>
        );
      case 'PO Created':
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '4px 14px',
              borderRadius: 14,
              fontSize: 11.5,
              fontWeight: 700,
              backgroundColor: '#F3E8FF',
              color: '#7E22CE',
            }}
          >
            PO Created
          </span>
        );
      case 'Rejected':
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '4px 14px',
              borderRadius: 14,
              fontSize: 11.5,
              fontWeight: 700,
              backgroundColor: '#FEE2E2',
              color: '#DC2626',
            }}
          >
            Rejected
          </span>
        );
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        padding: '24px 28px',
        backgroundColor: '#F8FAFC',
        minHeight: '100vh',
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* 1. Header Banner - Matching exact blue user reference */}
      <div
        style={{
          borderRadius: 24,
          padding: '24px 32px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 18,
              backgroundColor: '#1D4ED8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 8px 18px rgba(29, 78, 216, 0.28)',
            }}
          >
            <FilePlus2 size={28} />
          </div>
          <div>
            <h1
              style={{
                fontSize: 24,
                fontWeight: 900,
                color: '#0F172A',
                margin: 0,
                letterSpacing: '-0.3px',
              }}
            >
              Purchase Requisition
            </h1>
            <p
              style={{
                fontSize: 13,
                color: '#64748B',
                margin: '4px 0 0 0',
                fontWeight: 600,
              }}
            >
              Request materials and replacement spare parts for active service orders.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          style={{
            height: 42,
            padding: '0 24px',
            borderRadius: 14,
            backgroundColor: '#1D4ED8',
            color: '#FFFFFF',
            fontWeight: 800,
            fontSize: 13.5,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(29, 78, 216, 0.35)',
            transition: 'all 0.2s',
          }}
        >
          <Plus size={16} />
          <span>New Requisition</span>
        </button>
      </div>

      {/* 2. Requisitions List Table with Royal Blue Header */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
          overflow: 'hidden',
        }}
      >
        {/* Table Banner Header in Royal Blue */}
        <div
          style={{
            padding: '14px 24px',
            backgroundColor: '#1D4ED8',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FilePlus2 size={18} />
            <span style={{ fontSize: 15, fontWeight: 800 }}>Material Requisitions List</span>
          </div>
          <button
            onClick={() => message.success('Exporting Requisition list...')}
            style={{
              padding: '6px 20px',
              borderRadius: 14,
              backgroundColor: 'rgba(255, 255, 255, 0.18)',
              border: '1px solid rgba(255, 255, 255, 0.45)',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: 12,
              cursor: 'pointer',
              transition: 'background-color 0.2s',
            }}
          >
            Export
          </button>
        </div>

        {/* Data Table */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                <th style={{ padding: '14px 20px', fontSize: 12, fontWeight: 800, color: '#1E3A8A' }}>Req No</th>
                <th style={{ padding: '14px 20px', fontSize: 12, fontWeight: 800, color: '#1E3A8A' }}>Date</th>
                <th style={{ padding: '14px 20px', fontSize: 12, fontWeight: 800, color: '#1E3A8A' }}>Service Job Ref</th>
                <th style={{ padding: '14px 20px', fontSize: 12, fontWeight: 800, color: '#1E3A8A' }}>Requested By</th>
                <th style={{ padding: '14px 20px', fontSize: 12, fontWeight: 800, color: '#1E3A8A' }}>Part Required</th>
                <th style={{ padding: '14px 20px', fontSize: 12, fontWeight: 800, color: '#1E3A8A' }}>Qty</th>
                <th style={{ padding: '14px 20px', fontSize: 12, fontWeight: 800, color: '#1E3A8A' }}>Priority</th>
                <th style={{ padding: '14px 20px', fontSize: 12, fontWeight: 800, color: '#1E3A8A' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {reqs.map((r) => (
                <tr 
                  key={r.id} 
                  style={{ borderBottom: '1px solid #F1F5F9', transition: 'background-color 0.15s' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <td style={{ padding: '16px 20px', fontWeight: 900, color: '#0F172A', fontSize: 13 }}>
                    {r.reqNo}
                  </td>
                  <td style={{ padding: '16px 20px', color: '#64748B', fontSize: 12.5, whiteSpace: 'nowrap' }}>
                    {r.date}
                  </td>
                  <td style={{ padding: '16px 20px', fontWeight: 800, color: '#1D4ED8', fontSize: 13 }}>
                    {r.serviceJobNo}
                  </td>
                  <td style={{ padding: '16px 20px', color: '#0F172A', fontSize: 12.5, fontWeight: 600 }}>
                    {r.requestedBy}
                  </td>
                  <td style={{ padding: '16px 20px', fontWeight: 700, color: '#0F172A', fontSize: 13 }}>
                    {r.partName}
                  </td>
                  <td style={{ padding: '16px 20px', fontWeight: 900, color: '#0F172A', fontSize: 13.5 }}>
                    {r.quantity}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    {renderPriorityBadge(r.priority)}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    {renderStatusBadge(r.status)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Requisition Modal */}
      <Modal
        title={
          <div style={{ fontSize: 17, fontWeight: 800, color: '#0F172A' }}>
            Create Material Purchase Requisition
          </div>
        }
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleCreate} style={{ marginTop: 14 }}>
          <Form.Item name="serviceJobNo" label="Service Request / Job ID" rules={[{ required: true }]}>
            <Input placeholder="e.g. SR-2026-0145" />
          </Form.Item>
          <Form.Item name="requestedBy" label="Requested By" rules={[{ required: true }]}>
            <Input placeholder="e.g. Ramesh (Technician)" />
          </Form.Item>
          <Form.Item name="partName" label="Part Name / Specification" rules={[{ required: true }]}>
            <Input placeholder="e.g. 600V Dual IGBT Power Module" />
          </Form.Item>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="quantity" label="Quantity Needed" rules={[{ required: true }]}>
              <Input type="number" placeholder="e.g. 2" />
            </Form.Item>
            <Form.Item name="priority" label="Priority" initialValue="High">
              <Select
                options={[
                  { label: 'High', value: 'High' },
                  { label: 'Medium', value: 'Medium' },
                  { label: 'Low', value: 'Low' },
                ]}
              />
            </Form.Item>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button 
              type="primary" 
              htmlType="submit" 
              style={{ backgroundColor: '#1D4ED8', borderColor: '#1D4ED8', fontWeight: 700 }}
            >
              Submit Requisition
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default ServicePurchaseRequisitionPage;
