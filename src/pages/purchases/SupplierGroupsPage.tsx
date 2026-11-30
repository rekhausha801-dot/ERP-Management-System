import React, { useState } from 'react';
import { Table, Button, Tag, Modal, Form, Input, Card, Row, Col, message } from 'antd';
import { Boxes, Plus, Users, ShieldCheck, DollarSign, Edit, Trash2, ShoppingCart, CreditCard, Clock } from 'lucide-react';
import { SalesModuleHeader } from '../sales/SalesPages';
import { useSupplierPurchase } from '../../context/SupplierPurchaseContext';

interface SupplierGroupItem {
  id: string;
  name: string;
  description: string;
  supplierCount: number;
  totalSpend: number;
  defaultPaymentTerms: string;
  discountBenefit: string;
}

const INITIAL_GROUPS: SupplierGroupItem[] = [
  {
    id: 'grp-1',
    name: 'Tier 1 Preferred',
    description: 'Long-term strategic manufacturing partners with discounted high-volume credit arrangements.',
    supplierCount: 2,
    totalSpend: 7520000,
    defaultPaymentTerms: '30 - 45 Days',
    discountBenefit: '5% - 8% Special Volume Rebate',
  },
  {
    id: 'grp-2',
    name: 'OEM Manufacturers',
    description: 'Direct Original Equipment Manufacturers for paint raw materials and heavy drives.',
    supplierCount: 1,
    totalSpend: 2400000,
    defaultPaymentTerms: '30 Days',
    discountBenefit: '10% Trade Discount',
  },
  {
    id: 'grp-3',
    name: 'Local Distributors',
    description: 'Regional industrial hardware and pneumatic seal distributors providing fast next-day dispatch.',
    supplierCount: 1,
    totalSpend: 540000,
    defaultPaymentTerms: '15 Days',
    discountBenefit: 'Standard Price List',
  },
  {
    id: 'grp-4',
    name: 'Contractual Vendors',
    description: 'Facility maintenance and calibration services on scheduled quarterly agreements.',
    supplierCount: 0,
    totalSpend: 0,
    defaultPaymentTerms: 'Immediate',
    discountBenefit: 'Annual SLA Pricing',
  },
];

interface SupplierGroupsPageProps {
  embedded?: boolean;
}

