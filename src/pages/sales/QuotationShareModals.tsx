import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Button, Tag, Space, message, Row, Col, Divider, Checkbox } from 'antd';
import { Mail, Share2, Send, FileText, CheckCircle2, Paperclip, MessageSquare } from 'lucide-react';
import { DetailedQuotation } from '../../mock/salesManagementStore';

interface EmailShareModalProps {
  open: boolean;
  onClose: () => void;
  quotation: DetailedQuotation | null;
  onSuccess: (quotationId: string, recipientEmail: string) => void;
}

export const QuotationEmailShareModal: React.FC<EmailShareModalProps> = ({
  open,
  onClose,
  quotation,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (quotation && open) {
      form.setFieldsValue({
        toEmail: quotation.customerEmail || 'billing@customer.com',
        ccEmail: 'sales@abctraders.com',
        subject: `Quotation ${quotation.quoteNumber} from ABC Traders & Industrial Corp`,
        message: `Dear ${quotation.customerName},\n\nPlease find attached the official commercial quotation ${quotation.quoteNumber} for your review.\n\nSummary:\n- Quotation Number: ${quotation.quoteNumber}\n- Total Amount: ₹${quotation.grandTotal.toLocaleString('en-IN')} (Incl. GST)\n- Valid Until: ${quotation.validUntil}\n\nPlease let us know if you require any modifications or wish to proceed with the Purchase Order.\n\nWarm regards,\n${quotation.salesExecutive}\nABC Traders & Industrial Corp`,
      });
    }
  }, [quotation, open, form]);

  const handleSubmit = (values: any) => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      message.success(`Quotation ${quotation?.quoteNumber} PDF dispatched via email to ${values.toEmail}!`);
      if (quotation) {
        onSuccess(quotation.id, values.toEmail);
      }
      onClose();
    }, 800);
  };

  if (!quotation) return null;

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 15, color: '#0F172A' }}>
          <Mail size={18} color="#2563EB" />
          Send Quotation Proposal via Email
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={null}
      width={600}
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 12 }}>
        <Row gutter={12}>
          <Col span={14}>
            <Form.Item name="toEmail" label="Recipient Email Address" rules={[{ required: true, type: 'email' }]}>
              <Input placeholder="customer@company.com" />
            </Form.Item>
          </Col>
          <Col span={10}>
            <Form.Item name="ccEmail" label="CC Copy">
              <Input placeholder="sales@abctraders.com" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="subject" label="Subject Line" rules={[{ required: true }]}>
          <Input />
        </Form.Item>

        <Form.Item name="message" label="Email Body Message" rules={[{ required: true }]}>
          <Input.TextArea rows={6} />
        </Form.Item>

        {/* Attached PDF Pill */}
        <div
          style={{
            background: '#F1F5F9',
            border: '1px solid #CBD5E1',
            borderRadius: 8,
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Paperclip size={16} color="#2563EB" />
            <div>
              <span style={{ fontWeight: 700, fontSize: 12, color: '#0F172A' }}>
                {quotation.quoteNumber}.pdf
              </span>
              <span style={{ fontSize: 11, color: '#64748B', marginLeft: 6 }}>
                (Attached PDF Proposal &bull; 148 KB)
              </span>
            </div>
          </div>
          <Tag color="blue" style={{ margin: 0, fontWeight: 600 }}>Auto-Generated</Tag>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            icon={<Send size={14} />}
            style={{ background: '#2563EB', borderColor: '#2563EB', fontWeight: 600 }}
          >
            Send Email with PDF Attachment
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

// ------------------------------------------------------------------------------------------------
// WHATSAPP SHARE MODAL
// ------------------------------------------------------------------------------------------------
interface WhatsAppShareModalProps {
  open: boolean;
  onClose: () => void;
  quotation: DetailedQuotation | null;
  onSuccess: (quotationId: string, phone: string) => void;
}

export const QuotationWhatsAppShareModal: React.FC<WhatsAppShareModalProps> = ({
  open,
  onClose,
  quotation,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const [sendDirectApi, setSendDirectApi] = useState(true);

  useEffect(() => {
    if (quotation && open) {
      form.setFieldsValue({
        phone: quotation.customerPhone || '+91 98401 23456',
        message: `Hello ${quotation.customerName}, greeting from ABC Traders & Industrial Corp!\n\nPlease find attached our commercial quotation *${quotation.quoteNumber}* for your requirement.\n\n*Quotation Details:*\n• Total Amount: ₹${quotation.grandTotal.toLocaleString('en-IN')}\n• Validity: ${quotation.validUntil}\n• Proposal File: ${quotation.quoteNumber}.pdf\n\nKindly review and let us know if you need any adjustments. Have a great day!`,
      });
    }
  }, [quotation, open, form]);

  if (!quotation) return null;

  const handleShare = (values: any) => {
    if (sendDirectApi) {
      // Simulate WhatsApp Business API Cloud dispatch with document payload
      message.loading('Connecting to WhatsApp Business API...', 1).then(() => {
        message.success(
          `Quotation ${quotation.quoteNumber}.pdf successfully delivered via WhatsApp Business API to ${values.phone}!`
        );
        onSuccess(quotation.id, values.phone);
        onClose();
      });
    } else {
      // Standard click-to-chat fallback URL
      const cleanPhone = values.phone.replace(/[^0-9]/g, '');
      const encodedMsg = encodeURIComponent(values.message);
      const waUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedMsg}`;
      window.open(waUrl, '_blank');
      message.success(`Opening WhatsApp Web for ${quotation.quoteNumber}...`);
      onSuccess(quotation.id, values.phone);
      onClose();
    }
  };

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 15, color: '#0F172A' }}>
          <Share2 size={18} color="#16A34A" />
          Share Quotation Proposal via WhatsApp
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={null}
      width={560}
    >
      <Form form={form} layout="vertical" onFinish={handleShare} style={{ marginTop: 12 }}>
        <Form.Item
          name="phone"
          label="Customer WhatsApp Registered Mobile Number"
          rules={[{ required: true, message: 'Please enter WhatsApp phone number' }]}
        >
          <Input placeholder="+91 98401 23456" />
        </Form.Item>

        <Form.Item name="message" label="WhatsApp Message Text" rules={[{ required: true }]}>
          <Input.TextArea rows={6} />
        </Form.Item>

        {/* Attachment Pill */}
        <div
          style={{
            background: '#F0FDF4',
            border: '1px solid #BBF7D0',
            borderRadius: 8,
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={16} color="#16A34A" />
            <div>
              <span style={{ fontWeight: 700, fontSize: 12, color: '#0F172A' }}>
                {quotation.quoteNumber}.pdf
              </span>
              <span style={{ fontSize: 11, color: '#64748B', marginLeft: 6 }}>
                (Media Document Attachment &bull; 148 KB)
              </span>
            </div>
          </div>
          <Tag color="green" style={{ margin: 0, fontWeight: 600 }}>WhatsApp Document API</Tag>
        </div>

        <div style={{ marginBottom: 16 }}>
          <Checkbox checked={sendDirectApi} onChange={(e) => setSendDirectApi(e.target.checked)}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>
              Dispatch PDF document attachment directly through WhatsApp Cloud API
            </span>
          </Checkbox>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="primary"
            htmlType="submit"
            icon={<Share2 size={14} />}
            style={{ background: '#16A34A', borderColor: '#16A34A', fontWeight: 600 }}
          >
            Send via WhatsApp
          </Button>
        </div>
      </Form>
    </Modal>
  );
};
