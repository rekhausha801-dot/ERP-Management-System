import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Select } from 'antd';
import { Briefcase } from 'lucide-react';
import { DesignationItem, DesignationLevel, CompanyStructure } from '../types/designation.types';

interface Props {
  open: boolean;
  onCancel: () => void;
  onSave: (values: any) => void;
  editingItem: DesignationItem | null;
  companyStructure: CompanyStructure[];
  nextCode: string;
}

const DESIGNATION_LEVELS: DesignationLevel[] = [
  'Junior',
  'Mid-Level',
  'Senior',
  'Team Leader',
  'Manager',
  'Head',
];

export const DesignationForm: React.FC<Props> = ({
  open,
  onCancel,
  onSave,
  editingItem,
  companyStructure,
  nextCode,
}) => {
  const [form] = Form.useForm();
  const [selectedCompany, setSelectedCompany] = useState<string>('');
  const [selectedBranch, setSelectedBranch] = useState<string>('');

  // Dependent dropdown branch & department lists
  const availableBranches =
    companyStructure.find((c) => c.name === selectedCompany)?.branches || [];

  const availableDepartments =
    availableBranches.find((b) => b.name === selectedBranch)?.departments || [];

  useEffect(() => {
    if (open) {
      if (editingItem) {
        setSelectedCompany(editingItem.companyName);
        setSelectedBranch(editingItem.branchName);
        form.setFieldsValue({
          code: editingItem.code,
          name: editingItem.name,
          companyName: editingItem.companyName,
          branchName: editingItem.branchName,
          departmentName: editingItem.departmentName,
          level: editingItem.level,
          description: editingItem.description,
          status: editingItem.status,
        });
      } else {
        const defaultComp = companyStructure[0]?.name || '';
        const defaultBranch = companyStructure[0]?.branches[0]?.name || '';
        const defaultDept = companyStructure[0]?.branches[0]?.departments[0]?.name || '';
        setSelectedCompany(defaultComp);
        setSelectedBranch(defaultBranch);
        form.setFieldsValue({
          code: nextCode,
          name: '',
          companyName: defaultComp,
          branchName: defaultBranch,
          departmentName: defaultDept,
          level: 'Mid-Level',
          description: '',
          status: 'Active',
        });
      }
    }
  }, [open, editingItem, nextCode, form, companyStructure]);

  const handleCompanyChange = (companyName: string) => {
    setSelectedCompany(companyName);
    setSelectedBranch('');
    // Clear dependent selections
    form.setFieldsValue({
      branchName: undefined,
      departmentName: undefined,
    });
  };

  const handleBranchChange = (branchName: string) => {
    setSelectedBranch(branchName);
    // Clear dependent selection
    form.setFieldsValue({
      departmentName: undefined,
    });
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      onSave(values);
    } catch {
      // Form validation error
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      footer={null}
      destroyOnHidden
      centered
      width={560}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              backgroundColor: '#FAF5FF',
              border: '1px solid #E9D5FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4C1D95',
            }}
          >
            <Briefcase size={16} />
          </div>
          <span style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
            {editingItem ? 'Edit Designation' : 'Add New Designation'}
          </span>
        </div>
      }
    >
      <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12 }}>
          <Form.Item
            name="code"
            label={<span style={{ fontWeight: 600, fontSize: 12 }}>Designation Code *</span>}
            rules={[{ required: true, message: 'Code required' }]}
          >
            <Input readOnly style={{ backgroundColor: '#F8FAFC', fontWeight: 700 }} />
          </Form.Item>

          <Form.Item
            name="name"
            label={<span style={{ fontWeight: 600, fontSize: 12 }}>Designation Title / Name *</span>}
            rules={[{ required: true, message: 'Please enter designation name' }]}
          >
            <Input placeholder="e.g. Senior Service Engineer" />
          </Form.Item>
        </div>

        {/* Dynamic Dependent Dropdowns */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Form.Item
            name="companyName"
            label={<span style={{ fontWeight: 600, fontSize: 12 }}>Company Name *</span>}
            rules={[{ required: true, message: 'Please select company' }]}
          >
            <Select
              onChange={handleCompanyChange}
              options={companyStructure.map((c) => ({ value: c.name, label: c.name }))}
            />
          </Form.Item>

          <Form.Item
            name="branchName"
            label={<span style={{ fontWeight: 600, fontSize: 12 }}>Branch Name *</span>}
            rules={[{ required: true, message: 'Please select branch' }]}
          >
            <Select
              placeholder="Select branch"
              onChange={handleBranchChange}
              options={availableBranches.map((b) => ({ value: b.name, label: b.name }))}
              disabled={!selectedCompany}
            />
          </Form.Item>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Form.Item
            name="departmentName"
            label={<span style={{ fontWeight: 600, fontSize: 12 }}>Department Name *</span>}
            rules={[{ required: true, message: 'Please select department' }]}
          >
            <Select
              placeholder="Select department"
              options={availableDepartments.map((d) => ({ value: d.name, label: d.name }))}
              disabled={!selectedBranch}
            />
          </Form.Item>

          <Form.Item
            name="level"
            label={<span style={{ fontWeight: 600, fontSize: 12 }}>Designation Level *</span>}
            rules={[{ required: true, message: 'Select level' }]}
          >
            <Select
              options={DESIGNATION_LEVELS.map((lvl) => ({ value: lvl, label: lvl }))}
            />
          </Form.Item>
        </div>

        <Form.Item
          name="description"
          label={<span style={{ fontWeight: 600, fontSize: 12 }}>Job Description</span>}
        >
          <Input.TextArea
            rows={3}
            placeholder="Key functional expectations, supervisory duties, role remit..."
          />
        </Form.Item>

        <Form.Item
          name="status"
          label={<span style={{ fontWeight: 600, fontSize: 12 }}>Designation Status *</span>}
          rules={[{ required: true }]}
        >
          <Select
            options={[
              { value: 'Active', label: 'Active - Available for employee assignment' },
              { value: 'Inactive', label: 'Inactive - Discontinued / Archived' },
            ]}
          />
        </Form.Item>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              padding: '8px 18px',
              backgroundColor: '#F1F5F9',
              border: 'none',
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 600,
              color: '#475569',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleOk}
            style={{
              padding: '8px 22px',
              backgroundColor: '#4C1D95',
              border: 'none',
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 700,
              color: '#FFFFFF',
              boxShadow: '0 4px 12px rgba(76, 29, 149, 0.25)',
              cursor: 'pointer',
            }}
          >
            {editingItem ? 'Save Changes' : 'Save Designation'}
          </button>
        </div>
      </Form>
    </Modal>
  );
};
