import React, { useState } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  Tag,
  Space,
  Modal,
  Form,
  Row,
  Col,
  DatePicker,
  message,
} from 'antd';
import {
  Users,
  Search,
  Plus,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  Mail,
  Phone,
  Calendar,
  CheckCircle,
  Briefcase,
  MapPin,
  Clock,
  Shield,
  Award,
  Wrench,
  UserCheck,
  Building2,
  HardHat,
  UserPlus,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export interface ServiceEmployeeRecord {
  id: string;
  code: string;
  name: string;
  designation: string;
  department: string;
  phone: string;
  email: string;
  branch: string;
  joiningDate: string;
  status: 'Active' | 'On Leave' | 'Inactive';
  assignedTickets: number;
  completedTickets: number;
  specialization: string;
  rating: number;
}

const INITIAL_SERVICE_EMPLOYEES: ServiceEmployeeRecord[] = [
  {
    id: '1',
    code: 'SRV-001',
    name: 'Ramesh Kumar',
    designation: 'Senior Field Technician',
    department: 'Field Service',
    phone: '+91 98401 23456',
    email: 'ramesh.k@pqrservices.com',
    branch: 'Chennai Central Depot',
    joiningDate: '12 Jan 2023',
    status: 'Active',
    assignedTickets: 4,
    completedTickets: 142,
    specialization: 'Centrifugal Pumps & High-pressure valves',
    rating: 4.8,
  },
  {
    id: '2',
    code: 'SRV-002',
    name: 'Suresh Babu',
    designation: 'Field Service Engineer',
    department: 'Field Service',
    phone: '+91 98402 34567',
    email: 'suresh.b@pqrservices.com',
    branch: 'Coimbatore Hub',
    joiningDate: '01 Mar 2023',
    status: 'Active',
    assignedTickets: 3,
    completedTickets: 98,
    specialization: 'CNC Machine Calibration & Servo Motors',
    rating: 4.6,
  },
  {
    id: '3',
    code: 'SRV-003',
    name: 'Karthik V.',
    designation: 'HVAC Specialist',
    department: 'HVAC & Diagnostics',
    phone: '+91 98403 45678',
    email: 'karthik.v@pqrservices.com',
    branch: 'Chennai Central Depot',
    joiningDate: '15 Aug 2022',
    status: 'Active',
    assignedTickets: 2,
    completedTickets: 210,
    specialization: 'Industrial VRV Chiller Overhauls',
    rating: 4.9,
  },
  {
    id: '4',
    code: 'SRV-004',
    name: 'Dinesh Raja',
    designation: 'Assembly Technician',
    department: 'Workshop & Maintenance',
    phone: '+91 98404 56789',
    email: 'dinesh.r@pqrservices.com',
    branch: 'Madurai Depot',
    joiningDate: '10 Feb 2024',
    status: 'On Leave',
    assignedTickets: 0,
    completedTickets: 45,
    specialization: 'Gearbox Precision Balancing',
    rating: 4.4,
  },
  {
    id: '5',
    code: 'SRV-005',
    name: 'Priya Sundaram',
    designation: 'Service Coordinator',
    department: 'Dispatch & Operations',
    phone: '+91 98405 67890',
    email: 'priya.s@pqrservices.com',
    branch: 'Chennai HQ Depot',
    joiningDate: '05 Nov 2023',
    status: 'Active',
    assignedTickets: 8,
    completedTickets: 310,
    specialization: 'Customer SLA Dispatch & Parts Logistics',
    rating: 4.7,
  },
];

export const ServiceAddEmployeePage: React.FC = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<ServiceEmployeeRecord[]>(INITIAL_SERVICE_EMPLOYEES);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  // Filter employees
  const filteredEmployees = employees.filter((emp) => {
    const matchSearch =
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.designation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.specialization.toLowerCase().includes(searchTerm.toLowerCase());
    const matchDept = selectedDept === 'All' || emp.department === selectedDept;
    const matchStatus = selectedStatus === 'All' || emp.status === selectedStatus;
    return matchSearch && matchDept && matchStatus;
  });

  const handleFormFinish = (values: any) => {
    const newEmp: ServiceEmployeeRecord = {
      id: String(Date.now()),
      code: `SRV-${String(employees.length + 1).padStart(3, '0')}`,
      name: values.name,
      phone: values.phone,
      email: values.email,
      department: values.department,
      designation: values.designation,
      specialization: values.specialization || 'General Equipment Maintenance',
      branch: values.branch,
      joiningDate: values.joiningDate ? values.joiningDate.format('DD MMM YYYY') : 'Today',
      status: 'Active',
      assignedTickets: 0,
      completedTickets: 0,
      rating: 5.0,
    };

    setEmployees([newEmp, ...employees]);
    setIsModalOpen(false);
    form.resetFields();
    message.success(`Technician ${newEmp.name} (${newEmp.code}) onboarded successfully!`);
  };

  const columns = [
    {
      title: 'Technician / Staff',
      key: 'name',
      render: (_: any, r: ServiceEmployeeRecord) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              backgroundColor: '#EDE9FE',
              color: '#7544D6',
              fontWeight: 800,
              fontSize: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {r.name.charAt(0)}
          </div>
          <div>
            <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13.5 }}>{r.name}</div>
            <div style={{ fontSize: 11, color: '#7544D6', fontWeight: 700 }}>{r.code}</div>
          </div>
        </div>
      ),
    },
    {
      title: 'Department & Designation',
      key: 'dept',
      render: (_: any, r: ServiceEmployeeRecord) => (
        <div>
          <div style={{ fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>{r.department}</div>
          <div style={{ fontSize: 11.5, color: '#6B7280' }}>{r.designation}</div>
        </div>
      ),
    },
    {
      title: 'Contact Details',
      key: 'contact',
      render: (_: any, r: ServiceEmployeeRecord) => (
        <div style={{ fontSize: 12, color: '#4B5563' }}>
          <div>{r.phone}</div>
          <div style={{ color: '#9CA3AF', fontSize: 11 }}>{r.email}</div>
        </div>
      ),
    },
    {
      title: 'Technical Specialization',
      dataIndex: 'specialization',
      key: 'specialization',
      render: (spec: string) => (
        <span style={{ fontSize: 12, color: '#374151', fontWeight: 500 }}>{spec}</span>
      ),
    },
    {
      title: 'Depot / Branch',
      dataIndex: 'branch',
      key: 'branch',
      render: (b: string) => (
        <span style={{ fontSize: 12, color: '#6B7280' }}>{b}</span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (s: ServiceEmployeeRecord['status']) => (
        <Tag color={s === 'Active' ? 'success' : s === 'On Leave' ? 'warning' : 'default'} style={{ fontWeight: 700, borderRadius: 6 }}>
          {s}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, r: ServiceEmployeeRecord) => (
        <Space>
          <Button
            size="small"
            icon={<Eye size={13} />}
            onClick={() => message.info(`Viewing profile for ${r.name}`)}
          >
            View
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '0 0 32px 0', maxWidth: 1600, margin: '0 auto', fontFamily: "'Inter', sans-serif" }}>
      {/* 1. Header Banner with "+ Add Employee" button */}
      <div
        style={{
          borderRadius: 20,
          padding: '22px 28px',
          background: 'linear-gradient(135deg, #F3EEFE 0%, #FFFFFF 50%, #EDE9FE 100%)',
          border: '1px solid #ECE8F6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 20,
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 14px rgba(75, 0, 130, 0.28)',
            }}
          >
            <UserPlus size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', margin: 0 }}>
              Service Employee Management
            </h1>
            <p style={{ fontSize: 13, color: '#6B7280', margin: '4px 0 0 0', fontWeight: 600 }}>
              View all technicians and staff, or click Add Employee to open onboarding popup form.
            </p>
          </div>
        </div>

        {/* Primary Action Button that triggers Popup Modal */}
        <Button
          type="primary"
          icon={<Plus size={16} />}
          onClick={() => setIsModalOpen(true)}
          style={{
            height: 42,
            padding: '0 22px',
            borderRadius: 10,
            backgroundColor: '#7544D6',
            borderColor: '#7544D6',
            fontWeight: 800,
            fontSize: 13.5,
            boxShadow: '0 4px 14px rgba(117, 68, 214, 0.3)',
          }}
        >
          Add Employee
        </Button>
      </div>

      {/* 2. Filters & Search Bar */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 14,
          padding: '14px 18px',
          border: '1px solid #ECE8F6',
          marginBottom: 16,
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
        }}
      >
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} md={10}>
            <Input
              prefix={<Search size={15} color="#9CA3AF" />}
              placeholder="Search technician name, staff ID, designation, specialization..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ borderRadius: 8, height: 38 }}
              allowClear
            />
          </Col>
          <Col xs={12} md={5}>
            <Select
              value={selectedDept}
              onChange={setSelectedDept}
              style={{ width: '100%', height: 38 }}
            >
              <Select.Option value="All">All Departments</Select.Option>
              <Select.Option value="Field Service">Field Service</Select.Option>
              <Select.Option value="HVAC & Diagnostics">HVAC & Diagnostics</Select.Option>
              <Select.Option value="Workshop & Maintenance">Workshop & Maintenance</Select.Option>
              <Select.Option value="Dispatch & Operations">Dispatch & Operations</Select.Option>
            </Select>
          </Col>
          <Col xs={12} md={5}>
            <Select
              value={selectedStatus}
              onChange={setSelectedStatus}
              style={{ width: '100%', height: 38 }}
            >
              <Select.Option value="All">All Statuses</Select.Option>
              <Select.Option value="Active">Active</Select.Option>
              <Select.Option value="On Leave">On Leave</Select.Option>
              <Select.Option value="Inactive">Inactive</Select.Option>
            </Select>
          </Col>
          <Col xs={24} md={4} style={{ textAlign: 'right' }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: '#6B7280' }}>
              Total: {filteredEmployees.length} Staff
            </span>
          </Col>
        </Row>
      </div>

      {/* 3. Main Employee List Table shown FIRST */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 16,
          border: '1px solid #ECE8F6',
          overflow: 'hidden',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
        }}
      >
        <Table
          dataSource={filteredEmployees}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 8 }}
        />
      </div>

      {/* 4. POPUP MODAL: Add Employee Form exactly matching the user's screenshot */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 10, borderBottom: '1px solid #F1F5F9' }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: '#EDE9FE',
                color: '#7544D6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <UserPlus size={20} />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>Add New Service Employee</div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 500 }}>Enter technician onboarding & depot assignment details</div>
            </div>
          </div>
        }
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={760}
        destroyOnHidden
        style={{ top: 30 }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFormFinish}
          style={{ paddingTop: 16 }}
        >
          {/* Row 1: Technician Full Name & Mobile Contact */}
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                label={<span style={{ fontSize: 12.5, fontWeight: 700, color: '#374151' }}>* Technician Full Name</span>}
                name="name"
                rules={[{ required: true, message: 'Please enter technician full name' }]}
              >
                <Input placeholder="e.g. Anand Murugan" style={{ height: 40, borderRadius: 8 }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                label={<span style={{ fontSize: 12.5, fontWeight: 700, color: '#374151' }}>* Mobile Contact</span>}
                name="phone"
                rules={[{ required: true, message: 'Please enter mobile contact' }]}
              >
                <Input placeholder="+91 98400 00000" style={{ height: 40, borderRadius: 8 }} />
              </Form.Item>
            </Col>
          </Row>

          {/* Row 2: Service Email & Joining Date */}
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                label={<span style={{ fontSize: 12.5, fontWeight: 700, color: '#374151' }}>* Service Email</span>}
                name="email"
                rules={[{ required: true, type: 'email', message: 'Please enter corporate service email' }]}
              >
                <Input placeholder="anand.m@pqrservices.com" style={{ height: 40, borderRadius: 8 }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                label={<span style={{ fontSize: 12.5, fontWeight: 700, color: '#374151' }}>* Joining Date</span>}
                name="joiningDate"
                rules={[{ required: true, message: 'Please select joining date' }]}
              >
                <DatePicker style={{ width: '100%', height: 40, borderRadius: 8 }} placeholder="Select date" />
              </Form.Item>
            </Col>
          </Row>

          {/* Row 3: Service Department & Service Designation */}
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                label={<span style={{ fontSize: 12.5, fontWeight: 700, color: '#374151' }}>* Service Department</span>}
                name="department"
                rules={[{ required: true, message: 'Please select department' }]}
              >
                <Select placeholder="Select department" style={{ height: 40 }}>
                  <Select.Option value="Field Service">Field Service</Select.Option>
                  <Select.Option value="HVAC & Diagnostics">HVAC & Diagnostics</Select.Option>
                  <Select.Option value="Workshop & Maintenance">Workshop & Maintenance</Select.Option>
                  <Select.Option value="Dispatch & Operations">Dispatch & Operations</Select.Option>
                  <Select.Option value="AMC Contracts">AMC Contracts</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                label={<span style={{ fontSize: 12.5, fontWeight: 700, color: '#374151' }}>* Service Designation</span>}
                name="designation"
                rules={[{ required: true, message: 'Please select designation' }]}
              >
                <Select placeholder="Select designation" style={{ height: 40 }}>
                  <Select.Option value="Senior Field Technician">Senior Field Technician</Select.Option>
                  <Select.Option value="Field Service Engineer">Field Service Engineer</Select.Option>
                  <Select.Option value="HVAC Specialist">HVAC Specialist</Select.Option>
                  <Select.Option value="Assembly Technician">Assembly Technician</Select.Option>
                  <Select.Option value="Service Coordinator">Service Coordinator</Select.Option>
                  <Select.Option value="Workshop Mechanic">Workshop Mechanic</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {/* Row 4: Primary Technical Specialization & Assigned Service Branch / Depot */}
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                label={<span style={{ fontSize: 12.5, fontWeight: 700, color: '#374151' }}>* Primary Technical Specialization</span>}
                name="specialization"
                rules={[{ required: true, message: 'Please enter technical specialization' }]}
              >
                <Input placeholder="e.g. Centrifugal Pumps, Inverter PCBs, Hydraulics" style={{ height: 40, borderRadius: 8 }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                label={<span style={{ fontSize: 12.5, fontWeight: 700, color: '#374151' }}>* Assigned Service Branch / Depot</span>}
                name="branch"
                rules={[{ required: true, message: 'Please select branch/depot' }]}
              >
                <Select placeholder="Select Depot" style={{ height: 40 }}>
                  <Select.Option value="Chennai Central Depot">Chennai Central Depot</Select.Option>
                  <Select.Option value="Coimbatore Hub">Coimbatore Hub</Select.Option>
                  <Select.Option value="Madurai Depot">Madurai Depot</Select.Option>
                  <Select.Option value="Trichy Regional Center">Trichy Regional Center</Select.Option>
                  <Select.Option value="Chennai HQ Depot">Chennai HQ Depot</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {/* Footer Action Buttons */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16, paddingTop: 14, borderTop: '1px solid #F1F5F9' }}>
            <Button onClick={() => setIsModalOpen(false)} style={{ borderRadius: 8, height: 38 }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                height: 38,
                borderRadius: 8,
                backgroundColor: '#7544D6',
                borderColor: '#7544D6',
                fontWeight: 700,
                padding: '0 24px',
              }}
            >
              Save & Onboard Technician
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default ServiceAddEmployeePage;

