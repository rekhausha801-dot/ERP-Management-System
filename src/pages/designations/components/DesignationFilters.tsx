import React from 'react';
import { Search, RotateCcw } from 'lucide-react';
import { DesignationLevel, DesignationStatus } from '../types/designation.types';

interface Props {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  companyFilter: string;
  onCompanyChange: (value: string) => void;
  branchFilter: string;
  onBranchChange: (value: string) => void;
  departmentFilter: string;
  onDepartmentChange: (value: string) => void;
  levelFilter: string;
  onLevelChange: (value: string) => void;
  statusFilter: string;
  onStatusChange: (value: string) => void;
  onReset: () => void;
  companies: string[];
  branches: string[];
  departments: string[];
  levels: DesignationLevel[];
}

export const DesignationFilters: React.FC<Props> = ({
  searchTerm,
  onSearchChange,
  companyFilter,
  onCompanyChange,
  branchFilter,
  onBranchChange,
  departmentFilter,
  onDepartmentChange,
  levelFilter,
  onLevelChange,
  statusFilter,
  onStatusChange,
  onReset,
  companies,
  branches,
  departments,
  levels,
}) => {
  const selectStyle: React.CSSProperties = {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: 10,
    padding: '8px 12px',
    fontSize: 13,
    color: '#334155',
    cursor: 'pointer',
    outline: 'none',
    fontWeight: 500,
    minWidth: 140,
  };

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: '16px 20px',
        border: '1px solid #ECE8F6',
        marginBottom: 20,
        boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        {/* Search */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#F8FAFC',
            border: '1px solid #E2E8F0',
            borderRadius: 10,
            padding: '0 12px',
            flex: '1 1 240px',
            minWidth: 220,
          }}
        >
          <Search size={16} color="#94A3B8" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by designation name or code..."
            style={{
              border: 'none',
              outline: 'none',
              backgroundColor: 'transparent',
              padding: '9px 10px',
              fontSize: 13,
              width: '100%',
              color: '#1E293B',
            }}
          />
        </div>

        {/* Company Dropdown */}
        <select
          value={companyFilter}
          onChange={(e) => onCompanyChange(e.target.value)}
          style={selectStyle}
        >
          <option value="All Companies">All Companies</option>
          {companies.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        {/* Branch Dropdown */}
        <select
          value={branchFilter}
          onChange={(e) => onBranchChange(e.target.value)}
          style={selectStyle}
        >
          <option value="All Branches">All Branches</option>
          {branches.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>

        {/* Department Dropdown */}
        <select
          value={departmentFilter}
          onChange={(e) => onDepartmentChange(e.target.value)}
          style={selectStyle}
        >
          <option value="All Departments">All Departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>

        {/* Level Dropdown */}
        <select
          value={levelFilter}
          onChange={(e) => onLevelChange(e.target.value)}
          style={selectStyle}
        >
          <option value="All Levels">All Levels</option>
          {levels.map((lvl) => (
            <option key={lvl} value={lvl}>{lvl}</option>
          ))}
        </select>

        {/* Status Dropdown */}
        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          style={selectStyle}
        >
          <option value="All Status">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        {/* Reset Button */}
        <button
          onClick={onReset}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 14px',
            backgroundColor: '#F3F4F6',
            border: '1px solid #E5E7EB',
            borderRadius: 10,
            fontSize: 12.5,
            fontWeight: 600,
            color: '#4B5563',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E5E7EB')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F3F4F6')}
        >
          <RotateCcw size={14} />
          Reset Filters
        </button>
      </div>
    </div>
  );
};
