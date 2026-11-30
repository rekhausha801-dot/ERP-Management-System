import React from 'react';
import { CreditCard, DollarSign, Download, CheckCircle2, TrendingUp } from 'lucide-react';
import { message } from 'antd';

interface ServicePayroll {
  id: string;
  code: string;
  name: string;
  designation: string;
  monthlyFixed: number;
  incentives: number; // job completion incentives
  travelAllowance: number;
  deductions: number;
  netPay: number;
  paymentStatus: 'Processed' | 'Pending Transfer';
}

const SERVICE_PAYROLL_DATA: ServicePayroll[] = [
  {
    id: '1',
    code: 'SRV-001',
    name: 'Ramesh Kumar',
    designation: 'Senior Field Technician',
    monthlyFixed: 38000,
    incentives: 7500, // based on 142 jobs & 4.8 rating
    travelAllowance: 4500,
    deductions: 4575, // PF + ESI
    netPay: 45425,
    paymentStatus: 'Processed',
  },
  {
    id: '2',
    code: 'SRV-002',
    name: 'Suresh Babu',
    designation: 'Workshop Overhaul Mechanic',
    monthlyFixed: 32000,
    incentives: 4200,
    travelAllowance: 1200,
    deductions: 3812,
    netPay: 33588,
    paymentStatus: 'Processed',
  },
  {
    id: '3',
    code: 'SRV-003',
    name: 'Karthik V.',
    designation: 'HVAC Specialist',
    monthlyFixed: 42000,
    incentives: 9800,
    travelAllowance: 5200,
    deductions: 5337,
    netPay: 51663,
    paymentStatus: 'Processed',
  },
  {
    id: '4',
    code: 'SRV-004',
    name: 'Dinesh Raja',
    designation: 'Field Service Engineer',
    monthlyFixed: 28000,
    incentives: 3000,
    travelAllowance: 3800,
    deductions: 3355,
    netPay: 31445,
    paymentStatus: 'Pending Transfer',
  },
];

export const ServicePayrollPage: React.FC = () => {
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
      <div style={{
        borderRadius: 24,
        padding: '24px 30px',
        background: 'linear-gradient(135deg, #F3EEFE 0%, #FFFFFF 50%, #EDE9FE 100%)',
        border: '1px solid #ECE8F6',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{
            width: 54,
            height: 54,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            boxShadow: '0 4px 14px rgba(75, 0, 130, 0.28)',
          }}>
            <CreditCard size={26} />
          </div>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', margin: 0 }}>
              Technician Payroll & Job Incentives
            </h1>
            <p style={{ fontSize: 13, color: '#6B7280', margin: '4px 0 0 0', fontWeight: 600 }}>
              Monthly fixed salary, field kilometer allowances, and completed ticket commission calculations.
            </p>
          </div>
        </div>

        <button
          onClick={() => message.success('Exporting Bank NEFT File for Service team...')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            borderRadius: 12,
            backgroundColor: '#FFFFFF',
            color: '#7544D6',
            fontWeight: 700,
            fontSize: 13,
            border: '1px solid #ECE8F6',
            cursor: 'pointer',
          }}
        >
          <Download size={16} />
          Export Bank Batch
        </button>
      </div>

      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        border: '1px solid #ECE8F6',
        overflow: 'hidden',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'linear-gradient(135deg, #5B21B6 0%, #4C1D95 100%)', color: '#FFFFFF', fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              <th style={{ padding: '14px 18px' }}>Technician</th>
              <th style={{ padding: '14px 18px' }}>Designation</th>
              <th style={{ padding: '14px 18px' }}>Basic Pay</th>
              <th style={{ padding: '14px 18px' }}>Job Incentives</th>
              <th style={{ padding: '14px 18px' }}>Travel / Fuel</th>
              <th style={{ padding: '14px 18px' }}>PF & ESI Deduct</th>
              <th style={{ padding: '14px 18px' }}>Net Salary</th>
              <th style={{ padding: '14px 18px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {SERVICE_PAYROLL_DATA.map((p) => (
              <tr key={p.id} style={{ borderBottom: '1px solid #F3F1F8' }}>
                <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1E1B4B' }}>
                  <div>{p.name}</div>
                  <div style={{ fontSize: 11, color: '#7544D6' }}>{p.code}</div>
                </td>
                <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12 }}>{p.designation}</td>
                <td style={{ padding: '14px 18px', fontWeight: 600 }}>₹{p.monthlyFixed.toLocaleString()}</td>
                <td style={{ padding: '14px 18px', fontWeight: 700, color: '#15803D' }}>+₹{p.incentives.toLocaleString()}</td>
                <td style={{ padding: '14px 18px', color: '#4B5563' }}>+₹{p.travelAllowance.toLocaleString()}</td>
                <td style={{ padding: '14px 18px', color: '#DC2626' }}>-₹{p.deductions.toLocaleString()}</td>
                <td style={{ padding: '14px 18px', fontWeight: 900, color: '#1E1B4B', fontSize: 13.5 }}>
                  ₹{p.netPay.toLocaleString()}
                </td>
                <td style={{ padding: '14px 18px' }}>
                  <span style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '3px 10px',
                    borderRadius: 12,
                    backgroundColor: p.paymentStatus === 'Processed' ? '#DCFCE7' : '#FEF3C7',
                    color: p.paymentStatus === 'Processed' ? '#15803D' : '#D97706',
                  }}>
                    {p.paymentStatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ServicePayrollPage;

