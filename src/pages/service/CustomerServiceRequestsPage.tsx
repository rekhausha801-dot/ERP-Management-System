import React, { useState, useEffect } from 'react';
import {
  Row,
  Col,
  Card,
  Button,
  Input,
  Select,
  Form,
  Tag,
  Upload,
  message,
  Modal,
  Table,
  Descriptions,
  Space,
  Badge,
  Tabs,
  Timeline,
  Alert,
  Tooltip,
} from 'antd';
import {
  PhoneCall,
  Headphones,
  Calendar,
  Clock,
  Layers,
  Building,
  User,
  Phone,
  Wrench,
  AlertCircle,
  FileText,
  MapPin,
  UploadCloud,
  RotateCcw,
  Send,
  Monitor,
  CheckCircle,
  XCircle,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  List,
  Eye,
  Plus,
  ShieldCheck,
  Check,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getStoredServiceRequests,
  updateServiceRequestStatus,
  createServiceRequest,
  ServiceRequestRecord,
  ServiceRequestStatus,
} from '../../services/serviceWorkflowStorage';

export const CustomerServiceRequestsPage: React.FC = () => {
  const { user } = useAuth();
  const [form] = Form.useForm();
  const [adminActionForm] = Form.useForm();
  const [assignWorkForm] = Form.useForm();
  
  // Data State
  const [requests, setRequests] = useState<ServiceRequestRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'pending' | 'all' | 'intake'>('pending');
  const [isIntakeModalOpen, setIsIntakeModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequestRecord | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [actionType, setActionType] = useState<'Approve' | 'Reject' | 'RequestInfo'>('Approve');
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const loadRequests = () => {
    setRequests(getStoredServiceRequests());
  };

  useEffect(() => {
    loadRequests();
    window.addEventListener('storage', loadRequests);
    return () => window.removeEventListener('storage', loadRequests);
  }, []);

  const adminName = user?.name || 'Service Admin';

  const pendingRequests = requests.filter(
    (r) => r.status === 'Pending Approval' || r.status === 'Submitted'
  );

  const filteredRequests = requests.filter((r) => {
    const matchesSearch =
      r.customerName.toLowerCase().includes(searchText.toLowerCase()) ||
      r.requestNumber.toLowerCase().includes(searchText.toLowerCase()) ||
      (r.companyName && r.companyName.toLowerCase().includes(searchText.toLowerCase())) ||
      r.serviceType.toLowerCase().includes(searchText.toLowerCase());
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAdminDecision = (values: any) => {
    if (!selectedRequest) return;

    if (actionType === 'Approve') {
      const ticketNum = `TCK-2026-${Math.floor(700 + Math.random() * 200)}`;
      updateServiceRequestStatus(selectedRequest.id, 'Approved', {
        actor: adminName,
        comments: values.adminComments || 'Service Request Approved for Execution.',
        technician: values.technician || 'Murugan Selvam',
        ticketId: ticketNum,
      });
      message.success(
        `Service Request ${selectedRequest.requestNumber} APPROVED! Unique Ticket ${ticketNum} generated and assigned to ${values.technician || 'Murugan Selvam'}.`
      );
    } else if (actionType === 'Reject') {
      updateServiceRequestStatus(selectedRequest.id, 'Rejected', {
        actor: adminName,
        comments: values.adminComments || 'Request rejected based on administrative validation.',
      });
      message.error(`Service Request ${selectedRequest.requestNumber} REJECTED.`);
    } else if (actionType === 'RequestInfo') {
      updateServiceRequestStatus(selectedRequest.id, 'More Information Required', {
        actor: adminName,
        comments: values.adminComments || 'Please provide additional machine specs and error code details.',
      });
      message.warning(`Request for more information sent back to Office Staff.`);
    }

    setReviewModalOpen(false);
    adminActionForm.resetFields();
    loadRequests();
  };

  const handleCreateNewCallRequest = (values: any) => {
    const created = createServiceRequest({
      customerName: values.customerName,
      contactNumber: values.contactNumber,
      companyName: values.companyName || undefined,
      serviceType: values.serviceType,
      serviceLocation: values.serviceLocation,
      requestDescription: values.requestDescription,
      priority: values.priority || 'Medium',
      requestSource: 'Phone Call',
      submittedBy: adminName,
      submittedByRole: 'service_admin',
      requestDate: new Date().toLocaleString(),
    });
    message.success(`Service request ${created.requestNumber} logged and placed in approval queue!`);
    form.resetFields();
    loadRequests();
    setIsIntakeModalOpen(false);
    setActiveTab('pending');
  };

  const handleAssignWorkToEmployee = (values: any) => {
    const created = createServiceRequest({
      customerName: values.customerName,
      contactNumber: values.contactNumber,
      companyName: values.companyName || undefined,
      serviceType: values.serviceType,
      serviceLocation: values.serviceLocation,
      requestDescription: `[Assigned to ${values.employeeName}] - ${values.taskTitle}: ${values.workInstructions}`,
      priority: values.priority || 'Medium',
      requestSource: 'Phone Call',
      submittedBy: adminName,
      submittedByRole: 'service_admin',
      requestDate: new Date().toLocaleString(),
    });

    // Directly approve & dispatch to the employee/technician
    const ticketNum = `TCK-2026-${Math.floor(700 + Math.random() * 200)}`;
    updateServiceRequestStatus(created.id, 'Approved', {
      actor: adminName,
      comments: `Directly dispatched by Admin ${adminName} to Employee ${values.employeeName}. Scheduled for ${values.scheduledDate || 'Today'}.`,
      technician: values.employeeName,
      ticketId: ticketNum,
    });

    message.success(`Work assigned to ${values.employeeName}! Service Ticket ${ticketNum} generated.`);
    assignWorkForm.resetFields();
    loadRequests();
    setIsAssignModalOpen(false);
  };

  const getStatusBadge = (st: ServiceRequestStatus) => {
    switch (st) {
      case 'Draft':
        return <Tag color="default">Draft</Tag>;
      case 'Submitted':
      case 'Pending Approval':
        return (
          <Tag color="orange" style={{ fontWeight: 700 }}>
            <Clock size={12} style={{ display: 'inline', marginRight: 4 }} />
            Pending Approval
          </Tag>
        );
      case 'Approved':
        return (
          <Tag color="#4C1D95" style={{ fontWeight: 700, backgroundColor: '#F3E8FF', borderColor: '#DDD6FE', color: '#4C1D95' }}>
            <CheckCircle size={12} style={{ display: 'inline', marginRight: 4 }} />
            Approved
          </Tag>
        );
      case 'Rejected':
        return (
          <Tag color="red" style={{ fontWeight: 600 }}>
            <XCircle size={12} style={{ display: 'inline', marginRight: 4 }} />
            Rejected
          </Tag>
        );
      case 'More Information Required':
        return (
          <Tag color="purple" style={{ fontWeight: 600 }}>
            <AlertCircle size={12} style={{ display: 'inline', marginRight: 4 }} />
            More Info Required
          </Tag>
        );
      default:
        return <Tag>{st}</Tag>;
    }
  };

  const columns = [
    {
      title: 'Request ID',
      dataIndex: 'requestNumber',
      key: 'requestNumber',
      width: 140,
      render: (t: string) => (
        <span
          style={{
            backgroundColor: '#F3E8FF',
            color: '#4C1D95',
            fontWeight: 800,
            fontSize: 11.5,
            padding: '4px 12px',
            borderRadius: 14,
            display: 'inline-block',
            letterSpacing: '0.2px',
          }}
        >
          {t}
        </span>
      ),
    },
    {
      title: 'Customer & Contact',
      key: 'customer',
      render: (_: any, r: ServiceRequestRecord) => (
        <div>
          <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{r.customerName}</div>
          <div style={{ fontSize: 11.5, color: '#6B7280', marginTop: 2 }}>
            <PhoneCall size={11} style={{ display: 'inline', marginRight: 4 }} />
            {r.contactNumber}
            {r.companyName && ` • ${r.companyName}`}
          </div>
        </div>
      ),
    },
    {
      title: 'Service Type & Location',
      key: 'service',
      render: (_: any, r: ServiceRequestRecord) => (
        <div>
          <span
            style={{
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              fontSize: 11,
              fontWeight: 700,
              padding: '3px 10px',
              borderRadius: 14,
              display: 'inline-block',
              border: '1px solid #DBEAFE',
            }}
          >
            {r.serviceType}
          </span>
          <div style={{ fontSize: 11, color: '#6B7280', marginTop: 3 }}>
            <MapPin size={10} style={{ display: 'inline', marginRight: 3 }} />
            {r.serviceLocation}
          </div>
        </div>
      ),
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      render: (p: string) => {
        if (p === 'Urgent') {
          return (
            <span
              style={{
                backgroundColor: '#FEF2F2',
                color: '#EF4444',
                fontWeight: 700,
                fontSize: 11,
                padding: '3px 10px',
                borderRadius: 14,
                display: 'inline-block',
                border: '1px solid #FEE2E2',
              }}
            >
              Urgent
            </span>
          );
        }
        if (p === 'High') {
          return (
            <span
              style={{
                backgroundColor: '#FFF7ED',
                color: '#D97706',
                fontWeight: 700,
                fontSize: 11,
                padding: '3px 10px',
                borderRadius: 14,
                display: 'inline-block',
                border: '1px solid #FED7AA',
              }}
            >
              High
            </span>
          );
        }
        return (
          <span
            style={{
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              fontWeight: 700,
              fontSize: 11,
              padding: '3px 10px',
              borderRadius: 14,
              display: 'inline-block',
              border: '1px solid #DBEAFE',
            }}
          >
            {p}
          </span>
        );
      },
    },
    {
      title: 'Submitted By',
      dataIndex: 'submittedBy',
      key: 'submittedBy',
      render: (s: string) => (
        <span style={{ fontSize: 12, color: '#374151', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <User size={12} color="#4C1D95" />
          {s}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 170,
      render: (st: ServiceRequestStatus) => {
        if (st === 'Pending Approval') {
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
              <Clock size={12} color="#D97706" /> Pending Approval
            </span>
          );
        }
        if (st === 'Approved') {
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
              <CheckCircle size={12} color="#059669" /> Approved
            </span>
          );
        }
        return (
          <span
            style={{
              backgroundColor: '#F3E8FF',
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
            {st}
          </span>
        );
      },
    },
    {
      title: 'Action',
      key: 'action',
      width: 130,
      render: (_: any, r: ServiceRequestRecord) => (
        <Button
          size="small"
          onClick={() => {
            setSelectedRequest(r);
            adminActionForm.resetFields();
            setActionType('Approve');
            setReviewModalOpen(true);
          }}
          style={{
            borderRadius: 16,
            borderColor: '#DDD6FE',
            color: '#4C1D95',
            fontSize: 11,
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '0 12px',
            height: 28,
            backgroundColor: '#FAF5FF',
          }}
        >
          <Eye size={12} /> {r.status === 'Pending Approval' ? 'Review & Approve' : 'View'}
        </Button>
      ),
    },
  ];

  return (
    <div>
      {/* 1. Header Section */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 20,
              backgroundColor: '#EFF6FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#2563EB',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.15)',
            }}
          >
            <Headphones size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0F172A' }}>
                Service Request Intake & Approval Center
              </h1>
              <Tag color="cyan" style={{ fontWeight: 700, borderRadius: 10 }}>
                ADMIN WORKFLOW
              </Tag>
            </div>
          </div>
        </div>

        <Space wrap>
          <Button
            type="primary"
            icon={<Wrench size={15} />}
            style={{
              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              borderColor: '#059669',
              borderRadius: 10,
              fontWeight: 700,
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.25)',
            }}
            onClick={() => setIsAssignModalOpen(true)}
          >
            Assign Work to Employee
          </Button>
          <Button
            type="primary"
            icon={<Plus size={15} />}
            style={{
              background: 'linear-gradient(135deg, #4C1D95 0%, #5B21B6 100%)',
              borderColor: '#4C1D95',
              borderRadius: 10,
              fontWeight: 600,
            }}
            onClick={() => setIsIntakeModalOpen(true)}
          >
            Log Phone Request Directly
          </Button>
        </Space>
      </div>

      {/* 2. Top Summary KPI Row - Modern Soft Pill Cards matching Leave Management */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        {/* Card 1: Pending Approvals - Soft Peach / Warm Amber Pill */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FFFDF8 0%, #FFF5EB 100%)',
              border: '1px solid rgba(245, 158, 11, 0.2)',
              borderRadius: 20,
              padding: '16px 20px',
              height: 84,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 6px 20px rgba(245, 158, 11, 0.06)',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  backgroundColor: '#FFE8CC',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#EA580C',
                  flexShrink: 0,
                }}
              >
                <Clock size={20} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', marginBottom: 2 }}>
                  Pending Approvals
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#D97706', lineHeight: 1 }}>
                  {pendingRequests.length}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: 'rgba(217, 119, 6, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#D97706',
                flexShrink: 0,
              }}
            >
              <ChevronRight size={16} />
            </div>
          </div>
        </Col>

        {/* Card 2: Approved & Dispatched - Soft Pastel Green Pill */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F8FFF9 0%, #EEFDF3 100%)',
              border: '1px solid rgba(16, 185, 129, 0.2)',
              borderRadius: 20,
              padding: '16px 20px',
              height: 84,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 6px 20px rgba(16, 185, 129, 0.06)',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  backgroundColor: '#DCFCE7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#10B981',
                  flexShrink: 0,
                }}
              >
                <CheckCircle size={22} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', marginBottom: 2 }}>
                  Approved & Dispatched
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#059669', lineHeight: 1 }}>
                  {requests.filter((r) => r.status === 'Approved').length}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#059669',
                flexShrink: 0,
              }}
            >
              <ChevronRight size={16} />
            </div>
          </div>
        </Col>

        {/* Card 3: Info Queries - Soft Sky Blue Pill */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F9FBFF 0%, #EFF6FF 100%)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              borderRadius: 20,
              padding: '16px 20px',
              height: 84,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 6px 20px rgba(59, 130, 246, 0.06)',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  backgroundColor: '#DBEAFE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#2563EB',
                  flexShrink: 0,
                }}
              >
                <AlertCircle size={20} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', marginBottom: 2 }}>
                  Info Queries
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#1D4ED8', lineHeight: 1 }}>
                  {requests.filter((r) => r.status === 'More Information Required').length}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2563EB',
                flexShrink: 0,
              }}
            >
              <ChevronRight size={16} />
            </div>
          </div>
        </Col>

        {/* Card 4: Total Intake History - Soft Violet / Purple Pill */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FAF7FF 0%, #F3E8FF 100%)',
              border: '1px solid rgba(124, 58, 237, 0.2)',
              borderRadius: 20,
              padding: '16px 20px',
              height: 84,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 6px 20px rgba(124, 58, 237, 0.06)',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  backgroundColor: '#EDE9FE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4C1D95',
                  flexShrink: 0,
                }}
              >
                <PhoneCall size={20} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', marginBottom: 2 }}>
                  Total Intake History
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#4C1D95', lineHeight: 1 }}>
                  {requests.length}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: 'rgba(124, 58, 237, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4C1D95',
                flexShrink: 0,
              }}
            >
              <ChevronRight size={16} />
            </div>
          </div>
        </Col>
      </Row>

      {/* 3. Main Action Tabs */}
      <Card bordered={false}  style={{ borderRadius: 20 }}>
        <Tabs
          activeKey={activeTab}
          onChange={(k: any) => setActiveTab(k)}
          items={[
            {
              key: 'pending',
              label: (
                <span style={{ fontWeight: 600 }}>
                  <Clock size={14} style={{ display: 'inline', marginRight: 6 }} />
                  Pending Approvals Queue
                  {pendingRequests.length > 0 && (
                    <Badge count={pendingRequests.length} style={{ marginLeft: 8, backgroundColor: '#F59E0B' }} />
                  )}
                </span>
              ),
            },
            /*
            {
              key: 'all',
              label: (
                <span style={{ fontWeight: 600 }}>
                  <List size={14} style={{ display: 'inline', marginRight: 6 }} />
                  All Intake Requests & Ticket History ({requests.length})
                </span>
              ),
            },
            */
          ]}
        />

        {/* TAB 1: PENDING APPROVAL QUEUE */}
        {activeTab === 'pending' && (
          <div style={{ paddingTop: 12 }}>
            {pendingRequests.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <CheckCircle size={48} color="#4C1D95" style={{ marginBottom: 12 }} />
                <div style={{ fontSize: 16, fontWeight: 700, color: '#181433' }}>
                  All Service Requests Cleared!
                </div>
                <div style={{ fontSize: 13, color: '#8C89A0', marginTop: 4 }}>
                  No pending requests waiting for admin review right now.
                </div>
              </div>
            ) : (
              <div
                style={{
                  borderRadius: 20,
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #ECE8F6',
                  boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
                  overflow: 'hidden',
                  marginBottom: 16,
                }}
              >
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                        <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px', width: 140 }}>
                          REQUEST ID
                        </th>
                        <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                          CUSTOMER & CONTACT
                        </th>
                        <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                          SERVICE TYPE & LOCATION
                        </th>
                        <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                          PRIORITY
                        </th>
                        <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                          SUBMITTED BY
                        </th>
                        <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                          STATUS
                        </th>
                        <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'center' }}>
                          ACTION
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingRequests.map((r, idx) => (
                        <tr
                          key={r.id}
                          style={{
                            borderBottom: idx === pendingRequests.length - 1 ? 'none' : '1px solid #F3F4F6',
                            backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                            transition: 'background-color 0.15s',
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F5F3FF')}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE')}
                        >
                          {/* Request ID */}
                          <td style={{ padding: '14px 20px' }}>
                            <span
                              style={{
                                backgroundColor: '#F3E8FF',
                                color: '#4C1D95',
                                fontWeight: 800,
                                fontSize: 12,
                                padding: '4px 12px',
                                borderRadius: 14,
                                display: 'inline-block',
                              }}
                            >
                              {r.requestNumber || r.id}
                            </span>
                          </td>

                          {/* Customer & Contact */}
                          <td style={{ padding: '14px 20px' }}>
                            <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{r.customerName}</div>
                            <div style={{ fontSize: 11.5, color: '#6B7280', marginTop: 2 }}>
                              <PhoneCall size={11} style={{ display: 'inline', marginRight: 4 }} />
                              {r.contactNumber}
                              {r.companyName && ` • ${r.companyName}`}
                            </div>
                          </td>

                          {/* Service Type & Location */}
                          <td style={{ padding: '14px 20px' }}>
                            <span
                              style={{
                                backgroundColor: '#EFF6FF',
                                color: '#2563EB',
                                fontSize: 11,
                                fontWeight: 700,
                                padding: '3px 10px',
                                borderRadius: 14,
                                display: 'inline-block',
                                border: '1px solid #DBEAFE',
                              }}
                            >
                              {r.serviceType}
                            </span>
                            <div style={{ fontSize: 11, color: '#6B7280', marginTop: 3 }}>
                              <MapPin size={10} style={{ display: 'inline', marginRight: 3 }} />
                              {r.serviceLocation}
                            </div>
                          </td>

                          {/* Priority */}
                          <td style={{ padding: '14px 20px' }}>
                            {r.priority === 'Urgent' ? (
                              <span style={{ backgroundColor: '#FEF2F2', color: '#EF4444', fontWeight: 700, fontSize: 11, padding: '3px 10px', borderRadius: 14, display: 'inline-block', border: '1px solid #FEE2E2' }}>
                                Urgent
                              </span>
                            ) : r.priority === 'High' ? (
                              <span style={{ backgroundColor: '#FFF7ED', color: '#D97706', fontWeight: 700, fontSize: 11, padding: '3px 10px', borderRadius: 14, display: 'inline-block', border: '1px solid #FED7AA' }}>
                                High
                              </span>
                            ) : (
                              <span style={{ backgroundColor: '#EFF6FF', color: '#2563EB', fontWeight: 700, fontSize: 11, padding: '3px 10px', borderRadius: 14, display: 'inline-block', border: '1px solid #DBEAFE' }}>
                                {r.priority}
                              </span>
                            )}
                          </td>

                          {/* Submitted By */}
                          <td style={{ padding: '14px 20px' }}>
                            <span style={{ fontSize: 12, color: '#374151', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                              <User size={12} color="#4C1D95" />
                              {r.submittedBy}
                            </span>
                          </td>

                          {/* Status */}
                          <td style={{ padding: '14px 20px' }}>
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
                              <Clock size={12} color="#D97706" /> Pending Approval
                            </span>
                          </td>

                          {/* Action */}
                          <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                            <Button
                              size="small"
                              onClick={() => {
                                setSelectedRequest(r);
                                adminActionForm.resetFields();
                                setActionType('Approve');
                                setReviewModalOpen(true);
                              }}
                              style={{
                                borderRadius: 16,
                                borderColor: '#DDD6FE',
                                color: '#4C1D95',
                                fontSize: 11,
                                fontWeight: 700,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '0 12px',
                                height: 28,
                                backgroundColor: '#FAF5FF',
                              }}
                            >
                              <Eye size={12} /> Review & Approve
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Bottom Pagination Bar */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '14px 20px',
                    borderTop: '1px solid #F1F5F9',
                  }}
                >
                  <span style={{ fontSize: 12, color: '#6B7280', fontWeight: 600 }}>
                    Showing 1-{pendingRequests.length} of {pendingRequests.length} records
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      disabled
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        border: '1px solid #E2E8F0',
                        backgroundColor: '#F8FAFC',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'not-allowed',
                        color: '#94A3B8',
                      }}
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        backgroundColor: '#4C1D95',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: 12,
                      }}
                    >
                      1
                    </span>
                    <button
                      disabled
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        border: '1px solid #E2E8F0',
                        backgroundColor: '#F8FAFC',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'not-allowed',
                        color: '#94A3B8',
                      }}
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ALL REQUESTS */}
        {activeTab === 'all' && (
          <div style={{ paddingTop: 12 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 16,
              }}
            >
              <Space wrap>
                <Input
                  prefix={<Search size={14} color="#8C89A0" />}
                  placeholder="Search by ID, customer, company..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  style={{ width: 280 }}
                />
                <Select
                  value={statusFilter}
                  onChange={setStatusFilter}
                  style={{ width: 180 }}
                  options={[
                    { value: 'all', label: 'All Statuses' },
                    { value: 'Pending Approval', label: 'Pending Approval' },
                    { value: 'Approved', label: 'Approved' },
                    { value: 'More Information Required', label: 'More Information Required' },
                    { value: 'Rejected', label: 'Rejected' },
                  ]}
                />
              </Space>
              <span style={{ fontSize: 13, color: '#64748B' }}>
                Showing {filteredRequests.length} of {requests.length} records
              </span>
            </div>
            <Table
              dataSource={filteredRequests}
              columns={columns}
              rowKey="id"
              pagination={{ pageSize: 8, showSizeChanger: true }}
            />
          </div>
        )}

        {/* TAB 3: DIRECT CALL INTAKE FORM */}
        {activeTab === 'intake' && (
          <div style={{ maxWidth: 840, margin: '16px auto', padding: '0 8px' }}>
            <div
              style={{
                backgroundColor: '#EFF6FF',
                border: '1px solid #BFDBFE',
                borderRadius: 12,
                padding: '14px 18px',
                marginBottom: 20,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  backgroundColor: '#1E40AF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                }}
              >
                <PhoneCall size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#1E3A8A', fontSize: 14 }}>
                  Fast-Track Admin Phone Intake
                </div>
                <div style={{ fontSize: 12, color: '#3B82F6' }}>
                  Record direct customer calls and immediately process them into the service dispatch queue.
                </div>
              </div>
            </div>

            <Form
              form={form}
              layout="vertical"
              onFinish={handleCreateNewCallRequest}
              initialValues={{
                priority: 'Medium',
                serviceType: 'Breakdown Repair',
                requestSource: 'Phone Call',
              }}
            >
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={<span style={{ fontWeight: 600 }}>Customer Name</span>}
                    name="customerName"
                    rules={[{ required: true, message: 'Please enter customer name' }]}
                  >
                    <Input placeholder="e.g. Ramesh Krishnan" size="large" />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12}>
                  <Form.Item
                    label={<span style={{ fontWeight: 600 }}>Contact Number</span>}
                    name="contactNumber"
                    rules={[{ required: true, message: 'Please enter telephone / mobile' }]}
                  >
                    <Input placeholder="+91 98402 77889" size="large" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item label={<span style={{ fontWeight: 600 }}>Company Name (Optional)</span>} name="companyName">
                    <Input placeholder="e.g. Brakes & Clutch Engineering" size="large" />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12}>
                  <Form.Item
                    label={<span style={{ fontWeight: 600 }}>Service Type</span>}
                    name="serviceType"
                    rules={[{ required: true }]}
                  >
                    <Select size="large">
                      <Select.Option value="Breakdown Repair">Breakdown Repair</Select.Option>
                      <Select.Option value="Quarterly Maintenance (AMC)">Quarterly Maintenance (AMC)</Select.Option>
                      <Select.Option value="Installation & Commissioning">Installation & Commissioning</Select.Option>
                      <Select.Option value="Warranty Claim">Warranty Claim</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                label={<span style={{ fontWeight: 600 }}>Service Location</span>}
                name="serviceLocation"
                rules={[{ required: true }]}
              >
                <Input placeholder="Site address, industrial corridor, city" size="large" />
              </Form.Item>

              <Form.Item
                label={<span style={{ fontWeight: 600 }}>Request Description</span>}
                name="requestDescription"
                rules={[{ required: true }]}
              >
                <Input.TextArea rows={3} placeholder="Fault symptoms reported by customer during call..." />
              </Form.Item>

              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item label={<span style={{ fontWeight: 600 }}>Priority</span>} name="priority">
                    <Select size="large">
                      <Select.Option value="Low">Low</Select.Option>
                      <Select.Option value="Medium">Medium</Select.Option>
                      <Select.Option value="High">High</Select.Option>
                      <Select.Option value="Urgent">Urgent</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item label={<span style={{ fontWeight: 600 }}>Request Source</span>} name="requestSource">
                    <Input disabled prefix={<PhoneCall size={14} color="#6E56CF" />} value="Phone Call" size="large" />
                  </Form.Item>
                </Col>
              </Row>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
                <Button size="large" onClick={() => form.resetFields()}>
                  Reset
                </Button>
                <Button
                  type="primary"
                  size="large"
                  htmlType="submit"
                  icon={<Send size={15} />}
                  style={{
                    background: 'linear-gradient(135deg, #4C1D95 0%, #5B21B6 100%)',
                    borderColor: '#4C1D95',
                    borderRadius: 10,
                    fontWeight: 700,
                  }}
                >
                  Save and Add to Approval Queue
                </Button>
              </div>
            </Form>
          </div>
        )}
      </Card>

      {/* Fast-Track Admin Phone Intake Modal Popup */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                backgroundColor: '#EDE9FE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4C1D95',
              }}
            >
              <PhoneCall size={16} />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
                Fast-Track Admin Phone Intake
              </div>
              <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 500 }}>
                Record direct customer calls and immediately process them into the service dispatch queue.
              </div>
            </div>
          </div>
        }
        open={isIntakeModalOpen}
        onCancel={() => setIsIntakeModalOpen(false)}
        footer={null}
        width={720}
        destroyOnHidden
        style={{ top: 28 }}
      >
        <div style={{ paddingTop: 12 }}>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleCreateNewCallRequest}
            initialValues={{
              priority: 'Medium',
              serviceType: 'Breakdown Repair',
              requestSource: 'Phone Call',
            }}
          >
            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  label={<span style={{ fontWeight: 600 }}>Customer Name</span>}
                  name="customerName"
                  rules={[{ required: true, message: 'Please enter customer name' }]}
                >
                  <Input placeholder="e.g. Ramesh Krishnan" size="large" />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12}>
                <Form.Item
                  label={<span style={{ fontWeight: 600 }}>Contact Number</span>}
                  name="contactNumber"
                  rules={[{ required: true, message: 'Please enter telephone / mobile' }]}
                >
                  <Input placeholder="+91 98402 77889" size="large" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item label={<span style={{ fontWeight: 600 }}>Company Name (Optional)</span>} name="companyName">
                  <Input placeholder="e.g. Brakes & Clutch Engineering" size="large" />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12}>
                <Form.Item
                  label={<span style={{ fontWeight: 600 }}>Service Type</span>}
                  name="serviceType"
                  rules={[{ required: true }]}
                >
                  <Select size="large">
                    <Select.Option value="Breakdown Repair">Breakdown Repair</Select.Option>
                    <Select.Option value="Quarterly Maintenance (AMC)">Quarterly Maintenance (AMC)</Select.Option>
                    <Select.Option value="Installation & Commissioning">Installation & Commissioning</Select.Option>
                    <Select.Option value="Warranty Claim">Warranty Claim</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              label={<span style={{ fontWeight: 600 }}>Service Location</span>}
              name="serviceLocation"
              rules={[{ required: true, message: 'Please enter service location' }]}
            >
              <Input placeholder="Site address, industrial corridor, city" size="large" />
            </Form.Item>

            <Form.Item
              label={<span style={{ fontWeight: 600 }}>Request Description</span>}
              name="requestDescription"
              rules={[{ required: true, message: 'Please enter request description' }]}
            >
              <Input.TextArea rows={3} placeholder="Fault symptoms reported by customer during call..." />
            </Form.Item>

            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item label={<span style={{ fontWeight: 600 }}>Priority</span>} name="priority">
                  <Select size="large">
                    <Select.Option value="Low">Low</Select.Option>
                    <Select.Option value="Medium">Medium</Select.Option>
                    <Select.Option value="High">High</Select.Option>
                    <Select.Option value="Urgent">Urgent</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item label={<span style={{ fontWeight: 600 }}>Request Source</span>} name="requestSource">
                  <Input disabled prefix={<PhoneCall size={14} color="#4C1D95" />} value="Phone Call" size="large" />
                </Form.Item>
              </Col>
            </Row>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
              <Button size="large" onClick={() => setIsIntakeModalOpen(false)}>
                Cancel
              </Button>
              <Button size="large" onClick={() => form.resetFields()}>
                Reset
              </Button>
              <Button
                type="primary"
                size="large"
                htmlType="submit"
                icon={<Send size={15} />}
                style={{
                  background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
                  borderColor: '#4C1D95',
                  borderRadius: 10,
                  fontWeight: 700,
                }}
              >
                Save and Add to Approval Queue
              </Button>
            </div>
          </Form>
        </div>
      </Modal>

      {/* Admin Assign Work to Employee Modal Popup */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                backgroundColor: '#DCFCE7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#16A34A',
              }}
            >
              <Wrench size={18} />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
                Admin Work Assignment to Employee
              </div>
              <div style={{ fontSize: 11.5, color: '#64748B', fontWeight: 500 }}>
                Directly delegate field tasks, service orders, and maintenance work to field staff.
              </div>
            </div>
          </div>
        }
        open={isAssignModalOpen}
        onCancel={() => setIsAssignModalOpen(false)}
        footer={null}
        width={760}
        destroyOnHidden
        style={{ top: 24 }}
      >
        <div style={{ paddingTop: 12 }}>
          <Form
            form={assignWorkForm}
            layout="vertical"
            onFinish={handleAssignWorkToEmployee}
            initialValues={{
              employeeName: 'Murugan Selvam',
              priority: 'High',
              serviceType: 'Breakdown Repair',
              scheduledDate: new Date().toISOString().slice(0, 10),
            }}
          >
            {/* Employee Selector & Scheduled Date */}
            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  label={
                    <span style={{ fontWeight: 700, color: '#0F172A' }}>
                      Assign To Employee / Technician <span style={{ color: '#EF4444' }}>*</span>
                    </span>
                  }
                  name="employeeName"
                  rules={[{ required: true, message: 'Please select an employee' }]}
                >
                  <Select size="large">
                    <Select.Option value="Murugan Selvam">Murugan Selvam (Lead Field Engineer - CNC & Drives)</Select.Option>
                    <Select.Option value="Rajesh Kannan">Rajesh Kannan (Senior Tech - Transformers & Switchgear)</Select.Option>
                    <Select.Option value="Deepak Varma">Deepak Varma (Specialist - HVAC & Hydraulics)</Select.Option>
                    <Select.Option value="Dinesh V.">Dinesh V. (Mechanical & Plant Maintenance)</Select.Option>
                    <Select.Option value="Karthik Raja">Karthik Raja (Field Service Technician)</Select.Option>
                  </Select>
                </Form.Item>
              </Col>

              <Col xs={24} sm={12}>
                <Form.Item
                  label={<span style={{ fontWeight: 700, color: '#0F172A' }}>Scheduled Work Date</span>}
                  name="scheduledDate"
                  rules={[{ required: true, message: 'Please choose scheduled date' }]}
                >
                  <Input type="date" size="large" />
                </Form.Item>
              </Col>
            </Row>

            {/* Task Title & Service Type */}
            <Row gutter={16}>
              <Col xs={24} sm={14}>
                <Form.Item
                  label={
                    <span style={{ fontWeight: 700, color: '#0F172A' }}>
                      Work / Task Title <span style={{ color: '#EF4444' }}>*</span>
                    </span>
                  }
                  name="taskTitle"
                  rules={[{ required: true, message: 'Please enter task title' }]}
                >
                  <Input placeholder="e.g. AC Maintenance & Coolant Refill" size="large" />
                </Form.Item>
              </Col>

              <Col xs={24} sm={10}>
                <Form.Item
                  label={<span style={{ fontWeight: 700, color: '#0F172A' }}>Service Category</span>}
                  name="serviceType"
                  rules={[{ required: true }]}
                >
                  <Select size="large">
                    <Select.Option value="Breakdown Repair">Breakdown Repair</Select.Option>
                    <Select.Option value="AC Maintenance">AC Maintenance</Select.Option>
                    <Select.Option value="Quarterly Maintenance (AMC)">Quarterly Maintenance (AMC)</Select.Option>
                    <Select.Option value="Installation & Commissioning">Installation & Commissioning</Select.Option>
                    <Select.Option value="Electrical Repair">Electrical Repair</Select.Option>
                    <Select.Option value="Plumbing Service">Plumbing Service</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            {/* Customer / Site Details */}
            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  label={
                    <span style={{ fontWeight: 700, color: '#0F172A' }}>
                      Customer / Client Name <span style={{ color: '#EF4444' }}>*</span>
                    </span>
                  }
                  name="customerName"
                  rules={[{ required: true, message: 'Please enter client name' }]}
                >
                  <Input placeholder="e.g. ABC Constructions" size="large" />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12}>
                <Form.Item
                  label={<span style={{ fontWeight: 700, color: '#0F172A' }}>Client Contact Number</span>}
                  name="contactNumber"
                  rules={[{ required: true, message: 'Please enter contact number' }]}
                >
                  <Input placeholder="+91 98402 11002" size="large" />
                </Form.Item>
              </Col>
            </Row>

            {/* Site Address Location */}
            <Form.Item
              label={
                <span style={{ fontWeight: 700, color: '#0F172A' }}>
                  Site Location Address <span style={{ color: '#EF4444' }}>*</span>
                </span>
              }
              name="serviceLocation"
              rules={[{ required: true, message: 'Please enter site location' }]}
            >
              <Input placeholder="e.g. Plot 42, SIDCO Industrial Estate, Guindy, Chennai" size="large" />
            </Form.Item>

            {/* Priority & Status */}
            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item label={<span style={{ fontWeight: 700, color: '#0F172A' }}>Priority</span>} name="priority">
                  <Select
                    size="large"
                    dropdownStyle={{
                      borderRadius: 12,
                      padding: 6,
                    }}
                  >
                    <Select.Option value="High">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 0' }}>
                        <span
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            backgroundColor: '#EF4444',
                            border: '1.5px solid #000000',
                            display: 'inline-block',
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ fontWeight: 700, color: '#1E1B4B' }}>High Priority</span>
                      </div>
                    </Select.Option>
                    <Select.Option value="Urgent">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 0' }}>
                        <span style={{ fontSize: 15 }}>🔥</span>
                        <span style={{ fontWeight: 600, color: '#1E1B4B' }}>Urgent (Same Day)</span>
                      </div>
                    </Select.Option>
                    <Select.Option value="Medium">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 0' }}>
                        <span
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            backgroundColor: '#FACC15',
                            border: '1.5px solid #000000',
                            display: 'inline-block',
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ fontWeight: 600, color: '#1E1B4B' }}>Medium Priority</span>
                      </div>
                    </Select.Option>
                    <Select.Option value="Low">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 0' }}>
                        <span
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            backgroundColor: '#22C55E',
                            border: '1.5px solid #000000',
                            display: 'inline-block',
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ fontWeight: 600, color: '#1E1B4B' }}>Low Priority</span>
                      </div>
                    </Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item label={<span style={{ fontWeight: 700, color: '#0F172A' }}>Company / Unit (Optional)</span>} name="companyName">
                  <Input placeholder="e.g. Ambattur Unit 2" size="large" />
                </Form.Item>
              </Col>
            </Row>

            {/* Work Instructions */}
            <Form.Item
              label={
                <span style={{ fontWeight: 700, color: '#0F172A' }}>
                  Detailed Work Instructions for Employee <span style={{ color: '#EF4444' }}>*</span>
                </span>
              }
              name="workInstructions"
              rules={[{ required: true, message: 'Please provide task instructions' }]}
            >
              <Input.TextArea
                rows={3}
                placeholder="Specify required tools, safety PPE, key contact person on site, and expected work checklist..."
              />
            </Form.Item>

            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
              <Button size="large" onClick={() => setIsAssignModalOpen(false)}>
                Cancel
              </Button>
              <Button size="large" onClick={() => assignWorkForm.resetFields()}>
                Reset
              </Button>
              <Button
                type="primary"
                size="large"
                htmlType="submit"
                icon={<Wrench size={15} />}
                style={{
                  background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                  borderColor: '#059669',
                  borderRadius: 10,
                  fontWeight: 700,
                  padding: '0 24px',
                  boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)',
                }}
              >
                Assign & Dispatch Work
              </Button>
            </div>
          </Form>
        </div>
      </Modal>

      {/* Admin Review & Decision Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 17, fontWeight: 700, color: '#181433' }}>
              Service Request Review & Approval Decision
            </span>
            {selectedRequest && <Tag color="purple">{selectedRequest.requestNumber}</Tag>}
          </div>
        }
        open={reviewModalOpen}
        onCancel={() => setReviewModalOpen(false)}
        footer={null}
        width={760}
      >
        {selectedRequest && (
          <div style={{ paddingTop: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <span style={{ fontSize: 13, color: '#64748B' }}>Current Status: </span>
                {getStatusBadge(selectedRequest.status)}
              </div>
              {selectedRequest.generatedTicketId && (
                <Tag color="cyan" style={{ fontWeight: 700, padding: '4px 10px', borderRadius: 8 }}>
                  Service Ticket: {selectedRequest.generatedTicketId}
                </Tag>
              )}
            </div>

            <Descriptions bordered column={2} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="Customer Name">{selectedRequest.customerName}</Descriptions.Item>
              <Descriptions.Item label="Contact Number">{selectedRequest.contactNumber}</Descriptions.Item>
              <Descriptions.Item label="Company">{selectedRequest.companyName || 'Individual'}</Descriptions.Item>
              <Descriptions.Item label="Service Type">{selectedRequest.serviceType}</Descriptions.Item>
              <Descriptions.Item label="Priority">
                <Tag color={selectedRequest.priority === 'Urgent' ? 'red' : 'blue'}>{selectedRequest.priority}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Request Source">{selectedRequest.requestSource}</Descriptions.Item>
              <Descriptions.Item label="Service Location" span={2}>{selectedRequest.serviceLocation}</Descriptions.Item>
              <Descriptions.Item label="Customer Complaint / Description" span={2}>
                <div style={{ fontWeight: 600, color: '#0F172A' }}>{selectedRequest.requestDescription}</div>
              </Descriptions.Item>
              <Descriptions.Item label="Submitted By">{selectedRequest.submittedBy}</Descriptions.Item>
              <Descriptions.Item label="Intake Date">{selectedRequest.requestDate}</Descriptions.Item>
            </Descriptions>

            {/* Admin Decision Form */}
            <Card  style={{
                backgroundColor: '#FAF8FD',
                border: '1px solid #ECE8F6',
                borderRadius: 12,
                marginBottom: 16,
              }}
              styles={{ body: { padding: 16 } }}
            >
              <div style={{ fontWeight: 700, fontSize: 14, color: '#181433', marginBottom: 12 }}>
                Admin Decision Action
              </div>

              <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                <Button
                  type={actionType === 'Approve' ? 'primary' : 'default'}
                  icon={<CheckCircle size={15} />}
                  onClick={() => setActionType('Approve')}
                  style={{
                    backgroundColor: actionType === 'Approve' ? '#4C1D95' : undefined,
                    borderColor: actionType === 'Approve' ? '#4C1D95' : undefined,
                    borderRadius: 8,
                    fontWeight: 600,
                  }}
                >
                  Approve Request (Generate Ticket)
                </Button>
                <Button
                  type={actionType === 'RequestInfo' ? 'primary' : 'default'}
                  icon={<HelpCircle size={15} />}
                  onClick={() => setActionType('RequestInfo')}
                  style={{
                    backgroundColor: actionType === 'RequestInfo' ? '#6E56CF' : undefined,
                    borderColor: actionType === 'RequestInfo' ? '#6E56CF' : undefined,
                    borderRadius: 8,
                    fontWeight: 600,
                  }}
                >
                  Request More Information
                </Button>
                <Button
                  type={actionType === 'Reject' ? 'primary' : 'default'}
                  danger
                  icon={<XCircle size={15} />}
                  onClick={() => setActionType('Reject')}
                  style={{ borderRadius: 8, fontWeight: 600 }}
                >
                  Reject Request
                </Button>
              </div>

              <Form form={adminActionForm} layout="vertical" onFinish={handleAdminDecision}>
                {actionType === 'Approve' && (
                  <Form.Item
                    label={
                      <span style={{ fontWeight: 600 }}>
                        Assign Field Technician <span style={{ color: '#EF4444' }}>*</span>
                      </span>
                    }
                    name="technician"
                    initialValue="Murugan Selvam"
                    rules={[{ required: true, message: 'Please assign a technician' }]}
                  >
                    <Select size="large">
                      <Select.Option value="Murugan Selvam">Murugan Selvam (Lead Field Engineer - CNC & Drives)</Select.Option>
                      <Select.Option value="Rajesh Kannan">Rajesh Kannan (Senior Tech - Transformers & Switchgear)</Select.Option>
                      <Select.Option value="Deepak Varma">Deepak Varma (Specialist - HVAC & Hydraulics)</Select.Option>
                      <Select.Option value="Dinesh V.">Dinesh V. (Hydraulics & Mechanical Dispatch)</Select.Option>
                    </Select>
                  </Form.Item>
                )}

                <Form.Item
                  label={
                    <span style={{ fontWeight: 600 }}>
                      Admin Comments / Reason {actionType !== 'Approve' && <span style={{ color: '#EF4444' }}>*</span>}
                    </span>
                  }
                  name="adminComments"
                  rules={[{ required: actionType !== 'Approve', message: 'Please enter admin comments or reason' }]}
                  initialValue={
                    actionType === 'Approve'
                      ? 'Approved for on-site execution. Priority technician assigned.'
                      : actionType === 'RequestInfo'
                      ? 'Please verify machine serial number, error codes, and operational breaker details.'
                      : 'Request rejected: Equipment is out of warranty period and client has no active AMC contract.'
                  }
                >
                  <Input.TextArea rows={2} placeholder="Add comments visible in tracking audit..." />
                </Form.Item>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
                  <Button onClick={() => setReviewModalOpen(false)}>Cancel</Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    style={{
                      backgroundColor: actionType === 'Approve' ? '#4C1D95' : actionType === 'Reject' ? '#EF4444' : '#6E56CF',
                      borderColor: actionType === 'Approve' ? '#4C1D95' : actionType === 'Reject' ? '#EF4444' : '#6E56CF',
                      borderRadius: 8,
                      fontWeight: 700,
                      padding: '0 20px',
                    }}
                  >
                    {actionType === 'Approve'
                      ? 'Confirm Approval & Generate Ticket'
                      : actionType === 'Reject'
                      ? 'Confirm Rejection'
                      : 'Send Info Query to Staff'}
                  </Button>
                </div>
              </Form>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CustomerServiceRequestsPage;

