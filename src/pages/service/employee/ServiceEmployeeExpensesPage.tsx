import React, { useState } from 'react';
import { message } from 'antd';
import {
  CreditCard,
  Search,
  Calendar,
  Tag as TagIcon,
  Filter,
  FileText,
  Eye,
  MoreVertical,
  Plus,
  Download,
  CheckCircle2,
  Clock,
  XCircle,
  File,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

interface ExpenseItem {
  id: number;
  date: string;
  type: string;
  amount: string;
  rawAmount: number;
  description: string;
  receiptName: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

const INITIAL_EXPENSES: ExpenseItem[] = [
  {
    id: 1,
    date: '11 Nov 2026',
    type: 'Travel',
    amount: '2,500',
    rawAmount: 2500,
    description: 'Client Meeting',
    receiptName: 'client_meeting_taxi.pdf',
    status: 'Pending',
  },
  {
    id: 2,
    date: '05 Nov 2026',
    type: 'Food',
    amount: '800',
    rawAmount: 800,
    description: 'Team Lunch',
    receiptName: 'lunch_bill.pdf',
    status: 'Approved',
  },
  {
    id: 3,
    date: '28 Oct 2026',
    type: 'Fuel',
    amount: '1,200',
    rawAmount: 1200,
    description: 'Vehicle Fuel',
    receiptName: 'fuel_oct28.pdf',
    status: 'Approved',
  },
  {
    id: 4,
    date: '20 Oct 2026',
    type: 'Travel',
    amount: '3,000',
    rawAmount: 3000,
    description: 'Site Visit',
    receiptName: 'site_ticket.pdf',
    status: 'Rejected',
  },
  {
    id: 5,
    date: '15 Oct 2026',
    type: 'Medical',
    amount: '2,000',
    rawAmount: 2000,
    description: 'Health Checkup',
    receiptName: 'medical_claim.pdf',
    status: 'Approved',
  },
];

export const ServiceEmployeeExpensesPage: React.FC = () => {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<ExpenseItem[]>(INITIAL_EXPENSES);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<ExpenseItem | null>(null);

  // Filter expenses based on user input
  const filteredExpenses = expenses.filter((item) => {
    const matchesSearch =
      item.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.amount.includes(searchTerm);
    const matchesType = selectedType === 'All' || item.type === selectedType;
    const matchesStatus = selectedStatus === 'All' || item.status === selectedStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const handleAddExpense = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newExp: ExpenseItem = {
      id: expenses.length + 1,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      type: (formData.get('type') as string) || 'Travel',
      amount: Number(formData.get('amount') || 0).toLocaleString('en-IN'),
      rawAmount: Number(formData.get('amount') || 0),
      description: (formData.get('description') as string) || 'Field Expense',
      receiptName: 'receipt_' + Date.now() + '.pdf',
      status: 'Pending',
    };
    setExpenses([newExp, ...expenses]);
    setIsAddModalOpen(false);
    message.success('Expense claim submitted for approval!');
  };

  return (
    <div style={{ padding: '0 0 32px 0', maxWidth: 1400, margin: '0 auto', fontFamily: "'Inter', sans-serif" }}>
      {/* 1. Top Soft Lavender Hero Banner matching other employee subpages */}
      <div
        style={{
          borderRadius: 20,
          padding: '20px 24px',
          background: 'linear-gradient(135deg, #F3EEFD 0%, #FAF8FE 60%, #EBE4FB 100%)',
          border: '1px solid #E4DAF9',
          position: 'relative',
          overflow: 'hidden',
          marginBottom: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          boxShadow: '0 2px 10px rgba(91, 33, 182, 0.04)',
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
              boxShadow: '0 4px 12px rgba(76, 29, 149, 0.3)',
              color: '#FFFFFF',
            }}
          >
            <CreditCard size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', margin: 0, letterSpacing: '-0.3px' }}>
              My Expenses
            </h1>
            <p style={{ fontSize: 13, color: '#4C1D95', margin: '3px 0 0 0', fontWeight: 600 }}>
              Track personal field expenses, travel claims, and reimbursement status
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          style={{
            background: 'linear-gradient(135deg, #5B21B6 0%, #4C1D95 100%)',
            color: '#FFFFFF',
            borderRadius: 10,
            padding: '10px 20px',
            border: 'none',
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: '0 4px 12px rgba(76, 29, 149, 0.25)',
            transition: 'all 0.15s ease',
          }}
        >
          <Plus size={16} />
          <span>+ New Expense Claim</span>
        </button>
      </div>

      {/* 2. Top Search & Filter Bar matching Screenshot */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 16,
          flexWrap: 'wrap',
        }}
      >
        {/* Search input with search icon prefix */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 10,
            padding: '7px 14px',
            flex: 1,
            minWidth: 260,
          }}
        >
          <Search size={16} color="#94A3B8" style={{ marginRight: 8, flexShrink: 0 }} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by expense type..."
            style={{
              border: 'none',
              outline: 'none',
              fontSize: 13,
              width: '100%',
              color: '#1E293B',
              backgroundColor: 'transparent',
            }}
          />
        </div>

        {/* Date Filter */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 10,
            padding: '7px 14px',
            fontSize: 12.5,
            fontWeight: 600,
            color: '#334155',
            cursor: 'pointer',
          }}
        >
          <Calendar size={15} color="#64748B" />
          <span>All Dates</span>
          <span style={{ fontSize: 10, color: '#94A3B8', marginLeft: 4 }}>▼</span>
        </div>

        {/* Type Filter */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 10,
            padding: '7px 14px',
            fontSize: 12.5,
            fontWeight: 600,
            color: '#334155',
          }}
        >
          <TagIcon size={15} color="#64748B" />
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            style={{
              border: 'none',
              outline: 'none',
              backgroundColor: 'transparent',
              fontSize: 12.5,
              fontWeight: 600,
              color: '#334155',
              cursor: 'pointer',
            }}
          >
            <option value="All">All Types</option>
            <option value="Travel">Travel</option>
            <option value="Food">Food</option>
            <option value="Fuel">Fuel</option>
            <option value="Medical">Medical</option>
          </select>
        </div>

        {/* Status Filter */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 10,
            padding: '7px 14px',
            fontSize: 12.5,
            fontWeight: 600,
            color: '#334155',
          }}
        >
          <Filter size={15} color="#64748B" />
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            style={{
              border: 'none',
              outline: 'none',
              backgroundColor: 'transparent',
              fontSize: 12.5,
              fontWeight: 600,
              color: '#334155',
              cursor: 'pointer',
            }}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* 3. Main Expenses Table with Full Dark Purple Header Bar & Light Column Header */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 16,
          border: '1px solid #EDE9FE',
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(76, 29, 149, 0.05)',
        }}
      >
        {/* Full Dark Purple Card Header Bar */}
        <div
          style={{
            background: 'linear-gradient(90deg, #4C1D95 0%, #3B0764 100%)',
            padding: '14px 22px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: '#FFFFFF',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CreditCard size={18} color="#FFFFFF" />
            <h2 style={{ fontSize: 15, fontWeight: 800, margin: 0, color: '#FFFFFF', letterSpacing: '0.2px' }}>
              Expense Claims History
            </h2>
          </div>
          <span style={{ fontSize: 12, color: '#DDD6FE', fontWeight: 600 }}>
            Showing {filteredExpenses.length} Records
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#4C1D95' }}>
                <th style={{ padding: '14px 18px', fontWeight: 800, width: 45, color: '#4C1D95', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>#</th>
                <th style={{ padding: '14px 18px', fontWeight: 800, color: '#4C1D95', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date</th>
                <th style={{ padding: '14px 18px', fontWeight: 800, color: '#4C1D95', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Expense Type</th>
                <th style={{ padding: '14px 18px', fontWeight: 800, color: '#4C1D95', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Amount (₹)</th>
                <th style={{ padding: '14px 18px', fontWeight: 800, color: '#4C1D95', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Description</th>
                <th style={{ padding: '14px 18px', fontWeight: 800, textAlign: 'center', color: '#4C1D95', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Receipt</th>
                <th style={{ padding: '14px 18px', fontWeight: 800, textAlign: 'center', color: '#4C1D95', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                <th style={{ padding: '14px 18px', fontWeight: 800, textAlign: 'center', color: '#4C1D95', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.map((row) => (
                <tr
                  key={row.id}
                  style={{
                    borderBottom: '1px solid #F1F5F9',
                    backgroundColor: row.id % 2 === 0 ? '#FFFFFF' : '#FAFCFF',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F1F5F9')}
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = row.id % 2 === 0 ? '#FFFFFF' : '#FAFCFF')
                  }
                >
                  <td style={{ padding: '14px 18px', color: '#64748B', fontWeight: 600 }}>{row.id}</td>
                  <td style={{ padding: '14px 18px', color: '#0F172A', fontWeight: 600 }}>{row.date}</td>
                  <td style={{ padding: '14px 18px', color: '#0F172A', fontWeight: 700 }}>{row.type}</td>
                  <td style={{ padding: '14px 18px', color: '#0F172A', fontWeight: 700 }}>{row.amount}</td>
                  <td style={{ padding: '14px 18px', color: '#475569', fontWeight: 500 }}>{row.description}</td>

                  {/* Receipt PDF Icon matching screenshot */}
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <div
                      onClick={() => message.info(`Downloading ${row.receiptName}...`)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 26,
                        height: 28,
                        borderRadius: 4,
                        backgroundColor: '#FEE2E2',
                        border: '1px solid #FCA5A5',
                        cursor: 'pointer',
                        color: '#DC2626',
                        fontSize: 8.5,
                        fontWeight: 900,
                        letterSpacing: '-0.3px',
                      }}
                      title="View PDF Receipt"
                    >
                      PDF
                    </div>
                  </td>

                  {/* Status Pill Badge */}
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '4px 16px',
                        borderRadius: 20,
                        fontSize: 12,
                        fontWeight: 700,
                        backgroundColor:
                          row.status === 'Approved'
                            ? '#DCFCE7'
                            : row.status === 'Pending'
                            ? '#FEF3C7'
                            : '#FEE2E2',
                        color:
                          row.status === 'Approved'
                            ? '#16A34A'
                            : row.status === 'Pending'
                            ? '#D97706'
                            : '#DC2626',
                        border: `1px solid ${
                          row.status === 'Approved'
                            ? '#BBF7D0'
                            : row.status === 'Pending'
                            ? '#FDE68A'
                            : '#FECACA'
                        }`,
                      }}
                    >
                      {row.status}
                    </span>
                  </td>

                  {/* Action Icons: Eye button & 3 dots menu */}
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <button
                        onClick={() => setSelectedExpense(row)}
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 8,
                          backgroundColor: '#EFF6FF',
                          border: '1px solid #DBEAFE',
                          color: '#2563EB',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                        title="View Details"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        onClick={() => message.info('Options: Edit / Delete Claim')}
                        style={{
                          width: 28,
                          height: 30,
                          borderRadius: 8,
                          backgroundColor: 'transparent',
                          border: 'none',
                          color: '#64748B',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <MoreVertical size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Expense Modal */}
      {isAddModalOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 16,
              width: '100%',
              maxWidth: 480,
              padding: '24px 28px',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
            }}
          >
            <h3 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 16px 0', color: '#0F172A' }}>
              Submit New Expense Claim
            </h3>
            <form onSubmit={handleAddExpense} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Expense Type
                </label>
                <select
                  name="type"
                  style={{
                    width: '100%',
                    height: 38,
                    borderRadius: 8,
                    border: '1px solid #CBD5E1',
                    padding: '0 10px',
                    fontSize: 13,
                  }}
                >
                  <option value="Travel">Travel (Cab / Bus / Train)</option>
                  <option value="Food">Food / Team Lunch</option>
                  <option value="Fuel">Vehicle Fuel</option>
                  <option value="Medical">Medical Checkup</option>
                  <option value="Tooling">Equipment / Spare Tool</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: 12.5, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Amount (₹)
                </label>
                <input
                  type="number"
                  name="amount"
                  required
                  placeholder="e.g. 1500"
                  style={{
                    width: '100%',
                    height: 38,
                    borderRadius: 8,
                    border: '1px solid #CBD5E1',
                    padding: '0 12px',
                    fontSize: 13,
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: 12.5, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Description / Purpose
                </label>
                <input
                  type="text"
                  name="description"
                  required
                  placeholder="e.g. Client visit to Ambattur Plant"
                  style={{
                    width: '100%',
                    height: 38,
                    borderRadius: 8,
                    border: '1px solid #CBD5E1',
                    padding: '0 12px',
                    fontSize: 13,
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: 12.5, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Attach Bill / Receipt (PDF / PNG)
                </label>
                <input
                  type="file"
                  style={{
                    fontSize: 12.5,
                    color: '#64748B',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 8,
                    backgroundColor: '#F1F5F9',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: 12.5,
                    cursor: 'pointer',
                    color: '#475569',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '8px 20px',
                    borderRadius: 8,
                    backgroundColor: '#0F2C59',
                    border: 'none',
                    fontWeight: 800,
                    fontSize: 12.5,
                    cursor: 'pointer',
                    color: '#FFFFFF',
                  }}
                >
                  Submit Claim
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {selectedExpense && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 16,
              width: '100%',
              maxWidth: 440,
              padding: '24px 28px',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
            }}
          >
            <h3 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 14px 0', color: '#0F172A' }}>
              Expense Claim #{selectedExpense.id}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
              <div><strong>Date:</strong> {selectedExpense.date}</div>
              <div><strong>Expense Type:</strong> {selectedExpense.type}</div>
              <div><strong>Amount:</strong> ₹{selectedExpense.amount}</div>
              <div><strong>Description:</strong> {selectedExpense.description}</div>
              <div><strong>Attached Receipt:</strong> <span style={{ color: '#2563EB' }}>{selectedExpense.receiptName}</span></div>
              <div><strong>Current Status:</strong> <span style={{ fontWeight: 800 }}>{selectedExpense.status}</span></div>
            </div>
            <div style={{ textAlign: 'right', marginTop: 20 }}>
              <button
                onClick={() => setSelectedExpense(null)}
                style={{
                  padding: '8px 18px',
                  borderRadius: 8,
                  backgroundColor: '#0F2C59',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: 12.5,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceEmployeeExpensesPage;

