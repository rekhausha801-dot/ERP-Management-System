import React, { useState, useMemo } from 'react';
import {
  Table,
  Button,
  Tag,
  Drawer,
  Tabs,
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  Divider,
  message,
  Popconfirm,
  DatePicker,
  InputNumber,
} from 'antd';
import {
  Users,
  Plus,
  Search,
  MapPin,
  Phone,
  Mail,
  Building,
  CreditCard,
  History,
  FileText,
  DollarSign,
  ShoppingCart,
  RotateCcw,
  Eye,
  Edit,
  Trash2,
  Download,
  Calendar,
  AlertCircle,
  FileCheck,
  Clock,
  Printer,
  ChevronRight,
} from 'lucide-react';
import dayjs, { Dayjs } from 'dayjs';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSupplierPurchase, Supplier } from '../../context/SupplierPurchaseContext';
import { SupplierGroupsPage } from './SupplierGroupsPage';
import { SupplierContactsPage } from './SupplierContactsPage';

const { RangePicker } = DatePicker;

export const SuppliersPage: React.FC = () => {
  const [activeMainTab, setActiveMainTab] = useState<'all' | 'groups' | 'contacts'>('all');
  const {
    suppliers,
    purchaseBills,
    payments,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    getSupplierMetrics,
  } = useSupplierPurchase();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [balanceFilter, setBalanceFilter] = useState('ALL'); // ALL | OUTSTANDING | ZERO
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(null);

  // Modals & Drawers
  const [selectedSupplierId, setSelectedSupplierId] = useState<string | null>(null);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [isStatementModalOpen, setIsStatementModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeProfileTab, setActiveProfileTab] = useState('overview');

  const [addForm] = Form.useForm();
  const [editForm] = Form.useForm();

  // Selected supplier details & dynamic metrics
  const selectedSupplier = useMemo(
    () => suppliers.find((s) => s.id === selectedSupplierId) || null,
    [suppliers, selectedSupplierId]
  );

  const selectedMetrics = useMemo(() => {
    if (!selectedSupplierId) return null;
    return getSupplierMetrics(selectedSupplierId);
  }, [selectedSupplierId, getSupplierMetrics, suppliers]);

  // Combined and filtered suppliers list with computed financial totals
  const enrichedSuppliers = useMemo(() => {
    return suppliers.map((sup) => {
      const metrics = getSupplierMetrics(sup.id);
      return {
        ...sup,
        totalPurchases: metrics.totalPurchases,
        totalPaid: metrics.totalPaid,
        outstandingBalance: metrics.outstandingBalance,
        lastPurchaseDate: metrics.lastPurchaseDate,
        totalOrders: metrics.totalOrders,
      };
    });
  }, [suppliers, getSupplierMetrics]);

  const filteredSuppliers = useMemo(() => {
    return enrichedSuppliers.filter((s) => {
      const matchesSearch =
        search === '' ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.companyName.toLowerCase().includes(search.toLowerCase()) ||
        s.id.toLowerCase().includes(search.toLowerCase()) ||
        s.contactPerson.toLowerCase().includes(search.toLowerCase()) ||
        s.gstin.toLowerCase().includes(search.toLowerCase());

      const matchesCategory = categoryFilter === 'ALL' || s.category === categoryFilter;
      const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;

      let matchesBalance = true;
      if (balanceFilter === 'OUTSTANDING') matchesBalance = s.outstandingBalance > 0;
      if (balanceFilter === 'ZERO') matchesBalance = s.outstandingBalance === 0;

      let matchesDate = true;
      if (dateRange && dateRange[0] && dateRange[1] && s.lastPurchaseDate) {
        const itemDate = dayjs(s.lastPurchaseDate);
        if (itemDate.isValid()) {
          matchesDate =
            (itemDate.isAfter(dateRange[0].startOf('day')) || itemDate.isSame(dateRange[0].startOf('day'))) &&
            (itemDate.isBefore(dateRange[1].endOf('day')) || itemDate.isSame(dateRange[1].endOf('day')));
        }
      }

      return matchesSearch && matchesCategory && matchesStatus && matchesBalance && matchesDate;
    });
  }, [enrichedSuppliers, search, categoryFilter, statusFilter, balanceFilter, dateRange]);

  // Dynamic dynamic ledger statement records for selected supplier (Bills, Payments, Running Balance)
  const supplierStatementTransactions = useMemo(() => {
    if (!selectedSupplier) return [];

    const supBills = purchaseBills
      .filter((b) => b.supplierId === selectedSupplier.id)
      .map((b) => ({
        id: b.id,
        date: b.billDate,
        referenceNo: b.billNumber,
        type: 'PURCHASE_BILL',
        description: `Tax Bill for PO: ${b.poNumber} (${b.items?.length || 1} items)`,
        debit: b.totalAmount, // Increases amount owed
        credit: 0,
      }));

    const supPayments = payments
      .filter((p) => p.supplierId === selectedSupplier.id)
      .map((p) => ({
        id: p.id,
        date: p.paymentDate,
        referenceNo: p.paymentNumber || p.id,
        type: 'PAYMENT',
        description: `Disbursement (${p.paymentMethod}) ref: ${p.transactionRef || 'Direct'}`,
        debit: 0,
        credit: p.amount, // Settles amount owed
      }));

    // Sort chronologically
    const allTx = [...supBills, ...supPayments].sort((a, b) => (dayjs(a.date).isAfter(dayjs(b.date)) ? 1 : -1));

    // Calculate running balance
    let running = selectedSupplier.openingBalance || 0;
    return allTx.map((tx) => {
      running = running + tx.debit - tx.credit;
      return {
        ...tx,
        runningBalance: running,
      };
    });
  }, [selectedSupplier, purchaseBills, payments]);

  // Aggregated KPI Figures
  const totalSuppliersCount = suppliers.length;
  const aggregatedTotalPurchases = enrichedSuppliers.reduce((a, b) => a + b.totalPurchases, 0);
  const aggregatedOutstanding = enrichedSuppliers.reduce((a, b) => a + b.outstandingBalance, 0);
  const pendingSupplierPaymentsCount = enrichedSuppliers.filter((s) => s.outstandingBalance > 0).length;

  // Form Submit: Add Supplier (Organized into 5 Sections)
  const handleSaveAddSupplier = (values: any) => {
    const generatedCode = `SUP-${Math.floor(1000 + Math.random() * 9000)}`;
    addSupplier({
      supplierCode: values.supplierCode || generatedCode,
      name: values.name,
      companyName: values.companyName || values.name,
      supplierType: values.supplierType || 'Distributor',
      category: values.category || 'General Trading',
      contactPerson: values.contactPerson,
      mobile: values.mobile,
      alternateMobile: values.alternateMobile,
      email: values.email,
      website: values.website,
      addressLine1: values.addressLine1,
      addressLine2: values.addressLine2,
      city: values.city,
      state: values.state,
      country: values.country || 'India',
      pincode: values.pincode,
      gstRegistrationType: values.gstRegistrationType || 'Regular',
      gstin: values.gstin?.toUpperCase() || 'UNREGISTERED',
      pan: values.pan?.toUpperCase() || '',
      taxApplicable: values.taxApplicable ?? true,
      paymentTerms: values.paymentTerms || '30 Days',
      creditLimit: Number(values.creditLimit) || 0,
      openingBalance: Number(values.openingBalance) || 0,
      bankName: values.bankName || '',
      accountHolderName: values.accountHolderName || values.companyName,
      accountNumber: values.accountNumber || '',
      ifscCode: values.ifscCode?.toUpperCase() || '',
      branch: values.branch || '',
      supplierGroup: values.supplierGroup || 'Standard Vendor',
      status: values.status || 'Active',
      notes: values.msmeDetails ? `MSME: ${values.msmeDetails}` : values.notes,
    });

    message.success('Supplier registered successfully!');
    setIsAddModalOpen(false);
    addForm.resetFields();
  };

  // Form Submit: Edit Supplier
  const handleSaveEditSupplier = (values: any) => {
    if (!selectedSupplierId) return;
    updateSupplier(selectedSupplierId, values);
    message.success('Supplier profile updated successfully!');
    setIsEditModalOpen(false);
  };

  // Open Details Drawer
  const handleOpenProfile = (supplierId: string, initialTab: string = 'overview') => {
    setSelectedSupplierId(supplierId);
    setActiveProfileTab(initialTab);
    setIsDetailDrawerOpen(true);
  };

  // Open Dedicated Supplier Statement
  const handleOpenStatement = (supplierId: string) => {
    setSelectedSupplierId(supplierId);
    setIsStatementModalOpen(true);
  };

  // Directory Columns
  const columns = [
    {
      title: 'Supplier ID & Name',
      key: 'name',
      width: 240,
      fixed: 'left' as const,
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              background: '#F3F0F9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#6E56CF',
              fontWeight: 800,
              fontSize: 13,
              flexShrink: 0,
            }}
          >
            {record.name.charAt(0)}
          </div>
          <div style={{ minWidth: 0 }}>
            <div
              style={{ fontWeight: 800, color: '#19153B', fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
              onClick={() => handleOpenProfile(record.id)}
            >
              {record.name}
            </div>
            <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>
              <span style={{ fontWeight: 700, color: '#6E56CF' }}>{record.supplierCode || record.id}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Contact Person & Phone',
      key: 'contact',
      width: 180,
      render: (_: any, record: any) => (
        <div>
          <div style={{ fontWeight: 700, color: '#19153B', fontSize: 12.5 }}>{record.contactPerson}</div>
          <div style={{ fontSize: 11.5, color: '#64748B', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
            <Phone size={11} color="#6E56CF" />
            <span>{record.mobile || 'N/A'}</span>
          </div>
        </div>
      ),
    },
    {
      title: 'GSTIN',
      key: 'gstin',
      width: 160,
      render: (_: any, record: any) => (
        <span style={{ fontWeight: 700, color: '#19153B', fontSize: 11.5, fontFamily: 'monospace' }}>
          {record.gstin || 'UNREGISTERED'}
        </span>
      ),
    },
    {
      title: 'Supplier Category',
      dataIndex: 'category',
      key: 'category',
      width: 170,
      render: (cat: string) => (
        <Tag color="purple" style={{ borderRadius: 6, fontSize: 11, fontWeight: 600 }}>
          {cat}
        </Tag>
      ),
    },
    {
      title: 'Total Purchases',
      dataIndex: 'totalPurchases',
      key: 'totalPurchases',
      width: 140,
      align: 'right' as const,
      sorter: (a: any, b: any) => a.totalPurchases - b.totalPurchases,
      render: (val: number) => (
        <span style={{ fontWeight: 800, color: '#19153B', fontSize: 12.5 }}>
          ₹{val.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Total Paid',
      dataIndex: 'totalPaid',
      key: 'totalPaid',
      width: 130,
      align: 'right' as const,
      sorter: (a: any, b: any) => a.totalPaid - b.totalPaid,
      render: (val: number) => (
        <span style={{ fontWeight: 700, color: '#10B981', fontSize: 12.5 }}>
          ₹{val.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Outstanding Balance',
      dataIndex: 'outstandingBalance',
      key: 'outstandingBalance',
      width: 160,
      align: 'right' as const,
      sorter: (a: any, b: any) => a.outstandingBalance - b.outstandingBalance,
      render: (val: number) => (
        <span
          style={{
            fontWeight: 800,
            color: val > 0 ? '#EF4444' : '#10B981',
            fontSize: 12.5,
            backgroundColor: val > 0 ? '#FEE2E2' : '#ECFDF5',
            padding: '2px 8px',
            borderRadius: 6,
          }}
        >
          ₹{val.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Last Purchase Date',
      dataIndex: 'lastPurchaseDate',
      key: 'lastPurchaseDate',
      width: 150,
      render: (date: string) => (
        <span style={{ color: '#64748B', fontSize: 12 }}>
          {date ? dayjs(date).format('DD-MM-YYYY') : 'No Transactions'}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      align: 'center' as const,
      render: (status: string) => (
        <Tag color={status === 'Active' ? 'green' : 'default'} style={{ borderRadius: 6, fontWeight: 700, fontSize: 11 }}>
          {status}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 140,
      fixed: 'right' as const,
      align: 'right' as const,
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
          <Button
            size="small"
            type="text"
            icon={<FileText size={15} color="#6E56CF" />}
            onClick={() => handleOpenStatement(record.id)}
            title="View Supplier Statement"
          />
          <Button
            size="small"
            type="text"
            icon={<Eye size={15} color="#19153B" />}
            onClick={() => handleOpenProfile(record.id)}
            title="View Supplier Profile & Bills"
          />
          <Button
            size="small"
            type="text"
            icon={<Edit size={15} color="#64748B" />}
            onClick={() => {
              setSelectedSupplierId(record.id);
              editForm.setFieldsValue(record);
              setIsEditModalOpen(true);
            }}
            title="Edit Details"
          />
          <Popconfirm
            title="Delete this supplier?"
            description="Are you sure you want to deactivate and remove this vendor?"
            onConfirm={() => {
              deleteSupplier(record.id);
              message.success('Supplier removed successfully');
            }}
            okText="Yes"
            cancelText="No"
          >
            <Button size="small" type="text" danger icon={<Trash2 size={14} />} title="Delete" />
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div style={{ paddingBottom: 32, maxWidth: 1600, margin: '0 auto' }}>
      {/* 1. Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: '#19153B', letterSpacing: '-0.02em' }}>
            Suppliers & Vendor Management
          </h1>
          <div style={{ fontSize: 13, color: '#64748B', marginTop: 3 }}>
            Comprehensive supplier directory, purchase tracking, payment vouchers, and running balance statements
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setIsAddModalOpen(true)}
            style={{
              borderRadius: 8,
              height: 38,
              padding: '0 16px',
              fontWeight: 600,
              fontSize: 13,
              background: 'linear-gradient(135deg, #19153B 0%, #583EC7 100%)',
              borderColor: '#19153B',
            }}
          >
            Add New Supplier
          </Button>
        </div>
      </div>

      {/* 2. Exactly 4 KPI Summary Cards in One Single Line */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 16,
          marginBottom: 18,
          width: '100%',
        }}
      >
        {/* Card 1: Registered Suppliers */}
        <div
          style={{
            background: 'linear-gradient(135deg, #19153B 0%, #2D1A54 50%, #583EC7 100%)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 16,
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 8px 20px rgba(25, 21, 59, 0.2)',
            color: '#FFFFFF',
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Users size={20} color="#583EC7" />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#DDD6FE' }}>Registered Suppliers</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2 }}>
              {totalSuppliersCount}
            </div>
            <div style={{ fontSize: 11, color: '#C4B5FD', marginTop: 2 }}>Active vendor network</div>
          </div>
        </div>

        {/* Card 2: Total Purchases */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 16,
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 4px 14px rgba(110, 86, 207, 0.04)',
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: '#F3F0F9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <ShoppingCart size={20} color="#6E56CF" />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#64748B' }}>Total Purchases</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#19153B', lineHeight: 1.2 }}>
              ₹{(aggregatedTotalPurchases / 100000).toFixed(2)} L
            </div>
            <div style={{ fontSize: 11, color: '#10B981', fontWeight: 600, marginTop: 2 }}>Across all purchase bills</div>
          </div>
        </div>

        {/* Card 3: Outstanding Payables */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 16,
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 4px 14px rgba(110, 86, 207, 0.04)',
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: '#FEE2E2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <CreditCard size={20} color="#EF4444" />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#64748B' }}>Outstanding Payables</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#EF4444', lineHeight: 1.2 }}>
              ₹{(aggregatedOutstanding / 100000).toFixed(2)} L
            </div>
            <div style={{ fontSize: 11, color: '#EF4444', fontWeight: 600, marginTop: 2 }}>Current vendor liabilities</div>
          </div>
        </div>

        {/* Card 4: Pending Supplier Payments */}
        <div
          style={{
            background: 'linear-gradient(135deg, #19153B 0%, #2D1A54 50%, #583EC7 100%)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 16,
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 8px 20px rgba(25, 21, 59, 0.2)',
            color: '#FFFFFF',
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Clock size={20} color="#583EC7" />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#DDD6FE' }}>Pending Supplier Payments</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2 }}>
              {pendingSupplierPaymentsCount} Accounts
            </div>
            <div style={{ fontSize: 11, color: '#FDE047', fontWeight: 600, marginTop: 2 }}>Awaiting clearance</div>
          </div>
        </div>
      </div>

      {/* Main Module Tabs (All Suppliers | Supplier Groups | Supplier Contacts) */}
      <div style={{ marginBottom: 16, background: '#FFFFFF', borderRadius: 14, padding: '6px 14px 0', border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(110,86,207,0.03)' }}>
        <Tabs
          activeKey={activeMainTab}
          onChange={(key) => setActiveMainTab(key as any)}
          style={{ marginBottom: 0 }}
          items={[
            {
              key: 'all',
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13.5, padding: '4px 6px' }}>
                  <Users size={16} /> All Suppliers ({suppliers.length})
                </span>
              ),
            },
            {
              key: 'groups',
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13.5, padding: '4px 6px' }}>
                  <Building size={16} /> Supplier Groups
                </span>
              ),
            },
            {
              key: 'contacts',
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13.5, padding: '4px 6px' }}>
                  <Phone size={16} /> Supplier Contacts
                </span>
              ),
            },
          ]}
        />
      </div>

      {/* Main Content Rendered Based on Active Tab */}
      {activeMainTab === 'groups' ? (
        <SupplierGroupsPage embedded={true} />
      ) : activeMainTab === 'contacts' ? (
        <SupplierContactsPage embedded={true} />
      ) : (
        <>
          {/* 3. Filter Bar in a Single Sleek Row */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.9) 100%)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              borderRadius: 14,
              padding: '12px 16px',
              border: '1px solid rgba(226, 232, 240, 0.8)',
              boxShadow: '0 4px 18px -2px rgba(110, 86, 207, 0.05)',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              marginBottom: 16,
              width: '100%',
            }}
          >
            {/* Search Box */}
            <Input
              placeholder="Search supplier, contact, GSTIN..."
              prefix={<Search size={14} style={{ color: '#7C3AED', marginRight: 4 }} />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                flex: '1.2 1 180px',
                minWidth: 160,
                height: 38,
                borderRadius: 8,
                fontSize: 12.5,
              }}
              allowClear
            />

            {/* Date Range Picker */}
            <RangePicker
              value={dateRange}
              onChange={(dates) => setDateRange(dates as any)}
              placeholder={['From Date', 'To Date']}
              format="DD-MM-YYYY"
              style={{
                flex: '1 1 200px',
                minWidth: 190,
                height: 38,
                borderRadius: 8,
                fontSize: 12.5,
              }}
            />

            {/* Category Dropdown */}
            <Select
              value={categoryFilter}
              onChange={setCategoryFilter}
              style={{ flex: '0.9 1 140px', minWidth: 130, height: 38 }}
              options={[
                { label: 'All Categories', value: 'ALL' },
                { label: 'Electrical & Motors', value: 'Electrical & Motors' },
                { label: 'Raw Materials', value: 'Raw Materials' },
                { label: 'Pneumatics & Hydraulics', value: 'Pneumatics & Hydraulics' },
                { label: 'Packaging & Consumables', value: 'Packaging & Consumables' },
                { label: 'General Spares', value: 'General Spares' },
              ]}
            />

            {/* Status Dropdown */}
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ flex: '0.7 1 110px', minWidth: 100, height: 38 }}
              options={[
                { label: 'All Statuses', value: 'ALL' },
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
              ]}
            />

            {/* Balance Dropdown */}
            <Select
              value={balanceFilter}
              onChange={setBalanceFilter}
              style={{ flex: '0.8 1 130px', minWidth: 120, height: 38 }}
              options={[
                { label: 'All Balances', value: 'ALL' },
                { label: 'With Outstanding', value: 'OUTSTANDING' },
                { label: 'Fully Paid (Zero)', value: 'ZERO' },
              ]}
            />

            {/* Action Button: Reset Filters (In the same line on the right) */}
            <Button
              icon={<RotateCcw size={13} style={{ color: '#583EC7' }} />}
              onClick={() => {
                setSearch('');
                setDateRange(null);
                setCategoryFilter('ALL');
                setStatusFilter('ALL');
                setBalanceFilter('ALL');
              }}
              style={{
                borderRadius: 8,
                height: 38,
                color: '#583EC7',
                borderColor: '#DDD6FE',
                background: 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)',
                fontWeight: 600,
                fontSize: 12.5,
                padding: '0 14px',
                flexShrink: 0,
                whiteSpace: 'nowrap',
              }}
            >
              Reset Filters
            </Button>
          </div>

          {/* 4. Supplier Directory Table */}
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 16,
              border: '1px solid #E2E8F0',
              boxShadow: '0 4px 18px rgba(110, 86, 207, 0.04)',
              overflow: 'hidden',
            }}
          >
            <Table
              columns={columns}
              dataSource={filteredSuppliers}
              rowKey="id"
              pagination={{ pageSize: 10, showTotal: (total) => `Showing ${total} suppliers` }}
              scroll={{ x: 1300 }}
              size="middle"
            />
          </div>
        </>
      )}

      {/* 5. Dedicated Supplier Details Drawer */}
      <Drawer
        title={
          selectedSupplier ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: '#F3F0F9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6E56CF', fontWeight: 800 }}>
                {selectedSupplier.name.charAt(0)}
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#19153B' }}>{selectedSupplier.name}</div>
                <div style={{ fontSize: 11, color: '#64748B' }}>Code: {selectedSupplier.supplierCode || selectedSupplier.id}</div>
              </div>
            </div>
          ) : 'Supplier Details'
        }
        placement="right"
        width={720}
        onClose={() => setIsDetailDrawerOpen(false)}
        open={isDetailDrawerOpen}
        extra={
          selectedSupplier && (
            <Button
              type="primary"
              icon={<FileText size={14} />}
              onClick={() => {
                setIsDetailDrawerOpen(false);
                setIsStatementModalOpen(true);
              }}
              style={{ background: '#6E56CF', borderColor: '#6E56CF', borderRadius: 6 }}
            >
              View Statement
            </Button>
          )
        }
      >
        {selectedSupplier && selectedMetrics && (
          <div>
            {/* Quick Metrics Bar */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 18 }}>
              <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Total Purchases</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#19153B', marginTop: 2 }}>
                  ₹{selectedMetrics.totalPurchases.toLocaleString('en-IN')}
                </div>
              </div>
              <div style={{ background: '#F0FDF4', padding: '12px', borderRadius: 10, border: '1px solid #BBF7D0' }}>
                <div style={{ fontSize: 11, color: '#15803D', fontWeight: 600 }}>Total Paid</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#10B981', marginTop: 2 }}>
                  ₹{selectedMetrics.totalPaid.toLocaleString('en-IN')}
                </div>
              </div>
              <div style={{ background: selectedMetrics.outstandingBalance > 0 ? '#FEF2F2' : '#F0FDF4', padding: '12px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: 11, color: selectedMetrics.outstandingBalance > 0 ? '#DC2626' : '#15803D', fontWeight: 600 }}>Outstanding Balance</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: selectedMetrics.outstandingBalance > 0 ? '#DC2626' : '#10B981', marginTop: 2 }}>
                  ₹{selectedMetrics.outstandingBalance.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <Tabs
              activeKey={activeProfileTab}
              onChange={setActiveProfileTab}
              items={[
                {
                  key: 'overview',
                  label: 'Overview & Banking',
                  children: (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 10, padding: 14 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#19153B', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Building size={15} color="#6E56CF" /> Legal & Tax Compliance
                        </div>
                        <Row gutter={[12, 10]}>
                          <Col span={12}>
                            <div style={{ fontSize: 11, color: '#64748B' }}>Legal Entity Name</div>
                            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#19153B' }}>{selectedSupplier.companyName}</div>
                          </Col>
                          <Col span={12}>
                            <div style={{ fontSize: 11, color: '#64748B' }}>Supplier Type & Category</div>
                            <div style={{ fontSize: 12.5, fontWeight: 600, color: '#19153B' }}>{selectedSupplier.supplierType} • {selectedSupplier.category}</div>
                          </Col>
                          <Col span={12}>
                            <div style={{ fontSize: 11, color: '#64748B' }}>GSTIN</div>
                            <div style={{ fontSize: 12.5, fontWeight: 800, color: '#6E56CF', fontFamily: 'monospace' }}>{selectedSupplier.gstin} ({selectedSupplier.gstRegistrationType})</div>
                          </Col>
                          <Col span={12}>
                            <div style={{ fontSize: 11, color: '#64748B' }}>PAN Number</div>
                            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#19153B', fontFamily: 'monospace' }}>{selectedSupplier.pan || 'N/A'}</div>
                          </Col>
                        </Row>
                      </div>

                      <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 10, padding: 14 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#19153B', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <CreditCard size={15} color="#6E56CF" /> Business & Banking Details
                        </div>
                        <Row gutter={[12, 10]}>
                          <Col span={12}>
                            <div style={{ fontSize: 11, color: '#64748B' }}>Payment Terms</div>
                            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#19153B' }}>{selectedSupplier.paymentTerms} (Credit: ₹{selectedSupplier.creditLimit.toLocaleString('en-IN')})</div>
                          </Col>
                          <Col span={12}>
                            <div style={{ fontSize: 11, color: '#64748B' }}>Bank Name</div>
                            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#19153B' }}>{selectedSupplier.bankName || 'Not Set'}</div>
                          </Col>
                          <Col span={12}>
                            <div style={{ fontSize: 11, color: '#64748B' }}>Account Number</div>
                            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#19153B', fontFamily: 'monospace' }}>{selectedSupplier.accountNumber || 'Not Set'}</div>
                          </Col>
                          <Col span={12}>
                            <div style={{ fontSize: 11, color: '#64748B' }}>IFSC & Branch</div>
                            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#19153B' }}>{selectedSupplier.ifscCode} - {selectedSupplier.branch}</div>
                          </Col>
                        </Row>
                      </div>
                    </div>
                  ),
                },
                {
                  key: 'bills',
                  label: `Purchase Bills`,
                  children: (
                    <Table
                      dataSource={purchaseBills.filter((b) => b.supplierId === selectedSupplier.id)}
                      rowKey="id"
                      pagination={false}
                      size="small"
                      columns={[
                        { title: 'Bill No', dataIndex: 'billNumber', key: 'billNumber', render: (t) => <strong style={{ color: '#6E56CF' }}>{t}</strong> },
                        { title: 'Date', dataIndex: 'billDate', key: 'billDate', render: (d) => dayjs(d).format('DD-MM-YYYY') },
                        { title: 'Total Amount', dataIndex: 'totalAmount', key: 'totalAmount', align: 'right', render: (v) => `₹${v.toLocaleString('en-IN')}` },
                        { title: 'Paid', dataIndex: 'paidAmount', key: 'paidAmount', align: 'right', render: (v) => <span style={{ color: '#10B981' }}>₹{v.toLocaleString('en-IN')}</span> },
                        { title: 'Balance', dataIndex: 'balanceAmount', key: 'balanceAmount', align: 'right', render: (v) => <span style={{ color: v > 0 ? '#EF4444' : '#10B981', fontWeight: 700 }}>₹{v.toLocaleString('en-IN')}</span> },
                        { title: 'Status', dataIndex: 'paymentStatus', key: 'paymentStatus', render: (s) => <Tag color={s === 'Paid' ? 'green' : 'orange'}>{s}</Tag> },
                      ]}
                    />
                  ),
                },
                {
                  key: 'payments',
                  label: `Payment History`,
                  children: (
                    <Table
                      dataSource={payments.filter((p) => p.supplierId === selectedSupplier.id)}
                      rowKey="id"
                      pagination={false}
                      size="small"
                      columns={[
                        { title: 'Payment No', dataIndex: 'paymentNumber', key: 'paymentNumber', render: (t) => <strong style={{ color: '#6E56CF' }}>{t}</strong> },
                        { title: 'Date', dataIndex: 'paymentDate', key: 'paymentDate', render: (d) => dayjs(d).format('DD-MM-YYYY') },
                        { title: 'Method', dataIndex: 'paymentMethod', key: 'paymentMethod' },
                        { title: 'Reference', dataIndex: 'transactionRef', key: 'transactionRef' },
                        { title: 'Amount Paid', dataIndex: 'amount', key: 'amount', align: 'right', render: (v) => <strong style={{ color: '#10B981' }}>₹{v.toLocaleString('en-IN')}</strong> },
                      ]}
                    />
                  ),
                },
                {
                  key: 'contacts',
                  label: `Contact Information`,
                  children: (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 8, padding: 12 }}>
                        <div style={{ fontWeight: 800, color: '#19153B' }}>{selectedSupplier.contactPerson} (Primary)</div>
                        <div style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>Phone: {selectedSupplier.mobile} | Email: {selectedSupplier.email}</div>
                      </div>
                      {selectedSupplier.contacts?.map((c) => (
                        <div key={c.id} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8, padding: 12 }}>
                          <div style={{ fontWeight: 700, color: '#19153B' }}>{c.name} ({c.designation})</div>
                          <div style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>Phone: {c.phone} | Email: {c.email}</div>
                        </div>
                      ))}
                    </div>
                  ),
                },
              ]}
            />
          </div>
        )}
      </Drawer>

      {/* 6. Dedicated Supplier Statement Modal (Transaction-wise bills, debit entries, payments & running balance) */}
      <Modal
        title={
          selectedSupplier ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '96%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <FileText size={18} color="#6E56CF" />
                <span>Supplier Statement of Accounts – {selectedSupplier.name}</span>
              </div>
              <Tag color="purple">GSTIN: {selectedSupplier.gstin}</Tag>
            </div>
          ) : 'Supplier Statement'
        }
        open={isStatementModalOpen}
        onCancel={() => setIsStatementModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsStatementModalOpen(false)}>Close</Button>,
          <Button key="print" type="primary" icon={<Printer size={14} />} onClick={() => window.print()} style={{ background: '#6E56CF', borderColor: '#6E56CF' }}>
            Print Statement
          </Button>,
        ]}
        width={850}
      >
        {selectedSupplier && (
          <div>
            {/* Header info */}
            <div style={{ background: '#F8FAFC', padding: 14, borderRadius: 10, border: '1px solid #E2E8F0', marginBottom: 16 }}>
              <Row gutter={16}>
                <Col span={12}>
                  <div style={{ fontSize: 11, color: '#64748B' }}>Supplier Name</div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#19153B' }}>{selectedSupplier.companyName || selectedSupplier.name}</div>
                  <div style={{ fontSize: 11.5, color: '#64748B' }}>{selectedSupplier.addressLine1}, {selectedSupplier.city}, {selectedSupplier.state}</div>
                </Col>
                <Col span={6}>
                  <div style={{ fontSize: 11, color: '#64748B' }}>Opening Balance</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#19153B' }}>₹{(selectedSupplier.openingBalance || 0).toLocaleString('en-IN')}</div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>Terms: {selectedSupplier.paymentTerms}</div>
                </Col>
                <Col span={6}>
                  <div style={{ fontSize: 11, color: '#64748B' }}>Current Net Payable</div>
                  <div style={{ fontSize: 16, fontWeight: 900, color: selectedMetrics?.outstandingBalance ? '#EF4444' : '#10B981' }}>
                    ₹{(selectedMetrics?.outstandingBalance || 0).toLocaleString('en-IN')}
                  </div>
                </Col>
              </Row>
            </div>

            {/* Transaction-wise Statement Table */}
            <Table
              dataSource={supplierStatementTransactions}
              rowKey="id"
              pagination={false}
              size="small"
              columns={[
                {
                  title: 'Date',
                  dataIndex: 'date',
                  key: 'date',
                  width: 100,
                  render: (d) => dayjs(d).format('DD-MM-YYYY'),
                },
                {
                  title: 'Reference / Voucher',
                  dataIndex: 'referenceNo',
                  key: 'referenceNo',
                  width: 140,
                  render: (ref, r) => (
                    <div>
                      <strong style={{ color: r.type === 'PURCHASE_BILL' ? '#6E56CF' : '#10B981' }}>{ref}</strong>
                      <div style={{ fontSize: 10, color: '#64748B' }}>{r.type === 'PURCHASE_BILL' ? 'Purchase Bill' : 'Payment Voucher'}</div>
                    </div>
                  ),
                },
                {
                  title: 'Description',
                  dataIndex: 'description',
                  key: 'description',
                },
                {
                  title: 'Debit (₹)',
                  dataIndex: 'debit',
                  key: 'debit',
                  align: 'right',
                  width: 110,
                  render: (v) => (v > 0 ? `₹${v.toLocaleString('en-IN')}` : '-'),
                },
                {
                  title: 'Credit (₹)',
                  dataIndex: 'credit',
                  key: 'credit',
                  align: 'right',
                  width: 110,
                  render: (v) => (v > 0 ? <span style={{ color: '#10B981' }}>₹{v.toLocaleString('en-IN')}</span> : '-'),
                },
                {
                  title: 'Running Balance (₹)',
                  dataIndex: 'runningBalance',
                  key: 'runningBalance',
                  align: 'right',
                  width: 140,
                  render: (v) => <strong style={{ color: v > 0 ? '#EF4444' : '#10B981' }}>₹{v.toLocaleString('en-IN')}</strong>,
                },
              ]}
            />
          </div>
        )}
      </Modal>

      {/* 7. Add Supplier Modal (Organized into Exactly 5 Logical Sections) */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Users size={18} color="#6E56CF" />
            <span>Register New Supplier / Vendor</span>
          </div>
        }
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        footer={null}
        width={780}
      >
        <Form form={addForm} layout="vertical" onFinish={handleSaveAddSupplier} style={{ marginTop: 14 }}>
          {/* Section 1: Basic Information */}
          <Divider titlePlacement="left" style={{ margin: '10px 0', fontSize: 13, fontWeight: 700, color: '#6E56CF' }}>
            1. Basic Information
          </Divider>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="supplierCode" label="Supplier Code (Auto / Custom)">
                <Input placeholder="Auto-generated e.g. SUP-9021" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="name" label="Supplier Display Name" rules={[{ required: true, message: 'Name is required' }]}>
                <Input placeholder="e.g. Acme Industrial Supplies" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="companyName" label="Legal Entity Name" rules={[{ required: true, message: 'Legal Name is required' }]}>
                <Input placeholder="e.g. Acme Industrial Supplies Pvt Ltd" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="supplierType" label="Supplier Type" initialValue="Wholesaler">
                <Select
                  options={[
                    { label: 'Manufacturer', value: 'Manufacturer' },
                    { label: 'Authorized Distributor', value: 'Authorized Distributor' },
                    { label: 'Wholesaler', value: 'Wholesaler' },
                    { label: 'Trading Partner', value: 'Trading Partner' },
                    { label: 'Service Provider', value: 'Service Provider' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="category" label="Supplier Category" initialValue="Electrical & Motors">
                <Select
                  options={[
                    { label: 'Electrical & Motors', value: 'Electrical & Motors' },
                    { label: 'Raw Materials', value: 'Raw Materials' },
                    { label: 'Pneumatics & Hydraulics', value: 'Pneumatics & Hydraulics' },
                    { label: 'Packaging & Consumables', value: 'Packaging & Consumables' },
                    { label: 'General Spares', value: 'General Spares' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* Section 2: Contact Information */}
          <Divider titlePlacement="left" style={{ margin: '10px 0', fontSize: 13, fontWeight: 700, color: '#6E56CF' }}>
            2. Contact Information
          </Divider>
          <Row gutter={12}>
            <Col span={6}>
              <Form.Item name="contactPerson" label="Contact Person" rules={[{ required: true, message: 'Required' }]}>
                <Input placeholder="e.g. Rajesh Kumar" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="mobile" label="Mobile Number" rules={[{ required: true, message: 'Required' }]}>
                <Input placeholder="+91 98401 23456" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="alternateMobile" label="Alternate Mobile">
                <Input placeholder="+91 98401 00000" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="email" label="Email Address" rules={[{ required: true, type: 'email', message: 'Valid email required' }]}>
                <Input placeholder="sales@acme.com" />
              </Form.Item>
            </Col>
          </Row>

          {/* Section 3: Address */}
          <Divider titlePlacement="left" style={{ margin: '10px 0', fontSize: 13, fontWeight: 700, color: '#6E56CF' }}>
            3. Address & Location
          </Divider>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="addressLine1" label="Address Line 1" rules={[{ required: true }]}>
                <Input placeholder="Plot / Street / Area" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="addressLine2" label="Address Line 2">
                <Input placeholder="Building / Landmark" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={6}>
              <Form.Item name="city" label="City" rules={[{ required: true }]}>
                <Input placeholder="Chennai" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="state" label="State" rules={[{ required: true }]}>
                <Input placeholder="Tamil Nadu" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="country" label="Country" initialValue="India">
                <Input />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="pincode" label="PIN Code" rules={[{ required: true }]}>
                <Input placeholder="600001" />
              </Form.Item>
            </Col>
          </Row>

          {/* Section 4: Tax & Compliance */}
          <Divider titlePlacement="left" style={{ margin: '10px 0', fontSize: 13, fontWeight: 700, color: '#6E56CF' }}>
            4. Tax & Compliance
          </Divider>
          <Row gutter={12}>
            <Col span={6}>
              <Form.Item name="gstRegistrationType" label="GST Type" initialValue="Regular">
                <Select
                  options={[
                    { label: 'Regular', value: 'Regular' },
                    { label: 'Composition', value: 'Composition' },
                    { label: 'Unregistered', value: 'Unregistered' },
                    { label: 'Overseas', value: 'Overseas' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="gstin" label="GSTIN" rules={[{ required: true, message: 'GSTIN required' }]}>
                <Input placeholder="33AABCA1234F1Z8" style={{ textTransform: 'uppercase' }} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="pan" label="PAN Number" rules={[{ required: true, message: 'PAN required' }]}>
                <Input placeholder="AABCA1234F" style={{ textTransform: 'uppercase' }} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="msmeDetails" label="Optional MSME Details">
                <Input placeholder="UDYAM-XX-00-0000000" />
              </Form.Item>
            </Col>
          </Row>

          {/* Section 5: Business & Banking */}
          <Divider titlePlacement="left" style={{ margin: '10px 0', fontSize: 13, fontWeight: 700, color: '#6E56CF' }}>
            5. Business & Banking
          </Divider>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="paymentTerms" label="Payment Terms" initialValue="30 Days">
                <Select
                  options={[
                    { label: 'Immediate / Cash', value: 'Immediate' },
                    { label: '15 Days', value: '15 Days' },
                    { label: '30 Days', value: '30 Days' },
                    { label: '45 Days', value: '45 Days' },
                    { label: '60 Days', value: '60 Days' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="creditLimit" label="Credit Limit (₹)" initialValue={500000}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="openingBalance" label="Opening Balance (₹)" initialValue={0}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={6}>
              <Form.Item name="bankName" label="Bank Name">
                <Input placeholder="HDFC Bank" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="accountHolderName" label="A/c Holder Name">
                <Input placeholder="Acme Industrial Supplies" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="accountNumber" label="Account Number">
                <Input placeholder="50200088192031" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="ifscCode" label="IFSC Code">
                <Input placeholder="HDFC0000128" style={{ textTransform: 'uppercase' }} />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#19153B', borderColor: '#19153B' }}>
              Save Supplier
            </Button>
          </div>
        </Form>
      </Modal>

      {/* 8. Edit Supplier Modal */}
      <Modal
        title="Edit Supplier Details"
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        footer={null}
        width={720}
      >
        <Form form={editForm} layout="vertical" onFinish={handleSaveEditSupplier} style={{ marginTop: 14 }}>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="name" label="Supplier Display Name" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="companyName" label="Legal Entity Name" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="contactPerson" label="Contact Person">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="mobile" label="Mobile Number">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="email" label="Email Address">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="paymentTerms" label="Payment Terms">
                <Select
                  options={[
                    { label: 'Immediate', value: 'Immediate' },
                    { label: '15 Days', value: '15 Days' },
                    { label: '30 Days', value: '30 Days' },
                    { label: '45 Days', value: '45 Days' },
                    { label: '60 Days', value: '60 Days' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="creditLimit" label="Credit Limit (₹)">
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="status" label="Status">
                <Select options={[{ label: 'Active', value: 'Active' }, { label: 'Inactive', value: 'Inactive' }]} />
              </Form.Item>
            </Col>
          </Row>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
            <Button onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#19153B', borderColor: '#19153B' }}>
              Save Changes
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
