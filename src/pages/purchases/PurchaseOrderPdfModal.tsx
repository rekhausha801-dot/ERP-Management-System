import React, { useRef } from 'react';
import { Modal, Button, Tag, Divider, Row, Col, message } from 'antd';
import {
  Printer,
  Download,
  Share2,
  FileText,
  Building,
  CheckCircle,
  AlertTriangle,
  Mail,
  FileSpreadsheet,
} from 'lucide-react';
import { purchaserDeskService } from '../../services/purchaserDeskService';
import { useAuth } from '../../context/AuthContext';

interface PurchaseOrderPdfModalProps {
  open: boolean;
  onClose: () => void;
  poNumber: string;
  isWatermarkedDraft: boolean; // True if status is not 'Approved'
  orderedBy: string;
  orderedFor: string;
  departmentName: string;
  hideDepartmentFromSupplier?: boolean;
}

export const PurchaseOrderPdfModal: React.FC<PurchaseOrderPdfModalProps> = ({
  open,
  onClose,
  poNumber,
  isWatermarkedDraft,
  orderedBy,
  orderedFor,
  departmentName,
  hideDepartmentFromSupplier = true,
}) => {
  const { user } = useAuth();
  const printRef = useRef<HTMLDivElement>(null);

  // Hard copy Print handler
  const handlePrint = () => {
    // Audit log print
    purchaserDeskService.logDeskAudit({
      id: 'aud-' + Date.now(),
      timestamp: new Date().toISOString(),
      userId: user?.id || 'admin',
      userName: user?.name || 'Janani',
      action: 'PRINT',
      documentNumber: poNumber,
      details: `Printed hard copy for ${poNumber} (${isWatermarkedDraft ? 'DRAFT PREVIEW' : 'OFFICIAL PO'})`,
      orderedByUserId: user?.id || 'admin',
      orderedForEmployeeId: orderedFor,
      departmentId: departmentName,
    });
    window.print();
  };

  // Soft copy PDF Download handler
  const handleDownloadPdf = () => {
    // If not approved and user attempts to issue/download official PO
    if (isWatermarkedDraft) {
      message.warning('Watermarked Draft copy: Unapproved purchase orders must not be issued to suppliers.');
    }

    purchaserDeskService.logDeskAudit({
      id: 'aud-' + Date.now(),
      timestamp: new Date().toISOString(),
      userId: user?.id || 'admin',
      userName: user?.name || 'Janani',
      action: 'PDF_DOWNLOAD',
      documentNumber: poNumber,
      details: `Downloaded soft copy PDF for ${poNumber} (${isWatermarkedDraft ? 'WATERMARKED DRAFT' : 'OFFICIAL ISSUED PO'})`,
      orderedByUserId: user?.id || 'admin',
      orderedForEmployeeId: orderedFor,
      departmentId: departmentName,
    });

    message.loading(`Generating official PDF for ${poNumber}...`, 1).then(() => {
      window.print();
      message.success(`Purchase Order ${poNumber}.pdf ready.`);
    });
  };

  // Copy share text
  const handleCopyShareText = () => {
    const text = `Purchase Order ${poNumber}\nCompany: Sri Thillai Traders Pvt Ltd\nOrdered For: ${orderedFor}\nStatus: ${isWatermarkedDraft ? 'Draft Preview' : 'Approved'}\nEstimated Total: ₹5,90,000\nPayment Terms: 30 Days Net`;
    navigator.clipboard.writeText(text);
    message.success('Purchase order summary copied to clipboard.');
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      width={900}
      style={{ top: 20 }}
      footer={[
        <Button key="close" onClick={onClose}>
          Close
        </Button>,
        <Button
          key="email"
          icon={<Mail size={14} />}
          onClick={() => message.info('Email sending is labeled "Not connected". Contact IT administrator to configure SMTP.')}
        >
          Send Email (Not connected)
        </Button>,
        <Button key="share" icon={<Share2 size={14} />} onClick={handleCopyShareText}>
          Copy Share Text
        </Button>,
        <Button key="print" icon={<Printer size={14} />} onClick={handlePrint}>
          Print Hard Copy
        </Button>,
        <Button
          key="download"
          type="primary"
          icon={<Download size={14} />}
          onClick={handleDownloadPdf}
          style={{ background: '#6E56CF', borderColor: '#6E56CF' }}
        >
          Download PDF ({poNumber}.pdf)
        </Button>,
      ]}
    >
      <div
        ref={printRef}
        style={{
          fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
          color: '#1E293B',
          background: '#FFFFFF',
          padding: 32,
          position: 'relative',
        }}
      >
        {/* DRAFT WATERMARK IF NOT APPROVED */}
        {isWatermarkedDraft && (
          <div
            style={{
              position: 'absolute',
              top: '40%',
              left: '15%',
              transform: 'rotate(-30deg)',
              fontSize: 64,
              fontWeight: 900,
              color: 'rgba(239, 68, 68, 0.12)',
              letterSpacing: '0.2em',
              pointerEvents: 'none',
              zIndex: 10,
              border: '8px dashed rgba(239, 68, 68, 0.15)',
              padding: '16px 40px',
              borderRadius: 16,
            }}
          >
            DRAFT / NOT APPROVED
          </div>
        )}

        {/* Header: Company & PO Meta */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #6E56CF', paddingBottom: 16 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: '#19153B', margin: 0 }}>
              SRI THILLAI TRADERS PVT LTD
            </h1>
            <p style={{ fontSize: 12, color: '#64748B', margin: '4px 0 0' }}>
              Sri Thillai Central Hub, Ambattur Industrial Estate, Chennai, Tamil Nadu - 600058
            </p>
            <p style={{ fontSize: 12, color: '#64748B', margin: '2px 0 0' }}>
              <strong>GSTIN:</strong> 33AABCS9988K1Z5 | <strong>CIN:</strong> U51909TN2020PTC134567
            </p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#6E56CF' }}>
              PURCHASE ORDER
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B', marginTop: 4 }}>
              PO No: {poNumber}
            </div>
            <div style={{ fontSize: 11, color: '#64748B' }}>
              Date: {new Date().toLocaleDateString('en-IN')} | Rev: 01
            </div>
            <div style={{ marginTop: 4 }}>
              <Tag color={isWatermarkedDraft ? 'gold' : 'green'}>
                {isWatermarkedDraft ? 'Pending Approval (Draft)' : 'Approved & Issued'}
              </Tag>
            </div>
          </div>
        </div>

        {/* Supplier & Delivery Address Block */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, margin: '20px 0', fontSize: 12 }}>
          {/* Supplier Info */}
          <div style={{ background: '#F8FAFC', padding: 14, borderRadius: 10, border: '1px solid #E2E8F0' }}>
            <div style={{ fontWeight: 700, color: '#6E56CF', textTransform: 'uppercase', marginBottom: 6, fontSize: 11 }}>
              Supplier / Vendor Details
            </div>
            <div style={{ fontWeight: 700, fontSize: 13, color: '#0F172A' }}>Siemens Precision Controls Private Limited</div>
            <div style={{ color: '#475569', marginTop: 2 }}>Plot 44, Peenya Industrial Complex, Bangalore, Karnataka - 560058</div>
            <div style={{ color: '#475569', marginTop: 2 }}><strong>GSTIN:</strong> 29AABCS1122K1Z9 | <strong>Contact:</strong> +91 98450 11223</div>
            <div style={{ color: '#475569' }}><strong>Email:</strong> orders@siemens-partner.com</div>
          </div>

          {/* Delivery & Ordering Details */}
          <div style={{ background: '#F8FAFC', padding: 14, borderRadius: 10, border: '1px solid #E2E8F0' }}>
            <div style={{ fontWeight: 700, color: '#6E56CF', textTransform: 'uppercase', marginBottom: 6, fontSize: 11 }}>
              Shipping & Sourcing Reference
            </div>
            <div><strong>Delivery Location:</strong> Central Warehouse, Ambattur Hub, Chennai</div>
            <div><strong>Required Delivery Date:</strong> 10 Days from PO issuance</div>
            <div><strong>Payment Terms:</strong> 30 Days Net from GRN acceptance</div>
            {/* Department name is hidden from supplier unless enabled */}
            {!hideDepartmentFromSupplier && (
              <div><strong>Department:</strong> {departmentName}</div>
            )}
            <div><strong>Ordered For:</strong> {orderedFor} | <strong>Purchaser:</strong> {orderedBy}</div>
          </div>
        </div>

        {/* Item Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, marginTop: 16 }}>
          <thead>
            <tr style={{ background: '#19153B', color: '#FFFFFF', textAlign: 'left' }}>
              <th style={{ padding: '8px 10px', border: '1px solid #CBD5E1' }}>#</th>
              <th style={{ padding: '8px 10px', border: '1px solid #CBD5E1' }}>Item & Specification</th>
              <th style={{ padding: '8px 10px', border: '1px solid #CBD5E1' }}>HSN</th>
              <th style={{ padding: '8px 10px', border: '1px solid #CBD5E1', textAlign: 'center' }}>Qty</th>
              <th style={{ padding: '8px 10px', border: '1px solid #CBD5E1', textAlign: 'right' }}>Rate (₹)</th>
              <th style={{ padding: '8px 10px', border: '1px solid #CBD5E1', textAlign: 'center' }}>GST %</th>
              <th style={{ padding: '8px 10px', border: '1px solid #CBD5E1', textAlign: 'right' }}>Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: '8px 10px', border: '1px solid #E2E8F0' }}>1</td>
              <td style={{ padding: '8px 10px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontWeight: 600 }}>Ductile Iron Pump Housing Casings</div>
                <div style={{ fontSize: 11, color: '#64748B' }}>High-pressure hydraulic grade assembly (CAS-DIP-84)</div>
              </td>
              <td style={{ padding: '8px 10px', border: '1px solid #E2E8F0', fontFamily: 'monospace' }}>84139120</td>
              <td style={{ padding: '8px 10px', border: '1px solid #E2E8F0', textAlign: 'center', fontWeight: 700 }}>40 Pcs</td>
              <td style={{ padding: '8px 10px', border: '1px solid #E2E8F0', textAlign: 'right', fontFamily: 'monospace' }}>12,500.00</td>
              <td style={{ padding: '8px 10px', border: '1px solid #E2E8F0', textAlign: 'center' }}>18%</td>
              <td style={{ padding: '8px 10px', border: '1px solid #E2E8F0', textAlign: 'right', fontWeight: 700, fontFamily: 'monospace' }}>5,00,000.00</td>
            </tr>
          </tbody>
        </table>

        {/* GST & Financial Summary */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 24, marginTop: 16 }}>
          <div style={{ fontSize: 11, color: '#64748B', lineHeight: 1.6 }}>
            <div style={{ fontWeight: 700, color: '#1E293B', marginBottom: 4 }}>Terms & Commercial Conditions:</div>
            <div>1. Goods must conform strictly to technical drawings and inspection standards.</div>
            <div>2. Deliveries with defective packaging or damaged seals will be rejected at inward gate.</div>
            <div>3. Invoice must cite PO number {poNumber} and matching HSN codes.</div>
            <div style={{ marginTop: 8, fontStyle: 'italic' }}>
              Note: This is an authorized computer-generated document.
            </div>
          </div>

          <div style={{ background: '#F8FAFC', padding: 14, borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span>Taxable Value:</span>
              <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>₹5,00,000.00</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span>Integrated GST (IGST 18%):</span>
              <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>₹90,000.00</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #CBD5E1', paddingTop: 6, fontWeight: 800, fontSize: 14, color: '#19153B' }}>
              <span>Total Amount:</span>
              <span style={{ color: '#6E56CF', fontFamily: 'monospace' }}>₹5,90,000.00</span>
            </div>
            <div style={{ fontSize: 11, color: '#64748B', marginTop: 4, fontStyle: 'italic' }}>
              Rupees Five Lakhs Ninety Thousand Only
            </div>
          </div>
        </div>

        {/* Signature & Audit Sign-off */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 40, paddingTop: 16, borderTop: '1px solid #E2E8F0' }}>
          <div style={{ fontSize: 11, color: '#64748B' }}>
            <div>Ordered for: <strong>{orderedFor}</strong></div>
            <div>Approved by: <strong>Rajesh Khanna (Dept Head)</strong></div>
            <div>Authorized Procurement Officer: <strong>{orderedBy}</strong></div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 180, borderBottom: '1px solid #000', marginBottom: 4 }}></div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#1E293B' }}>Authorised Signatory</div>
            <div style={{ fontSize: 10, color: '#64748B' }}>Sri Thillai Traders Pvt Ltd</div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
