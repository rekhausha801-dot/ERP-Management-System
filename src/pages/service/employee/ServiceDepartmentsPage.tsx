import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Users, Wrench, ShieldCheck, CheckCircle2, ArrowLeft } from 'lucide-react';

interface ServiceDept {
  id: string;
  name: string;
  head: string;
  techniciansCount: number;
  activeJobs: number;
  description: string;
}

const SERVICE_DEPTS: ServiceDept[] = [
  {
    id: '1',
    name: 'Field Service & Diagnostics',
    head: 'Ramesh Kumar (Lead Field Engineer)',
    techniciansCount: 12,
    activeJobs: 34,
    description: 'On-site breakdown troubleshooting, customer premises diagnostics, and equipment maintenance.',
  },
  {
    id: '2',
    name: 'Workshop & Machine Overhaul',
    head: 'Suresh Babu (Workshop Master)',
    techniciansCount: 8,
    activeJobs: 18,
    description: 'Heavy machinery refurbishment, rewinding, lathe machining, valve reconditioning and bench testing.',
  },
  {
    id: '3',
    name: 'HVAC & Thermal Systems',
    head: 'Karthik V. (Specialist)',
    techniciansCount: 6,
    activeJobs: 15,
    description: 'Commercial chillers, VRV/VRF ducting, compressors, refrigeration gas re-charging and cooling audits.',
  },
  {
    id: '4',
    name: 'AMC & Preventive Maintenance',
    head: 'Vijay Anand (AMC Supervisor)',
    techniciansCount: 5,
    activeJobs: 22,
    description: 'Annual maintenance contracts, scheduled periodic service visits, and SLA uptime audits.',
  },
  {
    id: '5',
    name: 'Service Helpdesk & Dispatch',
    head: 'Meena Kumari (Dispatch Lead)',
    techniciansCount: 4,
    activeJobs: 42,
    description: 'Customer ticket creation, technician geolocation assignment, spare parts coordination and job closing.',
  },
];

export const ServiceDepartmentsPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      padding: '16px 20px',
      backgroundColor: '#F8F9FE',
      minHeight: '100vh',
      fontFamily: "'Inter', sans-serif",
    }}>
      {/* 1. HERO HEADER BANNER matching Branch Management */}
      <div
        style={{
          position: 'relative',
          background: 'linear-gradient(135deg, #F3EEFD 0%, #EBE4FB 100%)',
          borderRadius: '20px',
          padding: '24px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          border: '1px solid #E4DAF8',
          boxShadow: '0 2px 10px rgba(114, 46, 209, 0.04)',
          overflow: 'hidden',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', zIndex: 1 }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #5B21B6 0%, #4C1D95 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(91, 33, 182, 0.28)',
              color: '#ffffff',
            }}
          >
            <Building2 size={26} color="#ffffff" strokeWidth={2.2} />
          </div>
          <div>
            <h1
              style={{
                fontSize: '22px',
                fontWeight: 700,
                color: '#1E1B4B',
                margin: '0 0 4px 0',
                letterSpacing: '-0.3px',
              }}
            >
              Departments
            </h1>
            <p
              style={{
                fontSize: '13px',
                color: '#64748B',
                margin: 0,
                fontWeight: 400,
              }}
            >
              Manage service departments, team divisions, and operational units.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/app/dashboard')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: '#ffffff',
            color: '#1E1B4B',
            border: '1px solid #E2E8F0',
            borderRadius: '24px',
            padding: '8px 18px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            transition: 'all 0.15s ease',
          }}
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>
      </div>

      {/* Grid of Service Departments */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: 16,
      }}>
        {SERVICE_DEPTS.map((dept) => (
          <div
            key={dept.id}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 20,
              padding: '22px 24px',
              border: '1px solid #ECE8F6',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#7544D6', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                  Service Unit #{dept.id}
                </span>
                <span style={{ fontSize: 11.5, fontWeight: 700, padding: '3px 10px', borderRadius: 12, backgroundColor: '#DCFCE7', color: '#15803D' }}>
                  Active Division
                </span>
              </div>
              <h3 style={{ fontSize: 17, fontWeight: 800, color: '#1E1B4B', margin: '8px 0 4px 0' }}>
                {dept.name}
              </h3>
              <p style={{ fontSize: 12.5, color: '#6B7280', lineHeight: 1.5, margin: 0 }}>
                {dept.description}
              </p>
            </div>

            <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: 12, display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <div>
                <span style={{ color: '#9CA3AF' }}>Division Head:</span>
                <div style={{ fontWeight: 700, color: '#1E1B4B' }}>{dept.head}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ color: '#9CA3AF' }}>Active Team:</span>
                <div style={{ fontWeight: 800, color: '#7544D6' }}>{dept.techniciansCount} Technicians</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ServiceDepartmentsPage;

