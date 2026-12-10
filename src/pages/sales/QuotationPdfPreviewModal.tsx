import React, { useRef } from 'react';
import { Modal, Button, Tag, Divider, Row, Col, Space, message } from 'antd';
import {
  Printer,
  Download,
  Mail,
  Share2,
  FileText,
  Building2,
  CheckCircle,
  Clock,
  Sparkles,
  Phone,
} from 'lucide-react';
import { DetailedQuotation } from '../../mock/salesManagementStore';

interface QuotationPdfPreviewModalProps {
  open: boolean;
  onClose: () => void;
  quotation: DetailedQuotation | null;
  onSendEmail?: (quotation: DetailedQuotation) => void;
  onShareWhatsApp?: (quotation: DetailedQuotation) => void;
}

export const QuotationPdfPreviewModal: React.FC<QuotationPdfPreviewModalProps> = ({
  open,
  onClose,
  quotation,
  onSendEmail,
  onShareWhatsApp,
}) => {
  const printRef = useRef<HTMLDivElement>(null);

  if (!quotation) return null;

  // Calculate detailed CGST/SGST breakdown
  const isInterstate = false; // By default intra-state CGST+SGST 9% each unless customer outside Tamil Nadu
  const halfTax = quotation.taxAmount / 2;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    // Generate clean styled PDF print triggering download
    message.loading(`Generating PDF for ${quotation.quoteNumber}...`, 1).then(() => {
      window.print();
      message.success(`Quotation ${quotation.quoteNumber}.pdf ready for download!`);
    });
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      width={840}
      style={{ top: 20 }}
      footer={[
        <Button key="close" onClick={onClose}>
          Close
        </Button>,
        <Button
          key="email"
          icon={<Mail size={14} />}
          onClick={() => {
            onClose();
            onSendEmail?.(quotation);
          }}
          style={{ borderColor: '#2563EB', color: '#2563EB' }}
        >
          Send Email
        </Button>,
        <Button
          key="whatsapp"
          icon={<Share2 size={14} color="#16A34A" />}
          onClick={() => {
            onClose();
            onShareWhatsApp?.(quotation);
          }}
          style={{ borderColor: '#16A34A', color: '#16A34A' }}
        >
          Share WhatsApp
        </Button>,
        <Button key="print" icon={<Printer size={14} />} onClick={handlePrint}>
          Print
        </Button>,
        <Button
          key="download"
          type="primary"
          icon={<Download size={14} />}
          onClick={handleDownloadPdf}
          style={{ background: '#441A87', borderColor: '#441A87' }}
        >
          Download PDF ({quotation.quoteNumber}.pdf)
        </Button>,
      ]}
    >
      <div
        ref={printRef}
        style={{
          background: '#FFFFFF',
          padding: '24px 32px',
          color: '#0F172A',
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          fontSize: 12,
          lineHeight: 1.5,
        }}
      >
        {/* Header: Company Details & Quotation Banner */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #441A87', paddingBottom: 16, marginBottom: 18 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 8,
                  background: '#441A87',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: 18,
                }}
              >
                U
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#441A87', letterSpacing: '-0.02em' }}>
                  ABC TRADERS &amp; INDUSTRIAL CORP
                </h2>
                <div style={{ fontSize: 11, color: '#64748B' }}>
                  A Unit of Universal ERP Enterprise Solutions
                </div>
              </div>
            </div>
            <div style={{ marginTop: 8, fontSize: 11.5, color: '#475569' }}>
              <div>Plot No. 42, Guindy Industrial Estate, Chennai, Tamil Nadu - 600032</div>
              <div>GSTIN: <b>33AABCB5512L1Z9</b> | State: Tamil Nadu (33)</div>
              <div>Email: sales@abctraders.com | Web: www.abctraders.com | Tel: +91 44 2812 3456</div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div
              style={{
                background: '#FAF5FF',
                border: '1px solid #D8B4FE',
                color: '#6B21A8',
                padding: '4px 14px',
                borderRadius: 6,
                fontWeight: 800,
                fontSize: 14,
                display: 'inline-block',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              COMMERCIAL QUOTATION
            </div>
            <div style={{ marginTop: 8, fontSize: 13, fontWeight: 700, color: '#0F172A', fontFamily: 'monospace' }}>
              {quotation.quoteNumber}
            </div>
            <div style={{ fontSize: 11, color: '#64748B' }}>
              Revision: <b>Rev {quotation.revision}</b>
            </div>
            <div style={{ marginTop: 4 }}>
              <Tag color={quotation.status === 'Approved' ? 'success' : quotation.status === 'Sent' ? 'processing' : 'default'}>
                {quotation.status}
              </Tag>
            </div>
          </div>
        </div>

        {/* Customer & Quotation Meta Grid */}
        <Row gutter={24} style={{ marginBottom: 18 }}>
          <Col span={13}>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 8, padding: '12px 14px', height: '100%' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                QUOTATION ISSUED TO:
              </div>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#0F172A', marginTop: 4 }}>
                {quotation.customerName}
              </div>
              <div style={{ fontSize: 11.5, color: '#475569', marginTop: 4 }}>
                <div>Email: {quotation.customerEmail}</div>
                <div>Phone: {quotation.customerPhone}</div>
                <div>Customer GSTIN: <b>{quotation.customerGstin || '33AAACB9912Q1ZW (Registered)'}</b></div>
                <div>Billing Address: Guindy Tech Park, Phase II, Chennai - 600032</div>
              </div>
            </div>
          </Col>

          <Col span={11}>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 8, padding: '12px 14px', height: '100%' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                QUOTATION PARAMETERS:
              </div>
              <div style={{ marginTop: 4, display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11.5 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Quotation Date:</span>
                  <span style={{ fontWeight: 700 }}>{quotation.issueDate}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Valid Until:</span>
                  <span style={{ fontWeight: 700, color: '#DC2626' }}>{quotation.validUntil}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Sales Executive:</span>
                  <span style={{ fontWeight: 600 }}>{quotation.salesExecutive}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Payment Terms:</span>
                  <span style={{ fontWeight: 600 }}>30% Advance, 70% Against Delivery</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Delivery Period:</span>
                  <span style={{ fontWeight: 600 }}>2 - 3 Weeks from PO Date</span>
                </div>
              </div>
            </div>
          </Col>
        </Row>

        {/* Product / Service Items Table */}
        <div style={{ border: '1px solid #E2E8F0', borderRadius: 8, overflow: 'hidden', marginBottom: 16 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 11.5 }}>
            <thead>
              <tr style={{ background: '#441A87', color: '#FFFFFF', fontWeight: 700 }}>
                <th style={{ padding: '8px 10px', width: '5%' }}>#</th>
                <th style={{ padding: '8px 10px', width: '38%' }}>Product / Service Description</th>
                <th style={{ padding: '8px 10px', width: '14%' }}>HSN / SKU</th>
                <th style={{ padding: '8px 10px', width: '9%', textAlign: 'center' }}>Qty</th>
                <th style={{ padding: '8px 10px', width: '14%', textAlign: 'right' }}>Unit Price (₹)</th>
                <th style={{ padding: '8px 10px', width: '20%', textAlign: 'right' }}>Taxable Amt (₹)</th>
              </tr>
            </thead>
            <tbody>
              {quotation.items.map((item, idx) => (
                <tr key={item.id} style={{ borderBottom: '1px solid #F1F5F9', background: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                  <td style={{ padding: '8px 10px', color: '#64748B' }}>{idx + 1}</td>
                  <td style={{ padding: '8px 10px' }}>
                    <div style={{ fontWeight: 700, color: '#0F172A' }}>{item.itemName}</div>
                    {item.description && (
                      <div style={{ fontSize: 10.5, color: '#64748B' }}>{item.description}</div>
                    )}
                  </td>
                  <td style={{ padding: '8px 10px', fontFamily: 'monospace', color: '#475569' }}>
                    {item.sku || '8479.90.90'}
                  </td>
                  <td style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 600 }}>
                    {item.quantity} Nos
                  </td>
                  <td style={{ padding: '8px 10px', textAlign: 'right' }}>
                    ₹{item.unitPrice.toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>
                    ₹{item.totalAmount.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Calculation Summary & Total */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
          <div style={{ width: '55%', fontSize: 11, color: '#475569' }}>
            <div style={{ fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>Amount in Words:</div>
            <div style={{ fontStyle: 'italic', background: '#F8FAFC', padding: '6px 10px', borderRadius: 6, border: '1px solid #E2E8F0' }}>
              Indian Rupees {quotation.grandTotal.toLocaleString('en-IN')} Only (Inclusive of all Statutory Taxes)
            </div>
            <div style={{ marginTop: 8, fontSize: 10.5, color: '#64748B' }}>
              Bank Details: HDFC Bank, Guindy Branch | A/c No: 50200088991200 | IFSC: HDFC0001234
            </div>
          </div>

          <div style={{ width: '40%' }}>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 8, padding: '10px 14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                <span style={{ color: '#64748B' }}>Subtotal (Taxable Value):</span>
                <span style={{ fontWeight: 600 }}>₹{quotation.subtotal.toLocaleString('en-IN')}</span>
              </div>
              {quotation.discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0', color: '#DC2626' }}>
                  <span>Special Commercial Discount:</span>
                  <span>-₹{quotation.discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                <span style={{ color: '#64748B' }}>CGST (9%):</span>
                <span>₹{halfTax.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                <span style={{ color: '#64748B' }}>SGST (9%):</span>
                <span>₹{halfTax.toLocaleString('en-IN')}</span>
              </div>
              <Divider style={{ margin: '6px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 14, fontWeight: 900 }}>
                <span style={{ color: '#0F172A' }}>Grand Total (INR):</span>
                <span style={{ color: '#16A34A' }}>₹{quotation.grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Terms & Conditions + Authorized Signature */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid #E2E8F0', paddingTop: 14 }}>
          <div style={{ width: '60%', fontSize: 10.5, color: '#64748B' }}>
            <div style={{ fontWeight: 700, color: '#0F172A', marginBottom: 2 }}>Terms &amp; Conditions:</div>
            <div>1. Validity: This commercial proposal remains firm and binding until {quotation.validUntil}.</div>
            <div>2. Warranty: 12 months comprehensive onsite manufacturer warranty from installation.</div>
            <div>3. Taxes: Statutory GST at 18% as applicable under current Indian tariff schedules.</div>
            <div>4. Jurisdiction: Disputes subject to the exclusive jurisdiction of courts in Chennai.</div>
          </div>

          <div style={{ textAlign: 'center', width: '35%' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#0F172A' }}>For ABC TRADERS &amp; INDUSTRIAL CORP</div>
            <div style={{ height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontFamily: "'Brush Script MT', cursive, sans-serif", fontSize: 20, color: '#441A87' }}>
                Vikram Seth
              </span>
            </div>
            <div style={{ borderTop: '1px dashed #CBD5E1', paddingTop: 4, fontSize: 10.5, color: '#64748B' }}>
              Authorized Signatory
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
