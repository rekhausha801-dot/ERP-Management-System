import React, { useEffect, useState } from 'react';
import { customerService } from '../../services/customerService';
import { employeeService } from '../../services/employeeService';
import { serviceEnquiryService } from '../../services/serviceEnquiryService';
import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  Select,
  message,
  Space,
  Tag,
  Dropdown,
} from 'antd';
import {
  FileSpreadsheet,
  FileText,
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  User,
  Phone,
  Wrench,
  Calendar,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';

interface ServiceEnquiry {
  id: string;
  enquiryId: string;
  customerName: string;
  phoneNumber: string;
  serviceType: string;
  enquiryDate: string;
  status: 'New' | 'Under Review' | 'Approved' | 'Rejected';
  assignedTo: string;
  description?: string;
}

const INITIAL_ENQUIRIES: ServiceEnquiry[] = [
  {
    id: '1',
    enquiryId: 'ENQ-001',
    customerName: 'Apex Precision Tools',
    phoneNumber: '9876543210',
    serviceType: 'Machine Repair',
    enquiryDate: '21-11-2026',
    status: 'New',
    assignedTo: 'Admin',
    description: 'CNC Machine motor vibration and high noise during spin cycle.',
  },
  {
    id: '2',
    enquiryId: 'ENQ-002',
    customerName: 'ABC Industries',
    phoneNumber: '9876543211',
    serviceType: 'Maintenance',
    enquiryDate: '21-11-2026',
    status: 'Under Review',
    assignedTo: 'Murugan K',
    description: 'Quarterly hydraulic line maintenance check and pressure inspection.',
  },
  {
    id: '3',
    enquiryId: 'ENQ-003',
    customerName: 'Sri Traders',
    phoneNumber: '9876543212',
    serviceType: 'Installation',
    enquiryDate: '20-11-2026',
    status: 'Approved',
    assignedTo: 'Dinesh V',
    description: 'New industrial compressor installation and piping test.',
  },
  {
    id: '4',
    enquiryId: 'ENQ-004',
    customerName: 'Global Tech',
    phoneNumber: '9876543213',
    serviceType: 'Office Maintenance',
    enquiryDate: '19-11-2026',
    status: 'Rejected',
    assignedTo: 'Admin',
    description: 'Server room air conditioning temperature calibration.',
  },
];

export const ServiceEnquiriesPage: React.FC = () => {
  const [enquiries, setEnquiries] = useState<ServiceEnquiry[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [isNewCustomer, setIsNewCustomer] = useState(false);

  const fetchEnquiries = async () => {
    try {
      const res = await serviceEnquiryService.list({ limit: 50 });
      setEnquiries(
        (res?.items || []).map((item: any) => ({
          id: item.id,
          enquiryId: item.enquiryNo || item.id,
          customerName: item.customerName,
          phoneNumber: item.phone || '-',
          serviceType: item.serviceType,
          enquiryDate: (item.createdAt || '').split('T')[0],
          status:
            item.status === 'UNDER_REVIEW'
              ? 'Under Review'
              : item.status === 'APPROVED'
                ? 'Approved'
                : item.status === 'REJECTED'
                  ? 'Rejected'
                  : 'New',
          assignedTo: item.assignedTo || 'Unassigned',
          description: item.description,
        }))
      );
    } catch (err) {
      console.error('Failed to load service enquiries:', err);
    }
  };

  useEffect(() => {
    fetchEnquiries();
    customerService.getAll({ limit: 100 }).then((r: any) => setCustomers(Array.isArray(r) ? r : r?.items || [])).catch(() => null);
    employeeService.getAll({ limit: 100 }).then((r: any) => setEmployees(r?.items || (Array.isArray(r) ? r : []))).catch(() => null);
  }, []);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState<ServiceEnquiry | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleExportExcel = async () => {
    try {
      const blob = await serviceEnquiryService.exportEnquiries({}, 'excel');
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'service-enquiries.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      message.success('Service Enquiries exported to Excel (CSV)!');
    } catch {
      message.error('Failed to export Service Enquiries');
    }
  };

  const handleExportPDF = async () => {
    try {
      const blob = await serviceEnquiryService.exportEnquiries({}, 'pdf');
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'service-enquiries.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      message.success('Service Enquiries exported to PDF!');
    } catch {
      message.error('Failed to export PDF');
    }
  };

  const handleAddRecord = async (values: any) => {
    try {
      let resolvedCustomerId = values.customerId;
      let resolvedCustomerName = values.customerName;

      if (values.customerName === '__NEW_CUSTOMER__' || isNewCustomer) {
        const newName = (values.newCustomerName || '').trim();
        const existing = customers.find(
          (c: any) => c.name?.toLowerCase() === newName.toLowerCase()
        );
        if (existing) {
          resolvedCustomerId = existing.id;
          resolvedCustomerName = existing.name;
        } else {
          const createdCust = await customerService.create({
            name: newName,
            phone: values.phoneNumber,
          });
          resolvedCustomerId = createdCust?.id;
          resolvedCustomerName = createdCust?.name || newName;
        }
      }

      await serviceEnquiryService.create({
        customerId: resolvedCustomerId,
        customerName: resolvedCustomerName,
        phone: values.phoneNumber,
        serviceType: values.serviceType,
        description: values.description,
        assignedTo: values.assignedTo,
      });
      message.success('New Service Enquiry created successfully!');
      setIsModalOpen(false);
      setIsNewCustomer(false);
      form.resetFields();
      await fetchEnquiries();
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to create Service Enquiry');
    }
  };

  const filteredEnquiries = enquiries.filter((item) => {
    const q = searchText.toLowerCase();
    const matchesSearch =
      item.enquiryId.toLowerCase().includes(q) ||
      item.customerName.toLowerCase().includes(q) ||
      item.phoneNumber.includes(q) ||
      item.serviceType.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: ServiceEnquiry['status']) => {
    switch (status) {
      case 'New':
        return (
          <span
            style={{
              backgroundColor: '#ECFDF5',
              color: '#059669',
              fontWeight: 700,
              fontSize: 11.5,
              padding: '3px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              border: '1px solid #A7F3D0',
            }}
          >
            <CheckCircle size={12} /> New
          </span>
        );
      case 'Under Review':
        return (
          <span
            style={{
              backgroundColor: '#FFFBEB',
              color: '#D97706',
              fontWeight: 700,
              fontSize: 11.5,
              padding: '3px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              border: '1px solid #FDE68A',
            }}
          >
            <Clock size={12} /> Under Review
          </span>
        );
      case 'Approved':
        return (
          <span
            style={{
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              fontWeight: 700,
              fontSize: 11.5,
              padding: '3px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              border: '1px solid #BFDBFE',
            }}
          >
            <CheckCircle size={12} /> Approved
          </span>
        );
      case 'Rejected':
        return (
          <span
            style={{
              backgroundColor: '#FEF2F2',
              color: '#DC2626',
              fontWeight: 700,
              fontSize: 11.5,
              padding: '3px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              border: '1px solid #FECACA',
            }}
          >
            <XCircle size={12} /> Rejected
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ padding: '0 0 28px', maxWidth: 1600, margin: '0 auto' }}>
      {/* 1. Header Hero Card with Gradient Theme */}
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
            <FileText size={22} color="#FFFFFF" />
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
              Service Enquiries
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Enterprise multi-tenant data records, operational auditing, and real-time processing for Service Enquiries.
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
              placeholder="Search by Enquiry ID, Customer Name..."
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
            Showing {filteredEnquiries.length} records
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
            <ShieldCheck size={12} /> Verified Tenant Isolation
          </span>
        </div>
      </div>

      {/* 3. High-Contrast Premium Purple Header Table */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
        }}
      >
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Enquiry ID
                </th>
                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Customer Name
                </th>
                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Phone Number
                </th>
                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Service Type
                </th>
                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Enquiry Date
                </th>
                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Status
                </th>
                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Assigned To
                </th>
                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredEnquiries.map((r, i) => (
                <tr
                  key={r.id}
                  style={{
                    backgroundColor: i % 2 === 0 ? '#FFFFFF' : '#FAFAFE',
                    borderBottom: '1px solid #F3F0FA',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F5F3FF')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = i % 2 === 0 ? '#FFFFFF' : '#FAFAFE')}
                >
                  <td style={{ padding: '14px 16px' }}>
                    <span
                      style={{
                        backgroundColor: '#F3E8FF',
                        color: '#4C1D95',
                        fontWeight: 800,
                        fontSize: 11.5,
                        padding: '4px 10px',
                        borderRadius: 8,
                        display: 'inline-block',
                      }}
                    >
                      {r.enquiryId}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>
                    {r.customerName}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#4B5563', fontSize: 12, fontWeight: 500 }}>
                    {r.phoneNumber}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#374151', fontSize: 12, fontWeight: 600 }}>
                    {r.serviceType}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#6B7280', fontSize: 11.5 }}>
                    {r.enquiryDate}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    {getStatusBadge(r.status)}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#374151', fontSize: 12, fontWeight: 600 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <User size={13} color="#4C1D95" /> {r.assignedTo}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                    <Button
                      size="small"
                      icon={<Eye size={13} />}
                      onClick={() => {
                        setSelectedEnquiry(r);
                        setIsViewModalOpen(true);
                      }}
                      style={{
                        borderRadius: 14,
                        fontWeight: 700,
                        fontSize: 11.5,
                        color: '#4C1D95',
                        borderColor: '#DDD6FE',
                        backgroundColor: '#F5F3FF',
                      }}
                    >
                      View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Record Modal */}
      <Modal
        title={<span style={{ fontWeight: 800, color: '#1E1B4B' }}>Create New Service Enquiry</span>}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleAddRecord} style={{ marginTop: 16 }}>
          <Form.Item name="customerId" hidden>
            <Input />
          </Form.Item>
          <Form.Item name="customerName" label="Customer Name" rules={[{ required: true, message: 'Please select customer' }]}>
            <Select
              showSearch
              placeholder="Select customer"
              optionFilterProp="label"
              options={[
                { label: '+ New Customer', value: '__NEW_CUSTOMER__' },
                ...customers.map((c: any) => ({
                  label: `${c.name}${c.phone ? ` (${c.phone})` : ''}`,
                  value: c.name,
                  customer: c,
                })),
              ]}
              onChange={(val, option: any) => {
                if (val === '__NEW_CUSTOMER__') {
                  setIsNewCustomer(true);
                  form.setFieldsValue({ customerId: undefined, phoneNumber: '' });
                  return;
                }
                setIsNewCustomer(false);
                const cust = option?.customer;
                if (cust) {
                  form.setFieldsValue({
                    customerId: cust.id,
                    phoneNumber: cust.phone || cust.mobile || '',
                  });
                }
              }}
            />
          </Form.Item>
          {isNewCustomer && (
            <Form.Item
              name="newCustomerName"
              label="New Customer Name"
              rules={[{ required: true, message: 'Please enter new customer name' }]}
            >
              <Input placeholder="Enter new customer name" />
            </Form.Item>
          )}
          <Form.Item name="phoneNumber" label="Phone Number" rules={[{ required: true, message: 'Please enter phone number' }]}>
            <Input placeholder="e.g. 9876543210" />
          </Form.Item>
          <Form.Item name="serviceType" label="Service Type" rules={[{ required: true, message: 'Please select service type' }]}>
            <Select
              options={[
                { label: 'Machine Repair', value: 'Machine Repair' },
                { label: 'Maintenance', value: 'Maintenance' },
                { label: 'Installation', value: 'Installation' },
                { label: 'Office Maintenance', value: 'Office Maintenance' },
                { label: 'Electrical Overhaul', value: 'Electrical Overhaul' },
              ]}
              placeholder="Select service type"
            />
          </Form.Item>
          <Form.Item name="assignedTo" label="Assign To Technician / Engineer">
            <Select
              showSearch
              allowClear
              placeholder="Select employee"
              optionFilterProp="label"
              options={employees.map((emp: any) => {
                const name = `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || emp.email;
                const desig = emp.designation?.name || emp.role || 'Technician';
                return {
                  label: `${name} (${desig})`,
                  value: emp.id,
                };
              })}
            />
          </Form.Item>
          <Form.Item name="description" label="Problem Description / Scope">
            <Input.TextArea rows={3} placeholder="Describe the service enquiry details..." />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#5421A8', borderColor: '#5421A8' }}>
              Save Enquiry
            </Button>
          </div>
        </Form>
      </Modal>

      {/* View Record Details Modal */}
      <Modal
        title={<span style={{ fontWeight: 800, color: '#1E1B4B' }}>Service Enquiry - {selectedEnquiry?.enquiryId}</span>}
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={[
          <Button key="close" type="primary" onClick={() => setIsViewModalOpen(false)} style={{ background: '#5421A8' }}>
            Close
          </Button>,
        ]}
      >
        {selectedEnquiry && (
          <div style={{ padding: '8px 0', fontSize: 13 }}>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Customer Name: </span>
              <strong>{selectedEnquiry.customerName}</strong>
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Phone: </span>
              <strong>{selectedEnquiry.phoneNumber}</strong>
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Service Type: </span>
              <strong>{selectedEnquiry.serviceType}</strong>
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Enquiry Date: </span>
              <strong>{selectedEnquiry.enquiryDate}</strong>
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Status: </span>
              {getStatusBadge(selectedEnquiry.status)}
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Assigned Engineer: </span>
              <strong>{selectedEnquiry.assignedTo}</strong>
            </div>
            <div style={{ marginTop: 14, padding: 12, backgroundColor: '#F9F8FD', borderRadius: 10, border: '1px solid #ECE8F6' }}>
              <span style={{ color: '#6B7280', display: 'block', marginBottom: 4, fontWeight: 700 }}>Scope / Description:</span>
              <span>{selectedEnquiry.description || 'No additional notes provided.'}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

