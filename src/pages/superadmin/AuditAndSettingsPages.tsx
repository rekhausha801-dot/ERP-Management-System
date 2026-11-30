import React from 'react';
import { Card, Table, Typography, Tag, Row, Col, Space, Input, Button } from 'antd';
import { Activity, ShieldAlert, Download, Search, Settings, Network, Palette, Rocket, ArrowRight } from 'lucide-react';
import { PageHeader, StatusBadge } from '../../components';
import { MOCK_AUDIT_LOGS } from '../../mock/erpData';

const { Text } = Typography;

export const AuditLogsPage: React.FC = () => {
  const columns = [
    {
      title: 'Timestamp',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 170,
      render: (t: string) => <span style={{ fontFamily: 'monospace', fontSize: 13 }}>{t}</span>,
    },
    {
      title: 'Action Code',
      dataIndex: 'action',
      key: 'action',
      render: (action: string) => <Tag color="purple">{action}</Tag>,
    },
    {
      title: 'User / Identity',
      dataIndex: 'user',
      key: 'user',
      render: (user: string, record: any) => (
        <div>
          <span style={{ fontWeight: 600, color: '#1E152A' }}>{user}</span>
          <span style={{ fontSize: 11, color: '#8E849E', marginLeft: 6 }}>({record.role})</span>
        </div>
      ),
    },
    {
      title: 'Details & Event Payload',
      dataIndex: 'details',
      key: 'details',
    },
    {
      title: 'Source IP',
      dataIndex: 'ip',
      key: 'ip',
      width: 130,
      render: (ip: string) => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{ip}</span>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => <StatusBadge status={status} />,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Audit Trails & Platform Security Logs"
        subtitle="Immutable security telemetry, authentication records, and administrative operations."
        actions={
          <Button icon={<Download size={15} />} onClick={() => alert('Exporting CSV audit stream...')}>
            Export CSV
          </Button>
        }
      />

      <Card style={{ borderRadius: 8 }}>
        <Table dataSource={MOCK_AUDIT_LOGS} columns={columns} rowKey="id" bordered />
      </Card>
    </div>
  );
};

export const PlatformReportsPage: React.FC = () => {
  return (
    <div>
      <PageHeader
        title="Global Platform Analytics & Cross-Tenant Reports"
        subtitle="Aggregate multi-tenant telemetry, data volume utilization, and package trends."
      />
      <Card style={{ borderRadius: 8, padding: 24, textAlign: 'center' }}>
        <div style={{ maxWidth: 500, margin: '0 auto' }}>
          <Activity size={48} color="#51258C" style={{ margin: '0 auto 16px' }} />
          <h3 style={{ margin: 0, color: '#1E152A' }}>Cross-Tenant Business Intelligence Engine</h3>
          <p style={{ color: '#5C526A', marginTop: 8 }}>
            Consolidated reporting active across Sales, Service, and Complete ERP packages. Data aggregates nightly for all licensed organizations.
          </p>
        </div>
      </Card>
    </div>
  );
};

export const PlatformSettingsPage: React.FC = () => {
  return (
    <div
      style={{
        padding: '24px',
        backgroundColor: '#F8F9FD',
        minHeight: '100vh',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      }}
    >
      {/* 1. HERO HEADER BANNER */}
      <div
        style={{
          position: 'relative',
          background: 'linear-gradient(135deg, #F3EEFD 0%, #EDE6FD 45%, #E3D7FA 100%)',
          borderRadius: 24,
          padding: '28px 36px',
          marginBottom: 20,
          border: '1px solid #E4DAF8',
          boxShadow: '0 4px 20px rgba(109, 40, 217, 0.05)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, zIndex: 1 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 18,
              background: 'linear-gradient(135deg, #6D28D9 0%, #4C1D95 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 18px rgba(109, 40, 217, 0.3)',
              color: '#ffffff',
              flexShrink: 0,
            }}
          >
            <Settings size={30} strokeWidth={2.2} />
          </div>

          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', margin: '0 0 6px 0', letterSpacing: '-0.3px' }}>
              Super Admin Platform Settings
            </h1>
            <p style={{ fontSize: 13, color: '#64748B', margin: 0, fontWeight: 400 }}>
              Global environment policies, notification dispatchers, and tenant isolation flags.
            </p>
          </div>
        </div>

        {/* Decorative Server & Shield Security Graphic */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: 0.9 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              backgroundColor: '#EDE9FE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4C1D95',
            }}
          >
            <ShieldAlert size={26} />
          </div>
        </div>
      </div>

      {/* 2. THREE FEATURE STRIP CARDS */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Row 1: Multi-Tenant Isolation Strategy (Purple Tint) */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #ECE8F6',
            borderRadius: 20,
            padding: '20px 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 10px rgba(84, 33, 168, 0.03)',
            transition: 'all 0.2s',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #4C1D95 0%, #5B21B6 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                boxShadow: '0 4px 12px rgba(109, 40, 217, 0.25)',
                flexShrink: 0,
              }}
            >
              <Network size={24} />
            </div>

            <div style={{ borderLeft: '2px solid #E5E7EB', paddingLeft: 18 }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B', marginBottom: 4 }}>
                Multi-Tenant Isolation Strategy
              </div>
              <div style={{ fontSize: 13, color: '#64748B' }}>
                Enforces tenant ID headers ( X-Tenant-Code ) and strict database table partitioning.
              </div>
            </div>
          </div>

          <button
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              backgroundColor: '#FAF5FF',
              border: '1px solid #E9D5FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4C1D95',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <ArrowRight size={18} />
          </button>
        </div>

        {/* Row 2: Default Theme System (Light Green Tint) */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 20,
            padding: '20px 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
            transition: 'all 0.2s',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)',
                flexShrink: 0,
              }}
            >
              <Palette size={24} />
            </div>

            <div style={{ borderLeft: '2px solid #E5E7EB', paddingLeft: 18 }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B', marginBottom: 4 }}>
                Default Theme System
              </div>
              <div style={{ fontSize: 13, color: '#64748B' }}>
                Enterprise Purple (#51258C) and White surfaces configured across all package dashboards.
              </div>
            </div>
          </div>

          <button
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              backgroundColor: '#F0FDF4',
              border: '1px solid #BBF7D0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#059669',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <ArrowRight size={18} />
          </button>
        </div>

        {/* Row 3: Runtime Version (Peach / Amber Tint) */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 20,
            padding: '20px 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
            transition: 'all 0.2s',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                boxShadow: '0 4px 12px rgba(249, 115, 22, 0.25)',
                flexShrink: 0,
              }}
            >
              <Rocket size={24} />
            </div>

            <div style={{ borderLeft: '2px solid #E5E7EB', paddingLeft: 18 }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B', marginBottom: 4 }}>
                Runtime Version
              </div>
              <div style={{ fontSize: 13, color: '#64748B' }}>
                Universal ERP Frontend Core v1.0.0 (Phase 1 UI Foundation).
              </div>
            </div>
          </div>

          <button
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              backgroundColor: '#FFF7ED',
              border: '1px solid #FED7AA',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#EA580C',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

