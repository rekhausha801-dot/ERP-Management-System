import React, { useState } from 'react';
import { 
  BarChart3, 
  FileSpreadsheet, 
  FileText, 
  TrendingUp, 
  Building2, 
  DollarSign,
  Package
} from 'lucide-react';
import { message } from 'antd';

export const ServicePurchaseReportsPage: React.FC = () => {
  const [reportType, setReportType] = useState('monthly_summary');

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
      {/* 1. HERO HEADER BANNER */}
      <div style={{
        borderRadius: 24,
        padding: '24px 30px',
        background: 'linear-gradient(135deg, #F3EEFE 0%, #FFFFFF 50%, #EDE9FE 100%)',
        border: '1px solid #ECE8F6',
        boxShadow: '0 4px 20px rgba(84, 33, 168, 0.04)',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, zIndex: 2 }}>
          <div style={{
            width: 58,
            height: 58,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            boxShadow: '0 6px 16px rgba(75, 0, 130, 0.28)',
          }}>
            <BarChart3 size={28} />
          </div>
          <div>
            <h1 style={{
              fontSize: 24,
              fontWeight: 900,
              color: '#1E1B4B',
              margin: 0,
              letterSpacing: '-0.3px',
            }}>
              Purchase Reports & Analytics
            </h1>
            <p style={{
              fontSize: 13,
              color: '#6B7280',
              margin: '4px 0 0 0',
              fontWeight: 600,
            }}>
              Generate in-depth procurement statements, vendor performance logs, and spending insights.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, zIndex: 2 }}>
          <button 
            onClick={() => message.success('Exporting Excel statement...')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 18px',
              borderRadius: 12,
              backgroundColor: '#FFFFFF',
              color: '#374151',
              fontWeight: 700,
              fontSize: 13,
              border: '1px solid #D1D5DB',
              cursor: 'pointer',
            }}
          >
            <FileSpreadsheet size={16} color="#16A34A" />
            Export Excel
          </button>
          <button 
            onClick={() => message.success('Exporting PDF report...')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 18px',
              borderRadius: 12,
              background: 'linear-gradient(135deg, #7544D6 0%, #6335C2 100%)',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: 13,
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(117, 68, 214, 0.35)',
            }}
          >
            <FileText size={16} />
            Export PDF
          </button>
        </div>
      </div>

      {/* 2. STATS / KPI CARDS */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
        gap: 16,
      }}>
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Total Procurement (FY 26)
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#1E1B4B', marginTop: 4 }}>
              ₹14,80,500
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#16A34A', marginTop: 4 }}>
              ↑ 8% vs prior year
            </div>
          </div>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: '#EDE9FE',
            color: '#7544D6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <DollarSign size={24} />
          </div>
        </div>

        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Total Orders Placed
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#1E1B4B', marginTop: 4 }}>
              142
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#7544D6', marginTop: 4 }}>
              Across 18 Suppliers
            </div>
          </div>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: '#DBEAFE',
            color: '#1D4ED8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Package size={24} />
          </div>
        </div>

        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              On-Time Delivery Rate
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#16A34A', marginTop: 4 }}>
              94.8%
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#16A34A', marginTop: 4 }}>
              Supplier SLA met
            </div>
          </div>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: '#DCFCE7',
            color: '#16A34A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <TrendingUp size={24} />
          </div>
        </div>

        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Avg Spend Per Order
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#1E1B4B', marginTop: 4 }}>
              ₹10,426
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#6B7280', marginTop: 4 }}>
              Optimized batch sizing
            </div>
          </div>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: '#EDE9FE',
            color: '#7544D6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <BarChart3 size={24} />
          </div>
        </div>
      </div>

      {/* 3. REPORT TYPE SELECTOR CARDS */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 24,
        border: '1px solid #ECE8F6',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
      }}>
        <h2 style={{ fontSize: 17, fontWeight: 800, color: '#1E1B4B', margin: '0 0 16px 0' }}>
          Standard Procurement Reports
        </h2>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 16,
        }}>
          <div 
            onClick={() => setReportType('monthly_summary')}
            style={{
              padding: 16,
              borderRadius: 16,
              border: reportType === 'monthly_summary' ? '2px solid #7544D6' : '1px solid #E5E7EB',
              backgroundColor: reportType === 'monthly_summary' ? '#F6F3FF' : '#FFFFFF',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div style={{ padding: 8, backgroundColor: '#EDE9FE', color: '#7544D6', borderRadius: 10 }}>
                <BarChart3 size={20} />
              </div>
              <div style={{ fontWeight: 800, fontSize: 14, color: '#1E1B4B' }}>Monthly Purchase Summary</div>
            </div>
            <p style={{ fontSize: 12, color: '#6B7280', margin: 0, lineHeight: 1.5 }}>
              Summary of all purchase orders, GRNs, and completed receipts by calendar month.
            </p>
          </div>

          <div 
            onClick={() => setReportType('supplier_wise')}
            style={{
              padding: 16,
              borderRadius: 16,
              border: reportType === 'supplier_wise' ? '2px solid #7544D6' : '1px solid #E5E7EB',
              backgroundColor: reportType === 'supplier_wise' ? '#F6F3FF' : '#FFFFFF',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div style={{ padding: 8, backgroundColor: '#EDE9FE', color: '#7544D6', borderRadius: 10 }}>
                <Building2 size={20} />
              </div>
              <div style={{ fontWeight: 800, fontSize: 14, color: '#1E1B4B' }}>Supplier-wise Spend Analysis</div>
            </div>
            <p style={{ fontSize: 12, color: '#6B7280', margin: 0, lineHeight: 1.5 }}>
              Vendor volume distribution, credit compliance, and total billing amounts.
            </p>
          </div>

          <div 
            onClick={() => setReportType('item_procurement')}
            style={{
              padding: 16,
              borderRadius: 16,
              border: reportType === 'item_procurement' ? '2px solid #7544D6' : '1px solid #E5E7EB',
              backgroundColor: reportType === 'item_procurement' ? '#F6F3FF' : '#FFFFFF',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div style={{ padding: 8, backgroundColor: '#EDE9FE', color: '#7544D6', borderRadius: 10 }}>
                <Package size={20} />
              </div>
              <div style={{ fontWeight: 800, fontSize: 14, color: '#1E1B4B' }}>Part-wise Procurement History</div>
            </div>
            <p style={{ fontSize: 12, color: '#6B7280', margin: 0, lineHeight: 1.5 }}>
              Historical price trends and consumption volumes for individual spare parts.
            </p>
          </div>
        </div>
      </div>

      {/* 4. PREVIEW TABLE */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        border: '1px solid #ECE8F6',
        overflow: 'hidden',
        boxShadow: '0 2px 12px rgba(0, 0, 0, 0.03)',
      }}>
        <div style={{
          padding: '14px 20px',
          background: 'linear-gradient(135deg, #7544D6 0%, #6335C2 100%)',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0, color: '#FFFFFF' }}>
              Top Supplier Spend Preview
            </h3>
            <p style={{ fontSize: 12, color: '#E9D5FF', margin: '2px 0 0 0' }}>
              Active audited statement for November 2026
            </p>
          </div>
          <span style={{
            fontSize: 11.5,
            fontWeight: 700,
            padding: '4px 12px',
            backgroundColor: '#FFFFFF',
            color: '#7544D6',
            borderRadius: 12,
          }}>
            Live Audited
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
            fontSize: 13,
            fontFamily: "'Inter', sans-serif",
          }}>
            <thead>
              <tr style={{
                backgroundColor: '#F9F8FD',
                borderBottom: '1px solid #ECE8F6',
                color: '#6B7280',
                fontSize: 11.5,
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.4px',
              }}>
                <th style={{ padding: '14px 18px' }}>Supplier</th>
                <th style={{ padding: '14px 18px' }}>Orders Count</th>
                <th style={{ padding: '14px 18px' }}>Total Amount</th>
                <th style={{ padding: '14px 18px' }}>Average Lead Time</th>
                <th style={{ padding: '14px 18px' }}>Fulfillment Rate</th>
                <th style={{ padding: '14px 18px', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #F3F1F8' }}>
                <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1E1B4B' }}>ABC Suppliers</td>
                <td style={{ padding: '14px 18px', color: '#4B5563' }}>12 Orders</td>
                <td style={{ padding: '14px 18px', fontWeight: 800, color: '#7544D6' }}>₹4,20,000.00</td>
                <td style={{ padding: '14px 18px', fontSize: 12, color: '#6B7280' }}>2 Days</td>
                <td style={{ padding: '14px 18px', fontWeight: 700, color: '#15803D' }}>98%</td>
                <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                  <button 
                    onClick={() => message.success('Downloading supplier statement...')}
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#7544D6',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    Download Statement
                  </button>
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid #F3F1F8' }}>
                <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1E1B4B' }}>Global Tech Solutions</td>
                <td style={{ padding: '14px 18px', color: '#4B5563' }}>8 Orders</td>
                <td style={{ padding: '14px 18px', fontWeight: 800, color: '#7544D6' }}>₹3,45,000.00</td>
                <td style={{ padding: '14px 18px', fontSize: 12, color: '#6B7280' }}>3 Days</td>
                <td style={{ padding: '14px 18px', fontWeight: 700, color: '#15803D' }}>95%</td>
                <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                  <button 
                    onClick={() => message.success('Downloading supplier statement...')}
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#7544D6',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    Download Statement
                  </button>
                </td>
              </tr>
              <tr>
                <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1E1B4B' }}>Precision Parts Ltd</td>
                <td style={{ padding: '14px 18px', color: '#4B5563' }}>6 Orders</td>
                <td style={{ padding: '14px 18px', fontWeight: 800, color: '#7544D6' }}>₹2,80,000.00</td>
                <td style={{ padding: '14px 18px', fontSize: 12, color: '#6B7280' }}>2 Days</td>
                <td style={{ padding: '14px 18px', fontWeight: 700, color: '#15803D' }}>92%</td>
                <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                  <button 
                    onClick={() => message.success('Downloading supplier statement...')}
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#7544D6',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    Download Statement
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ServicePurchaseReportsPage;
