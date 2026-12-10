import React, { useEffect, useState } from 'react';
import { serviceDashboardService } from '../../../services/serviceDashboardService';
import { Row, Col, Card, Table, Typography, Button, Tag, Progress } from 'antd';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell, AreaChart, Area } from 'recharts';
import {
  FiLifeBuoy,
  FiTool,
  FiPackage,
  FiUsers,
  FiShield,
  FiCheckCircle,
  FiDollarSign,
  FiArrowRight,
  FiClock,
  FiUserCheck,
  FiStar,
} from 'react-icons/fi';
import {
  TbCurrencyRupee,
  TbTools,
  TbHelmet,
} from 'react-icons/tb';
import { FaStar } from 'react-icons/fa';
import { Wrench, IndianRupee, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { KPICard } from '../../../components/dashboard/KPICard';
import { ChartCard } from '../../../components/dashboard/ChartCard';
import { useAuth } from '../../../context/AuthContext';
import { MOCK_SERVICES_DATA } from '../../../mocks/services.mock';
import { getStoredServiceRequests, ServiceRequestRecord } from '../../../services/serviceWorkflowStorage';

const SERVICE_TICKET_TRENDS = [
  { month: 'Jul', incoming: 120, resolved: 114 },
  { month: 'Aug', incoming: 145, resolved: 138 },
  { month: 'Sep', incoming: 130, resolved: 128 },
  { month: 'Oct', incoming: 160, resolved: 152 },
  { month: 'Nov', incoming: 175, resolved: 169 },
  { month: 'Dec', incoming: 190, resolved: 184 },
];

export const ServicesDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { selectedCompany } = useAuth();
  const [overview, setOverview] = useState<any>(null);
  const [monthlyTickets, setMonthlyTickets] = useState<any[]>([]);
  const [topEngineers, setTopEngineers] = useState<any[]>([]);
  const [workOrders, setWorkOrders] = useState<any[]>([]);

  useEffect(() => {
    serviceDashboardService.getOverview().then((d) => d && setOverview(d)).catch(() => null);
    serviceDashboardService.getMonthlyTickets().then((d) => Array.isArray(d) && setMonthlyTickets(d)).catch(() => null);
    serviceDashboardService.getTopEngineers().then((d) => Array.isArray(d) && setTopEngineers(d)).catch(() => null);
    serviceDashboardService.listWorkOrders({ limit: 10 }).then((r) => setWorkOrders(r?.items || [])).catch(() => null);
  }, []);
  const kpis = {
    openTickets: overview?.activeComplaints ?? 0,
    fieldJobsToday: overview?.fieldJobsToday ?? 0,
    todaysFieldJobs: overview?.fieldJobsToday ?? 0,
    slaCompliance: overview?.slaComplianceRate ?? 0,
    csatScore: overview?.customerCsatScore ?? 0,
    activeAmc: overview?.activeAmcContracts ?? 0,
    serviceRevenue: overview?.serviceRevenueInr ?? 0,
    firstTimeFix: overview?.firstTimeFixRate ?? 0,
    firstTimeFixRate: overview?.firstTimeFixRate ?? 0,
    sparePartsUsed: overview?.sparePartsConsumptionInr ?? 0,
  };
  const technicianPerformance = topEngineers.map((e) => ({
    name: e.name,
    specialty: e.specialization,
    jobsDone: e.completedJobs,
    rating: e.averageRating ?? 'No Ratings',
    progress: e.performancePercentage ?? 0,
  }));

  const [storedRequests, setStoredRequests] = React.useState<ServiceRequestRecord[]>([]);

  React.useEffect(() => {
    setStoredRequests(getStoredServiceRequests());
  }, []);

  const pendingApprovalRequests = storedRequests.filter(
    (r) => r.status === 'Pending Approval' || r.status === 'Submitted'
  );

  return (
    <div style={{ paddingBottom: 24 }}>
      {/* Service Header & Status Tag */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#181433' }}>
            Service Management & Field Operations
          </h2>
          <span style={{ fontSize: 12, color: '#7E7A9B' }}>
            Real-time technician tracking, breakdown SLA compliance, and AMC lifecycle
          </span>
        </div>
        <Tag color="cyan" style={{ borderRadius: 12, padding: '3px 10px', fontWeight: 700, fontSize: 11 }}>
          PACKAGE: SERVICE ERP ONLY
        </Tag>
      </div>

      {/* 8 Service Specific Main KPI Cards - Compact Soft Pastel Pill Design */}
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        {/* Card 1: Active Complaints (Coral / Rose Tint) */}
        <Col xs={24} sm={12} lg={6}>
          <div
            onClick={() => navigate('/app/services/tickets')}
            style={{
              background: 'linear-gradient(135deg, #FFF7F5 0%, #FFF1ED 100%)',
              border: '1px solid #FFE4DE',
              borderRadius: 16,
              padding: '12px 14px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(239, 68, 68, 0.04)',
              transition: 'all 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', marginBottom: 6 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  backgroundColor: '#FEE2E2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#EF4444',
                }}
              >
                <FiLifeBuoy size={16} />
              </div>
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#374151' }}>
              Active Complaints
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#DC2626', marginTop: 1, lineHeight: 1.2 }}>
              {kpis.openTickets}
            </div>
            <div style={{ fontSize: 10.5, color: '#9CA3AF', fontWeight: 600, marginTop: 2 }}>
              3 Critical Breaches
            </div>
          </div>
        </Col>

        {/* Card 2: Field Jobs Today (Emerald / Green Tint) */}
        <Col xs={24} sm={12} lg={6}>
          <div
            onClick={() => navigate('/app/services/jobs')}
            style={{
              background: 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)',
              border: '1px solid #BBF7D0',
              borderRadius: 16,
              padding: '12px 14px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.04)',
              transition: 'all 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', marginBottom: 6 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  backgroundColor: '#D1FAE5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#10B981',
                }}
              >
                <Wrench size={16} />
              </div>
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#374151' }}>
              Field Jobs Today
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#059669', marginTop: 1, lineHeight: 1.2 }}>
              {kpis.activeJobs}
            </div>
            <div style={{ fontSize: 10.5, color: '#9CA3AF', fontWeight: 600, marginTop: 2 }}>
              42 Technicians Assigned
            </div>
          </div>
        </Col>

        {/* Card 3: SLA Compliance Rate (Blue Tint) */}
        <Col xs={24} sm={12} lg={6}>
          <div
            onClick={() => navigate('/app/services/sla')}
            style={{
              background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
              border: '1px solid #BFDBFE',
              borderRadius: 16,
              padding: '12px 14px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(37, 99, 235, 0.04)',
              transition: 'all 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', marginBottom: 6 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  backgroundColor: '#DBEAFE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#2563EB',
                }}
              >
                <FiShield size={16} />
              </div>
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#374151' }}>
              SLA Compliance Rate
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#1D4ED8', marginTop: 1, lineHeight: 1.2 }}>
              {kpis.slaCompliance}%
            </div>
            <div style={{ fontSize: 10.5, color: '#9CA3AF', fontWeight: 600, marginTop: 2 }}>
              +1.2% this quarter
            </div>
          </div>
        </Col>

        {/* Card 4: Customer CSAT Score (Purple Tint) */}
        <Col xs={24} sm={12} lg={6}>
          <div
            onClick={() => navigate('/app/services/feedback')}
            style={{
              background: 'linear-gradient(135deg, #FAF5FF 0%, #EDE9FE 100%)',
              border: '1px solid #DDD6FE',
              borderRadius: 16,
              padding: '12px 14px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(124, 58, 237, 0.04)',
              transition: 'all 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', marginBottom: 6 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  backgroundColor: '#EDE9FE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#7C3AED',
                }}
              >
                <FaStar size={16} />
              </div>
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#374151' }}>
              Customer CSAT Score
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#6D28D9', marginTop: 1, lineHeight: 1.2 }}>
              {kpis.csatScore} / 5
            </div>
            <div style={{ fontSize: 10.5, color: '#9CA3AF', fontWeight: 600, marginTop: 2 }}>
              94% 5-Star Ratings
            </div>
          </div>
        </Col>

        {/* Card 5: Active AMC Contracts (Lavender / Purple Tint) */}
        <Col xs={24} sm={12} lg={6}>
          <div
            onClick={() => navigate('/app/services/amc')}
            style={{
              background: 'linear-gradient(135deg, #FAF5FF 0%, #F5EEFD 100%)',
              border: '1px solid #E9D5FF',
              borderRadius: 16,
              padding: '12px 14px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(147, 51, 234, 0.04)',
              transition: 'all 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', marginBottom: 6 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  backgroundColor: '#F3E8FF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#9333EA',
                }}
              >
                <FiCheckCircle size={16} />
              </div>
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#374151' }}>
              Active AMC Contracts
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#7E22CE', marginTop: 1, lineHeight: 1.2 }}>
              {kpis.activeAmc} Active
            </div>
            <div style={{ fontSize: 10.5, color: '#9CA3AF', fontWeight: 600, marginTop: 2 }}>
              14 due for renewal
            </div>
          </div>
        </Col>

        {/* Card 6: Service Revenue (INR) (Amber / Warm Tint) */}
        <Col xs={24} sm={12} lg={6}>
          <div
            onClick={() => navigate('/app/services/billing')}
            style={{
              background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
              border: '1px solid #FDE68A',
              borderRadius: 16,
              padding: '12px 14px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(245, 158, 11, 0.04)',
              transition: 'all 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', marginBottom: 6 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  backgroundColor: '#FEF3C7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#D97706',
                }}
              >
                <IndianRupee size={16} />
              </div>
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#374151' }}>
              Service Revenue (INR)
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#B45309', marginTop: 1, lineHeight: 1.2 }}>
              ₹{Number(kpis.serviceRevenue || 0).toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: 10.5, color: '#9CA3AF', fontWeight: 600, marginTop: 2 }}>
              +12% vs target
            </div>
          </div>
        </Col>

        {/* Card 7: First-Time Fix Rate (Teal / Cyan Tint) */}
        <Col xs={24} sm={12} lg={6}>
          <div
            onClick={() => navigate('/app/services/performance')}
            style={{
              background: 'linear-gradient(135deg, #ECFEFF 0%, #CFFAFE 100%)',
              border: '1px solid #A5F3FC',
              borderRadius: 16,
              padding: '12px 14px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(6, 182, 212, 0.04)',
              transition: 'all 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', marginBottom: 6 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  backgroundColor: '#CFFAFE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#0891B2',
                }}
              >
                <FiPackage size={16} />
              </div>
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#374151' }}>
              First-Time Fix Rate
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#0E7490', marginTop: 1, lineHeight: 1.2 }}>
              {kpis.firstTimeFixRate}
            </div>
            <div style={{ fontSize: 10.5, color: '#9CA3AF', fontWeight: 600, marginTop: 2 }}>
              +2.4% resolution
            </div>
          </div>
        </Col>

        {/* Card 8: Spare Parts Consumption (Orange Tint) */}
        <Col xs={24} sm={12} lg={6}>
          <div
            onClick={() => navigate('/app/services/spare-parts')}
            style={{
              background: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)',
              border: '1px solid #FED7AA',
              borderRadius: 16,
              padding: '12px 14px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(249, 115, 22, 0.04)',
              transition: 'all 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', marginBottom: 6 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  backgroundColor: '#FFEDD5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#EA580C',
                }}
              >
                <TbTools size={16} />
              </div>
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#374151' }}>
              Spare Parts Consumption
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#C2410C', marginTop: 1, lineHeight: 1.2 }}>
              ₹{Number(kpis.sparePartsUsed || 0).toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: 10.5, color: '#9CA3AF', fontWeight: 600, marginTop: 2 }}>
              184 parts utilized
            </div>
          </div>
        </Col>
      </Row>

      {/* Middle Row: Service Ticket Resolutions Chart & Technician Leaderboard */}
      <Row gutter={[16, 16]} style={{ marginBottom: 18 }}>
        <Col xs={24} lg={15}>
          <ChartCard title="Monthly Service Tickets: Incoming vs Resolved" subtitle="Field breakdown ticket clearance efficiency">
            <div style={{ height: 260, width: '100%', marginTop: 8 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTickets} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="rgba(110, 86, 207, 0.08)" strokeDasharray="3 3" />
                  <XAxis dataKey="month" stroke="#A5A1BE" fontSize={11} axisLine={false} tickLine={false} />
                  <YAxis stroke="#A5A1BE" fontSize={11} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ borderRadius: 12, backgroundColor: '#1E1938', border: 'none', color: '#FFF' }}
                  />
                  <Bar dataKey="incoming" name="Incoming Tickets" fill="#8874E8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="resolved" name="Resolved Jobs" fill="#4C1D95" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </Col>

        {/* Technician Field Dispatch & Performance */}
        <Col xs={24} lg={9}>
          <Card
            variant="borderless"
            title={<span style={{ fontWeight: 800, color: '#181433', fontSize: 16 }}>Top Field Engineers</span>}
            extra={<Button type="link" size="small" onClick={() => navigate('/app/services/technicians')} style={{ color: '#4C1D95', fontWeight: 700 }}>Team &gt;</Button>}
            style={{
              borderRadius: 20,
              backgroundColor: '#FFFFFF',
              boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.04)',
              border: '1px solid rgba(226, 232, 240, 0.8)',
              height: '100%',
            }}
            styles={{ header: { borderBottom: 'none', padding: '18px 22px 0' }, body: { padding: '12px 22px 20px' } }}
          >
            {[
              { name: 'Murugan K.', skill: 'HVAC & Drives Expert', rating: '4.95', jobs: '124 Jobs Done', sla: 99 },
              { name: 'Dinesh V.', skill: 'Hydraulics Specialist', rating: '4.88', jobs: '98 Jobs Done', sla: 97 },
              { name: 'Suresh R.', skill: 'Automation Engineer', rating: '4.82', jobs: '86 Jobs Done', sla: 96 },
              { name: 'Balaji M.', skill: 'Electrical Maintenance', rating: '4.78', jobs: '72 Jobs Done', sla: 94 },
            ].map((tech, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < 3 ? '1px solid #FAF7FC' : 'none', fontSize: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, color: '#181433', fontSize: 13 }}>{tech.name}</div>
                  <div style={{ fontSize: 11, color: '#7E7A9B', display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                    <span>{tech.skill}</span>
                    <span>&bull;</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, backgroundColor: '#FEF3C7', padding: '1px 6px', borderRadius: 6 }}>
                      <FaStar size={11} color="#F59E0B" />
                      <span style={{ fontWeight: 700, color: '#B45309', fontSize: 11 }}>{tech.rating}</span>
                    </span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, color: '#4C1D95' }}>{tech.jobs}</div>
                  <Progress percent={tech.sla} size="small" strokeColor="#4C1D95" showInfo={false} style={{ width: 60, margin: 0 }} />
                </div>
              </div>
            ))}
          </Card>
        </Col>
      </Row>

      {/* Bottom Row: Active Dispatch Work Orders */}
      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <div
            style={{
              borderRadius: 20,
              backgroundColor: '#FFFFFF',
              boxShadow: '0 8px 24px rgba(25, 21, 59, 0.04)',
              border: '1px solid #ECE8F6',
              overflow: 'hidden',
            }}
          >
            {/* Dark Purple Gradient Header */}
            <div
              style={{
                background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
                padding: '9px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 8,
                color: '#FFFFFF',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 7,
                    backgroundColor: 'rgba(255, 255, 255, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                  }}
                >
                  <TbHelmet size={16} />
                </div>
                <div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF', margin: 0, letterSpacing: '-0.1px', lineHeight: 1.2 }}>
                    Live Dispatch & Field Work Orders
                  </h3>
                  <span style={{ fontSize: 10, color: '#DDD6FE', fontWeight: 500, lineHeight: 1 }}>
                    Real-time field engineer task tracking & SLA monitor
                  </span>
                </div>
              </div>
            </div>

            {/* Table */}
            <div style={{ overflowX: 'auto', width: '100%' }}>
              <Table
                dataSource={[
                  { key: '1', ticket: 'TKT-104', asset: 'CNC Spindle Unit 04', customer: 'Precision Engineering Ltd', tech: 'Murugan K.', stage: 'In Progress', priority: 'High', sla: '2 hrs left' },
                  { key: '2', ticket: 'TKT-103', asset: 'Hydraulic Press 50T', customer: 'Metro Rail Workshop', tech: 'Dinesh V.', stage: 'Assigned', priority: 'Urgent', sla: '45 mins left' },
                  { key: '3', ticket: 'TKT-102', asset: 'Rotary Compressor Sys-B', customer: 'Apex Motors Ltd', tech: 'Suresh R.', stage: 'Completed', priority: 'Normal', sla: 'Met On-Time' },
                  { key: '4', ticket: 'TKT-101', asset: 'Servo Drive Assembly', customer: 'Southern Automations', tech: 'Balaji M.', stage: 'Completed', priority: 'Normal', sla: 'Met On-Time' },
                ]}
                pagination={false}
                size="middle"
                columns={[
                  {
                    title: 'Ticket #',
                    dataIndex: 'ticket',
                    key: 'ticket',
                    render: (t) => (
                      <span
                        style={{
                          fontWeight: 800,
                          color: '#4C1D95',
                          backgroundColor: '#F3EEFF',
                          padding: '3px 8px',
                          borderRadius: 6,
                          fontSize: 12,
                        }}
                      >
                        {t}
                      </span>
                    ),
                  },
                  {
                    title: 'Asset / Equipment',
                    dataIndex: 'asset',
                    key: 'asset',
                    render: (a) => <span style={{ fontWeight: 700, color: '#1E1B4B' }}>{a}</span>,
                  },
                  {
                    title: 'Client Company',
                    dataIndex: 'customer',
                    key: 'customer',
                    render: (c) => <span style={{ color: '#475569', fontWeight: 600 }}>{c}</span>,
                  },
                  {
                    title: 'Assigned Engineer',
                    dataIndex: 'tech',
                    key: 'tech',
                    render: (tc) => (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#334155' }}>
                        <TbHelmet size={16} color="#4C1D95" /> {tc}
                      </span>
                    ),
                  },
                  {
                    title: 'Stage',
                    dataIndex: 'stage',
                    key: 'stage',
                    render: (st) => (
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '3px 12px',
                          borderRadius: 14,
                          fontSize: 11.5,
                          fontWeight: 700,
                          backgroundColor:
                            st === 'Completed'
                              ? '#DCFCE7'
                              : st === 'In Progress'
                              ? '#EFF6FF'
                              : '#FEF3C7',
                          color:
                            st === 'Completed'
                              ? '#15803D'
                              : st === 'In Progress'
                              ? '#1D4ED8'
                              : '#B45309',
                          border: `1px solid ${
                            st === 'Completed'
                              ? '#BBF7D0'
                              : st === 'In Progress'
                              ? '#BFDBFE'
                              : '#FDE68A'
                          }`,
                        }}
                      >
                        {st}
                      </span>
                    ),
                  },
                  {
                    title: 'SLA Status',
                    dataIndex: 'sla',
                    key: 'sla',
                    render: (sl, r) => (
                      <span
                        style={{
                          fontWeight: 800,
                          color: r.priority === 'Urgent' ? '#EF4444' : r.stage === 'Completed' ? '#15803D' : '#1E1B4B',
                          fontSize: 12,
                        }}
                      >
                        {sl}
                      </span>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
};
