import React, { useState } from 'react';
import { Card, Table, Tag, Button, Input, Space, Modal, Form, InputNumber, message, Tooltip, Row, Col, Statistic } from 'antd';
import { Percent, Search, Plus, Edit2, Trash2, CheckCircle2, FileSpreadsheet, ShieldCheck, ArrowRight } from 'lucide-react';

interface GstRateItem {
  id: string;
  hsnSacCode: string;
  description: string;
  cgst: number;
  sgst: number;
  igst: number;
  effectiveDate: string;
  status: 'Active' | 'Inactive';
}

const INITIAL_GST_RATES: GstRateItem[] = [
  { id: '1', hsnSacCode: '9987', description: 'Maintenance & Repair Services', cgst: 9, sgst: 9, igst: 18, effectiveDate: '01-07-2017', status: 'Active' },
  { id: '2', hsnSacCode: '9983', description: 'Professional & Technical Engineering', cgst: 9, sgst: 9, igst: 18, effectiveDate: '01-07-2017', status: 'Active' },
  { id: '3', hsnSacCode: '9954', description: 'General Construction & Industrial Works', cgst: 9, sgst: 9, igst: 18, effectiveDate: '01-07-2017', status: 'Active' },
  { id: '4', hsnSacCode: '8415', description: 'Air Conditioning Machines & Spare Parts', cgst: 14, sgst: 14, igst: 28, effectiveDate: '01-07-2017', status: 'Active' },
  { id: '5', hsnSacCode: '8413', description: 'Pumps for Liquids & Hydraulic Units', cgst: 6, sgst: 6, igst: 12, effectiveDate: '01-07-2017', status: 'Active' },
  { id: '6', hsnSacCode: '9986', description: 'Support Services & Installation AMC', cgst: 9, sgst: 9, igst: 18, effectiveDate: '01-07-2017', status: 'Active' },
  { id: '7', hsnSacCode: '0000', description: 'Exempted Services & Supplies', cgst: 0, sgst: 0, igst: 0, effectiveDate: '01-07-2017', status: 'Active' },
];

