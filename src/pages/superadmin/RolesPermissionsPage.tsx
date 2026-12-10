import React, { useEffect, useState } from 'react';
import { rbacService } from '../../services/rbacService';
import {
  Card,
  Table,
  Typography,
  Row,
  Col,
  App,
  Tag,
  Button,
  Checkbox,
  Input,
  Select,
  Tooltip,
  Badge,
  message,
} from 'antd';
import {
  ShieldCheck,
  Shield,
  KeyRound,
  Save,
  Lock,
  UserCheck,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Users,
  Eye,
  Sliders,
  ChevronRight,
  Database,
  Layers,
  Award,
  Puzzle,
  Building,
  User,
  Wrench,
  Rocket,
  Check,
} from 'lucide-react';

interface PermissionRow {
  module: string;
  desc: string;
  scope: 'SALES' | 'SERVICE' | 'COMMON' | 'SUPERADMIN';
  superadmin: boolean;
  admin: boolean;
  sales_manager: boolean;
  service_manager: boolean;
  staff: boolean;
}

const DEFAULT_PERMISSIONS: PermissionRow[] = [
  {
    module: 'Company Provisioning & Tenant Setup',
    desc: 'Multi-tenant setup, database isolation, workspace configuration.',
    scope: 'SUPERADMIN',
    superadmin: true,
    admin: true,
    sales_manager: true,
    service_manager: true,
    staff: true,
  },
  {
    module: 'Subscriptions, Billing & Invoicing Engine',
    desc: 'License renewals, recurring billing, GST payment gateways.',
    scope: 'SUPERADMIN',
    superadmin: true,
    admin: true,
    sales_manager: true,
    service_manager: true,
    staff: false,
  },
  {
    module: 'Platform Audit Logs & Forensics',
    desc: 'Immutable system event tracing, login trails, security alerts.',
    scope: 'SUPERADMIN',
    superadmin: true,
    admin: true,
    sales_manager: false,
    service_manager: false,
    staff: false,
  },
  {
    module: 'CRM, Pipeline & Enquiries Management',
    desc: 'Lead prospecting, qualification, enquiry assignments, customer contacts.',
    scope: 'SALES',
    superadmin: true,
    admin: true,
    sales_manager: true,
    service_manager: false,
    staff: false,
  },
  {
    module: 'Quotations, Proforma & Sales Orders',
    desc: 'Price estimates, approvals, order confirmations and tracking.',
    scope: 'SALES',
    superadmin: true,
    admin: true,
    sales_manager: true,
    service_manager: false,
    staff: false,
  },
  {
    module: 'Commercial GST Invoices & Payment Collections',
    desc: 'GSTR-1 tax invoicing, credit notes, receipts, reconciliation.',
    scope: 'SALES',
    superadmin: true,
    admin: true,
    sales_manager: true,
    service_manager: false,
    staff: false,
  },
  {
    module: 'Product Catalog & Stock Inventory',
    desc: 'Warehouse stock balances, price lists, SKU adjustments.',
    scope: 'SALES',
    superadmin: true,
    admin: true,
    sales_manager: true,
    service_manager: false,
    staff: true,
  },
  {
    module: 'Service Tickets, Helpdesk & SLAs',
    desc: 'Customer complaint lodging, resolution workflows, escalations.',
    scope: 'SERVICE',
    superadmin: true,
    admin: true,
    sales_manager: false,
    service_manager: true,
    staff: true,
  },
  {
    module: 'Field Job Scheduling & Tech Dispatch',
    desc: 'Engineer route planning, on-site diagnostics, digital job cards.',
    scope: 'SERVICE',
    superadmin: true,
    admin: true,
    sales_manager: false,
    service_manager: true,
    staff: true,
  },
  {
    module: 'AMC Contracts, Warranties & Renewals',
    desc: 'Annual maintenance agreements, equipment schedules, preventive checks.',
    scope: 'SERVICE',
    superadmin: true,
    admin: true,
    sales_manager: false,
    service_manager: true,
    staff: false,
  },
  {
    module: 'Spare Parts & Service Labour Billing',
    desc: 'Job-wise component consumption, labour charges, service invoicing.',
    scope: 'SERVICE',
    superadmin: true,
    admin: true,
    sales_manager: false,
    service_manager: true,
    staff: false,
  },
  {
    module: 'Organization Profile & User Master',
    desc: 'Corporate branches, employee profiles, access tokens, policy config.',
    scope: 'COMMON',
    superadmin: true,
    admin: true,
    sales_manager: false,
    service_manager: false,
    staff: false,
  },
];

