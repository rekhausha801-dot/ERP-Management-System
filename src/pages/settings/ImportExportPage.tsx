import React, { useEffect, useState } from 'react';
import { importExportService } from '../../services/importExportService';
import {
  Row,
  Col,
  Select,
  Modal,
  Form,
  Input,
  message,
} from 'antd';
import {
  Database,
  Upload,
  Download,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  FileText,
  Plus,
  Search,
  Filter,
  Calendar,
  Eye,
  ChevronLeft,
  ChevronRight,
  Clock,
  Check,
} from 'lucide-react';

interface ImportExportRecord {
  id: number;
  fileName: string;
  type: string;
  records: number;
  status: 'Completed' | 'Processing' | 'Failed';
  processedOn: string;
  processedBy: string;
}

const INITIAL_RECORDS: ImportExportRecord[] = [
  {
    id: 1,
    fileName: 'employees_import.xlsx',
    type: 'Employee Import',
    records: 120,
    status: 'Completed',
    processedOn: '21-11-2026 10:45 AM',
    processedBy: 'Janani',
  },
  {
    id: 2,
    fileName: 'inventory_data.csv',
    type: 'Inventory Import',
    records: 250,
    status: 'Processing',
    processedOn: '20-11-2026 04:20 PM',
    processedBy: 'Admin',
  },
  {
    id: 3,
    fileName: 'attendance_import.xlsx',
    type: 'Attendance Import',
    records: 200,
    status: 'Failed',
    processedOn: '19-11-2026 02:15 PM',
    processedBy: 'Admin',
  },
  {
    id: 4,
    fileName: 'projects_export.xlsx',
    type: 'Export',
    records: 85,
    status: 'Completed',
    processedOn: '18-11-2026 11:30 AM',
    processedBy: 'Janani',
  },
];

