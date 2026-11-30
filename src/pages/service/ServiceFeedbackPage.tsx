import React, { useState } from 'react';
import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  Select,
  message,
  Space,
  Tag,
} from 'antd';
import {
  ThumbsUp,
  Star,
  User,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Eye,
  Plus,
  Calendar,
} from 'lucide-react';
import { TbStarFilled } from 'react-icons/tb';
import { MOCK_FEEDBACK } from '../../mock/salesServiceData';
import type { CustomerFeedback } from '../../types';

export const ServiceFeedbackPage: React.FC = () => {
  const [feedbackList, setFeedbackList] = useState<CustomerFeedback[]>(MOCK_FEEDBACK);
  const [selectedFeedback, setSelectedFeedback] = useState<CustomerFeedback | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleCreateNew = (values: any) => {
    const newRecord: CustomerFeedback = {
      id: String(Date.now()),
      ticketOrJobNumber: values.ticketOrJobNumber || 'TCK-2026-704',
      customerName: values.customerName,
      technicianName: values.technicianName || 'Murugan Selvam',
      rating: Number(values.rating) || 5,
      comments: values.comments || 'Service completed promptly and satisfactorily.',
      timelinessScore: 5,
      recommend: true,
      date: new Date().toISOString().split('T')[0],
    };

    setFeedbackList([newRecord, ...feedbackList]);
    message.success('Customer feedback submitted successfully!');
    setIsAddModalOpen(false);
    form.resetFields();
  };

  return (
    <div style={{ padding: '0 0 28px', maxWidth: 1600, margin: '0 auto' }}>
      {/* 1. Header Hero Card matching screenshot */}
      <div
        style={{
          borderRadius: 22,
          background: 'linear-gradient(135deg, #F5F1FD 0%, #EDE7FB 100%)',
          border: '1px solid #E4DAF8',
          padding: '20px 24px',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(84, 33, 168, 0.3)',
              flexShrink: 0,
            }}
          >
            <ThumbsUp size={24} color="#FFFFFF" />
          </div>
          <div>
            <h1
              style={{
                fontSize: 22,
                fontWeight: 900,
                color: '#1E1B4B',
                margin: 0,
                letterSpacing: '-0.3px',
                lineHeight: 1.2,
              }}
            >
              Customer Feedback & CSAT
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Collect customer satisfaction metrics post-service resolution.
            </p>
          </div>
        </div>

        <Button
          type="primary"
          icon={<Plus size={15} />}
          onClick={() => setIsAddModalOpen(true)}
          style={{
            background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
            borderColor: '#5421A8',
            borderRadius: 24,
            fontWeight: 800,
            height: 38,
            padding: '0 20px',
            boxShadow: '0 4px 14px rgba(84, 33, 168, 0.3)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
          }}
        >
          Add Feedback
        </Button>
      </div>

      {/* 2. High-Contrast Purple Header Table */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
        }}
      >
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Job Reference
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Customer
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Technician Evaluated
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Rating
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Customer Remarks
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Date
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {feedbackList.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F3F4F6',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                    transition: 'background-color 0.2s',
                  }}
                >
                  {/* Job Reference */}
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        backgroundColor: '#F3E8FF',
                        color: '#4C1D95',
                        fontWeight: 800,
                        fontSize: 11.5,
                        padding: '4px 12px',
                        borderRadius: 14,
                        display: 'inline-block',
                        letterSpacing: '0.2px',
                      }}
                    >
                      {item.ticketOrJobNumber}
                    </span>
                  </td>

                  {/* Customer */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                      {item.customerName}
                    </span>
                  </td>

                  {/* Technician Evaluated */}
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        fontSize: 12.5,
                        color: '#374151',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <User size={13} color="#4C1D95" />
                      {item.technicianName}
                    </span>
                  </td>

                  {/* Rating */}
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        backgroundColor: '#FFFBEB',
                        color: '#D97706',
                        fontWeight: 800,
                        fontSize: 12,
                        padding: '4px 12px',
                        borderRadius: 20,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        border: '1px solid #FEF3C7',
                      }}
                    >
                      <TbStarFilled size={13} color="#F59E0B" /> {item.rating} / 5
                    </span>
                  </td>

                  {/* Customer Remarks */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ color: '#4B5563', fontSize: 12.5, fontWeight: 500 }}>
                      {item.comments}
                    </span>
                  </td>

                  {/* Date */}
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        fontSize: 12,
                        color: '#6B7280',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <Calendar size={12} color="#9CA3AF" />
                      {item.date}
                    </span>
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <Button
                      size="small"
                      onClick={() => {
                        setSelectedFeedback(item);
                        setIsViewModalOpen(true);
                      }}
                      style={{
                        borderRadius: 16,
                        borderColor: '#DDD6FE',
                        color: '#4C1D95',
                        fontSize: 11,
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '0 12px',
                        height: 28,
                        backgroundColor: '#FAF5FF',
                      }}
                    >
                      <Eye size={12} /> View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination Bar matching screenshot */}
        <div
          style={{
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 12,
            borderTop: '1px solid #ECE8F6',
            backgroundColor: '#FAF9FE',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              disabled
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                color: '#9CA3AF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
              }}
            >
              <ChevronLeft size={14} />
            </button>
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: '#5421A8',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              1
            </span>
            <button
              disabled
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                border: '1px solid #E5E7EB',
                backgroundColor: '#FFFFFF',
                color: '#9CA3AF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
              }}
            >
              <ChevronRight size={14} />
            </button>
          </div>

          <span
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color: '#374151',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: 14,
              padding: '3px 8px',
            }}
          >
            8 / page ▾
          </span>
        </div>
      </div>

      {/* Add New Feedback Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: '#F3E8FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ThumbsUp size={16} color="#4C1D95" />
            </div>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              Submit Customer Feedback
            </span>
          </div>
        }
        open={isAddModalOpen}
        onCancel={() => {
          setIsAddModalOpen(false);
          form.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateNew}
          initialValues={{
            rating: 5,
            technicianName: 'Deepak Varma',
          }}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="customerName"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Customer / Client Name</span>}
            rules={[{ required: true, message: 'Please enter customer name' }]}
          >
            <Input placeholder="e.g. Omni Infra Ventures" style={{ borderRadius: 10, height: 38 }} />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="ticketOrJobNumber"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Job Reference</span>}
              rules={[{ required: true }]}
            >
              <Input placeholder="e.g. TCK-2026-703" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="technicianName"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Technician Evaluated</span>}
            >
              <Select
                style={{ height: 38 }}
                options={[
                  { label: 'Deepak Varma', value: 'Deepak Varma' },
                  { label: 'Murugan Selvam', value: 'Murugan Selvam' },
                  { label: 'Rajesh Kannan', value: 'Rajesh Kannan' },
                ]}
              />
            </Form.Item>
          </div>

          <Form.Item
            name="rating"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Rating (out of 5)</span>}
          >
            <Select
              style={{ height: 38 }}
              options={[
                { label: '⭐⭐⭐⭐⭐ 5 / 5 - Excellent', value: 5 },
                { label: '⭐⭐⭐⭐ 4 / 5 - Good', value: 4 },
                { label: '⭐⭐⭐ 3 / 5 - Satisfactory', value: 3 },
                { label: '⭐⭐ 2 / 5 - Needs Improvement', value: 2 },
                { label: '⭐ 1 / 5 - Poor', value: 1 },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="comments"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Customer Remarks</span>}
            rules={[{ required: true, message: 'Please enter feedback comments' }]}
          >
            <Input.TextArea rows={3} placeholder="Customer testimonial or feedback remarks..." style={{ borderRadius: 10 }} />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button onClick={() => setIsAddModalOpen(false)} style={{ borderRadius: 18 }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                borderRadius: 18,
                background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
                borderColor: '#5421A8',
                fontWeight: 700,
              }}
            >
              Save Feedback
            </Button>
          </div>
        </Form>
      </Modal>

      {/* View Detail Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                backgroundColor: '#F3E8FF',
                color: '#4C1D95',
                fontWeight: 800,
                fontSize: 12,
                padding: '4px 10px',
                borderRadius: 14,
              }}
            >
              {selectedFeedback?.ticketOrJobNumber}
            </span>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              CSAT Feedback Review
            </span>
          </div>
        }
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsViewModalOpen(false)} style={{ borderRadius: 18 }}>
            Close
          </Button>,
        ]}
        width={480}
      >
        {selectedFeedback && (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Customer:</span>
              <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{selectedFeedback.customerName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Technician Evaluated:</span>
              <span style={{ fontWeight: 700, color: '#374151', fontSize: 12 }}>{selectedFeedback.technicianName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Rating Score:</span>
              <span style={{ fontWeight: 800, color: '#D97706', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <TbStarFilled size={14} color="#F59E0B" /> {selectedFeedback.rating} / 5
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Submission Date:</span>
              <span style={{ fontWeight: 600, color: '#374151', fontSize: 12 }}>{selectedFeedback.date}</span>
            </div>
            <div>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Customer Remarks:
              </span>
              <div
                style={{
                  backgroundColor: '#F9FAFB',
                  border: '1px solid #E5E7EB',
                  borderRadius: 10,
                  padding: '10px 14px',
                  color: '#374151',
                  fontSize: 12.5,
                  lineHeight: 1.4,
                }}
              >
                "{selectedFeedback.comments}"
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ServiceFeedbackPage;

