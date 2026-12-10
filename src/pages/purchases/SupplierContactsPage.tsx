import React, { useState } from 'react';
import { Table, Button, Tag, Modal, Form, Input, Select, message } from 'antd';
import { UserCheck, Phone, Mail, Building, Plus, Search, Users, ShoppingCart, CreditCard, Clock } from 'lucide-react';
import { SalesModuleHeader } from '../sales/SalesPages';
import { useSupplierPurchase } from '../../context/SupplierPurchaseContext';

interface SupplierContactsPageProps {
  embedded?: boolean;
}

export const SupplierContactsPage: React.FC<SupplierContactsPageProps> = ({ embedded = false }) => {
  const { suppliers, getSupplierMetrics } = useSupplierPurchase();
  const [search, setSearch] = useState('');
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

  // Aggregate all contacts across suppliers
  const allContacts = suppliers.flatMap((s) => [
    {
      id: `${s.id}-primary`,
      supplierId: s.id,
      supplierName: s.name,
      name: s.contactPerson,
      designation: 'Primary Key Contact',
      mobile: s.mobile,
      email: s.email,
      isPrimary: true,
    },
    ...s.contacts.map((c) => ({
      id: c.id,
      supplierId: s.id,
      supplierName: s.name,
      name: c.name,
      designation: c.designation,
      mobile: c.phone,
      email: c.email,
      isPrimary: c.isPrimary,
    })),
  ]);

  const filteredContacts = allContacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.supplierName.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.mobile.includes(search)
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, backgroundColor: embedded ? 'transparent' : '#F8FAFC', minHeight: embedded ? 'auto' : '100vh', padding: embedded ? '0' : '4px 0 24px' }}>
      {!embedded && (
        <>
          <SalesModuleHeader
            title="Supplier Contacts Directory"
            subtitle="Complete address book of supplier sales executives, billing representatives, and plant liaisons."
            icon={<UserCheck size={20} />}
            searchPlaceholder="Search contact name, supplier, or phone..."
            searchValue={search}
            onSearchChange={setSearch}
            primaryActionLabel="Add Contact Person"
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
          <Input
            placeholder="Search contact name, supplier, or phone..."
            prefix={<Search size={14} color="#94A3B8" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 280, height: 38, borderRadius: 8 }}
            allowClear
          />
          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={() => setIsModalOpen(true)}
            style={{ borderRadius: 8, height: 38, background: '#2563EB', borderColor: '#2563EB', fontWeight: 600 }}
          >
            Add Contact Person
          </Button>
        </div>
      )}

      <div style={{ background: '#FFFFFF', borderRadius: 14, border: '1px solid #E2E8F0', overflow: 'hidden' }}>
        <Table
          dataSource={filteredContacts}
          rowKey="id"
          pagination={{ pageSize: 8 }}
          columns={[
            {
              title: 'Contact Name & Role',
              key: 'name',
              render: (_: any, r: any) => (
                <div>
                  <div style={{ fontWeight: 800, color: '#0F172A', fontSize: 13.5 }}>{r.name}</div>
                  <div style={{ fontSize: 11.5, color: '#64748B' }}>{r.designation}</div>
                </div>
              ),
            },
            {
              title: 'Supplier Company',
              key: 'supplier',
              render: (_: any, r: any) => (
                <div>
                  <div style={{ fontWeight: 700, color: '#2563EB', fontSize: 13 }}>{r.supplierName}</div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>ID: {r.supplierId}</div>
                </div>
              ),
            },
            {
              title: 'Phone / Mobile',
              dataIndex: 'mobile',
              key: 'mobile',
              render: (t: string) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: '#334155' }}>
                  <Phone size={13} color="#3B82F6" />
                  <span>{t}</span>
                </div>
              ),
            },
            {
              title: 'Email Address',
              dataIndex: 'email',
              key: 'email',
              render: (t: string) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: '#334155' }}>
                  <Mail size={13} color="#64748B" />
                  <span>{t}</span>
                </div>
              ),
            },
            {
              title: 'Type',
              dataIndex: 'isPrimary',
              key: 'isPrimary',
              render: (isP: boolean) => (
                <Tag color={isP ? 'blue' : 'default'} style={{ borderRadius: 10, fontWeight: 700 }}>
                  {isP ? 'Primary Contact' : 'Alternate'}
                </Tag>
              ),
            },
          ]}
        />
      </div>

      <Modal
        title="Add Supplier Contact Person"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => {
            message.success(`Contact person ${values.name} recorded!`);
            setIsModalOpen(false);
            form.resetFields();
          }}
          style={{ marginTop: 14 }}
        >
          <Form.Item name="supplierId" label="Linked Supplier" rules={[{ required: true }]}>
            <Select
              options={suppliers.map((s) => ({ label: `${s.name} (${s.id})`, value: s.id }))}
              placeholder="Select supplier company"
            />
          </Form.Item>
          <Form.Item name="name" label="Full Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Ramesh Kumar" />
          </Form.Item>
          <Form.Item name="designation" label="Designation / Role" rules={[{ required: true }]}>
            <Input placeholder="e.g. Area Technical Sales Manager" />
          </Form.Item>
          <Form.Item name="phone" label="Mobile Phone" rules={[{ required: true }]}>
            <Input placeholder="e.g. +91 98401 22334" />
          </Form.Item>
          <Form.Item name="email" label="Email Address" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="e.g. ramesh@supplier.com" />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#2563EB', borderColor: '#2563EB' }}>
              Save Contact
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
