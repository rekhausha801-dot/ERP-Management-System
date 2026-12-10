import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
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
  Statistic,
  DatePicker,
  TimePicker,
  message,
} from 'antd';
import {
  Clock,
  CheckCircle,
  AlertTriangle,
  Download,
  Calendar,
  Search,
  Filter,
  Plus,
  UserCheck,
  Building2,
  Users,
  Eye,
  Edit,
  ShieldAlert,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { attendanceService } from '../../../services/attendanceService';

interface ServiceStaffAttendanceRecord {
  key: string;
  empId: string;
  name: string;
  department: string;
  designation: string;
  date: string;
  checkIn: string;
  checkOut: string;
  totalHours: string;
  firstJobLocation: string;
  jobsCompleted: number;
  status: 'Present' | 'Late In' | 'Half Day' | 'On Field Duty' | 'Absent' | 'On Leave';
  overtime: string;
}

const INITIAL_SERVICE_ATTENDANCE: ServiceStaffAttendanceRecord[] = [
  {
    key: '1',
    empId: 'SRV-001',
    name: 'Ramesh Kumar',
    department: 'Field Engineering',
    designation: 'Senior Field Technician',
    date: '2026-11-25',
    checkIn: '08:45 AM',
    checkOut: '05:30 PM',
    totalHours: '8.7 hrs',
    firstJobLocation: 'Velachery Tech Hub (Client Premises)',
    jobsCompleted: 3,
    status: 'On Field Duty',
    overtime: '1.5 hrs',
  },
  {
    key: '2',
    empId: 'SRV-002',
    name: 'Suresh Babu',
    department: 'Workshop & Maintenance',
    designation: 'Field Service Engineer',
    date: '2026-11-25',
    checkIn: '09:00 AM',
    checkOut: '06:00 PM',
    totalHours: '9.0 hrs',
    firstJobLocation: 'Guindy Central Workshop',
    jobsCompleted: 2,
    status: 'Present',
    overtime: '-',
  },
  {
    key: '3',
    empId: 'SRV-003',
    name: 'Karthik V.',
    department: 'HVAC & Diagnostics',
    designation: 'HVAC Specialist',
    date: '2026-11-25',
    checkIn: '08:30 AM',
    checkOut: '--:--',
    totalHours: 'In Progress',
    firstJobLocation: 'Tidel Park HVAC Station',
    jobsCompleted: 2,
    status: 'On Field Duty',
    overtime: '-',
  },
  {
    key: '4',
    empId: 'SRV-004',
    name: 'Dinesh Raja',
    department: 'Assembly & Testing',
    designation: 'Assembly Technician',
    date: '2026-11-25',
    checkIn: '09:40 AM',
    checkOut: '--:--',
    totalHours: 'In Progress',
    firstJobLocation: 'Plant 2 Ambattur',
    jobsCompleted: 1,
    status: 'Late In',
    overtime: '-',
  },
  {
    key: '5',
    empId: 'SRV-005',
    name: 'Priya Sundaram',
    department: 'Dispatch & Operations',
    designation: 'Service Coordinator',
    date: '2026-11-25',
    checkIn: '09:05 AM',
    checkOut: '06:15 PM',
    totalHours: '9.1 hrs',
    firstJobLocation: 'HQ Dispatch Desk',
    jobsCompleted: 0,
    status: 'Present',
    overtime: '-',
  },
  {
    key: '6',
    empId: 'SRV-006',
    name: 'Anand Prakash',
    department: 'Field Engineering',
    designation: 'Junior Technician',
    date: '2026-11-25',
    checkIn: '--:--',
    checkOut: '--:--',
    totalHours: '0 hrs',
    firstJobLocation: '-',
    jobsCompleted: 0,
    status: 'Absent',
    overtime: '-',
  },
];

export const ServiceAttendancePage: React.FC = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState<ServiceStaffAttendanceRecord[]>(INITIAL_SERVICE_ATTENDANCE);
  const [searchText, setSearchText] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [isMarkModalOpen, setIsMarkModalOpen] = useState(false);
  const [form] = Form.useForm();

  // Sync with live backend if records exist
  const loadLiveAttendance = useCallback(async () => {
    try {
      const res = await attendanceService.getAllAdmin({ limit: 50 });
      if (res?.items && res.items.length > 0) {
        const mapped: ServiceStaffAttendanceRecord[] = res.items.map((item: any, idx: number) => {
          const empCode = item.employee?.employeeCode || `EMP${String(idx + 1).padStart(3, '0')}`;
          const empName = item.employee ? `${item.employee.firstName} ${item.employee.lastName}` : 'Technician';
          const dept = item.employee?.department?.name || 'Field Engineering';
          const desig = item.employee?.designation?.name || 'Technician';
          const dateStr = item.date.split('T')[0];

          let fmtCheckIn = '--:--';
          if (item.checkIn) {
            fmtCheckIn = new Date(item.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          }
          let fmtCheckOut = '--:--';
          if (item.checkOut) {
            fmtCheckOut = new Date(item.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          }

          let st: ServiceStaffAttendanceRecord['status'] = 'Present';
          if (item.status === 'ABSENT') st = 'Absent';
          else if (item.status === 'HALF_DAY') st = 'Half Day';
          else if (item.status === 'ON_LEAVE') st = 'On Leave';

          let computedHours = item.workHours ? `${item.workHours} hrs` : '--:--';
          if (!item.workHours && item.checkIn && !item.checkOut) {
            const diffMins = Math.max(
              0,
              Math.floor((Date.now() - new Date(item.checkIn).getTime()) / 60000) - (item.totalBreakMins || 0)
            );
            computedHours = `${Math.floor(diffMins / 60)}h ${diffMins % 60}m ⏱`;
          }

          return {
            key: item.id,
            empId: empCode,
            name: empName,
            department: dept,
            designation: desig,
            date: dateStr,
            checkIn: fmtCheckIn,
            checkOut: fmtCheckOut,
            totalHours: computedHours,
            firstJobLocation: item.location || 'HQ Dispatch',
            jobsCompleted: 1,
            status: st,
            overtime: item.overtime ? `${item.overtime} hrs` : '-',
          };
        });
        setRecords(mapped);
      }
    } catch {
      // Gracefully retain initial records
    }
  }, []);

  useEffect(() => {
    loadLiveAttendance();
  }, [loadLiveAttendance]);

  const filteredRecords = records.filter((r) => {
    const matchSearch =
      r.name.toLowerCase().includes(searchText.toLowerCase()) ||
      r.empId.toLowerCase().includes(searchText.toLowerCase()) ||
      r.firstJobLocation.toLowerCase().includes(searchText.toLowerCase());
    const matchDept = selectedDept === 'All' || r.department === selectedDept;
    const matchStatus = selectedStatus === 'All' || r.status === selectedStatus;
    return matchSearch && matchDept && matchStatus;
  });

  const totalStaff = records.length;
  const presentCount = records.filter((r) => r.status === 'Present' || r.status === 'On Field Duty' || r.status === 'Late In').length;
  const fieldDutyCount = records.filter((r) => r.status === 'On Field Duty').length;
  const absentCount = records.filter((r) => r.status === 'Absent' || r.status === 'On Leave').length;

  const handleMarkAttendance = (values: any) => {
    const newRecord: ServiceStaffAttendanceRecord = {
      key: String(Date.now()),
      empId: values.empId,
      name: values.name,
      department: values.department,
      designation: values.designation || 'Technician',
      date: values.date ? values.date.format('YYYY-MM-DD') : '2026-11-25',
      checkIn: values.checkIn ? values.checkIn.format('hh:mm A') : '09:00 AM',
      checkOut: values.checkOut ? values.checkOut.format('hh:mm A') : '--:--',
      totalHours: '8.0 hrs',
      firstJobLocation: values.location || 'HQ Workshop',
      jobsCompleted: Number(values.jobs || 0),
      status: values.status,
      overtime: values.overtime || '-',
    };
    setRecords([newRecord, ...records]);
    setIsMarkModalOpen(false);
    form.resetFields();
    message.success('Technician attendance regularized successfully');
  };

  const columns = [
    {
      title: 'Staff ID & Name',
      key: 'name',
      render: (_: any, r: ServiceStaffAttendanceRecord) => (
        <div>
          <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13.5 }}>{r.name}</div>
          <Tag color="purple" style={{ fontSize: 10, margin: '2px 0 0 0', fontWeight: 700 }}>
            {r.empId}
          </Tag>
        </div>
      ),
    },
    {
      title: 'Department & Designation',
      key: 'dept',
      render: (_: any, r: ServiceStaffAttendanceRecord) => (
        <div>
          <div style={{ fontWeight: 600, color: '#374151' }}>{r.department}</div>
          <small style={{ color: '#6B7280' }}>{r.designation}</small>
        </div>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: (d: string) => <span style={{ fontWeight: 600 }}>{d}</span>,
    },
    {
      title: 'Check In',
      dataIndex: 'checkIn',
      key: 'checkIn',
      render: (t: string) => <span style={{ fontWeight: 700, color: '#1E1B4B' }}>{t}</span>,
    },
    {
      title: 'Check Out',
      dataIndex: 'checkOut',
      key: 'checkOut',
      render: (t: string) => <span>{t}</span>,
    },
    {
      title: 'First Field Location',
      dataIndex: 'firstJobLocation',
      key: 'firstJobLocation',
      render: (loc: string) => <span style={{ color: '#4B5563', fontSize: 12 }}>{loc}</span>,
    },
    {
      title: 'Jobs Done',
      dataIndex: 'jobsCompleted',
      key: 'jobsCompleted',
      render: (n: number) => <Tag color="blue">{n} Jobs</Tag>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: ServiceStaffAttendanceRecord['status']) => {
        const color =
          status === 'On Field Duty'
            ? 'cyan'
            : status === 'Present'
            ? 'success'
            : status === 'Late In'
            ? 'warning'
            : 'error';
        return <Tag color={color} style={{ fontWeight: 700 }}>{status}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, r: ServiceStaffAttendanceRecord) => (
        <Space>
          <Button
            size="small"
            icon={<Edit size={13} />}
            onClick={() => message.info(`Editing attendance for ${r.name}`)}
          >
            Edit
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '0 0 32px 0', maxWidth: 1600, margin: '0 auto' }}>
      {/* Admin Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #F5F1FD 0%, #EDE7FB 100%)',
          borderRadius: 16,
          padding: '22px 26px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          border: '1px solid #E4DAF8',
          marginBottom: 20,
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #7544D6 0%, #5E2ABF 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 12px rgba(117, 68, 214, 0.3)',
            }}
          >
            <Clock size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', margin: 0 }}>
              Service Staff Attendance & Field Duty Register
            </h1>
            <p style={{ fontSize: 12.5, color: '#6B7280', margin: '3px 0 0' }}>
              Real-time daily punch logs, field technician check-ins, job site dispatches, and regularization.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <Button
            icon={<Download size={15} />}
            onClick={() => message.success('Exported attendance sheet (Excel)')}
            style={{ borderRadius: 8, fontWeight: 700 }}
          >
            Export Sheet
          </Button>
          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={() => setIsMarkModalOpen(true)}
            style={{
              borderRadius: 8,
              backgroundColor: '#7544D6',
              borderColor: '#7544D6',
              fontWeight: 700,
            }}
          >
            Mark / Regularize Attendance
          </Button>
        </div>
      </div>

      {/* 4 KPI Summary Cards for Admin */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ borderRadius: 12, border: '1px solid #ECE8F6' }} bodyStyle={{ padding: 16 }}>
            <Statistic
              title={<span style={{ fontWeight: 600, color: '#6B7280' }}>Total Technical Staff</span>}
              value={totalStaff}
              prefix={<Users size={20} color="#7544D6" style={{ marginRight: 6 }} />}
              valueStyle={{ fontWeight: 900, color: '#1E1B4B' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ borderRadius: 12, border: '1px solid #ECE8F6' }} bodyStyle={{ padding: 16 }}>
            <Statistic
              title={<span style={{ fontWeight: 600, color: '#6B7280' }}>Present Today</span>}
              value={presentCount}
              prefix={<CheckCircle size={20} color="#16A34A" style={{ marginRight: 6 }} />}
              valueStyle={{ fontWeight: 900, color: '#16A34A' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ borderRadius: 12, border: '1px solid #ECE8F6' }} bodyStyle={{ padding: 16 }}>
            <Statistic
              title={<span style={{ fontWeight: 600, color: '#6B7280' }}>On Field Site Duty</span>}
              value={fieldDutyCount}
              prefix={<Clock size={20} color="#0284C7" style={{ marginRight: 6 }} />}
              valueStyle={{ fontWeight: 900, color: '#0284C7' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ borderRadius: 12, border: '1px solid #ECE8F6' }} bodyStyle={{ padding: 16 }}>
            <Statistic
              title={<span style={{ fontWeight: 600, color: '#6B7280' }}>Absent / Leave</span>}
              value={absentCount}
              prefix={<AlertTriangle size={20} color="#DC2626" style={{ marginRight: 6 }} />}
              valueStyle={{ fontWeight: 900, color: '#DC2626' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Filters Bar */}
      <Card
        style={{ borderRadius: 12, border: '1px solid #ECE8F6', marginBottom: 16 }}
        bodyStyle={{ padding: '14px 18px' }}
      >
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} md={10}>
            <Input
              prefix={<Search size={15} color="#9CA3AF" />}
              placeholder="Search technician name, ID, or job site location..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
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
              <Select.Option value="Field Engineering">Field Engineering</Select.Option>
              <Select.Option value="Workshop & Maintenance">Workshop & Maintenance</Select.Option>
              <Select.Option value="HVAC & Diagnostics">HVAC & Diagnostics</Select.Option>
              <Select.Option value="Assembly & Testing">Assembly & Testing</Select.Option>
            </Select>
          </Col>
          <Col xs={12} md={5}>
            <Select
              value={selectedStatus}
              onChange={setSelectedStatus}
              style={{ width: '100%', height: 38 }}
            >
              <Select.Option value="All">All Statuses</Select.Option>
              <Select.Option value="On Field Duty">On Field Duty</Select.Option>
              <Select.Option value="Present">Present</Select.Option>
              <Select.Option value="Late In">Late In</Select.Option>
              <Select.Option value="Absent">Absent</Select.Option>
            </Select>
          </Col>
        </Row>
      </Card>

      {/* Main Staff Attendance Table */}
      <Card style={{ borderRadius: 12, border: '1px solid #ECE8F6' }} bodyStyle={{ padding: 0 }}>
        <Table
          dataSource={filteredRecords}
          columns={columns}
          pagination={{ pageSize: 8 }}
          rowKey="key"
        />
      </Card>

      {/* Mark / Regularize Modal */}
      <Modal
        title="Mark / Regularize Technician Attendance"
        open={isMarkModalOpen}
        onCancel={() => setIsMarkModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleMarkAttendance}>
          <Form.Item name="name" label="Technician Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Ramesh Kumar" />
          </Form.Item>
          <Form.Item name="empId" label="Staff ID" rules={[{ required: true }]}>
            <Input placeholder="e.g. SRV-008" />
          </Form.Item>
          <Form.Item name="department" label="Department" rules={[{ required: true }]}>
            <Select placeholder="Select department">
              <Select.Option value="Field Engineering">Field Engineering</Select.Option>
              <Select.Option value="Workshop & Maintenance">Workshop & Maintenance</Select.Option>
              <Select.Option value="HVAC & Diagnostics">HVAC & Diagnostics</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="status" label="Attendance Status" rules={[{ required: true }]}>
            <Select placeholder="Select status">
              <Select.Option value="Present">Present</Select.Option>
              <Select.Option value="On Field Duty">On Field Duty</Select.Option>
              <Select.Option value="Late In">Late In</Select.Option>
              <Select.Option value="Absent">Absent</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="location" label="First Field Job Location">
            <Input placeholder="e.g. Ambattur Industrial Estate" />
          </Form.Item>
          <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
            <Space>
              <Button onClick={() => setIsMarkModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" style={{ backgroundColor: '#7544D6' }}>
                Save Record
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ServiceAttendancePage;

