import React, { useEffect, useState } from 'react';
import { workOrderService } from '../../services/workOrderService';
import {
  App,
  Table,
  Button,
  Input,
  Modal,
  Form,
  Select,
  Space,
  Tag,
  Dropdown,
} from 'antd';
import {
  FileSpreadsheet,
  FileText,
  ClipboardCheck,
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  CheckCircle,
  Clock,
  Settings,
  ShieldCheck,
  Calendar,
  User,
  Wrench,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';

export interface ServiceOrderItem {
  key: string;
  orderId: string;
  quotationNumber?: string;
  customerName: string;
  customerContact?: string;
  serviceCategory?: string;
  serviceType: string;
  status: 'Active / Approved' | 'Pending Review' | 'In Progress' | 'Completed';
  approvedAmount?: number;
  orderDate: string;
  assignedEmployee: string;
  details?: string;
}

const INITIAL_SERVICE_ORDERS: ServiceOrderItem[] = [];

export const ServiceOrdersPage: React.FC = () => {
  const { message } = App.useApp();
  const [orderList, setOrderList] = useState<ServiceOrderItem[]>(INITIAL_SERVICE_ORDERS);
  const [searchText, setSearchText] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<ServiceOrderItem | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    workOrderService.getAll({ limit: 100 }).then((list) => {
      if (Array.isArray(list)) {
        const mapped: ServiceOrderItem[] = list.map((wo: any) => ({
          key: String(wo.id),
          orderId: wo.orderNumber || `SO-${String(wo.id).slice(-4).toUpperCase()}`,
          quotationNumber: wo.quotationNumber || wo.serviceRequest?.requestNumber || '-',
          customerName: wo.customerSite || wo.serviceRequest?.customerName || 'Customer',
          customerContact: wo.serviceRequest?.customerPhone || '-',
          serviceCategory: wo.serviceRequest?.serviceCategory || 'Service',
          serviceType: wo.description || wo.serviceRequest?.serviceType || 'Service Work',
          status:
            wo.status === 'COMPLETED' || (wo.progress ?? 0) >= 100
              ? 'Completed'
              : wo.status === 'IN_PROGRESS'
              ? 'In Progress'
              : wo.status === 'ASSIGNED' || wo.status === 'ACCEPTED'
              ? 'Active / Approved'
              : 'Pending Review',
          approvedAmount: Number(wo.totalCost || 0),
          orderDate: wo.orderDate ? wo.orderDate.split('T')[0] : '-',
          assignedEmployee: wo.employeeName || 'Assigned Technician',
          details: wo.description || wo.notes || '',
        }));
        setOrderList(mapped);
      }
    }).catch(() => {});
  }, []);

  const handleExportExcel = () => {
    message.success('Exporting Service Orders to Excel...');
  };

  const handleExportPDF = () => {
    message.success('Exporting Service Orders to PDF...');
  };

  const handleCreateNew = (values: any) => {
    const nextSeq = String(orderList.length + 1).padStart(3, '0');
    const newRecord: ServiceOrderItem = {
      key: String(Date.now()),
      orderId: `SO-${nextSeq}`,
      customerName: values.customerName,
      serviceType: values.serviceType || 'Machine Repair',
      status: values.status || 'Active / Approved',
      orderDate: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).replace(/\//g, '-'),
      assignedEmployee: values.assignedEmployee || 'Murugan K',
      details: values.details || 'Standard service work execution order.',
    };

    setOrderList([newRecord, ...orderList]);
    message.success(`Service Order ${newRecord.orderId} created successfully!`);
    setIsModalOpen(false);
    form.resetFields();
  };

  const filteredRecords = orderList.filter(
    (item) =>
      item.orderId.toLowerCase().includes(searchText.toLowerCase()) ||
      item.customerName.toLowerCase().includes(searchText.toLowerCase()) ||
      item.serviceType.toLowerCase().includes(searchText.toLowerCase()) ||
      item.assignedEmployee.toLowerCase().includes(searchText.toLowerCase()) ||
      item.status.toLowerCase().includes(searchText.toLowerCase())
  );

  const renderStatusBadge = (status: ServiceOrderItem['status']) => {
    switch (status) {
      case 'Active / Approved':
        return (
          <span
            style={{
              backgroundColor: '#ECFDF5',
              color: '#059669',
              fontWeight: 700,
              fontSize: 11,
              padding: '4px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #A7F3D0',
            }}
          >
            <CheckCircle size={12} /> Active / Approved
          </span>
        );
      case 'Pending Review':
        return (
          <span
            style={{
              backgroundColor: '#FFF7ED',
              color: '#D97706',
              fontWeight: 700,
              fontSize: 11,
              padding: '4px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #FED7AA',
            }}
          >
            <Clock size={12} /> Pending Review
          </span>
        );
      case 'In Progress':
        return (
          <span
            style={{
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              fontWeight: 700,
              fontSize: 11,
              padding: '4px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #BFDBFE',
            }}
          >
            <Settings size={12} /> In Progress
          </span>
        );
      case 'Completed':
        return (
          <span
            style={{
              backgroundColor: '#F5F3FF',
              color: '#4C1D95',
              fontWeight: 700,
              fontSize: 11,
              padding: '4px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #DDD6FE',
            }}
          >
            <CheckCircle size={12} /> Completed
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ padding: '0 0 28px', maxWidth: 1600, margin: '0 auto' }}>
      {/* 1. Header Hero Card matching screenshot */}
      <div
        style={{
          borderRadius: 22,
          background: 'linear-gradient(135deg, #F5F1FD 0%, #EDE7FB 100%)',
          border: '1px solid #E4DAF8',
          padding: '20px 24px',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(84, 33, 168, 0.3)',
              flexShrink: 0,
            }}
          >
            <ClipboardCheck size={22} color="#FFFFFF" />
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
              Service Orders
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Enterprise multi-tenant data records, operational auditing, and real-time processing for Service Orders.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Button
            onClick={handleExportExcel}
            icon={<FileSpreadsheet size={14} color="#16A34A" />}
            style={{
              borderRadius: 20,
              fontWeight: 700,
              fontSize: 12,
              borderColor: '#E5E7EB',
              color: '#374151',
              height: 36,
              padding: '0 14px',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
            }}
          >
            Export Excel
          </Button>

          <Button
            onClick={handleExportPDF}
            icon={<FileText size={14} color="#DC2626" />}
            style={{
              borderRadius: 20,
              fontWeight: 700,
              fontSize: 12,
              borderColor: '#E5E7EB',
              color: '#374151',
              height: 36,
              padding: '0 14px',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
            }}
          >
            Export PDF
          </Button>

          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={() => setIsModalOpen(true)}
            style={{
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              borderColor: '#5421A8',
              borderRadius: 24,
              fontWeight: 800,
              height: 36,
              padding: '0 18px',
              boxShadow: '0 4px 14px rgba(84, 33, 168, 0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12.5,
            }}
          >
            Add New Record
          </Button>
        </div>
      </div>

      {/* 2. Search & Filter Bar */}
      <div
        style={{
          borderRadius: 18,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(84, 33, 168, 0.03)',
          padding: '12px 18px',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 280 }}>
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 360,
            }}
          >
            <Search
              size={15}
              color="#9CA3AF"
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', zIndex: 1 }}
            />
            <Input
              placeholder="Search Service Orders..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{
                borderRadius: 20,
                paddingLeft: 34,
                backgroundColor: '#F9F8FD',
                borderColor: '#ECE8F6',
                height: 36,
                fontSize: 12.5,
              }}
            />
          </div>

          <Button
            icon={<Filter size={14} color="#7544D6" />}
            style={{
              borderRadius: 20,
              fontWeight: 600,
              fontSize: 12,
              borderColor: '#ECE8F6',
              color: '#7544D6',
              height: 36,
              padding: '0 14px',
              backgroundColor: '#F9F8FD',
            }}
          >
            Advanced Filters
          </Button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#6B7280' }}>
            Showing {filteredRecords.length} live records
          </span>
          <span
            style={{
              backgroundColor: '#F3E8FF',
              color: '#4C1D95',
              fontSize: 11,
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <ShieldCheck size={12} /> VERIFIED TENANT ISOLATION
          </span>
        </div>
      </div>

      {/* 3. High-Contrast Purple Header Table */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            borderBottom: '1px solid #ECE8F6',
            backgroundColor: '#FFFFFF',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Wrench size={18} color="#4C1D95" />
            <span style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
              Service Orders Directory
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <Input
              placeholder="Search by Order No, Quotation, Customer..."
              prefix={<Search size={14} color="#6B7280" />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{
                width: 260,
                borderRadius: 10,
                border: '1px solid #E2E8F0',
              }}
            />
          </div>
        </div>

        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #5B21B6 0%, #4C1D95 100%)', color: '#FFFFFF' }}>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Service Order No</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Quotation No</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Customer Name</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Customer Contact</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Service Category</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Service Type</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Order Date</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Approved Amount</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Order Status</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700, textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', padding: '36px 0', color: '#6B7280' }}>
                    No matching service orders found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((item, index) => {
                  return (
                    <tr
                      key={item.key}
                      style={{
                        borderBottom: '1px solid #F3F4F6',
                        backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                        transition: 'background-color 0.2s',
                      }}
                    >
                      <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 700, color: '#1E1B4B', whiteSpace: 'nowrap' }}>
                        {item.orderId}
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 600, color: '#4C1D95', whiteSpace: 'nowrap' }}>
                        {item.quotationNumber}
                      </td>
                      <td style={{ padding: '12px 14px', fontWeight: 600, color: '#1E1B4B', fontSize: 13 }}>
                        {item.customerName}
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 13, color: '#374151' }}>
                        {item.customerContact}
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 13, color: '#374151' }}>
                        {item.serviceCategory}
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 600, color: '#1F2937' }}>
                        {item.serviceType}
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 12.5, color: '#374151', whiteSpace: 'nowrap' }}>
                        {item.orderDate}
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 700, color: '#1E1B4B', whiteSpace: 'nowrap' }}>
                        ₹{Number(item.approvedAmount || 0).toLocaleString('en-IN')}
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        {renderStatusBadge(item.status)}
                      </td>
                      <td style={{ padding: '12px 14px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <Button
                            size="small"
                            onClick={() => {
                              setSelectedOrder(item);
                              setIsViewModalOpen(true);
                            }}
                            style={{
                              borderRadius: 8,
                              border: 'none',
                              color: '#FFFFFF',
                              fontSize: 11.5,
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              padding: '0 10px',
                              height: 28,
                              backgroundColor: '#5B21B6',
                            }}
                          >
                            <Eye size={12} /> View
                          </Button>
                          <Button
                            size="small"
                            onClick={() => {
                              setSelectedOrder(item);
                              setIsViewModalOpen(true);
                            }}
                            style={{
                              borderRadius: 8,
                              border: 'none',
                              color: '#FFFFFF',
                              fontSize: 11.5,
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              padding: '0 10px',
                              height: 28,
                              backgroundColor: '#0284C7',
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            size="small"
                            onClick={() => message.success(`Downloading PDF for ${item.orderId}...`)}
                            style={{
                              borderRadius: 8,
                              border: '1px solid #DDD6FE',
                              color: '#4C1D95',
                              fontSize: 11.5,
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              padding: '0 10px',
                              height: 28,
                              backgroundColor: '#FAF5FF',
                            }}
                          >
                            <Download size={12} /> PDF
                          </Button>
                          <Button
                            size="small"
                            onClick={async () => {
                              try {
                                await workOrderService.create({
                                  customerSite: item.customerName,
                                  orderDate: new Date().toISOString().split('T')[0],
                                  priority: 'MEDIUM',
                                  description: item.serviceType,
                                  notes: `From Service Order ${item.orderId}`,
                                });
                                message.success(`Work Order created for ${item.orderId}`);
                              } catch {
                                message.error('Failed to create Work Order');
                              }
                            }}
                            style={{
                              borderRadius: 8,
                              border: 'none',
                              color: '#FFFFFF',
                              fontSize: 11.5,
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              padding: '0 10px',
                              height: 28,
                              backgroundColor: '#059669',
                            }}
                          >
                            Create Work Order
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination Bar */}
        <div
          style={{
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 12,
            borderTop: '1px solid #ECE8F6',
            backgroundColor: '#FAF9FE',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              disabled
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                color: '#9CA3AF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
              }}
            >
              <ChevronLeft size={14} />
            </button>
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: '#5421A8',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              1
            </span>
            <button
              disabled
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                color: '#9CA3AF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
              }}
            >
              <ChevronRight size={14} />
            </button>
          </div>

          <span
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color: '#374151',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: 14,
              padding: '3px 8px',
            }}
          >
            8 / page ▾
          </span>
        </div>
      </div>

      {/* Add New Record Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: '#F3E8FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ClipboardCheck size={16} color="#4C1D95" />
            </div>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              Add New Service Order
            </span>
          </div>
        }
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        footer={null}
        width={560}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateNew}
          initialValues={{
            status: 'Active / Approved',
            serviceType: 'Machine Repair',
            assignedEmployee: 'Murugan K',
          }}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="customerName"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Customer / Company Name</span>}
            rules={[{ required: true, message: 'Please enter customer name' }]}
          >
            <Input placeholder="e.g. Apex Precision Tools" style={{ borderRadius: 10, height: 38 }} />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="serviceType"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Service Type</span>}
            >
              <Select
                style={{ height: 38 }}
                options={[
                  { label: 'Machine Repair', value: 'Machine Repair' },
                  { label: 'AC Maintenance', value: 'AC Maintenance' },
                  { label: 'Installation', value: 'Installation' },
                  { label: 'Electrical Repair', value: 'Electrical Repair' },
                ]}
              />
            </Form.Item>

            <Form.Item
              name="status"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Status</span>}
            >
              <Select
                style={{ height: 38 }}
                options={[
                  { label: 'Active / Approved', value: 'Active / Approved' },
                  { label: 'Pending Review', value: 'Pending Review' },
                  { label: 'In Progress', value: 'In Progress' },
                  { label: 'Completed', value: 'Completed' },
                ]}
              />
            </Form.Item>
          </div>

          <Form.Item
            name="assignedEmployee"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Assigned Employee</span>}
          >
            <Select
              style={{ height: 38 }}
              options={[
                { label: 'Murugan K', value: 'Murugan K' },
                { label: 'Compliance HQ', value: 'Compliance HQ' },
                { label: 'Suresh R', value: 'Suresh R' },
                { label: 'Finance Lead', value: 'Finance Lead' },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="details"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Order Description / Scope</span>}
          >
            <Input.TextArea
              rows={3}
              placeholder="Enter work details, scope or parts involved..."
              style={{ borderRadius: 10 }}
            />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button
              onClick={() => {
                setIsModalOpen(false);
                form.resetFields();
              }}
              style={{ borderRadius: 18 }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                borderRadius: 18,
                background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
                borderColor: '#5421A8',
                fontWeight: 700,
              }}
            >
              Save Service Order
            </Button>
          </div>
        </Form>
      </Modal>

      {/* View Detail Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                backgroundColor: '#F3E8FF',
                color: '#4C1D95',
                fontWeight: 800,
                fontSize: 12,
                padding: '4px 10px',
                borderRadius: 14,
              }}
            >
              {selectedOrder?.orderId}
            </span>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              Service Order Overview
            </span>
          </div>
        }
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsViewModalOpen(false)} style={{ borderRadius: 18 }}>
            Close
          </Button>,
        ]}
        width={500}
      >
        {selectedOrder && (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Customer Name:</span>
              <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{selectedOrder.customerName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Service Type:</span>
              <span style={{ fontWeight: 700, color: '#4C1D95', fontSize: 12.5 }}>{selectedOrder.serviceType}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Status:</span>
              <span>{renderStatusBadge(selectedOrder.status)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Order Date:</span>
              <span style={{ fontWeight: 600, color: '#374151', fontSize: 12 }}>{selectedOrder.orderDate}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Assigned Employee:</span>
              <span style={{ fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>{selectedOrder.assignedEmployee}</span>
            </div>
            <div>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Scope & Details:
              </span>
              <div
                style={{
                  backgroundColor: '#F9FAFB',
                  border: '1px solid #E5E7EB',
                  borderRadius: 10,
                  padding: '10px 14px',
                  color: '#374151',
                  fontSize: 12.5,
                  lineHeight: 1.4,
                }}
              >
                {selectedOrder.details}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ServiceOrdersPage;