export const SupplierGroupsPage: React.FC<SupplierGroupsPageProps> = ({ embedded = false }) => {
  const { suppliers, getSupplierMetrics } = useSupplierPurchase();
  const [groups, setGroups] = useState<SupplierGroupItem[]>(INITIAL_GROUPS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const totalSuppliersCount = suppliers.length;
  const enrichedSuppliers = React.useMemo(() => {
    return suppliers.map((sup) => {
      const metrics = getSupplierMetrics(sup.id);
      return {
        ...sup,
        totalPurchases: metrics.totalPurchases,
        outstandingBalance: metrics.outstandingBalance,
      };
    });
  }, [suppliers, getSupplierMetrics]);

  const aggregatedTotalPurchases = enrichedSuppliers.reduce((a, b) => a + b.totalPurchases, 0);
  const aggregatedOutstanding = enrichedSuppliers.reduce((a, b) => a + b.outstandingBalance, 0);
  const pendingSupplierPaymentsCount = enrichedSuppliers.filter((s) => s.outstandingBalance > 0).length;

  const handleCreateGroup = (values: any) => {
    const newGrp: SupplierGroupItem = {
      id: `grp-${Date.now()}`,
      name: values.name,
      description: values.description,
      supplierCount: 0,
      totalSpend: 0,
      defaultPaymentTerms: values.defaultPaymentTerms || '30 Days',
      discountBenefit: values.discountBenefit || 'Standard Terms',
    };
    setGroups([...groups, newGrp]);
    setIsModalOpen(false);
    form.resetFields();
    message.success(`Supplier group "${newGrp.name}" created!`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, backgroundColor: embedded ? 'transparent' : '#F8FAFC', minHeight: embedded ? 'auto' : '100vh', padding: embedded ? '0' : '4px 0 24px' }}>
      {!embedded && (
        <>
          <SalesModuleHeader
            title="Supplier Groups"
            subtitle="Categorize and segment vendors into preferential tiers, credit classes, and contractual categories."
            icon={<Boxes size={20} />}
            searchPlaceholder="Search supplier groups..."
            primaryActionLabel="Add Supplier Group"
            onPrimaryAction={() => setIsModalOpen(true)}
          />

          {/* 4 Summary Cards in One Single Line */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: 16,
              marginBottom: 18,
              width: '100%',
            }}
          >
            {/* Card 1: Registered Suppliers */}
            <div
              style={{
                background: 'linear-gradient(135deg, #19153B 0%, #2D1A54 50%, #583EC7 100%)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: 16,
                padding: '16px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                boxShadow: '0 8px 20px rgba(25, 21, 59, 0.2)',
                color: '#FFFFFF',
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Users size={20} color="#583EC7" />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#DDD6FE' }}>Registered Suppliers</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2 }}>
                  {totalSuppliersCount}
                </div>
                <div style={{ fontSize: 11, color: '#C4B5FD', marginTop: 2 }}>Active vendor network</div>
              </div>
            </div>

            {/* Card 2: Total Purchases */}
            <div
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 16,
                padding: '16px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                boxShadow: '0 4px 14px rgba(110, 86, 207, 0.04)',
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: '#F3F0F9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ShoppingCart size={20} color="#6E56CF" />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#64748B' }}>Total Purchases</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#19153B', lineHeight: 1.2 }}>
                  ₹{(aggregatedTotalPurchases / 100000).toFixed(2)} L
                </div>
                <div style={{ fontSize: 11, color: '#10B981', fontWeight: 600, marginTop: 2 }}>Across all purchase bills</div>
              </div>
            </div>

            {/* Card 3: Outstanding Payables */}
            <div
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 16,
                padding: '16px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                boxShadow: '0 4px 14px rgba(110, 86, 207, 0.04)',
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: '#FEE2E2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <CreditCard size={20} color="#EF4444" />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#64748B' }}>Outstanding Payables</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#EF4444', lineHeight: 1.2 }}>
                  ₹{(aggregatedOutstanding / 100000).toFixed(2)} L
                </div>
                <div style={{ fontSize: 11, color: '#EF4444', fontWeight: 600, marginTop: 2 }}>Current vendor liabilities</div>
              </div>
            </div>

            {/* Card 4: Pending Supplier Payments */}
            <div
              style={{
                background: 'linear-gradient(135deg, #19153B 0%, #2D1A54 50%, #583EC7 100%)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: 16,
                padding: '16px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                boxShadow: '0 8px 20px rgba(25, 21, 59, 0.2)',
                color: '#FFFFFF',
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Clock size={20} color="#583EC7" />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#DDD6FE' }}>Pending Supplier Payments</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2 }}>
                  {pendingSupplierPaymentsCount} Accounts
                </div>
                <div style={{ fontSize: 11, color: '#FDE047', fontWeight: 600, marginTop: 2 }}>Awaiting clearance</div>
              </div>
            </div>
          </div>
        </>
      )}

      {embedded && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={() => setIsModalOpen(true)}
            style={{ borderRadius: 8, height: 38, background: '#2563EB', borderColor: '#2563EB', fontWeight: 600 }}
          >
            Add Supplier Group
          </Button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        {groups.map((grp) => (
          <div
            key={grp.id}
            style={{
              background: '#FFFFFF',
              borderRadius: 14,
              border: '1px solid #E2E8F0',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A' }}>{grp.name}</div>
                <Tag color="blue" style={{ borderRadius: 12, fontWeight: 700 }}>
                  {grp.supplierCount} Suppliers
                </Tag>
              </div>
              <p style={{ fontSize: 12.5, color: '#64748B', marginTop: 8, minHeight: 36 }}>{grp.description}</p>
            </div>

            <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid #F1F5F9' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                <span style={{ color: '#64748B' }}>Default Terms:</span>
                <strong style={{ color: '#0F172A' }}>{grp.defaultPaymentTerms}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginTop: 4 }}>
                <span style={{ color: '#64748B' }}>Benefits:</span>
                <span style={{ color: '#16A34A', fontWeight: 700 }}>{grp.discountBenefit}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        title="Create New Supplier Group"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateGroup} style={{ marginTop: 14 }}>
          <Form.Item name="name" label="Group Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Strategic Raw Material Suppliers" />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={3} placeholder="Provide tier classification notes..." />
          </Form.Item>
          <Form.Item name="defaultPaymentTerms" label="Default Payment Terms" initialValue="30 Days">
            <Input placeholder="e.g. Net 30 Days" />
          </Form.Item>
          <Form.Item name="discountBenefit" label="Discount / Volume Benefit">
            <Input placeholder="e.g. 5% Bulk Rebate" />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#2563EB', borderColor: '#2563EB' }}>
              Create Group
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