export const GstRatesPage: React.FC = () => {
  const [rates, setRates] = useState<GstRateItem[]>(INITIAL_GST_RATES);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GstRateItem | null>(null);
  const [form] = Form.useForm();

  const filtered = rates.filter(
    (r) =>
      r.hsnSacCode.toLowerCase().includes(search.toLowerCase()) ||
      r.description.toLowerCase().includes(search.toLowerCase()) ||
      String(r.igst).includes(search)
  );

  const handleOpenAdd = () => {
    setEditingItem(null);
    form.resetFields();
    form.setFieldsValue({
      cgst: 9,
      sgst: 9,
      igst: 18,
      status: 'Active',
      effectiveDate: new Date().toISOString().split('T')[0],
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: GstRateItem) => {
    setEditingItem(item);
    form.setFieldsValue(item);
    setIsModalOpen(true);
  };

  const handleSave = (values: any) => {
    if (editingItem) {
      setRates((prev) =>
        prev.map((r) => (r.id === editingItem.id ? { ...r, ...values } : r))
      );
      message.success(`GST Rate for ${values.hsnSacCode} updated!`);
    } else {
      const newItem: GstRateItem = {
        id: String(Date.now()),
        ...values,
      };
      setRates([newItem, ...rates]);
      message.success(`New GST Rate for ${values.hsnSacCode} added!`);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setRates((prev) => prev.filter((r) => r.id !== id));
    message.success('GST Rate entry removed.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 24 }}>
      {/* Header Banner */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          rowGap: 14,
          columnGap: 20,
          padding: '16px 22px',
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 245, 254, 0.9) 100%)',
          borderRadius: 18,
          border: '1px solid #EAE4F5',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(84, 33, 168, 0.28)',
              color: '#FFFFFF',
            }}
          >
            <Percent size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 900, color: '#211044', margin: 0 }}>
              GST Rates & Slab Master
            </h1>
            <p style={{ fontSize: 12, color: '#6B7280', margin: '3px 0 0 0' }}>
              Configure HSN/SAC codes, CGST, SGST, IGST tax percentages, and statutory slabs.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={handleOpenAdd}
            style={{
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              border: 'none',
              borderRadius: 20,
              fontWeight: 700,
              height: 38,
              padding: '0 18px',
              boxShadow: '0 4px 12px rgba(84, 33, 168, 0.3)',
            }}
          >
            Add GST Rate
          </Button>
        </div>
      </div>

      {/* KPI Slabs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
        {[
          { label: 'Standard Services Rate', rate: '18% IGST', sub: '9% CGST + 9% SGST', color: '#7544D6' },
          { label: 'Machinery & Spares', rate: '28% / 12%', sub: 'Heavy Industrial Goods', color: '#2563EB' },
          { label: 'Active Slabs Configured', rate: `${rates.length} Slabs`, sub: 'All verified for 2026-27', color: '#059669' },
        ].map((item, i) => (
          <div
            key={i}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 16,
              border: '1px solid #ECE8F6',
              padding: '16px 20px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
            }}
          >
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
              {item.label}
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: item.color, margin: '4px 0' }}>
              {item.rate}
            </div>
            <div style={{ fontSize: 11.5, color: '#9CA3AF' }}>{item.sub}</div>
          </div>
        ))}
      </div>

      {/* Table Container */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
        }}
      >
        {/* Table Top bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 20px',
            borderBottom: '1px solid #F5F3FB',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: 20,
              padding: '6px 14px',
              width: 280,
            }}
          >
            <Search size={14} color="#7544D6" style={{ marginRight: 8 }} />
            <input
              placeholder="Search HSN/SAC or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ border: 'none', outline: 'none', width: '100%', fontSize: 12.5 }}
            />
          </div>

          <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 600 }}>
            Total <strong style={{ color: '#5421A8' }}>{filtered.length}</strong> tax slabs
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto', width: '100%', padding: '0 16px 16px' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', borderTopLeftRadius: 10, borderBottomLeftRadius: 10 }}>HSN / SAC Code</th>
                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>Description / Services</th>
                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', textAlign: 'center' }}>CGST</th>
                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', textAlign: 'center' }}>SGST</th>
                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', textAlign: 'center' }}>Total IGST</th>
                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>Effective From</th>
                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', textAlign: 'center' }}>Status</th>
                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', textAlign: 'center', borderTopRightRadius: 10, borderBottomRightRadius: 10 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, idx) => (
                <tr key={item.id} style={{ borderBottom: '1px solid #F3F4F6', backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAFAFD' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ fontWeight: 800, color: '#4C1D95', backgroundColor: '#F3E8FF', padding: '4px 10px', borderRadius: 8, fontSize: 12 }}>
                      {item.hsnSacCode}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: '#1E1B4B', fontSize: 13 }}>
                    {item.description}
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'center', fontWeight: 700, color: '#4B5563' }}>
                    {item.cgst}%
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'center', fontWeight: 700, color: '#4B5563' }}>
                    {item.sgst}%
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                    <span style={{ fontWeight: 800, color: '#1E40AF', backgroundColor: '#EFF6FF', padding: '3px 10px', borderRadius: 12, fontSize: 12.5 }}>
                      {item.igst}%
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#6B7280', fontSize: 12 }}>
                    {item.effectiveDate}
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                    <span style={{ padding: '3px 10px', borderRadius: 12, fontSize: 11, fontWeight: 700, backgroundColor: '#DEF7EC', color: '#03543F' }}>
                      {item.status}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                    <Space size="small">
                      <Button size="small" type="text" icon={<Edit2 size={14} color="#7544D6" />} onClick={() => handleOpenEdit(item)} />
                      <Button size="small" type="text" danger icon={<Trash2 size={14} />} onClick={() => handleDelete(item.id)} />
                    </Space>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        title={editingItem ? 'Edit GST Rate' : 'Add New GST Rate Slab'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={500}
      >
        <Form form={form} layout="vertical" onFinish={handleSave} style={{ marginTop: 16 }}>
          <Form.Item label="HSN / SAC Code" name="hsnSacCode" rules={[{ required: true }]}>
            <Input placeholder="e.g. 9987" />
          </Form.Item>
          <Form.Item label="Description" name="description" rules={[{ required: true }]}>
            <Input placeholder="e.g. Maintenance & Repair" />
          </Form.Item>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item label="CGST (%)" name="cgst" rules={[{ required: true }]}>
                <InputNumber min={0} max={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="SGST (%)" name="sgst" rules={[{ required: true }]}>
                <InputNumber min={0} max={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="IGST (%)" name="igst" rules={[{ required: true }]}>
                <InputNumber min={0} max={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#7544D6', borderColor: '#7544D6' }}>
              Save GST Rate
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default GstRatesPage;