export const ImportExportPage: React.FC = () => {
  const [records, setRecords] = useState<ImportExportRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'import' | 'export'>('import');
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedRecord, setSelectedRecord] = useState<ImportExportRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchOperations = async () => {
    try {
      const res = await importExportService.listOperations({
        search: searchTerm || undefined,
        limit: 50,
      });
      setRecords(
        (res.items || []).map((item: any, idx: number) => ({
          id: idx + 1,
          fileName: item.fileName,
          type: `${item.moduleType} ${item.operationType === 'IMPORT' ? 'Import' : 'Export'}`,
          records: item.totalRecords || 0,
          status:
            item.status === 'FAILED'
              ? 'Failed'
              : item.status === 'PROCESSING' || item.status === 'PENDING'
                ? 'Processing'
                : 'Completed',
          processedOn: new Date(item.createdAt).toLocaleString(),
          processedBy: item.processedBy || 'Admin',
        }))
      );
    } catch (err) {
      console.error('Failed to load import/export operations:', err);
    }
  };

  useEffect(() => {
    fetchOperations();
  }, [searchTerm]);

  const filteredRecords = records.filter((r) => {
    const matchesSearch =
      r.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.processedOn.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'ALL' || r.type === typeFilter;
    const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const handleDownload = async (item: ImportExportRecord) => {
    try {
      const moduleType = item.type.replace(/\s*(Import|Export)$/i, '').trim() || 'Employee';
      const ext = (item.fileName.split('.').pop() || '').toUpperCase();
      const fileFormat: 'CSV' | 'XLSX' | 'PDF' | 'JSON' =
        ext === 'PDF' ? 'PDF' : ext === 'JSON' ? 'JSON' : 'CSV';
      const blob = await importExportService.exportData({ moduleType, fileFormat });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', item.fileName.includes('.') ? item.fileName : `${item.fileName}.${fileFormat.toLowerCase()}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      message.success(`Downloaded ${item.fileName}`);
      await fetchOperations();
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to download file');
    }
  };

  const handleAddNewRecord = async (values: any) => {
    try {
      const moduleType = (values.type || 'Employee Import').replace(/\s*(Import|Export)$/i, '').trim() || 'Employee';
      await importExportService.confirmImport({
        moduleType,
        fileName: values.fileName || 'new_data_import.csv',
        fileFormat: 'CSV',
        records: [],
      });
      setIsAddModalOpen(false);
      form.resetFields();
      message.success(`New ${values.type || 'Import'} added successfully!`);
      await fetchOperations();
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to create import/export record');
    }
  };

  const getStatusBadge = (status: 'Completed' | 'Processing' | 'Failed') => {
    if (status === 'Completed') {
      return (
        <span
          style={{
            backgroundColor: '#ECFDF5',
            color: '#10B981',
            fontWeight: 800,
            fontSize: 11,
            padding: '3px 12px',
            borderRadius: 14,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <span style={{ fontSize: 10 }}>✓</span> Completed
        </span>
      );
    }
    if (status === 'Processing') {
      return (
        <span
          style={{
            backgroundColor: '#EFF6FF',
            color: '#2563EB',
            fontWeight: 800,
            fontSize: 11,
            padding: '3px 12px',
            borderRadius: 14,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <Clock size={11} /> Processing
        </span>
      );
    }
    return (
      <span
        style={{
          backgroundColor: '#FFFBEB',
          color: '#F59E0B',
          fontWeight: 800,
          fontSize: 11,
          padding: '3px 12px',
          borderRadius: 14,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
        }}
      >
        <AlertTriangle size={11} /> Failed
      </span>
    );
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#F8F9FD', minHeight: '100vh', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* 1. Header Hero Card */}
      <div
        style={{
          background: 'linear-gradient(135deg, #F5F1FD 0%, #EDE7FB 100%)',
          borderRadius: 20,
          padding: '24px 28px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          border: '1px solid #E4DAF8',
          marginBottom: 20,
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              background: 'linear-gradient(135deg, #6B21A8 0%, #4C1D95 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 14px rgba(107, 33, 168, 0.3)',
            }}
          >
            <Database size={26} />
          </div>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', margin: 0, letterSpacing: '-0.3px', lineHeight: 1.2 }}>
              Import / Export
            </h1>
            <p style={{ fontSize: 12, color: '#6B7280', margin: '4px 0 0' }}>
              Import data from files or export your data in various formats.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => handleDownload({ id: 0, fileName: 'erp_export.csv', type: 'Employee Export', records: 0, status: 'Completed', processedOn: '', processedBy: '' })}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: 12,
              padding: '8px 18px',
              fontSize: 12,
              fontWeight: 700,
              color: '#374151',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            }}
          >
            <Download size={14} color="#4C1D95" /> Export Excel
          </button>
          <button
            onClick={() => handleDownload({ id: 0, fileName: 'erp_export.pdf', type: 'Employee Export', records: 0, status: 'Completed', processedOn: '', processedBy: '' })}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #FEE2E2',
              borderRadius: 12,
              padding: '8px 18px',
              fontSize: 12,
              fontWeight: 700,
              color: '#EF4444',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            }}
          >
            <FileText size={14} color="#EF4444" /> Export PDF
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            style={{
              background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 12,
              padding: '8px 20px',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 4px 12px rgba(76, 29, 149, 0.3)',
            }}
          >
            <Plus size={14} /> Add New Record
          </button>
        </div>
      </div>

      {/* 2. Top 4 Metric Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        {/* Card 1: Total Imports */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
              border: '1px solid #BFDBFE',
              borderRadius: 20,
              padding: '18px 20px',
              position: 'relative',
              boxShadow: '0 2px 10px rgba(37, 99, 235, 0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  backgroundColor: '#2563EB',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                }}
              >
                <Upload size={18} />
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#4B5563' }}>
                Total Imports
              </div>
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.2 }}>
              12
            </div>
            <div style={{ fontSize: 11, color: '#10B981', fontWeight: 700, marginTop: 4 }}>
              ↑ +20% from last month
            </div>
          </div>
        </Col>

        {/* Card 2: Total Exports */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)',
              border: '1px solid #BBF7D0',
              borderRadius: 20,
              padding: '18px 20px',
              position: 'relative',
              boxShadow: '0 2px 10px rgba(16, 185, 129, 0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  backgroundColor: '#16A34A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                }}
              >
                <Download size={18} />
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#4B5563' }}>
                Total Exports
              </div>
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.2 }}>
              18
            </div>
            <div style={{ fontSize: 11, color: '#10B981', fontWeight: 700, marginTop: 4 }}>
              ↑ +15% from last month
            </div>
          </div>
        </Col>

        {/* Card 3: Successful Operations */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FAF5FF 0%, #EDE9FE 100%)',
              border: '1px solid #DDD6FE',
              borderRadius: 20,
              padding: '18px 20px',
              position: 'relative',
              boxShadow: '0 2px 10px rgba(124, 58, 237, 0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  backgroundColor: '#4C1D95',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                }}
              >
                <CheckCircle2 size={18} />
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#4B5563' }}>
                Successful Operations
              </div>
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.2 }}>
              98%
            </div>
            <div style={{ fontSize: 11, color: '#10B981', fontWeight: 700, marginTop: 4 }}>
              ↑ +2% from last month
            </div>
          </div>
        </Col>

        {/* Card 4: Failed Operations */}
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
              border: '1px solid #FDE68A',
              borderRadius: 20,
              padding: '18px 20px',
              position: 'relative',
              boxShadow: '0 2px 10px rgba(245, 158, 11, 0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  backgroundColor: '#D97706',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                }}
              >
                <AlertTriangle size={18} />
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#4B5563' }}>
                Failed Operations
              </div>
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.2 }}>
              2
            </div>
            <div style={{ fontSize: 11, color: '#EF4444', fontWeight: 700, marginTop: 4 }}>
              ↓ -1% from last month
            </div>
          </div>
        </Col>
      </Row>

      {/* 3. Search & Filter Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 12,
          marginBottom: 16,
        }}
      >
        {/* Search */}
        <div
          style={{
            flex: '1 1 240px',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: 12,
            padding: '8px 14px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          }}
        >
          <Search size={15} color="#9CA3AF" />
          <input
            type="text"
            placeholder="Search by File Name, Type or Date..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              border: 'none',
              background: 'transparent',
              outline: 'none',
              fontSize: 12.5,
              width: '100%',
              color: '#1F2937',
            }}
          />
        </div>

        {/* Types Filter */}
        <Select
          value={typeFilter}
          onChange={setTypeFilter}
          style={{ width: 170, height: 38 }}
          options={[
            { value: 'ALL', label: 'All Types' },
            { value: 'Employee Import', label: 'Employee Import' },
            { value: 'Inventory Import', label: 'Inventory Import' },
            { value: 'Attendance Import', label: 'Attendance Import' },
            { value: 'Export', label: 'Export' },
          ]}
        />

        {/* Status Filter */}
        <Select
          value={statusFilter}
          onChange={setStatusFilter}
          style={{ width: 160, height: 38 }}
          options={[
            { value: 'ALL', label: 'All Status' },
            { value: 'Completed', label: 'Completed' },
            { value: 'Processing', label: 'Processing' },
            { value: 'Failed', label: 'Failed' },
          ]}
        />

        {/* Date Range Selector */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: 12,
            padding: '8px 14px',
            fontSize: 12.5,
            color: '#6B7280',
            cursor: 'pointer',
          }}
          onClick={() => message.info('Date Range filter selected')}
        >
          <Calendar size={15} color="#4C1D95" />
          <span>Select Date Range</span>
          <span style={{ fontSize: 10, color: '#9CA3AF' }}>▾</span>
        </div>

        {/* Filter Button */}
        <button
          onClick={() => {
            setSearchTerm('');
            setTypeFilter('ALL');
            setStatusFilter('ALL');
            message.info('Filters reset');
          }}
          style={{
            backgroundColor: '#4C1D95',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 12,
            padding: '8px 20px',
            fontSize: 12,
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            height: 38,
            boxShadow: '0 2px 8px rgba(76, 29, 149, 0.25)',
          }}
        >
          <Filter size={14} /> Filter
        </button>
      </div>

      {/* 4. Tab Navigation Strip */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <button
          onClick={() => setActiveTab('import')}
          style={{
            backgroundColor: activeTab === 'import' ? '#4C1D95' : '#FFFFFF',
            color: activeTab === 'import' ? '#FFFFFF' : '#4B5563',
            border: activeTab === 'import' ? 'none' : '1px solid #ECE8F6',
            borderRadius: 14,
            padding: '8px 20px',
            fontSize: 12.5,
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            boxShadow: activeTab === 'import' ? '0 4px 12px rgba(76, 29, 149, 0.25)' : 'none',
            transition: 'all 0.2s',
          }}
        >
          <Upload size={14} /> Import Records
        </button>
        <button
          onClick={() => setActiveTab('export')}
          style={{
            backgroundColor: activeTab === 'export' ? '#4C1D95' : '#FFFFFF',
            color: activeTab === 'export' ? '#FFFFFF' : '#4B5563',
            border: activeTab === 'export' ? 'none' : '1px solid #ECE8F6',
            borderRadius: 14,
            padding: '8px 20px',
            fontSize: 12.5,
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            boxShadow: activeTab === 'export' ? '0 4px 12px rgba(76, 29, 149, 0.25)' : 'none',
            transition: 'all 0.2s',
          }}
        >
          <Download size={14} /> Export Records
        </button>
      </div>

      {/* 5. Clean Data Table Card */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.04)',
          overflow: 'hidden',
          marginBottom: 16,
        }}
      >
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 12.5 }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                <th style={{ padding: '16px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px', width: 48 }}>#</th>
                <th style={{ padding: '16px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>FILE NAME</th>
                <th style={{ padding: '16px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>TYPE</th>
                <th style={{ padding: '16px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>RECORDS</th>
                <th style={{ padding: '16px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>STATUS</th>
                <th style={{ padding: '16px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>PROCESSED ON</th>
                <th style={{ padding: '16px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>PROCESSED BY</th>
                <th style={{ padding: '16px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'center' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((item) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F3F4F6',
                    transition: 'background-color 0.2s',
                  }}
                >
                  <td style={{ padding: '14px 18px', color: '#6B7280' }}>{item.id}</td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#1F2937' }}>{item.fileName}</td>
                  <td style={{ padding: '14px 18px', color: '#4B5563', fontWeight: 600 }}>{item.type}</td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: '#111827' }}>{item.records}</td>
                  <td style={{ padding: '14px 18px' }}>{getStatusBadge(item.status)}</td>
                  <td style={{ padding: '14px 18px', color: '#6B7280' }}>{item.processedOn}</td>
                  <td style={{ padding: '14px 18px', color: '#4B5563', fontWeight: 600 }}>{item.processedBy}</td>
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <button
                        onClick={() => {
                          setSelectedRecord(item);
                          setIsDetailModalOpen(true);
                        }}
                        style={{
                          backgroundColor: '#FAF5FF',
                          border: '1px solid #E9D5FF',
                          color: '#4C1D95',
                          borderRadius: 14,
                          padding: '4px 12px',
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <Eye size={12} /> View
                      </button>
                      <button
                        onClick={() => handleDownload(item)}
                        style={{
                          backgroundColor: '#FAF5FF',
                          border: '1px solid #E9D5FF',
                          color: '#4C1D95',
                          borderRadius: 14,
                          padding: '4px 12px',
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <Download size={12} /> Download
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. Footer Info & Pagination */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 12,
          color: '#6B7280',
          padding: '0 6px',
        }}
      >
        <span>Showing 1 to {filteredRecords.length} of {records.length} records</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button style={{ border: '1px solid #E5E7EB', background: '#FFFFFF', borderRadius: 8, padding: '4px 6px', color: '#9CA3AF', cursor: 'pointer' }}>
            <ChevronLeft size={14} />
          </button>
          <span style={{ backgroundColor: '#4C1D95', color: '#FFFFFF', borderRadius: 8, width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800 }}>
            1
          </span>
          <button style={{ border: '1px solid #E5E7EB', background: '#FFFFFF', borderRadius: 8, padding: '4px 6px', color: '#9CA3AF', cursor: 'pointer' }}>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* View Detail Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4C1D95', fontWeight: 800 }}>
            <FileSpreadsheet size={18} />
            <span>File Details - {selectedRecord?.fileName}</span>
          </div>
        }
        open={isDetailModalOpen}
        onCancel={() => setIsDetailModalOpen(false)}
        footer={null}
        width={480}
      >
        {selectedRecord && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>File Name:</span>
              <span style={{ fontWeight: 800, color: '#111827' }}>{selectedRecord.fileName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Operation Type:</span>
              <span style={{ fontWeight: 600, color: '#111827' }}>{selectedRecord.type}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Total Records:</span>
              <span style={{ fontWeight: 800, color: '#4C1D95' }}>{selectedRecord.records} rows</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Processed On:</span>
              <span style={{ fontWeight: 600, color: '#111827' }}>{selectedRecord.processedOn}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ color: '#6B7280' }}>Processed By:</span>
              <span style={{ fontWeight: 600, color: '#111827' }}>{selectedRecord.processedBy}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
              <span style={{ color: '#6B7280' }}>Status:</span>
              <span>{getStatusBadge(selectedRecord.status)}</span>
            </div>
          </div>
        )}
      </Modal>

      {/* Add New Record Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4C1D95', fontWeight: 800 }}>
            <Plus size={18} />
            <span>Add New Import / Export Job</span>
          </div>
        }
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        onOk={() => form.submit()}
        okText="Add Record"
        okButtonProps={{
          style: {
            background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)',
            borderColor: '#4C1D95',
            borderRadius: 8,
            fontWeight: 700,
          },
        }}
      >
        <Form form={form} layout="vertical" onFinish={handleAddNewRecord} style={{ marginTop: 14 }}>
          <Form.Item name="fileName" label="File Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. customers_data.xlsx" />
          </Form.Item>
          <Form.Item name="type" label="Job Type" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'Employee Import', label: 'Employee Import' },
                { value: 'Inventory Import', label: 'Inventory Import' },
                { value: 'Attendance Import', label: 'Attendance Import' },
                { value: 'Export', label: 'Export' },
              ]}
            />
          </Form.Item>
          <Form.Item name="records" label="Number of Records" rules={[{ required: true }]}>
            <Input type="number" placeholder="e.g. 150" />
          </Form.Item>
          <Form.Item name="status" label="Status" initialValue="Completed">
            <Select
              options={[
                { value: 'Completed', label: 'Completed' },
                { value: 'Processing', label: 'Processing' },
                { value: 'Failed', label: 'Failed' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ImportExportPage;