export const RolesPermissionsPage: React.FC = () => {
  const { message } = App.useApp();
  const [permissions, setPermissions] = useState<PermissionRow[]>([]);
  const [selectedScope, setSelectedScope] = useState<string>('ALL');

  useEffect(() => {
    rbacService.getMatrix().then((rows) => {
      if (Array.isArray(rows) && rows.length > 0) {
        const grouped: Record<string, PermissionRow> = {};
        rows.forEach((r: any) => {
          if (!grouped[r.moduleKey]) {
            grouped[r.moduleKey] = {
              module: r.moduleName || r.moduleKey,
              desc: '',
              scope: (r.scope || 'COMMON') as any,
              superadmin: false,
              admin: false,
              sales_manager: false,
              service_manager: false,
              staff: false,
            };
          }
          (grouped[r.moduleKey] as any)[r.role] = Array.isArray(r.permissions) && r.permissions.length > 0;
        });
        setPermissions(Object.values(grouped));
      }
    }).catch(() => {});
  }, []);
  const [filterModule, setFilterModule] = useState<string>('all');

  const filteredPermissions = permissions.filter((row) => {
    const matchesScope = selectedScope === 'ALL' || row.scope === selectedScope;
    const matchesFilter = filterModule === 'all' || row.scope === filterModule;
    return matchesScope && matchesFilter;
  });

  const togglePermission = (index: number, role: keyof PermissionRow) => {
    const updated = [...permissions];
    if (role !== 'module' && role !== 'desc' && role !== 'scope' && role !== 'superadmin') {
      (updated[index][role] as boolean) = !(updated[index][role] as boolean);
      setPermissions(updated);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. HERO BANNER HEADER */}
      <div
        style={{
          background: 'linear-gradient(135deg, #FAF7FF 0%, #F5EEFD 50%, #ECE2FD 100%)',
          borderRadius: 24,
          padding: '24px 32px',
          border: '1px solid #E4DAF8',
          boxShadow: '0 4px 20px rgba(109, 40, 217, 0.05)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, zIndex: 1 }}>
          {/* Rounded Squircle Shield Icon */}
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: 22,
              background: 'linear-gradient(135deg, #6D28D9 0%, #4C1D95 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(109, 40, 217, 0.35)',
              flexShrink: 0,
              color: '#FFFFFF',
            }}
          >
            <ShieldCheck size={36} strokeWidth={2.4} />
          </div>

          {/* Vertical Divider */}
          <div style={{ width: 2, height: 48, backgroundColor: 'rgba(109, 40, 217, 0.25)' }} />

          {/* Title & Subtitle */}
          <div>
            <h1
              style={{
                fontSize: 23,
                fontWeight: 900,
                color: '#1E1B4B',
                margin: 0,
                letterSpacing: '-0.3px',
                lineHeight: 1.2,
              }}
            >
              Role-Based Access Control (RBAC) & Permissions
            </h1>
            <p
              style={{
                fontSize: 13,
                color: '#64748B',
                margin: '5px 0 0 0',
                fontWeight: 500,
              }}
            >
              Configure feature boundaries, read/write authorizations, and granular role permissions across ERP modules.
            </p>
          </div>
        </div>
      </div>

      {/* 2. ACTION CONTROLS BAR: Filter dropdown, Reset Defaults, Save Matrix */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        {/* Filter permissions by module pill dropdown */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: 24,
            padding: '7px 18px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
          }}
        >
          <Filter size={15} color="#4B5563" />
          <Select
            value={filterModule}
            onChange={setFilterModule}
            variant="borderless"
            style={{ width: 190, fontWeight: 600, color: '#374151', fontSize: 13 }}
            options={[
              { value: 'all', label: 'Filter permissions by module' },
              { value: 'SUPERADMIN', label: 'Super Admin' },
              { value: 'SALES', label: 'Sales Modules' },
              { value: 'SERVICE', label: 'Service Modules' },
              { value: 'COMMON', label: 'Common System' },
            ]}
          />
        </div>

        {/* Reset Defaults pill button */}
        <button
          onClick={async () => {
            try {
              await rbacService.resetDefaults();
              setPermissions(DEFAULT_PERMISSIONS);
              message.success('Default RBAC permissions restored!');
            } catch {
              message.error('Failed to reset default permissions');
            }
          }}
          style={{
            background: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: 24,
            padding: '8px 20px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13,
            fontWeight: 700,
            color: '#374151',
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            transition: 'all 0.2s',
          }}
        >
          <RotateCcw size={15} color="#4B5563" /> Reset Defaults
        </button>

        {/* Save Matrix glowing purple pill button */}
        <button
          onClick={async () => {
            try {
              const roleKeys = ['superadmin', 'admin', 'sales_manager', 'service_manager', 'staff'] as const;
              const items: any[] = [];
              permissions.forEach((mod) => {
                roleKeys.forEach((role) => {
                  items.push({
                    moduleKey: mod.module,
                    moduleName: mod.module,
                    scope: mod.scope,
                    role,
                    permissions: (mod as any)[role] ? ['VIEW', 'CREATE', 'READ', 'UPDATE', 'DELETE'] : [],
                  });
                });
              });
              await rbacService.saveMatrix(items);
              message.success('RBAC security policies saved to PostgreSQL!');
            } catch {
              message.error('Failed to save RBAC matrix');
            }
          }}
          style={{
            background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
            border: 'none',
            borderRadius: 24,
            padding: '9px 24px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13,
            fontWeight: 800,
            color: '#FFFFFF',
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(76, 29, 149, 0.35)',
            transition: 'all 0.2s',
          }}
        >
          <Database size={15} /> Save Matrix
        </button>
      </div>

      {/* 3. FOUR KPI CARDS (Matching exact soft pastel pill design) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
        }}
      >
        {/* Card 1: User Roles (Amber / Peach theme) */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FFFDF8 0%, #FFF5EB 100%)',
            border: '1px solid rgba(245, 158, 11, 0.25)',
            borderRadius: 20,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(245, 158, 11, 0.06)',
            minHeight: 84,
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
                color: '#D97706',
                flexShrink: 0,
              }}
            >
              <UserCheck size={22} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.2 }}>
                User Roles
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#D97706', lineHeight: 1.1, marginTop: 4 }}>
                5 Active
              </div>
            </div>
          </div>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              backgroundColor: 'rgba(245, 158, 11, 0.12)',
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

        {/* Card 2: Modules (Emerald / Green theme) */}
        <div
          style={{
            background: 'linear-gradient(135deg, #F8FFF9 0%, #EEFDF3 100%)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            borderRadius: 20,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(16, 185, 129, 0.06)',
            minHeight: 84,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                backgroundColor: '#10B981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                flexShrink: 0,
                boxShadow: '0 4px 10px rgba(16, 185, 129, 0.25)',
              }}
            >
              <Layers size={22} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.2 }}>
                Modules
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#059669', lineHeight: 1.1, marginTop: 4 }}>
                12 Total
              </div>
            </div>
          </div>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              backgroundColor: 'rgba(16, 185, 129, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#10B981',
              flexShrink: 0,
            }}
          >
            <ChevronRight size={16} />
          </div>
        </div>

        {/* Card 3: Grants (Sky Blue theme) */}
        <div
          style={{
            background: 'linear-gradient(135deg, #F8FAFF 0%, #F0F6FF 100%)',
            border: '1px solid rgba(59, 130, 246, 0.25)',
            borderRadius: 20,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(59, 130, 246, 0.06)',
            minHeight: 84,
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
              <Award size={22} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.2 }}>
                Grants
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#1D4ED8', lineHeight: 1.1, marginTop: 4 }}>
                38 Active
              </div>
            </div>
          </div>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              backgroundColor: 'rgba(59, 130, 246, 0.12)',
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

        {/* Card 4: Compliance (Purple theme) */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FAF7FF 0%, #F5EEFD 100%)',
            border: '1px solid rgba(124, 58, 237, 0.25)',
            borderRadius: 20,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(124, 58, 237, 0.06)',
            minHeight: 84,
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
              <ShieldCheck size={22} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B', lineHeight: 1.2 }}>
                Compliance
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#4C1D95', lineHeight: 1.1, marginTop: 4 }}>
                SOC-2
              </div>
            </div>
          </div>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              backgroundColor: 'rgba(124, 58, 237, 0.12)',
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
      </div>

      {/* 4. SCOPE FILTER PILL BAR */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 20,
          padding: '12px 24px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(84, 33, 168, 0.03)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Sliders size={16} color="#4C1D95" />
          <span style={{ fontSize: 13, fontWeight: 800, color: '#1E1B4B' }}>Filter Module Scope:</span>
          {[
            { key: 'ALL', label: 'All Modules' },
            { key: 'SALES', label: 'SALES' },
            { key: 'SERVICE', label: 'SERVICE' },
            { key: 'COMMON', label: 'COMMON' },
            { key: 'SUPERADMIN', label: 'SUPERADMIN' },
          ].map((item) => {
            const isSelected = selectedScope === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setSelectedScope(item.key)}
                style={{
                  borderRadius: 20,
                  fontWeight: 800,
                  fontSize: 12,
                  padding: '6px 16px',
                  border: isSelected ? 'none' : '1px solid #E5E7EB',
                  background: isSelected
                    ? 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)'
                    : '#FFFFFF',
                  color: isSelected ? '#FFFFFF' : '#4B5563',
                  cursor: 'pointer',
                  boxShadow: isSelected ? '0 4px 10px rgba(76, 29, 149, 0.3)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#64748B', fontWeight: 600 }}>
          <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: '#4C1D95' }} />
          <span>Click on any role or check to toggle instant grant or revoke</span>
        </div>
      </div>

      {/* 5. PERMISSIONS MATRIX TABLE WITH VIBRANT PURPLE HEADER */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 24,
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
          marginBottom: 20,
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                {/* Column 1: ERP Feature Module */}
                <th
                  style={{
                    padding: '18px 24px',
                    fontSize: 11.5,
                    fontWeight: 900,
                    textTransform: 'uppercase',
                    letterSpacing: '0.6px',
                    width: 380,
                    borderRight: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Puzzle size={16} /> ERP FEATURE MODULE
                  </span>
                </th>

                {/* Column 2: Super Admin */}
                <th
                  style={{
                    padding: '16px 14px',
                    textAlign: 'center',
                    width: 140,
                    borderRight: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <User size={15} />
                    <span style={{ fontWeight: 800, color: '#FFFFFF', fontSize: 12.5 }}>Super Admin</span>
                  </div>
                  <div style={{ fontSize: 10, color: '#E9D5FF', fontWeight: 600, marginTop: 2 }}>Universal Access</div>
                </th>

                {/* Column 3: Company Admin */}
                <th
                  style={{
                    padding: '16px 14px',
                    textAlign: 'center',
                    width: 140,
                    borderRight: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <Building size={15} />
                    <span style={{ fontWeight: 800, color: '#FFFFFF', fontSize: 12.5 }}>Company Admin</span>
                  </div>
                  <div style={{ fontSize: 10, color: '#E9D5FF', fontWeight: 600, marginTop: 2 }}>Tenant Execution</div>
                </th>

                {/* Column 4: Sales Manager */}
                <th
                  style={{
                    padding: '16px 14px',
                    textAlign: 'center',
                    width: 140,
                    borderRight: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <Users size={15} />
                    <span style={{ fontWeight: 800, color: '#FFFFFF', fontSize: 12.5 }}>Sales Manager</span>
                  </div>
                  <div style={{ fontSize: 10, color: '#E9D5FF', fontWeight: 600, marginTop: 2 }}>Commercial Lead</div>
                </th>

                {/* Column 5: Service Manager */}
                <th
                  style={{
                    padding: '16px 14px',
                    textAlign: 'center',
                    width: 140,
                    borderRight: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <Wrench size={15} />
                    <span style={{ fontWeight: 800, color: '#FFFFFF', fontSize: 12.5 }}>Service Manager</span>
                  </div>
                  <div style={{ fontSize: 10, color: '#E9D5FF', fontWeight: 600, marginTop: 2 }}>Field Operations</div>
                </th>

                {/* Column 6: Staff / Engineer */}
                <th
                  style={{
                    padding: '16px 14px',
                    textAlign: 'center',
                    width: 140,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <Rocket size={15} />
                    <span style={{ fontWeight: 800, color: '#FFFFFF', fontSize: 12.5 }}>Staff / Engineer</span>
                  </div>
                  <div style={{ fontSize: 10, color: '#E9D5FF', fontWeight: 600, marginTop: 2 }}>Technical Team</div>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredPermissions.map((record, index) => {
                return (
                  <tr
                    key={record.module}
                    style={{
                      borderBottom: index === filteredPermissions.length - 1 ? 'none' : '1px solid #F3F4F6',
                      backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                      transition: 'background-color 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F5F3FF')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = index % 2 === 0 ? '#FFFFFF' : '#FAF9FE')}
                  >
                    {/* ERP Feature Module */}
                    <td style={{ padding: '18px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 12,
                            backgroundColor: '#F3E8FF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#4C1D95',
                            flexShrink: 0,
                          }}
                        >
                          <Shield size={20} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13.5 }}>
                            {record.module}
                          </div>
                          <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 3, lineHeight: 1.4 }}>
                            {record.desc}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Super Admin */}
                    <td style={{ padding: '16px 14px', textAlign: 'center' }}>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          backgroundColor: '#EDE9FE',
                          color: '#4C1D95',
                        }}
                      >
                        <Check size={18} strokeWidth={3} />
                      </div>
                    </td>

                    {/* Company Admin */}
                    <td style={{ padding: '16px 14px', textAlign: 'center' }}>
                      <div
                        onClick={() => togglePermission(index, 'admin')}
                        style={{
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          backgroundColor: record.admin ? '#EDE9FE' : '#F3F4F6',
                          color: record.admin ? '#4C1D95' : '#9CA3AF',
                          transition: 'all 0.2s',
                        }}
                      >
                        {record.admin ? (
                          <Check size={18} strokeWidth={3} />
                        ) : (
                          <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#D1D5DB' }} />
                        )}
                      </div>
                    </td>

                    {/* Sales Manager */}
                    <td style={{ padding: '16px 14px', textAlign: 'center' }}>
                      <div
                        onClick={() => togglePermission(index, 'sales_manager')}
                        style={{
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          backgroundColor: record.sales_manager ? '#EDE9FE' : '#F3F4F6',
                          color: record.sales_manager ? '#4C1D95' : '#9CA3AF',
                          transition: 'all 0.2s',
                        }}
                      >
                        {record.sales_manager ? (
                          <Check size={18} strokeWidth={3} />
                        ) : (
                          <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#D1D5DB' }} />
                        )}
                      </div>
                    </td>

                    {/* Service Manager */}
                    <td style={{ padding: '16px 14px', textAlign: 'center' }}>
                      <div
                        onClick={() => togglePermission(index, 'service_manager')}
                        style={{
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          backgroundColor: record.service_manager ? '#EDE9FE' : '#F3F4F6',
                          color: record.service_manager ? '#4C1D95' : '#9CA3AF',
                          transition: 'all 0.2s',
                        }}
                      >
                        {record.service_manager ? (
                          <Check size={18} strokeWidth={3} />
                        ) : (
                          <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#D1D5DB' }} />
                        )}
                      </div>
                    </td>

                    {/* Staff / Engineer */}
                    <td style={{ padding: '16px 14px', textAlign: 'center' }}>
                      <div
                        onClick={() => togglePermission(index, 'staff')}
                        style={{
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          backgroundColor: record.staff ? '#EDE9FE' : '#F3F4F6',
                          color: record.staff ? '#4C1D95' : '#9CA3AF',
                          transition: 'all 0.2s',
                        }}
                      >
                        {record.staff ? (
                          <Check size={18} strokeWidth={3} />
                        ) : (
                          <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#D1D5DB' }} />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

