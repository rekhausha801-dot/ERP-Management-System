import React, { useEffect, useState } from 'react';
import { Card, Form, Input, Button, Typography, Row, Col, Tag, message, Modal, Space, Upload, Select, Switch, Spin } from 'antd';
import {
  Building2,
  Save,
  Edit3,
  Mail,
  Phone,
  Globe,
  Headphones,
  Scale,
  FileText,
  CreditCard,
  Briefcase,
  Settings,
  DollarSign,
  Clock,
  Calendar,
  Info,
  MapPin,
} from 'lucide-react';
import { IoLocationSharp, IoLocationOutline } from 'react-icons/io5';
import { MdLocationOn, MdPhone, MdEmail, MdLanguage, MdGavel, MdSettings, MdBusiness } from 'react-icons/md';
import { PageHeader } from '../../components';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../services/apiClient';

const { Title, Text } = Typography;

export const CompanyProfileSettingsPage: React.FC = () => {
  const { selectedCompany, updateCompanyProfile } = useAuth() as any;
  const [liveCompany, setLiveCompany] = useState<any>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [logoPreview, setLogoPreview] = useState<string>(selectedCompany?.logo || '');
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [saving, setSaving] = useState(false);
  const [apiCompany, setApiCompany] = useState<Record<string, any> | null>(null);

  useEffect(() => {
    const companyId = selectedCompany?.id;
    if (!companyId) return;
    let mounted = true;
    setLoadingProfile(true);
    apiClient
      .get(`/companies/${companyId}`)
      .then((res) => {
        const data = res.data?.data || res.data;
        if (mounted && data) {
          setApiCompany(data);
          if (data.logo) setLogoPreview(data.logo);
        }
      })
      .catch(() => {
        // Keep selectedCompany fallback if backend is unreachable
      })
      .finally(() => {
        if (mounted) setLoadingProfile(false);
      });
    return () => {
      mounted = false;
    };
  }, [selectedCompany?.id]);

  const comp = {
    name: 'PQR Solutions & Services',
    code: 'PQR',
    packageType: 'SERVICE',
    subscriptionPlan: 'Professional',
    businessType: 'IT & Service Solutions',
    companyType: 'Private Limited',
    email: 'support@pqrsolutions.com',
    phone: '+91 98200 11223',
    alternatePhone: '',
    alternateEmail: '',
    website: 'www.pqrsolutions.com',
    helpEmail: 'help@pqrsolutions.com',
    taxRegistrationType: 'Regular GST',
    panNumber: 'AAABCT9988M',
    registrationNumber: 'REG-2024-9988',
    cinNumber: '',
    msmeNumber: '',
    address: '12 Tech Park Avenue, Andheri East',
    city: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    currency: 'INR (₹)',
    timezone: 'Asia/Kolkata (IST)',
    financialYearStart: 'April',
    dateFormat: 'DD/MM/YYYY',
    numberFormat: '1,00,000.00 (Indian)',
    workingDays: 'Mon – Sat',
    workingHours: '9:00 AM – 6:00 PM',
    invoicePrefix: 'INV-',
    invoiceNumbering: 'Auto-Increment (INV-0001)',
    showLogoOnInvoices: true,
    showCompanyDetailsOnReports: true,
    invoiceFooter: 'Thank you for your business. Subject to local jurisdiction.',
    ...(selectedCompany || {}),
    ...(apiCompany || {}),
    postalCode: apiCompany?.zipCode || selectedCompany?.postalCode || '400069',
    taxId: apiCompany?.taxNumber || selectedCompany?.taxId || 'GSTIN33AABCT9988M1Z0',
  };

  const handleOpenEdit = () => {
    setLogoPreview(comp.logo || '');
    form.setFieldsValue(comp);
    setIsEditModalOpen(true);
  };

  const handleEditSave = async (values: any) => {
    setSaving(true);
    try {
      if (comp.id) {
        const res = await apiClient.patch(`/companies/${comp.id}`, {
          name: values.name,
          email: values.email,
          phone: values.phone,
          address: values.address,
          city: values.city,
          state: values.state,
          country: values.country,
          zipCode: values.postalCode,
          taxNumber: values.taxId,
          website: values.website,
          logo: logoPreview || comp.logo,
          alternatePhone: values.alternatePhone,
          alternateEmail: values.alternateEmail,
          panNumber: values.panNumber,
          cinNumber: values.cinNumber,
          msmeNumber: values.msmeNumber,
          gstRegDate: values.gstRegDate,
          gstState: values.gstState,
          registeredAddress: values.registeredAddress,
          officeAddress: values.officeAddress,
          currency: values.currency,
          timezone: values.timezone,
          financialYearStart: values.financialYearStart,
          dateFormat: values.dateFormat,
          numberFormat: values.numberFormat,
          defaultLanguage: values.defaultLanguage,
          weekStartDay: values.weekStartDay,
          workingDays: values.workingDays,
          workingHours: values.workingHours,
          invoicePrefix: values.invoicePrefix,
          invoiceNumbering: values.invoiceNumbering,
          showLogoOnInvoices: values.showLogoOnInvoices,
          showCompanyDetailsOnReports: values.showCompanyDetailsOnReports,
          invoiceFooter: values.invoiceFooter,
          defaultInvoiceTemplate: values.defaultInvoiceTemplate,
          defaultDocLanguage: values.defaultDocLanguage,
          signatoryName: values.signatoryName,
        });
        const updated = res.data?.data || res.data;
        if (updated) setApiCompany(updated);
      }
      if (updateCompanyProfile) {
        updateCompanyProfile({ ...values, logo: logoPreview || comp.logo });
      }
      message.success('Company profile updated successfully!');
      setIsEditModalOpen(false);
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || 'Failed to update company profile.';
      message.error(Array.isArray(errMsg) ? errMsg[0] : errMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleLogoFile = (fileObj: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setLogoPreview(result);
      if (updateCompanyProfile) {
        updateCompanyProfile({ ...comp, logo: result });
      }
      message.success('Company logo updated!');
    };
    reader.readAsDataURL(fileObj);
    return false;
  };

  const headerCardStyle: React.CSSProperties = {
    backgroundColor: '#4C1D95',
    color: '#FFFFFF',
    padding: '10px 16px',
    borderRadius: '12px 12px 0 0',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 13.5,
    fontWeight: 700,
  };

  const bodyCardStyle: React.CSSProperties = {
    backgroundColor: '#FFFFFF',
    borderRadius: '0 0 12px 12px',
    border: '1px solid #E2E8F0',
    borderTop: 'none',
    padding: '16px 20px',
    boxShadow: '0 4px 16px rgba(15, 39, 68, 0.04)',
    height: 'calc(100% - 41px)',
  };

  const rowItem = (label: string, val?: React.ReactNode) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '6px 0', borderBottom: '1px dashed #F1F5F9', gap: 12 }}>
      <span style={{ fontSize: 12.5, color: '#64748B', fontWeight: 600 }}>{label}</span>
      <span style={{ fontSize: 13, color: '#0F172A', fontWeight: 700, textAlign: 'right' }}>{val || '—'}</span>
    </div>
  );

  return (
    <div style={{ paddingBottom: 30 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <PageHeader
          title="Company Profile"
          subtitle="Manage company identity, legal registrations, business preferences, and document settings."
        />
        <Space wrap>
          <Tag color="purple" style={{ padding: '4px 12px', borderRadius: 20, fontWeight: 700, margin: 0 }}>
            Package: {comp.packageType || 'SERVICE'}
          </Tag>
          <Tag color="blue" style={{ padding: '4px 12px', borderRadius: 20, fontWeight: 700, margin: 0 }}>
            Plan: {comp.subscriptionPlan || 'Professional'} (Read-only)
          </Tag>
          <Button type="primary" onClick={handleOpenEdit} style={{ backgroundColor: '#4C1D95', borderColor: '#4C1D95', fontWeight: 700, borderRadius: 8 }}>
            Edit Company Profile
          </Button>
        </Space>
      </div>

      <Row gutter={[16, 16]}>
        {/* 1. Company Information */}
        <Col xs={24} lg={12}>
          <div style={headerCardStyle}>
            <Building2 size={16} />
            <span>1. Company Information</span>
          </div>
          <div style={bodyCardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 14, paddingBottom: 12, borderBottom: '1px solid #F1F5F9' }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 14,
                  backgroundColor: '#F5F3FF',
                  border: '1px solid #DDD6FE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  flexShrink: 0,
                }}
              >
                {logoPreview || comp.logo ? (
                  <img src={logoPreview || comp.logo} alt="Company Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                ) : (
                  <Building2 size={28} color="#6D28D9" />
                )}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#1E1B4B' }}>{comp.name}</div>
                <div style={{ fontSize: 12, color: '#64748B', marginBottom: 6 }}>Code: {comp.code || '—'}</div>
                <Upload showUploadList={false} beforeUpload={handleLogoFile} accept="image/*">
                  <Button size="small" style={{ borderRadius: 6, fontWeight: 600 }}>
                    {logoPreview || comp.logo ? 'Update Logo' : 'Upload Logo'}
                  </Button>
                </Upload>
              </div>
            </div>
            {rowItem('Company Name', comp.name)}
            {rowItem('Company Code', comp.code)}
            {rowItem('Business Type', comp.businessType)}
            {rowItem('Company Type', comp.companyType)}
            {rowItem('Company Description', comp.description || 'Not provided')}
          </div>
        </Col>

        {/* 2. Contact Information */}
        <Col xs={24} lg={12}>
          <div style={headerCardStyle}>
            <Phone size={16} />
            <span>2. Contact Information</span>
          </div>
          <div style={bodyCardStyle}>
            {rowItem('Primary Email', comp.email)}
            {rowItem('Primary Phone', comp.phone)}
            {rowItem('Alternate Email', comp.alternateEmail || 'Not provided')}
            {rowItem('Alternate Phone', comp.alternatePhone || 'Not provided')}
            {rowItem('Website', comp.website)}
            {rowItem('Support Email', comp.helpEmail)}
          </div>
        </Col>

        {/* 3. Legal & Tax Information */}
        <Col xs={24} lg={12}>
          <div style={headerCardStyle}>
            <FileText size={16} />
            <span>3. Legal &amp; Tax Information</span>
          </div>
          <div style={bodyCardStyle}>
            {rowItem('Tax Registration Type', comp.taxRegistrationType)}
            {rowItem('GSTIN / Tax ID', comp.taxId)}
            {rowItem('PAN Number', comp.panNumber)}
            {rowItem('Registration Number', comp.registrationNumber)}
            {rowItem('CIN Number (Optional)', comp.cinNumber || 'Not applicable')}
            {rowItem('MSME / Udyam Number (Optional)', comp.msmeNumber || 'Not applicable')}
            {rowItem('GST Registration Date', comp.gstRegDate || 'Not provided')}
            {rowItem('GST State / Place', comp.gstState || 'Not provided')}
          </div>
        </Col>

        {/* 4. Address Information */}
        <Col xs={24} lg={12}>
          <div style={headerCardStyle}>
            <MapPin size={16} />
            <span>4. Address Information</span>
          </div>
          <div style={bodyCardStyle}>
            {rowItem('Registered Address', comp.registeredAddress || comp.address)}
            {rowItem('Business / Office Address', comp.officeAddress || comp.address)}
            {rowItem('Street Address', comp.address)}
            {rowItem('City', comp.city)}
            {rowItem('State', comp.state)}
            {rowItem('Country', comp.country)}
            {rowItem('Postal / ZIP Code', comp.postalCode)}
          </div>
        </Col>

        {/* 5. Business Settings */}
        <Col xs={24} lg={12}>
          <div style={headerCardStyle}>
            <Globe size={16} />
            <span>5. Business Settings</span>
          </div>
          <div style={bodyCardStyle}>
            {rowItem('Currency', comp.currency)}
            {rowItem('Timezone', comp.timezone)}
            {rowItem('Financial Year Start', comp.financialYearStart)}
            {rowItem('Date Format', comp.dateFormat)}
            {rowItem('Number Format', comp.numberFormat)}
            {rowItem('Default Language', comp.defaultLanguage || 'English')}
            {rowItem('Week Start Day', comp.weekStartDay || 'Monday')}
            {rowItem('Working Days', comp.workingDays)}
            {rowItem('Working Hours', comp.workingHours)}
          </div>
        </Col>

        {/* 6. Invoice & Document Settings */}
        <Col xs={24} lg={12}>
          <div style={headerCardStyle}>
            <FileText size={16} />
            <span>6. Invoice &amp; Document Settings</span>
          </div>
          <div style={bodyCardStyle}>
            {rowItem('Invoice Prefix', comp.invoicePrefix)}
            {rowItem('Invoice Numbering', comp.invoiceNumbering)}
            {rowItem('Default Invoice Template', comp.defaultInvoiceTemplate || 'Modern Purple')}
            {rowItem('Default Document Language', comp.defaultDocLanguage || 'English')}
            {rowItem('Authorized Signatory', comp.signatoryName || 'Not provided')}
            {rowItem('Company Logo on Invoices', <Tag color={comp.showLogoOnInvoices ? 'green' : 'default'}>{comp.showLogoOnInvoices ? 'Enabled' : 'Disabled'}</Tag>)}
            {rowItem('Company Details on Reports', <Tag color={comp.showCompanyDetailsOnReports ? 'green' : 'default'}>{comp.showCompanyDetailsOnReports ? 'Enabled' : 'Disabled'}</Tag>)}
            {rowItem('Invoice Footer / Terms & Conditions', comp.invoiceFooter)}
          </div>
        </Col>
      </Row>

      {/* Edit Company Profile Modal */}
      <Modal
        title="Edit Company Profile"
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        footer={null}
        width={760}
      >
        <Form form={form} layout="vertical" onFinish={handleEditSave}>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item label="Company Name" name="name" rules={[{ required: true, message: 'Company Name is required' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Company Code" name="code" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Company Type" name="companyType">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Business Type" name="businessType">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Company Description (Optional)" name="description">
                <Input placeholder="Brief company overview" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Primary Email" name="email" rules={[{ required: true, type: 'email' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Primary Phone" name="phone" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Alternate Email (Optional)" name="alternateEmail" rules={[{ type: 'email' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Alternate Phone (Optional)" name="alternatePhone">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Website" name="website">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Tax Registration Type" name="taxRegistrationType">
                <Select options={[{ value: 'Regular GST', label: 'Regular GST' }, { value: 'Composition', label: 'Composition' }, { value: 'Unregistered', label: 'Unregistered' }]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="GSTIN / Tax ID" name="taxId">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="PAN Number" name="panNumber">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="CIN Number (Optional)" name="cinNumber">
                <Input placeholder="Optional" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="MSME / Udyam Number (Optional)" name="msmeNumber">
                <Input placeholder="Optional" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="GST Registration Date (Optional)" name="gstRegDate">
                <Input type="date" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="GST State / Place (Optional)" name="gstState">
                <Input placeholder="e.g. Maharashtra" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item label="Registered Address" name="registeredAddress">
                <Input />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item label="Business / Office Address" name="officeAddress">
                <Input />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item label="Street Address" name="address" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="City" name="city"><Input /></Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="State" name="state"><Input /></Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Country" name="country"><Input /></Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Postal Code" name="postalCode"><Input /></Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Currency" name="currency"><Input /></Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Financial Year Start" name="financialYearStart">
                <Select options={[{ value: 'April', label: 'April' }, { value: 'January', label: 'January' }]} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Date Format" name="dateFormat">
                <Select options={[{ value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' }, { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' }, { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' }]} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Number Format" name="numberFormat">
                <Select options={[{ value: '1,00,000.00 (Indian)', label: '1,00,000.00 (Indian)' }, { value: '100,000.00 (International)', label: '100,000.00 (International)' }]} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Working Days" name="workingDays"><Input /></Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Working Hours" name="workingHours"><Input /></Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Invoice Prefix" name="invoicePrefix"><Input /></Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Invoice Numbering" name="invoiceNumbering"><Input /></Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Logo on Invoices" name="showLogoOnInvoices" valuePropName="checked">
                <Switch />
              </Form.Item>
            </Col>
            <Col span={16}>
              <Form.Item label="Invoice Footer / Terms & Conditions" name="invoiceFooter">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Details on Reports" name="showCompanyDetailsOnReports" valuePropName="checked">
                <Switch />
              </Form.Item>
            </Col>
          </Row>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={saving} style={{ backgroundColor: '#4C1D95', borderColor: '#4C1D95' }}>
              Save Changes
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export const CompanyGeneralSettingsPage: React.FC = () => {
  return (
    <div>
      <PageHeader
        title="Tenant System Settings"
        subtitle="Configure currency, invoice prefixes, notification preferences, and working hours."
      />
      <Card style={{ borderRadius: 8, maxWidth: 800 }}>
        <p style={{ color: '#5C526A' }}>
          Configured Currency: <strong>INR (₹)</strong> &bull; Date Format: <strong>DD/MM/YYYY</strong> &bull; Timezone: <strong>Asia/Kolkata (IST)</strong>
        </p>
      </Card>
    </div>
  );
};
