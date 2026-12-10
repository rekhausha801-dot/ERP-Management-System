import React, { useMemo, useState } from 'react';
import {
  App,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Drawer,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tag,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  Eye,
  FileText,
  HelpCircle,
  Inbox,
  Plus,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import dayjs from 'dayjs';
import { serviceRequestService } from '../../services/serviceRequestService';
import { employeeService } from '../../services/employeeService';

type PriorityLevel = 'Low' | 'Medium' | 'High' | 'Urgent';
type RequestStatus =
  | 'Pending'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'More Info Required'
  | 'Converted to Ticket';

interface ServiceRequestRecord {
  id: string;
  requestId: string;
  requestDate: string;
  customerId: string;
  customerName: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  serviceAddress: string;
  serviceCategory: string;
  serviceType: string;
  serviceLocation: string;
  equipmentName: string;
  serialNumber: string;
  problemDescription: string;
  priority: PriorityLevel;
  preferredDate: string;
  preferredTime: string;
  submittedBy: string;
  assignedTo: string;
  requestSource: string;
  attachments: string;
  internalNotes: string;
  status: RequestStatus;
  rejectionReason?: string;
  moreInfoMessage?: string;
}

const INITIAL_REQUESTS: ServiceRequestRecord[] = [
  {
    id: '1',
    requestId: 'SR-0001',
    requestDate: '2026-11-28',
    customerId: 'CUST-101',
    customerName: 'Karthik Subramanian',
    companyName: 'ABC Technologies',
    contactPerson: 'Karthik Subramanian',
    phone: '+91 98401 11223',
    email: 'karthik@abctech.in',
    serviceAddress: '42 Mount Road, Guindy, Chennai - 600032',
    serviceCategory: 'HVAC & Cooling',
    serviceType: 'AC Repair',
    serviceLocation: 'Chennai - Guindy',
    equipmentName: 'Daikin Split AC 2.0 Ton',
    serialNumber: 'DK-AC-2024-8841',
    problemDescription: 'Outdoor compressor not turning on and cooling dropped in server room.',
    priority: 'High',
    preferredDate: '2026-12-02',
    preferredTime: '10:30 AM',
    submittedBy: 'Customer',
    assignedTo: 'Not Assigned',
    requestSource: 'Customer Portal',
    attachments: 'ac_error_code.jpg',
    internalNotes: 'Urgent server room cooling requirement.',
    status: 'Pending',
  },
  {
    id: '2',
    requestId: 'SR-0002',
    requestDate: '2026-11-29',
    customerId: 'CUST-102',
    customerName: 'Meenakshi Sundaram',
    companyName: 'XYZ Industries',
    contactPerson: 'Meenakshi Sundaram',
    phone: '+91 98450 33445',
    email: 'facilities@xyzindustries.in',
    serviceAddress: '18 SIDCO Industrial Estate, Ambattur, Chennai - 600058',
    serviceCategory: 'Electrical',
    serviceType: 'Electrical Maintenance',
    serviceLocation: 'Chennai - Ambattur',
    equipmentName: '3-Phase Main LT Panel',
    serialNumber: 'LT-PNL-9910',
    problemDescription: 'Frequent breaker tripping on Bay-2 assembly line.',
    priority: 'Urgent',
    preferredDate: '2026-12-01',
    preferredTime: '09:00 AM',
    submittedBy: 'Office Staff',
    assignedTo: 'Ramesh Kumar',
    requestSource: 'Phone Call',
    attachments: 'panel_load_log.pdf',
    internalNotes: 'Safety inspection required before restart.',
    status: 'Under Review',
  },
  {
    id: '3',
    requestId: 'SR-0003',
    requestDate: '2026-11-27',
    customerId: 'CUST-103',
    customerName: 'Senthil Nathan',
    companyName: 'Greenfield Company',
    contactPerson: 'Senthil Nathan',
    phone: '+91 97890 55667',
    email: 'ops@greenfield.co.in',
    serviceAddress: '75 Avinashi Road, Peelamedu, Coimbatore - 641004',
    serviceCategory: 'Power Backup',
    serviceType: 'Generator Service',
    serviceLocation: 'Coimbatore - Peelamedu',
    equipmentName: 'Kirloskar 125 kVA DG Set',
    serialNumber: 'KG-125-4432',
    problemDescription: 'Scheduled 500-hour preventive maintenance and oil filter replacement.',
    priority: 'Medium',
    preferredDate: '2026-12-03',
    preferredTime: '11:00 AM',
    submittedBy: 'Customer',
    assignedTo: 'Dinesh V',
    requestSource: 'Customer Portal',
    attachments: 'dg_service_card.pdf',
    internalNotes: 'AMC covered service.',
    status: 'Approved',
  },
  {
    id: '4',
    requestId: 'SR-0004',
    requestDate: '2026-11-25',
    customerId: 'CUST-104',
    customerName: 'Anitha Rajendran',
    companyName: 'Bright Office',
    contactPerson: 'Anitha Rajendran',
    phone: '+91 94430 77889',
    email: 'admin@brightoffice.in',
    serviceAddress: '12 Anna Nagar East, Madurai - 625020',
    serviceCategory: 'Plumbing & Civil',
    serviceType: 'Plumbing Repair',
    serviceLocation: 'Madurai - Anna Nagar',
    equipmentName: 'Booster Water Pump 2HP',
    serialNumber: 'WP-2HP-1104',
    problemDescription: 'Minor pipe leakage near rooftop tank valve.',
    priority: 'Low',
    preferredDate: '2026-12-05',
    preferredTime: '02:00 PM',
    submittedBy: 'Customer',
    assignedTo: 'Not Assigned',
    requestSource: 'Email',
    attachments: 'None',
    internalNotes: 'Outside current service contract scope.',
    status: 'Rejected',
    rejectionReason: 'Civil plumbing outside active HVAC/Electrical AMC scope.',
  },
  {
    id: '5',
    requestId: 'SR-0005',
    requestDate: '2026-11-30',
    customerId: 'CUST-105',
    customerName: 'Prakash Narayan',
    companyName: 'Royal Industries',
    contactPerson: 'Prakash Narayan',
    phone: '+91 99400 88990',
    email: 'maintenance@royalind.in',
    serviceAddress: '104 SIPCOT Phase II, Hosur - 635109',
    serviceCategory: 'Industrial Machinery',
    serviceType: 'Equipment Maintenance',
    serviceLocation: 'Hosur - SIPCOT',
    equipmentName: 'Atlas Copco Air Compressor',
    serialNumber: 'AC-GA30-7721',
    problemDescription: 'Abnormal vibration and pressure drop during continuous shift.',
    priority: 'High',
    preferredDate: '2026-12-04',
    preferredTime: '10:00 AM',
    submittedBy: 'Office Staff',
    assignedTo: 'Suresh R',
    requestSource: 'Customer Portal',
    attachments: 'compressor_gauge.png',
    internalNotes: 'Requested serial plate photo and last service date.',
    status: 'More Info Required',
    moreInfoMessage: 'Please share the compressor pressure gauge reading and last oil change date.',
  },
];

const PRIORITY_ORDER: Record<PriorityLevel, number> = {
  Low: 1,
  Medium: 2,
  High: 3,
  Urgent: 4,
};

const PRIORITY_BADGE: Record<PriorityLevel, { color: string; bg: string }> = {
  Low: { color: '#475569', bg: '#F1F5F9' },
  Medium: { color: '#1D4ED8', bg: '#EFF6FF' },
  High: { color: '#D97706', bg: '#FFFBEB' },
  Urgent: { color: '#DC2626', bg: '#FEF2F2' },
};

const STATUS_TAG: Record<RequestStatus, { color: string }> = {
  Pending: { color: 'orange' },
  'Under Review': { color: 'blue' },
  Approved: { color: 'green' },
  Rejected: { color: 'red' },
  'More Info Required': { color: 'purple' },
  'Converted to Ticket': { color: 'cyan' },
};

export const CustomerServiceRequestsPage: React.FC = () => {
  const { message } = App.useApp();

  const [requests, setRequests] = useState<ServiceRequestRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const mapBackendStatus = (qs: string): RequestStatus => {
    switch ((qs || '').toUpperCase()) {
      case 'UNDER_REVIEW':
        return 'Under Review';
      case 'APPROVED':
        return 'Approved';
      case 'REJECTED':
        return 'Rejected';
      case 'MORE_INFO_REQUIRED':
        return 'More Info Required';
      case 'CONVERTED_TO_TICKET':
        return 'Converted to Ticket';
      default:
        return 'Pending';
    }
  };

  const mapBackendPriority = (p: string): PriorityLevel => {
    switch ((p || '').toUpperCase()) {
      case 'LOW':
        return 'Low';
      case 'HIGH':
        return 'High';
      case 'CRITICAL':
      case 'URGENT':
        return 'Urgent';
      default:
        return 'Medium';
    }
  };

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const list = await serviceRequestService.getAll({ limit: 100 });
      if (Array.isArray(list)) {
        const mapped: ServiceRequestRecord[] = list.map((item: any) => ({
          id: item.id,
          requestId: item.requestNumber || `SR-${item.id.slice(-4).toUpperCase()}`,
          requestDate: item.requestDate ? item.requestDate.split('T')[0] : '',
          customerId: item.customerId || 'CUST',
          customerName: item.customerName || item.customer?.name || 'Customer',
          companyName: item.companyName || item.customer?.name || item.customerName || 'Company',
          contactPerson: item.contactPerson || item.customerName || 'Contact',
          phone: item.phoneNumber || item.customer?.phone || '',
          email: item.email || item.customer?.email || '',
          serviceAddress: item.location || item.customer?.address || '',
          serviceCategory: item.serviceCategory?.name || 'General Service',
          serviceType: item.serviceType || item.serviceCategory?.name || 'Service',
          serviceLocation: item.location || 'Chennai',
          equipmentName: item.equipmentName || '-',
          serialNumber: item.serialNumber || '-',
          problemDescription: item.description || '',
          priority: mapBackendPriority(item.priority),
          preferredDate: item.requiredDate ? item.requiredDate.split('T')[0] : '',
          preferredTime: item.preferredTime || '10:00 AM',
          submittedBy: item.submittedBy || 'Customer',
          assignedTo: item.assignedToName || 'Not Assigned',
          requestSource: item.requestSource || 'Customer Portal',
          attachments: 'None',
          internalNotes: item.internalNotes || '',
          status: mapBackendStatus(item.queueStatus),
          rejectionReason: item.rejectionReason,
          moreInfoMessage: item.moreInfoMessage,
        }));
        setRequests(mapped);
      }
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchRequests();
  }, []);
  const [searchText, setSearchText] = useState('');
  const [serviceTypeFilter, setServiceTypeFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState<dayjs.Dayjs | null>(null);

  // Drawers & Modals
  const [viewItem, setViewItem] = useState<ServiceRequestRecord | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ServiceRequestRecord | null>(null);
  const [approveItem, setApproveItem] = useState<ServiceRequestRecord | null>(null);
  const [rejectItem, setRejectItem] = useState<ServiceRequestRecord | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [moreInfoItem, setMoreInfoItem] = useState<ServiceRequestRecord | null>(null);
  const [moreInfoMsg, setMoreInfoMsg] = useState('');
  const [assignItem, setAssignItem] = useState<ServiceRequestRecord | null>(null);
  const [assignEmployeeName, setAssignEmployeeName] = useState<string>('');
  const [assignEmployeeEmail, setAssignEmployeeEmail] = useState<string>('');
  const [assignNotes, setAssignNotes] = useState<string>('');
  const [employees, setEmployees] = useState<any[]>([]);

  React.useEffect(() => {
    employeeService.getAll({ limit: 100 }).then((res) => {
      if (res?.items?.length) setEmployees(res.items);
    }).catch(() => {});
  }, []);

  const [form] = Form.useForm();

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if (searchText.trim()) {
        const q = searchText.toLowerCase();
        const match =
          r.requestId.toLowerCase().includes(q) ||
          r.customerName.toLowerCase().includes(q) ||
          r.companyName.toLowerCase().includes(q) ||
          r.phone.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (serviceTypeFilter !== 'All' && r.serviceType !== serviceTypeFilter) return false;
      if (priorityFilter !== 'All' && r.priority !== priorityFilter) return false;
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (dateFilter && r.requestDate !== dateFilter.format('YYYY-MM-DD')) return false;
      return true;
    });
  }, [requests, searchText, serviceTypeFilter, priorityFilter, statusFilter, dateFilter]);

  const counts = useMemo(() => {
    return {
      total: requests.length,
      pending: requests.filter((r) => r.status === 'Pending').length,
      underReview: requests.filter((r) => r.status === 'Under Review').length,
      approved: requests.filter((r) => r.status === 'Approved').length,
      rejected: requests.filter((r) => r.status === 'Rejected').length,
    };
  }, [requests]);

  const resetFilters = () => {
    setSearchText('');
    setServiceTypeFilter('All');
    setPriorityFilter('All');
    setStatusFilter('All');
    setDateFilter(null);
  };

  const handleExportCSV = () => {
    const header =
      'Request ID,Request Date,Company,Customer,Phone,Service Type,Location,Equipment,Priority,Preferred Date,Assigned To,Status\n';
    const rows = filteredRequests
      .map(
        (r) =>
          `"${r.requestId}","${r.requestDate}","${r.companyName}","${r.customerName}","${r.phone}","${r.serviceType}","${r.serviceLocation}","${r.equipmentName}","${r.priority}","${r.preferredDate}","${r.assignedTo}","${r.status}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `service_requests_queue_${dayjs().format('YYYY-MM-DD')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    message.success('Exported Service Requests Queue to CSV');
  };

  const handleSaveRequest = async (values: any) => {
    const prefDate = values.preferredDate
      ? values.preferredDate.format('YYYY-MM-DD')
      : dayjs().add(2, 'day').format('YYYY-MM-DD');

    try {
      if (editingItem) {
        await serviceRequestService.update(editingItem.id, {
          ...values,
          preferredDate: prefDate,
        });
        message.success(`Updated service request ${editingItem.requestId}`);
      } else {
        await serviceRequestService.create({
          ...values,
          preferredDate: prefDate,
        });
        message.success('Service request created successfully!');
      }
      setIsFormModalOpen(false);
      setEditingItem(null);
      form.resetFields();
      fetchRequests();
    } catch (err: any) {
      message.error(err.message || 'Failed to save service request');
    }
  };

  const handleConfirmApprove = async () => {
    if (!approveItem) return;
    try {
      await serviceRequestService.approve(approveItem.id);
      if (viewItem?.id === approveItem.id) {
        setViewItem({ ...approveItem, status: 'Approved' });
      }
      message.success(`Request ${approveItem.requestId} approved!`);
      setApproveItem(null);
      fetchRequests();
    } catch (err: any) {
      message.error(err.message || 'Failed to approve request');
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectItem) return;
    if (!rejectReason.trim()) {
      message.error('Please enter a rejection reason');
      return;
    }
    try {
      await serviceRequestService.reject(rejectItem.id, rejectReason.trim());
      if (viewItem?.id === rejectItem.id) {
        setViewItem({ ...rejectItem, status: 'Rejected', rejectionReason: rejectReason.trim() });
      }
      message.success(`Request ${rejectItem.requestId} rejected.`);
      setRejectItem(null);
      setRejectReason('');
      fetchRequests();
    } catch (err: any) {
      message.error(err.message || 'Failed to reject request');
    }
  };

  const handleConfirmMoreInfo = async () => {
    if (!moreInfoItem) return;
    if (!moreInfoMsg.trim()) {
      message.error('Please enter a message for the customer');
      return;
    }
    try {
      await serviceRequestService.requestMoreInfo(moreInfoItem.id, moreInfoMsg.trim());
      if (viewItem?.id === moreInfoItem.id) {
        setViewItem({
          ...moreInfoItem,
          status: 'More Info Required',
          moreInfoMessage: moreInfoMsg.trim(),
        });
      }
      message.success(`Requested more information for ${moreInfoItem.requestId}`);
      setMoreInfoItem(null);
      setMoreInfoMsg('');
      fetchRequests();
    } catch (err: any) {
      message.error(err.message || 'Failed to request more information');
    }
  };

  const columns: ColumnsType<ServiceRequestRecord> = [
    {
      title: 'REQUEST ID',
      dataIndex: 'requestId',
      key: 'requestId',
      fixed: 'left',
      width: 110,
      render: (v) => <strong style={{ color: '#4C1D95' }}>{v}</strong>,
    },
    {
      title: 'REQUEST DATE',
      dataIndex: 'requestDate',
      key: 'requestDate',
      width: 120,
      sorter: (a, b) => a.requestDate.localeCompare(b.requestDate),
    },
    {
      title: 'CUSTOMER & CONTACT',
      key: 'customer',
      width: 210,
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A' }}>{r.companyName}</div>
          <div style={{ fontSize: 12, color: '#475569' }}>{r.customerName}</div>
          <div style={{ fontSize: 11.5, color: '#64748B' }}>{r.phone}</div>
        </div>
      ),
    },
    {
      title: 'SERVICE TYPE & LOCATION',
      key: 'serviceType',
      width: 185,
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600, color: '#1E1B4B' }}>{r.serviceType}</div>
          <div style={{ fontSize: 11.5, color: '#64748B' }}>{r.serviceLocation}</div>
        </div>
      ),
    },
    {
      title: 'EQUIPMENT DETAILS',
      key: 'equipment',
      width: 190,
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600, color: '#334155' }}>{r.equipmentName}</div>
          <div style={{ fontSize: 11.5, color: '#64748B' }}>S/N: {r.serialNumber}</div>
        </div>
      ),
    },
    {
      title: 'PRIORITY',
      dataIndex: 'priority',
      key: 'priority',
      width: 105,
      sorter: (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority],
      render: (p: PriorityLevel) => (
        <Badge
          color={PRIORITY_BADGE[p].color}
          text={
            <span
              style={{
                fontWeight: 700,
                color: PRIORITY_BADGE[p].color,
                backgroundColor: PRIORITY_BADGE[p].bg,
                padding: '2px 8px',
                borderRadius: 12,
                fontSize: 11.5,
              }}
            >
              {p}
            </span>
          }
        />
      ),
    },
    {
      title: 'PREFERRED DATE',
      dataIndex: 'preferredDate',
      key: 'preferredDate',
      width: 125,
    },
    {
      title: 'SUBMITTED BY',
      dataIndex: 'submittedBy',
      key: 'submittedBy',
      width: 115,
    },
    {
      title: 'ASSIGNED TO',
      dataIndex: 'assignedTo',
      key: 'assignedTo',
      width: 130,
      render: (v) => (
        <span style={{ color: v === 'Not Assigned' ? '#94A3B8' : '#0F172A', fontWeight: 600 }}>
          {v}
        </span>
      ),
    },
    {
      title: 'STATUS',
      dataIndex: 'status',
      key: 'status',
      width: 145,
      render: (s: RequestStatus) => (
        <Tag color={STATUS_TAG[s].color} style={{ borderRadius: 20, fontWeight: 700 }}>
          {s}
        </Tag>
      ),
    },
    {
      title: 'ACTION',
      key: 'action',
      fixed: 'right',
      width: 265,
      render: (_, r) => (
        <Space size={6} style={{ paddingRight: 12 }}>
          <Button
            size="small"
            icon={<Eye size={13} />}
            onClick={() => setViewItem(r)}
            style={{ borderRadius: 14, color: '#4C1D95', borderColor: '#DDD6FE' }}
          >
            View
          </Button>
          <Button
            size="small"
            icon={<Edit3 size={13} />}
            onClick={() => {
              setEditingItem(r);
              form.setFieldsValue({
                ...r,
                preferredDate: dayjs(r.preferredDate),
              });
              setIsFormModalOpen(true);
            }}
            style={{ borderRadius: 14 }}
          />
          <Button
            size="small"
            onClick={() => {
              setAssignItem(r);
              setAssignEmployeeName(r.assignedTo !== 'Not Assigned' ? r.assignedTo : '');
              setAssignNotes('');
            }}
            style={{ borderRadius: 14, color: '#5B21B6', borderColor: '#DDD6FE', fontWeight: 600 }}
          >
            Assign
          </Button>
          {r.status !== 'Approved' && r.status !== 'Rejected' && (
            <>
              <Button
                size="small"
                type="primary"
                onClick={() => setApproveItem(r)}
                style={{
                  borderRadius: 14,
                  backgroundColor: '#059669',
                  borderColor: '#059669',
                }}
              >
                Approve
              </Button>
              <Button
                size="small"
                danger
                onClick={() => {
                  setRejectItem(r);
                  setRejectReason('');
                }}
                style={{ borderRadius: 14 }}
              >
                Reject
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 4, maxWidth: 1600, margin: '0 auto' }}>
      {/* Breadcrumb + Header */}
      <Breadcrumb
        style={{ marginBottom: 10, fontSize: 12.5 }}
        items={[
          { title: 'Service Requests' },
          { title: <strong style={{ color: '#5B21B6' }}>All Requests Queue</strong> },
        ]}
      />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #5B21B6 0%, #4C1D95 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 16px rgba(91, 33, 182, 0.25)',
            }}
          >
            <Inbox size={24} color="#ffffff" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#1E1B4B' }}>
              All Requests Queue
            </h1>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: '#64748B' }}>
              Manage, review, and process all incoming customer service requests.
            </p>
          </div>
        </div>

        <Space size={10} wrap>
          <Button
            icon={<Download size={15} />}
            onClick={handleExportCSV}
            style={{ borderRadius: 10, fontWeight: 600, height: 38 }}
          >
            Export
          </Button>
          <Button
            onClick={() => {
              const target = requests[0] || ({
                id: '',
                requestId: 'Select Request',
                companyName: '',
                serviceType: '',
                assignedTo: 'Not Assigned',
              } as any);
              setAssignItem(target);
              setAssignEmployeeName(target.assignedTo && target.assignedTo !== 'Not Assigned' ? target.assignedTo : '');
              setAssignNotes('');
            }}
            style={{
              borderRadius: 10,
              fontWeight: 700,
              height: 38,
              color: '#5B21B6',
              borderColor: '#C4B5FD',
              backgroundColor: '#FAF5FF',
            }}
          >
            Assign to Employee
          </Button>
          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={() => {
              setEditingItem(null);
              form.resetFields();
              setIsFormModalOpen(true);
            }}
            style={{
              backgroundColor: '#5B21B6',
              borderColor: '#5B21B6',
              borderRadius: 10,
              fontWeight: 700,
              height: 38,
              boxShadow: '0 4px 12px rgba(91, 33, 182, 0.28)',
            }}
          >
            Create Service Request
          </Button>
        </Space>
      </div>

      {/* 5 Dashboard Summary Cards */}
      <Row gutter={[14, 14]} style={{ marginBottom: 20 }}>
        {[
          {
            title: 'Total Requests',
            value: counts.total,
            desc: 'All incoming requests',
            icon: <FileText size={20} color="#ffffff" />,
            bg: 'linear-gradient(135deg, #FAF5FF 0%, #F3E8FF 100%)',
            border: '#E9D5FF',
            iconBg: '#5B21B6',
            valColor: '#4C1D95',
          },
          {
            title: 'Pending Requests',
            value: counts.pending,
            desc: 'Awaiting initial review',
            icon: <Clock size={20} color="#ffffff" />,
            bg: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
            border: '#FDE68A',
            iconBg: '#D97706',
            valColor: '#B45309',
          },
          {
            title: 'Under Review',
            value: counts.underReview,
            desc: 'Currently being evaluated',
            icon: <HelpCircle size={20} color="#ffffff" />,
            bg: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
            border: '#BFDBFE',
            iconBg: '#2563EB',
            valColor: '#1D4ED8',
          },
          {
            title: 'Approved Requests',
            value: counts.approved,
            desc: 'Ready for assignment',
            icon: <CheckCircle2 size={20} color="#ffffff" />,
            bg: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
            border: '#A7F3D0',
            iconBg: '#059669',
            valColor: '#047857',
          },
          {
            title: 'Rejected Requests',
            value: counts.rejected,
            desc: 'Declined or out of scope',
            icon: <XCircle size={20} color="#ffffff" />,
            bg: 'linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 100%)',
            border: '#FECACA',
            iconBg: '#DC2626',
            valColor: '#B91C1C',
          },
        ].map((card) => (
          <Col xs={24} sm={12} md={8} style={{ flex: '1 1 0', minWidth: 180, display: 'flex' }} key={card.title}>
            <div
              style={{
                width: '100%',
                height: '100%',
                background: card.bg,
                border: `1px solid ${card.border}`,
                borderRadius: 16,
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  backgroundColor: card.iconBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {card.icon}
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>{card.title}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: card.valColor, lineHeight: 1.2 }}>
                  {card.value}
                </div>
                <div style={{ fontSize: 11, color: '#64748B' }}>{card.desc}</div>
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* Search & Filter Section */}
      <Card
        style={{ borderRadius: 16, border: '1px solid #E2E8F0', marginBottom: 18 }}
        styles={{ body: { padding: 16 } }}
      >
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} md={7}>
            <Input
              prefix={<Search size={14} color="#64748B" />}
              placeholder="Search Request ID, Customer Name, Phone..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
              style={{ borderRadius: 8 }}
            />
          </Col>
          <Col xs={12} md={4}>
            <Select
              value={serviceTypeFilter}
              onChange={setServiceTypeFilter}
              style={{ width: '100%' }}
              options={[
                { value: 'All', label: 'All Service Types' },
                { value: 'AC Repair', label: 'AC Repair' },
                { value: 'Electrical Maintenance', label: 'Electrical Maintenance' },
                { value: 'Generator Service', label: 'Generator Service' },
                { value: 'Plumbing Repair', label: 'Plumbing Repair' },
                { value: 'Equipment Maintenance', label: 'Equipment Maintenance' },
              ]}
            />
          </Col>
          <Col xs={12} md={3}>
            <Select
              value={priorityFilter}
              onChange={setPriorityFilter}
              style={{ width: '100%' }}
              options={[
                { value: 'All', label: 'All Priorities' },
                { value: 'Low', label: 'Low' },
                { value: 'Medium', label: 'Medium' },
                { value: 'High', label: 'High' },
                { value: 'Urgent', label: 'Urgent' },
              ]}
            />
          </Col>
          <Col xs={12} md={4}>
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: '100%' }}
              options={[
                { value: 'All', label: 'All Statuses' },
                { value: 'Pending', label: 'Pending' },
                { value: 'Under Review', label: 'Under Review' },
                { value: 'Approved', label: 'Approved' },
                { value: 'Rejected', label: 'Rejected' },
                { value: 'More Info Required', label: 'More Info Required' },
                { value: 'Converted to Ticket', label: 'Converted to Ticket' },
              ]}
            />
          </Col>
          <Col xs={12} md={3}>
            <DatePicker
              placeholder="Request Date"
              value={dateFilter}
              onChange={setDateFilter}
              style={{ width: '100%', borderRadius: 8 }}
            />
          </Col>
          <Col xs={24} md={3}>
            <Button
              block
              icon={<RotateCcw size={14} />}
              onClick={resetFilters}
              style={{ borderRadius: 8, fontWeight: 600 }}
            >
              Reset Filters
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Requests Table */}
      <style>{`
        .purple-requests-table .ant-table-thead > tr > th {
          background: #4C1D95 !important;
          color: #ffffff !important;
          font-weight: 700 !important;
          font-size: 12px !important;
          border-bottom: none !important;
        }
        .purple-requests-table .ant-table-thead > tr > th::before {
          display: none !important;
        }
        .purple-requests-table .ant-table-column-sorter {
          color: #e9d5ff !important;
        }
      `}</style>
      <Card
        style={{ borderRadius: 16, border: '1px solid #E2E8F0', overflow: 'hidden' }}
        styles={{ body: { padding: 0 } }}
      >
        <Table
          className="purple-requests-table"
          size="small"
          loading={loading}
          columns={columns}
          dataSource={filteredRequests}
          rowKey="id"
          scroll={{ x: 1650 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            pageSizeOptions: ['5', '10', '20', '50'],
            showTotal: (total) => `Total ${total} requests`,
          }}
        />
      </Card>

      {/* Request Details Drawer */}
      <Drawer
        title={`Service Request Details – ${viewItem?.requestId || ''}`}
        open={!!viewItem}
        onClose={() => setViewItem(null)}
        size={600}
        footer={
          viewItem && (
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <Space>
                {viewItem.status !== 'Approved' && viewItem.status !== 'Rejected' && (
                  <>
                    <Button
                      type="primary"
                      onClick={() => setApproveItem(viewItem)}
                      style={{ backgroundColor: '#059669', borderColor: '#059669' }}
                    >
                      Approve
                    </Button>
                    <Button
                      danger
                      onClick={() => {
                        setRejectItem(viewItem);
                        setRejectReason('');
                      }}
                    >
                      Reject
                    </Button>
                    <Button
                      onClick={() => {
                        setMoreInfoItem(viewItem);
                        setMoreInfoMsg('');
                      }}
                      style={{ color: '#5B21B6', borderColor: '#DDD6FE' }}
                    >
                      Request More Info
                    </Button>
                  </>
                )}
              </Space>
              <Button onClick={() => setViewItem(null)}>Close</Button>
            </div>
          )
        }
      >
        {viewItem && (
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Descriptions title="Customer Information" bordered size="small" column={1}>
              <Descriptions.Item label="Customer ID">{viewItem.customerId}</Descriptions.Item>
              <Descriptions.Item label="Customer Name">{viewItem.customerName}</Descriptions.Item>
              <Descriptions.Item label="Company Name">{viewItem.companyName}</Descriptions.Item>
              <Descriptions.Item label="Contact Person">{viewItem.contactPerson}</Descriptions.Item>
              <Descriptions.Item label="Phone Number">{viewItem.phone}</Descriptions.Item>
              <Descriptions.Item label="Email">{viewItem.email}</Descriptions.Item>
              <Descriptions.Item label="Service Address">{viewItem.serviceAddress}</Descriptions.Item>
            </Descriptions>

            <Descriptions title="Service Information" bordered size="small" column={1}>
              <Descriptions.Item label="Request ID">{viewItem.requestId}</Descriptions.Item>
              <Descriptions.Item label="Request Date">{viewItem.requestDate}</Descriptions.Item>
              <Descriptions.Item label="Service Category">{viewItem.serviceCategory}</Descriptions.Item>
              <Descriptions.Item label="Service Type">{viewItem.serviceType}</Descriptions.Item>
              <Descriptions.Item label="Equipment Name">{viewItem.equipmentName}</Descriptions.Item>
              <Descriptions.Item label="Serial Number">{viewItem.serialNumber}</Descriptions.Item>
              <Descriptions.Item label="Problem Description">{viewItem.problemDescription}</Descriptions.Item>
              <Descriptions.Item label="Priority">{viewItem.priority}</Descriptions.Item>
            </Descriptions>

            <Descriptions title="Schedule Information" bordered size="small" column={1}>
              <Descriptions.Item label="Preferred Date">{viewItem.preferredDate}</Descriptions.Item>
              <Descriptions.Item label="Preferred Time">{viewItem.preferredTime}</Descriptions.Item>
              <Descriptions.Item label="Service Location">{viewItem.serviceLocation}</Descriptions.Item>
            </Descriptions>

            <Descriptions title="Other Information" bordered size="small" column={1}>
              <Descriptions.Item label="Request Source">{viewItem.requestSource}</Descriptions.Item>
              <Descriptions.Item label="Submitted By">{viewItem.submittedBy}</Descriptions.Item>
              <Descriptions.Item label="Attachments">{viewItem.attachments}</Descriptions.Item>
              <Descriptions.Item label="Internal Notes">{viewItem.internalNotes || '-'}</Descriptions.Item>
              <Descriptions.Item label="Current Status">
                <Tag color={STATUS_TAG[viewItem.status].color}>{viewItem.status}</Tag>
              </Descriptions.Item>
              {viewItem.rejectionReason && (
                <Descriptions.Item label="Rejection Reason">{viewItem.rejectionReason}</Descriptions.Item>
              )}
              {viewItem.moreInfoMessage && (
                <Descriptions.Item label="Info Requested">{viewItem.moreInfoMessage}</Descriptions.Item>
              )}
            </Descriptions>
          </Space>
        )}
      </Drawer>

      {/* Create / Edit Modal */}
      <Modal
        title={editingItem ? `Edit Request – ${editingItem.requestId}` : 'Create Service Request'}
        open={isFormModalOpen}
        onCancel={() => {
          setIsFormModalOpen(false);
          setEditingItem(null);
        }}
        onOk={() => form.submit()}
        okText={editingItem ? 'Save Changes' : 'Submit Request'}
        okButtonProps={{ style: { backgroundColor: '#5B21B6', borderColor: '#5B21B6' } }}
        width={620}
      >
        <Form form={form} layout="vertical" onFinish={handleSaveRequest} style={{ marginTop: 12 }}>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="companyName" label="Company Name" rules={[{ required: true }]}>
                <Input placeholder="e.g. ABC Technologies" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="customerName" label="Customer Name" rules={[{ required: true }]}>
                <Input placeholder="e.g. Karthik Subramanian" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="phone" label="Phone Number" rules={[{ required: true }]}>
                <Input placeholder="+91 98401 11223" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="email" label="Email">
                <Input placeholder="contact@company.in" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="serviceType" label="Service Type" rules={[{ required: true }]}>
                <Select
                  options={[
                    { value: 'AC Repair', label: 'AC Repair' },
                    { value: 'Electrical Maintenance', label: 'Electrical Maintenance' },
                    { value: 'Generator Service', label: 'Generator Service' },
                    { value: 'Plumbing Repair', label: 'Plumbing Repair' },
                    { value: 'Equipment Maintenance', label: 'Equipment Maintenance' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="serviceLocation" label="Service Location" rules={[{ required: true }]}>
                <Input placeholder="e.g. Chennai - Guindy" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="equipmentName" label="Equipment Name" rules={[{ required: true }]}>
                <Input placeholder="e.g. Daikin Split AC" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="serialNumber" label="Serial Number">
                <Input placeholder="e.g. DK-AC-8841" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="priority" label="Priority" initialValue="Medium">
                <Select
                  options={[
                    { value: 'Low', label: 'Low' },
                    { value: 'Medium', label: 'Medium' },
                    { value: 'High', label: 'High' },
                    { value: 'Urgent', label: 'Urgent' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="preferredDate" label="Preferred Date">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="problemDescription" label="Problem Description">
                <Input.TextArea rows={2} placeholder="Describe the issue..." />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Approve Confirmation Modal */}
      <Modal
        title="Approve Service Request"
        open={!!approveItem}
        onCancel={() => setApproveItem(null)}
        onOk={handleConfirmApprove}
        okText="Confirm Approve"
        okButtonProps={{ style: { backgroundColor: '#059669', borderColor: '#059669' } }}
      >
        <p>
          Are you sure you want to approve service request{' '}
          <strong>{approveItem?.requestId}</strong> ({approveItem?.companyName})?
        </p>
      </Modal>

      {/* Reject Modal */}
      <Modal
        title={`Reject Request – ${rejectItem?.requestId || ''}`}
        open={!!rejectItem}
        onCancel={() => setRejectItem(null)}
        onOk={handleConfirmReject}
        okText="Confirm Reject"
        okButtonProps={{ danger: true }}
      >
        <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
          Rejection Reason *
        </label>
        <Input.TextArea
          rows={3}
          placeholder="Provide reason for rejecting this service request..."
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
        />
      </Modal>

      {/* Request More Information Modal */}
      <Modal
        title={`Request More Info – ${moreInfoItem?.requestId || ''}`}
        open={!!moreInfoItem}
        onCancel={() => setMoreInfoItem(null)}
        onOk={handleConfirmMoreInfo}
        okText="Send Request"
        okButtonProps={{ style: { backgroundColor: '#5B21B6', borderColor: '#5B21B6' } }}
      >
        <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
          Message to Customer *
        </label>
        <Input.TextArea
          rows={3}
          placeholder="Specify what additional details or photos are needed..."
          value={moreInfoMsg}
          onChange={(e) => setMoreInfoMsg(e.target.value)}
        />
      </Modal>
      {/* Assign Employee Work Modal */}
      <Modal
        title={`Assign Work – ${assignItem?.requestId || ''}`}
        open={!!assignItem}
        onCancel={() => setAssignItem(null)}
        onOk={async () => {
          if (!assignItem) return;
          if (!assignEmployeeName.trim()) {
            message.error('Please select an employee');
            return;
          }
          try {
            if (assignItem.id) {
              await serviceRequestService.update(assignItem.id, {
                assignedTo: assignEmployeeName.trim(),
                internalNotes: assignNotes.trim() || assignItem.internalNotes,
              });
              message.success(`Assigned ${assignItem.requestId} to ${assignEmployeeName}`);
            } else {
              await serviceRequestService.create({
                customerName: 'Assigned Work',
                companyName: 'Service Task',
                phone: '-',
                serviceType: 'Equipment Maintenance',
                serviceLocation: 'Chennai',
                equipmentName: 'General Equipment',
                problemDescription: assignNotes.trim() || `Assigned to ${assignEmployeeName.trim()}`,
                assignedTo: assignEmployeeName.trim(),
                internalNotes: assignNotes.trim(),
              });
              message.success(`Created & assigned work to ${assignEmployeeName}`);
            }
            setAssignItem(null);
            fetchRequests();
          } catch (err: any) {
            message.error(err.message || 'Failed to assign employee');
          }
        }}
        okText="Assign Work"
        okButtonProps={{ style: { backgroundColor: '#5B21B6', borderColor: '#5B21B6' } }}
      >
        <Space orientation="vertical" size={12} style={{ width: '100%', marginTop: 10 }}>
          {requests.length > 0 && (
            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                Service Request *
              </label>
              <Select
                value={assignItem?.id}
                onChange={(val) => {
                  const found = requests.find((r) => r.id === val);
                  if (found) setAssignItem(found);
                }}
                style={{ width: '100%' }}
                options={requests.map((r) => ({
                  value: r.id,
                  label: `${r.requestId} – ${r.companyName} (${r.serviceType})`,
                }))}
              />
            </div>
          )}
          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
              Select Employee / Technician *
            </label>
            <Select
              showSearch
              placeholder="Select employee..."
              value={assignEmployeeName || undefined}
              onChange={(val) => {
                setAssignEmployeeName(val);
                const emp = employees.find((e) => (e.name || e.firstName || 'Employee') === val);
                setAssignEmployeeEmail(emp?.email || '');
              }}
              style={{ width: '100%' }}
              options={
                employees.length > 0
                  ? employees.map((e) => {
                      const label = `${e.name || e.firstName || 'Employee'} (${e.empId || 'EMP'})`;
                      return { value: e.name || e.firstName || 'Employee', label };
                    })
                  : [
                      { value: 'Ramesh Kumar', label: 'Ramesh Kumar (EMP-001)' },
                      { value: 'Dinesh V', label: 'Dinesh V (EMP-002)' },
                      { value: 'Suresh R', label: 'Suresh R (EMP-003)' },
                    ]
              }
            />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
              Employee Email
            </label>
            <Input
              type="email"
              placeholder="employee@company.com"
              value={assignEmployeeEmail}
              onChange={(e) => setAssignEmployeeEmail(e.target.value)}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
              Work Instructions / Notes (Optional)
            </label>
            <Input.TextArea
              rows={3}
              placeholder="Enter work instructions for the assigned employee..."
              value={assignNotes}
              onChange={(e) => setAssignNotes(e.target.value)}
            />
          </div>
        </Space>
      </Modal>
    </div>
  );
};

export default CustomerServiceRequestsPage;
