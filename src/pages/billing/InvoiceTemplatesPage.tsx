import React, { useState, useEffect } from 'react';
import {
  Button,
  Select,
  message,
  Input,
  Checkbox,
  Upload,
} from 'antd';
import {
  Printer,
  Download,
  RotateCcw,
  Check,
  Palette,
  FileText,
  Sliders,
  Sparkles,
  Move,
  ZoomIn,
  ZoomOut,
  Image as ImageIcon,
  Upload as UploadIcon,
} from 'lucide-react';

/* ===== Calculation Engine (Matching User HTML Template) ===== */
const sum = (arr: number[]) => arr.reduce((x, y) => x + y, 0);
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const R = (n: number) =>
  '₹' + r2(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = (s: any) =>
  String(s == null ? '' : s).replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c)
  );

const ones = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];
const tens = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];
const w2 = (n: number): string =>
  n < 20 ? ones[n] : tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
const w3 = (n: number): string =>
  n >= 100
    ? ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + w2(n % 100) : '')
    : w2(n);

function words(n: number) {
  n = Math.round(n);
  if (!n) return 'Zero Rupees Only';
  const p = [
    Math.floor(n / 1e7) ? w2(Math.floor(n / 1e7) % 100) + ' Crore' : '',
    Math.floor(n / 1e5) % 100 ? w2(Math.floor(n / 1e5) % 100) + ' Lakh' : '',
    Math.floor(n / 1e3) % 100 ? w2(Math.floor(n / 1e3) % 100) + ' Thousand' : '',
    n % 1000 ? w3(n % 1000) : '',
  ];
  return p.filter(Boolean).join(' ') + ' Rupees Only';
}

function buildInvoice(raw: any) {
  const L = raw.lines.map((l: any) => {
    const e = 1 - (1 - l.pl / 100) * (1 - Math.max(l.pr || 0, l.extra || 0) / 100);
    const unit = r2(l.mrp * (1 - e));
    const taxable = r2(unit * l.q);
    const tax = r2((taxable * l.g) / 100);
    return {
      ...l,
      eff: r2(e * 100),
      unit,
      taxable,
      tax,
      total: r2(taxable + tax),
    };
  });
  const sub = r2(sum(L.map((x: any) => x.taxable)));
  const tax = r2(sum(L.map((x: any) => x.tax)));
  const grand = Math.round(sub + tax);
  return {
    ...raw,
    L,
    sub,
    tax,
    cgst: r2(tax / 2),
    sgst: r2(tax / 2),
    ro: r2(grand - (sub + tax)),
    grand,
    mrpv: r2(sum(L.map((x: any) => x.mrp * x.q))),
    saved: r2(sum(L.map((x: any) => x.mrp * x.q)) - sub),
    qty: sum(L.map((x: any) => x.q)),
  };
}

const seller = {
  n: 'Sri Thillai Traders',
  a: '14/2 Cross Cut Road, Gandhipuram, Coimbatore 641012',
  gst: '33AAACT1298E1Z4',
  ph: '+91 98401 88231',
  upi: 'srithillai@upi',
  bank: 'HDFC Bank, A/c 50200067891234, IFSC HDFC0001842',
};

const SAMPLES = [
  buildInvoice({
    no: 'INV-0071',
    date: '21 Nov 2026',
    type: 'POS Billing',
    rep: 'Naresh',
    mode: 'UPI',
    paid: true,
    inter: false,
    seller,
    cust: {
      n: 'Meera Iyer',
      a: '45 Beach Road, Puducherry 605001',
      gst: '',
      ph: '+91 90000 11111',
      st: 'Puducherry (34)',
    },
    lines: [
      { n: 'Industrial Heavy Duty V-Belt B-68', b: 'Gates PowerGrip', hsn: '4010', q: 2, mrp: 750, pl: 12, pr: 10, g: 18 },
      { n: 'Deep Groove Ball Bearing 6205-2RS', b: 'SKF Bearings', hsn: '8482', q: 4, mrp: 980, pl: 12, pr: 15, g: 18 },
      { n: 'Synthetic Industrial Gear Oil ISO 46', b: 'Mobil Industrial', hsn: '2710', q: 1, mrp: 3200, pl: 10, pr: 0, g: 18 },
    ],
  }),
  buildInvoice({
    no: 'INV-0072',
    date: '21 Nov 2026',
    type: 'Customer Invoice',
    rep: 'Divya',
    mode: 'Credit (30 Days)',
    paid: false,
    inter: true,
    ref: 'DL-0003',
    seller,
    cust: {
      n: 'Aarav Textiles & Heavy Engineering',
      a: '88 Anna Salai, Chennai 600002',
      gst: '33AAAFA1234B1Z9',
      ph: '+91 98400 22222',
      st: 'Tamil Nadu (33)',
    },
    lines: [
      { n: '3-Phase Induction Motor 15kW Heavy Duty', b: 'Siemens Precision', hsn: '8501', q: 2, mrp: 58000, pl: 8, pr: 5, g: 18 },
      { n: 'High-Temp Hydraulic Seal Ring Kit 40mm', b: 'Parker Hannifin', hsn: '4016', q: 10, mrp: 1200, pl: 8, pr: 10, g: 18 },
    ],
  }),
];

const DEF_CONFIG = {
  ac: '#7C3AED',
  hd: '#1E0741',
  hdt: '#FAF5FF',
  ink: '#1E1B4B',
  fh: 'Cormorant Garamond',
  fb: 'Inter',
  hsn: 1,
  mrp: 1,
  disc: 1,
  tax: 1,
  words: 1,
  bank: 1,
  sign: 1,
  logo: '',
  logoAlign: 'left', // 'left' | 'center' | 'right'
  logoSize: 55, // height in px
  showLogoAtSign: 1, // 1 to show logo next to signature in footer
  signLogoSide: 'left', // 'left' or 'right' of signature
  signLogoSize: 42, // size in px
  signLogoOffsetX: 0,
  signLogoOffsetY: 0,
  signatureImg: '', // uploaded signature image
  signTitle: 'Authorised Signatory',
  signCompany: 'For Sri Thillai Traders',
  name: 'Sri Thillai Traders',
  tag: 'Industrial Supplies & Hardware',
  note: 'Thank you for your business. Returns accepted within 7 days.',
};

const THEMES: Record<string, [string, string, string]> = {
  Purple: ['#7C3AED', '#1E0741', '#FAF5FF'],
  Gold: ['#9A7416', '#1C1810', '#E6C875'],
  Navy: ['#1F4E8C', '#0F2A4A', '#FFFFFF'],
  Emerald: ['#1F7A5A', '#0E3B2C', '#E8FFF5'],
  Maroon: ['#8C1F3A', '#3B0F1A', '#FFE8EE'],
  Charcoal: ['#444444', '#222222', '#FFFFFF'],
  Rose: ['#B4527A', '#4A1F33', '#FFE6F0'],
};

export const InvoiceTemplatesPage: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<string>('lux');
  const [sampleIndex, setSampleIndex] = useState<number>(0);
  const [config, setConfig] = useState<any>(() => {
    try {
      return { ...DEF_CONFIG, ...JSON.parse(localStorage.getItem('invcfg') || '{}') };
    } catch {
      return { ...DEF_CONFIG };
    }
  });
  const [showConfigPanel, setShowConfigPanel] = useState<boolean>(true);

  // State for dragging signature/logo position near signature
  const [isDraggingSignLogo, setIsDraggingSignLogo] = useState(false);
  const [signLogoDragStart, setSignLogoDragStart] = useState<{ x: number; y: number; initialX: number; initialY: number } | null>(null);

  const handleSignLogoMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingSignLogo(true);
    setSignLogoDragStart({
      x: e.clientX,
      y: e.clientY,
      initialX: Number(config.signLogoOffsetX ?? 0),
      initialY: Number(config.signLogoOffsetY ?? 0),
    });
  };

  useEffect(() => {
    if (!isDraggingSignLogo || !signLogoDragStart) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - signLogoDragStart.x;
      const deltaY = e.clientY - signLogoDragStart.y;
      const newX = Math.max(-200, Math.min(200, Math.round(signLogoDragStart.initialX + deltaX)));
      const newY = Math.max(-100, Math.min(100, Math.round(signLogoDragStart.initialY + deltaY)));
      updateConfig('signLogoOffsetX', newX);
      updateConfig('signLogoOffsetY', newY);
    };

    const handleMouseUp = () => {
      setIsDraggingSignLogo(false);
      setSignLogoDragStart(null);
      message.success('Signature logo position saved!');
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingSignLogo, signLogoDragStart]);
  const applyThemeToERP = (acColor: string, hdColor: string) => {
    localStorage.setItem('universal_erp_custom_theme_color', acColor);
    localStorage.setItem('universal_erp_selected_template_id', 'classic-purple');
    window.dispatchEvent(new Event('invoiceTemplateChanged'));
  };

  const updateConfig = (key: string, value: any) => {
    setConfig((prev: any) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem('invcfg', JSON.stringify(next));
      } catch {}
      applyThemeToERP(next.ac, next.hd);
      return next;
    });
  };

  const handleSelectThemePreset = (themeName: string) => {
    const [ac, hd, hdt] = THEMES[themeName];
    setConfig((prev: any) => {
      const next = { ...prev, ac, hd, hdt };
      try {
        localStorage.setItem('invcfg', JSON.stringify(next));
      } catch {}
      applyThemeToERP(ac, hd);
      return next;
    });
    message.success(`${themeName} theme applied to Invoice Templates & POS Billing!`);
  };

  const handleResetConfig = () => {
    setConfig({ ...DEF_CONFIG });
    try {
      localStorage.removeItem('invcfg');
    } catch {}
    applyThemeToERP(DEF_CONFIG.ac, DEF_CONFIG.hd);
    message.info('Invoice template settings reset to default.');
  };

  const handleLogoUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      updateConfig('logo', reader.result as string);
      message.success('Company Logo uploaded successfully!');
    };
    reader.readAsDataURL(file);
    return false;
  };

  const handleSignatureUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      updateConfig('signatureImg', reader.result as string);
      message.success('Signature image uploaded & aligned successfully!');
    };
    reader.readAsDataURL(file);
    return false;
  };

  const handlePrint = () => {
    const paperElem = document.getElementById('template-paper-container');
    if (!paperElem) return;
    const printWin = window.open('', '', 'width=900,height=800');
    if (!printWin) return;
    const isPos = selectedTemplate === 'pos';
    printWin.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Sri Thillai Traders - Invoice</title>
          <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Inter:wght@400;500;600&family=Playfair+Display:wght@600;700&family=Poppins:wght@400;500;600&display=swap" rel="stylesheet">
          <style>
            @page { size: ${isPos ? '80mm auto' : 'A4 portrait'}; margin: ${isPos ? '3mm' : '10mm'}; }
            body { margin: 0; background: #fff; font-family: ${config.fb}, Inter, sans-serif; }
            * { box-sizing: border-box; }
            table { width: 100%; border-collapse: collapse; }
            .sheet { background: #fff; color: ${config.ink}; font: 12px/1.5 Inter, sans-serif; position: relative; }
            .sheet.a4 { width: 100%; min-height: 297mm; padding: 10mm; }
            .sheet.pos { width: 80mm; padding: 4mm; font: 11px/1.4 'Courier New', monospace; }
            .r { text-align: right; } .c { text-align: center; } small { color: #6b6350; }
            .sheet h1 { font: 700 30px '${config.fh}', serif; margin: 0; line-height: 1.1; }
            .hd { display: flex; justify-content: space-between; gap: 20px; padding-bottom: 12px; margin-bottom: 14px; }
            .ttl { font: 600 22px '${config.fh}', serif; text-align: right; }
            .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 14px; }
            .meta div { padding: 10px 12px; border: 1px solid #e7dcc2; border-radius: 6px; }
            .meta b { display: block; margin-bottom: 2px; }
            .items th { padding: 8px 6px; text-align: left; font-weight: 600; font-size: 11px; }
            .items td { padding: 7px 6px; vertical-align: top; border-bottom: 1px solid #e7dcc2; }
            .bot { display: grid; grid-template-columns: 1.2fr 1fr; gap: 20px; margin-top: 14px; }
            .tot td { padding: 4px 6px; }
            .tot .gt td { font: 700 18px '${config.fh}', serif; border-top: 2px solid ${config.ink}; padding-top: 8px; }
            .sm th, .sm td { padding: 4px 6px; border: 1px solid #e7dcc2; font-size: 11px; }
            .sm th { background: #faf5e8; }
            .words { margin-top: 10px; padding: 8px 10px; background: #faf5e8; border-left: 3px solid ${config.ac}; }
            .sign { display: flex; justify-content: space-between; margin-top: 36px; font-size: 11px; }
            .sign div { border-top: 1px solid ${config.ink}; padding-top: 4px; min-width: 150px; text-align: center; }
            .wm { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font: 700 90px '${config.fh}', serif; color: rgba(154,116,22,.09); transform: rotate(-24deg); pointer-events: none; }
            .lux .hd { border-bottom: 2px solid ${config.ac}; } .lux .items th { background: ${config.hd}; color: ${config.hdt}; } .lux h1 { color: ${config.ac}; }
            .classic .hd { border-bottom: 2px solid ${config.ink}; } .classic .items th { background: #eee; color: ${config.ink}; border: 1px solid ${config.ink}; } .classic .items td { border: 1px solid #bbb; } .classic .meta div { border-color: ${config.ink}; border-radius: 0; } .classic h1 { color: ${config.ink}; }
            .modern .hd { border: 0; padding-bottom: 6px; } .modern h1 { color: ${config.ink}; } .modern .ttl { color: ${config.ac}; } .modern .items th { background: none; color: ${config.ac}; border-bottom: 2px solid ${config.ac}; } .modern .items td { border-bottom: 1px solid #eee; } .modern .meta div { border: 0; background: #f7f7f5; } .modern .tot .gt td { color: ${config.ac}; }
            .band .hd { background: ${config.hd}; color: ${config.hdt}; margin: -10mm -10mm 14px; padding: 10mm; } .band h1, .band .ttl { color: ${config.hdt}; } .band .hd small { color: ${config.hdt}; } .band .items th { background: ${config.ac}; color: #fff; } .band .tot .gt td { border-color: ${config.ac}; color: ${config.ac}; }
            .pos hr { border: 0; border-top: 1px dashed #000; margin: 5px 0; } .pos .ln { display: flex; justify-content: space-between; gap: 6px; }
          </style>
        </head>
        <body>
          ${paperElem.innerHTML}
        </body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
      printWin.close();
    }, 500);
  };

  /* Render A4 Skins */
  const renderA4Sheet = (d: any, skin: string) => {
    const pro = d.type === 'Proforma' || selectedTemplate === 'proforma';
    const s = d.seller;
    const c = d.cust;
    const I = d.inter;
    const H = ['#', 'Item', 'HSN', 'Qty', 'MRP', 'Disc.', 'Rate', 'Taxable', 'GST', 'Amount'];
    const on = [1, 1, config.hsn, 1, config.mrp, config.disc, 1, 1, 1, 1];
    const ra = [0, 0, 0, 1, 1, 1, 1, 1, 1, 1];

    const rates = [...new Set(d.L.map((l: any) => l.g))]
      .sort((a: any, b: any) => a - b)
      .map((g: any) => {
        const t = sum(d.L.filter((l: any) => l.g === g).map((l: any) => l.taxable));
        const x = r2(sum(d.L.filter((l: any) => l.g === g).map((l: any) => l.tax)));
        return (
          <tr key={g}>
            <td style={{ padding: '4px 6px', border: '1px solid #e7dcc2' }}>{g}%</td>
            <td style={{ padding: '4px 6px', textAlign: 'right', border: '1px solid #e7dcc2' }}>{R(t)}</td>
            <td style={{ padding: '4px 6px', textAlign: 'right', border: '1px solid #e7dcc2' }}>{I ? '-' : R(x / 2)}</td>
            <td style={{ padding: '4px 6px', textAlign: 'right', border: '1px solid #e7dcc2' }}>{I ? '-' : R(x / 2)}</td>
            <td style={{ padding: '4px 6px', textAlign: 'right', border: '1px solid #e7dcc2' }}>{I ? R(x) : '-'}</td>
            <td style={{ padding: '4px 6px', textAlign: 'right', border: '1px solid #e7dcc2' }}>{R(x)}</td>
          </tr>
        );
      });

    const isBand = skin === 'band';
    const isClassic = skin === 'classic';
    const isModern = skin === 'modern';
    const isLux = skin === 'lux' || skin === 'proforma';

    return (
      <div
        className={`sheet a4 ${skin}`}
        style={{
          width: '210mm',
          minHeight: '297mm',
          padding: '14mm',
          background: '#fff',
          color: config.ink,
          margin: '14px auto',
          boxShadow: '0 8px 40px rgba(0,0,0,.35)',
          font: `12px/1.5 ${config.fb}, Inter, sans-serif`,
          position: 'relative',
          boxSizing: 'border-box',
        }}
      >
        {pro && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              font: `700 90px '${config.fh}', serif`,
              color: 'rgba(124,58,237,.08)',
              transform: 'rotate(-24deg)',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          >
            PROFORMA
          </div>
        )}

        {/* Header */}
        <div
          style={{
            display: 'flex',
            flexDirection: config.logoAlign === 'center' ? 'column' : 'row',
            alignItems: config.logoAlign === 'center' ? 'center' : 'flex-start',
            justifyContent: 'space-between',
            gap: 20,
            paddingBottom: isBand ? 0 : 12,
            marginBottom: 14,
            borderBottom: isBand ? 'none' : isClassic ? `2px solid ${config.ink}` : isLux ? `2px solid ${config.ac}` : 'none',
            background: isBand ? config.hd : 'transparent',
            color: isBand ? config.hdt : 'inherit',
            margin: isBand ? '-14mm -14mm 14px' : '0 0 14px',
            padding: isBand ? '12mm 14mm' : '0 0 12px',
          }}
        >
          {/* Logo on Left or Center */}
          {config.logo && config.logoAlign !== 'right' && (
            <div style={{ marginBottom: 8, textAlign: config.logoAlign === 'center' ? 'center' : 'left' }}>
              <img
                src={config.logo}
                alt="Logo"
                style={{
                  height: Number(config.logoSize || 55),
                  maxWidth: 240,
                  display: 'inline-block',
                  objectFit: 'contain',
                }}
              />
            </div>
          )}

          <div style={{ textAlign: config.logoAlign === 'center' ? 'center' : 'left', flex: 1 }}>
            <h1
              style={{
                font: `700 30px '${config.fh}', serif`,
                margin: 0,
                lineHeight: 1.1,
                color: isBand ? config.hdt : isLux ? config.ac : config.ink,
              }}
            >
              {config.name || s.n}
            </h1>
            {config.tag && <div style={{ fontSize: 13, fontWeight: 500, marginTop: 2 }}>{config.tag}</div>}
            <div style={{ marginTop: 6, fontSize: 11, lineHeight: 1.45, color: isBand ? config.hdt : '#475569' }}>
              {s.a}
              <br />
              GSTIN {s.gst} · {s.ph}
            </div>
          </div>

          <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            {/* Logo on Right */}
            {config.logo && config.logoAlign === 'right' && (
              <div style={{ marginBottom: 8 }}>
                <img
                  src={config.logo}
                  alt="Logo"
                  style={{
                    height: Number(config.logoSize || 55),
                    maxWidth: 240,
                    display: 'block',
                    objectFit: 'contain',
                  }}
                />
              </div>
            )}
            <div
              style={{
                font: `600 22px '${config.fh}', serif`,
                color: isBand ? config.hdt : isModern ? config.ac : config.ink,
                marginBottom: 6,
              }}
            >
              {pro ? 'Proforma Invoice' : 'Tax Invoice'}
            </div>
            <div style={{ fontSize: 11, lineHeight: 1.45, color: isBand ? config.hdt : '#475569' }}>
              No. <b style={{ color: isBand ? config.hdt : '#0F172A' }}>{d.no}</b>
              <br />
              Date {d.date}
              {d.ref && <><br />Ref {d.ref}</>}
              <br />
              Sales rep {d.rep}
            </div>
          </div>
        </div>

        {/* Billed To & Supply Details */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 14 }}>
          <div
            style={{
              padding: '10px 12px',
              border: isModern ? 'none' : isClassic ? `1px solid ${config.ink}` : '1px solid #e7dcc2',
              borderRadius: isClassic ? 0 : 6,
              background: isModern ? '#f7f7f5' : '#ffffff',
            }}
          >
            <b style={{ display: 'block', marginBottom: 3, color: isModern ? config.ac : '#0F172A' }}>Billed to:</b>
            <div style={{ fontWeight: 700, color: '#0F172A' }}>{c.n}</div>
            <div style={{ color: '#475569' }}>{c.a}</div>
            {c.gst && <div style={{ color: '#475569' }}>GSTIN {c.gst}</div>}
            <div style={{ color: '#475569' }}>{c.ph}</div>
          </div>

          <div
            style={{
              padding: '10px 12px',
              border: isModern ? 'none' : isClassic ? `1px solid ${config.ink}` : '1px solid #e7dcc2',
              borderRadius: isClassic ? 0 : 6,
              background: isModern ? '#f7f7f5' : '#ffffff',
            }}
          >
            <b style={{ display: 'block', marginBottom: 3, color: isModern ? config.ac : '#0F172A' }}>Supply details:</b>
            <div>Place of supply: {c.st}</div>
            <div>Type: {d.type}</div>
            <div>Tax: {I ? 'IGST (inter-state)' : 'CGST + SGST (intra-state)'}</div>
          </div>
        </div>

        {/* Line Items Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14 }}>
          <thead>
            <tr
              style={{
                background: isBand ? config.ac : isLux ? config.hd : isClassic ? '#eee' : 'none',
                color: isBand ? '#fff' : isLux ? config.hdt : isClassic ? config.ink : config.ac,
                borderBottom: isModern ? `2px solid ${config.ac}` : 'none',
                textAlign: 'left',
              }}
            >
              {H.map((x, i) =>
                on[i] ? (
                  <th
                    key={x}
                    style={{
                      padding: '8px 6px',
                      fontWeight: 700,
                      fontSize: 11,
                      textAlign: ra[i] ? 'right' : 'left',
                      border: isClassic ? `1px solid ${config.ink}` : 'none',
                    }}
                  >
                    {x}
                  </th>
                ) : null
              )}
            </tr>
          </thead>
          <tbody>
            {d.L.map((l: any, i: number) => {
              const v = [
                i + 1,
                <div><b>{l.n}</b><br /><small style={{ color: '#64748B' }}>{l.b}</small></div>,
                l.hsn,
                l.q,
                R(l.mrp),
                l.eff + '%',
                R(l.unit),
                R(l.taxable),
                l.g + '%',
                R(l.total),
              ];
              return (
                <tr key={i}>
                  {v.map((x, k) =>
                    on[k] ? (
                      <td
                        key={k}
                        style={{
                          padding: '7px 6px',
                          verticalAlign: 'top',
                          borderBottom: isModern ? '1px solid #eee' : isClassic ? '1px solid #bbb' : '1px solid #e7dcc2',
                          borderLeft: isClassic ? '1px solid #bbb' : 'none',
                          borderRight: isClassic ? '1px solid #bbb' : 'none',
                          textAlign: ra[k] ? 'right' : 'left',
                        }}
                      >
                        {x}
                      </td>
                    ) : null
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Bottom Section */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 20, marginTop: 14 }}>
          <div>
            {config.tax === 1 && (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11, marginBottom: 12 }}>
                <thead>
                  <tr style={{ background: '#faf5e8' }}>
                    <th style={{ padding: '4px 6px', border: '1px solid #e7dcc2', textAlign: 'left' }}>GST</th>
                    <th style={{ padding: '4px 6px', border: '1px solid #e7dcc2', textAlign: 'right' }}>Taxable</th>
                    <th style={{ padding: '4px 6px', border: '1px solid #e7dcc2', textAlign: 'right' }}>CGST</th>
                    <th style={{ padding: '4px 6px', border: '1px solid #e7dcc2', textAlign: 'right' }}>SGST</th>
                    <th style={{ padding: '4px 6px', border: '1px solid #e7dcc2', textAlign: 'right' }}>IGST</th>
                    <th style={{ padding: '4px 6px', border: '1px solid #e7dcc2', textAlign: 'right' }}>Total tax</th>
                  </tr>
                </thead>
                <tbody>{rates}</tbody>
              </table>
            )}

            {config.words === 1 && (
              <div
                style={{
                  marginTop: 8,
                  padding: '8px 10px',
                  background: '#faf5e8',
                  borderLeft: `3px solid ${config.ac}`,
                  fontSize: 11,
                }}
              >
                <b>Amount in words:</b>
                <br />
                <span style={{ fontStyle: 'italic', fontWeight: 600 }}>{words(d.grand)}</span>
              </div>
            )}

            <div style={{ marginTop: 10, fontSize: 11, color: '#64748B', lineHeight: 1.45 }}>
              {pro ? (
                'This is a proforma invoice and not a demand for tax. Stock is not reduced until the tax invoice is issued.'
              ) : (
                <>
                  Paid via <b>{d.mode || 'credit terms'}</b>
                  {config.bank === 1 && (
                    <>
                      . UPI: <b>{s.upi}</b>
                      <br />
                      {s.bank}
                    </>
                  )}
                </>
              )}
            </div>
          </div>

          <div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5 }}>
              <tbody>
                {config.disc === 1 && (
                  <>
                    <tr>
                      <td style={{ padding: '4px 6px', color: '#64748B' }}>MRP value:</td>
                      <td style={{ padding: '4px 6px', textAlign: 'right' }}>{R(d.mrpv)}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '4px 6px', color: '#16A34A' }}>Discount:</td>
                      <td style={{ padding: '4px 6px', textAlign: 'right', color: '#16A34A', fontWeight: 700 }}>
                        - {R(d.saved)}
                      </td>
                    </tr>
                  </>
                )}
                <tr>
                  <td style={{ padding: '4px 6px', color: '#64748B' }}>Taxable amount:</td>
                  <td style={{ padding: '4px 6px', textAlign: 'right', fontWeight: 600 }}>{R(d.sub)}</td>
                </tr>
                {I ? (
                  <tr>
                    <td style={{ padding: '4px 6px', color: '#64748B' }}>IGST:</td>
                    <td style={{ padding: '4px 6px', textAlign: 'right' }}>{R(d.tax)}</td>
                  </tr>
                ) : (
                  <>
                    <tr>
                      <td style={{ padding: '4px 6px', color: '#64748B' }}>CGST:</td>
                      <td style={{ padding: '4px 6px', textAlign: 'right' }}>{R(d.cgst)}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '4px 6px', color: '#64748B' }}>SGST:</td>
                      <td style={{ padding: '4px 6px', textAlign: 'right' }}>{R(d.sgst)}</td>
                    </tr>
                  </>
                )}
                <tr>
                  <td style={{ padding: '4px 6px', color: '#64748B' }}>Round off:</td>
                  <td style={{ padding: '4px 6px', textAlign: 'right' }}>{R(d.ro)}</td>
                </tr>
                <tr style={{ borderTop: `2px solid ${isBand ? config.ac : config.ink}` }}>
                  <td
                    style={{
                      paddingTop: 8,
                      font: `700 18px '${config.fh}', serif`,
                      color: isModern || isBand ? config.ac : config.ink,
                    }}
                  >
                    Grand total:
                  </td>
                  <td
                    style={{
                      paddingTop: 8,
                      textAlign: 'right',
                      font: `700 18px '${config.fh}', serif`,
                      color: isModern || isBand ? config.ac : config.ink,
                    }}
                  >
                    {R(d.grand)}
                  </td>
                </tr>
                {!pro && (
                  <tr>
                    <td style={{ padding: '4px 6px', fontWeight: 600, color: d.paid ? '#15803D' : '#DC2626' }}>
                      {d.paid ? 'Paid' : 'Balance due'}:
                    </td>
                    <td style={{ padding: '4px 6px', textAlign: 'right', fontWeight: 700 }}>{R(d.grand)}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Signature & Notes */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 36, fontSize: 11 }}>
          <div style={{ maxWidth: '55%', color: '#64748B', lineHeight: 1.5 }}>
            {config.note && <div>{config.note}</div>}
            <div style={{ marginTop: 4, fontSize: 10, color: '#94A3B8' }}>
              Terms & Conditions: Subject to jurisdiction. E. & O.E.
            </div>
          </div>

          {config.sign === 1 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                position: 'relative',
              }}
            >
              {/* Draggable Logo next to Signature (Left side) */}
              {config.logo && (config.showLogoAtSign ?? 1) === 1 && (config.signLogoSide || 'left') === 'left' && (
                <div
                  onMouseDown={handleSignLogoMouseDown}
                  title="Drag and position logo near signature"
                  style={{
                    cursor: isDraggingSignLogo ? 'grabbing' : 'grab',
                    transform: `translate(${config.signLogoOffsetX || 0}px, ${config.signLogoOffsetY || 0}px)`,
                    userSelect: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    border: '1.5px dashed rgba(59, 130, 246, 0.4)',
                    padding: 3,
                    borderRadius: 6,
                    background: 'rgba(239, 246, 255, 0.5)',
                    transition: isDraggingSignLogo ? 'none' : 'box-shadow 0.2s',
                  }}
                >
                  <img
                    src={config.logo}
                    alt="Logo Sign"
                    style={{
                      height: Number(config.signLogoSize || 42),
                      maxWidth: 100,
                      objectFit: 'contain',
                      pointerEvents: 'none',
                    }}
                  />
                  <span style={{ fontSize: 9, color: '#3B82F6', fontWeight: 600, marginTop: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Move size={9} /> Drag Logo
                  </span>
                </div>
              )}

              {/* Signature Main Block */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  minWidth: 180,
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>
                  {config.signCompany || `For ${config.name || s.n}`}
                </div>

                {/* Uploaded / Digital Signature Image */}
                <div
                  style={{
                    height: 48,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 4,
                  }}
                >
                  {config.signatureImg ? (
                    <img
                      src={config.signatureImg}
                      alt="Signature"
                      style={{ maxHeight: 44, maxWidth: 170, objectFit: 'contain' }}
                    />
                  ) : (
                    <div
                      style={{
                        fontFamily: "'Brush Script MT', 'Dancing Script', cursive",
                        fontSize: 22,
                        color: config.ac || '#2563EB',
                        letterSpacing: 1,
                        transform: 'rotate(-4deg)',
                      }}
                    >
                      Authorized Sign
                    </div>
                  )}
                </div>

                <div
                  style={{
                    borderTop: `1px solid ${config.ink}`,
                    paddingTop: 4,
                    width: '100%',
                    fontWeight: 600,
                    fontSize: 11,
                    color: '#334155',
                  }}
                >
                  {config.signTitle || 'Authorised Signatory'}
                </div>
              </div>

              {/* Draggable Logo next to Signature (Right side) */}
              {config.logo && (config.showLogoAtSign ?? 1) === 1 && config.signLogoSide === 'right' && (
                <div
                  onMouseDown={handleSignLogoMouseDown}
                  title="Drag and position logo near signature"
                  style={{
                    cursor: isDraggingSignLogo ? 'grabbing' : 'grab',
                    transform: `translate(${config.signLogoOffsetX || 0}px, ${config.signLogoOffsetY || 0}px)`,
                    userSelect: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    border: '1.5px dashed rgba(59, 130, 246, 0.4)',
                    padding: 3,
                    borderRadius: 6,
                    background: 'rgba(239, 246, 255, 0.5)',
                    transition: isDraggingSignLogo ? 'none' : 'box-shadow 0.2s',
                  }}
                >
                  <img
                    src={config.logo}
                    alt="Logo Sign"
                    style={{
                      height: Number(config.signLogoSize || 42),
                      maxWidth: 100,
                      objectFit: 'contain',
                      pointerEvents: 'none',
                    }}
                  />
                  <span style={{ fontSize: 9, color: '#3B82F6', fontWeight: 600, marginTop: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Move size={9} /> Drag Logo
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  /* Render 80mm POS Thermal Receipt */
  const renderPosReceipt = (d: any) => {
    const s = d.seller;
    const I = d.inter;
    return (
      <div
        className="sheet pos"
        style={{
          width: '80mm',
          padding: '4mm',
          background: '#fff',
          color: '#000',
          margin: '14px auto',
          boxShadow: '0 8px 40px rgba(0,0,0,.35)',
          font: "11px/1.4 'Courier New', monospace",
          boxSizing: 'border-box',
        }}
      >
        {config.logo && (
          <div style={{ textAlign: 'center', marginBottom: 4 }}>
            <img src={config.logo} alt="Logo" style={{ height: 36, objectFit: 'contain' }} />
          </div>
        )}
        <div style={{ textAlign: 'center' }}>
          <b style={{ fontSize: 14 }}>{config.name || s.n}</b>
          {config.tag && <><br />{config.tag}</>}
          <br />
          {s.a}
          <br />
          GSTIN {s.gst}
          <br />
          {s.ph}
        </div>
        <hr style={{ border: 0, borderTop: '1px dashed #000', margin: '5px 0' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Bill {d.no}</span>
          <span>{d.date}</span>
        </div>
        <div>Customer: {d.cust.n}</div>
        <div>Cashier: {d.rep}</div>
        <hr style={{ border: 0, borderTop: '1px dashed #000', margin: '5px 0' }} />
        {d.L.map((l: any, i: number) => (
          <div key={i} style={{ marginBottom: 4 }}>
            <div>{l.n}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{l.q} x {R(l.unit)} ({l.g}%)</span>
              <span>{R(l.total)}</span>
            </div>
          </div>
        ))}
        <hr style={{ border: 0, borderTop: '1px dashed #000', margin: '5px 0' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Items / Qty:</span>
          <span>{d.L.length} / {d.qty}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Taxable:</span>
          <span>{R(d.sub)}</span>
        </div>
        {I ? (
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>IGST:</span>
            <span>{R(d.tax)}</span>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>CGST:</span>
              <span>{R(d.cgst)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>SGST:</span>
              <span>{R(d.sgst)}</span>
            </div>
          </>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Round off:</span>
          <span>{R(d.ro)}</span>
        </div>
        <hr style={{ border: 0, borderTop: '1px dashed #000', margin: '5px 0' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
          <b>TOTAL:</b>
          <b>{R(d.grand)}</b>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Paid by:</span>
          <span>{d.mode || 'Credit'}</span>
        </div>
        {config.disc === 1 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#16A34A', fontWeight: 700 }}>
            <span>You saved:</span>
            <span>{R(d.saved)}</span>
          </div>
        )}
        <hr style={{ border: 0, borderTop: '1px dashed #000', margin: '5px 0' }} />
        <div style={{ textAlign: 'center', fontSize: 10 }}>
          {config.note}
          <br />
          Returns within 7 days with this bill
        </div>
      </div>
    );
  };

  const activeInvoiceData = SAMPLES[sampleIndex];

  return (
    <div style={{ background: '#2A2823', minHeight: '100vh', color: '#F2EBD8', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Top Controller Bar */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          background: '#0D0C0A',
          borderBottom: '1px solid #7C3AED',
          padding: '12px 18px',
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <b style={{ fontSize: 15, color: '#FAF5FF', display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={18} color="#C4B5FD" />
            Billing Templates
          </b>

          {/* Template Format Selector */}
          <select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            style={{
              background: '#171510',
              color: '#F2EBD8',
              border: '1px solid #7C3AED',
              borderRadius: 999,
              padding: '7px 14px',
              font: 'inherit',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="lux">1. Luxury A4 Tax Invoice</option>
            <option value="classic">2. Classic GST Invoice</option>
            <option value="modern">3. Modern Minimal</option>
            <option value="band">4. Corporate Colour Band</option>
            <option value="proforma">5. Proforma Invoice</option>
            <option value="pos">6. POS Receipt (80 mm)</option>
          </select>

          {/* Sample Data Selector */}
          <select
            value={sampleIndex}
            onChange={(e) => setSampleIndex(Number(e.target.value))}
            style={{
              background: '#171510',
              color: '#F2EBD8',
              border: '1px solid #7C3AED',
              borderRadius: 999,
              padding: '7px 14px',
              font: 'inherit',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value={0}>Sample: Retail (CGST + SGST)</option>
            <option value={1}>Sample: Wholesale (IGST Inter-State)</option>
          </select>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => setShowConfigPanel(!showConfigPanel)}
            style={{
              background: showConfigPanel ? '#7C3AED' : '#171510',
              color: '#FAF5FF',
              border: '1px solid #7C3AED',
              borderRadius: 999,
              padding: '7px 14px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Sliders size={14} />
            {showConfigPanel ? 'Hide Controls' : 'Customize Template'}
          </button>

          <button
            onClick={handlePrint}
            style={{
              background: 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)',
              color: '#FFFFFF',
              border: '1px solid #A78BFA',
              borderRadius: 999,
              padding: '7px 18px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 10px rgba(124, 58, 237, 0.4)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Printer size={15} />
            Print or Save as PDF
          </button>

          <button
            onClick={handleResetConfig}
            style={{
              background: '#171510',
              color: '#F2EBD8',
              border: '1px solid #525252',
              borderRadius: 999,
              padding: '7px 14px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <RotateCcw size={13} />
            Reset
          </button>
        </div>
      </div>

      {/* Customizable Configuration Panel */}
      {showConfigPanel && (
        <div
          style={{
            background: '#171510',
            color: '#F2EBD8',
            padding: '14px 20px',
            borderBottom: '1px solid #2D2920',
          }}
        >
          {/* Row 1: Quick Colour Presets */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#C4B5FD', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Palette size={15} /> Theme Presets:
            </span>
            {Object.keys(THEMES).map((name) => (
              <button
                key={name}
                onClick={() => handleSelectThemePreset(name)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: THEMES[name][0],
                  border: config.ac === THEMES[name][0] ? '2.5px solid #FFFFFF' : '2px solid #525252',
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
                  transition: 'transform 0.15s ease',
                }}
                title={name}
              />
            ))}
          </div>

          {/* Row 2: Detailed Colors & Typography */}
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 12 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#A0957B' }}>
              Accent Colour
              <input
                type="color"
                value={config.ac}
                onChange={(e) => updateConfig('ac', e.target.value)}
                style={{ width: 48, height: 32, border: 0, background: 'none', cursor: 'pointer' }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#A0957B' }}>
              Header Background
              <input
                type="color"
                value={config.hd}
                onChange={(e) => updateConfig('hd', e.target.value)}
                style={{ width: 48, height: 32, border: 0, background: 'none', cursor: 'pointer' }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#A0957B' }}>
              Header Text
              <input
                type="color"
                value={config.hdt}
                onChange={(e) => updateConfig('hdt', e.target.value)}
                style={{ width: 48, height: 32, border: 0, background: 'none', cursor: 'pointer' }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#A0957B' }}>
              Text Colour
              <input
                type="color"
                value={config.ink}
                onChange={(e) => updateConfig('ink', e.target.value)}
                style={{ width: 48, height: 32, border: 0, background: 'none', cursor: 'pointer' }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#A0957B' }}>
              Heading Font
              <select
                value={config.fh}
                onChange={(e) => updateConfig('fh', e.target.value)}
                style={{
                  background: '#0D0C0A',
                  color: '#F2EBD8',
                  border: '1px solid #2D2920',
                  borderRadius: 8,
                  padding: '6px 10px',
                }}
              >
                {['Cormorant Garamond', 'Playfair Display', 'Poppins', 'Georgia', 'Inter'].map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#A0957B' }}>
              Body Font
              <select
                value={config.fb}
                onChange={(e) => updateConfig('fb', e.target.value)}
                style={{
                  background: '#0D0C0A',
                  color: '#F2EBD8',
                  border: '1px solid #2D2920',
                  borderRadius: 8,
                  padding: '6px 10px',
                }}
              >
                {['Inter', 'Poppins', 'Georgia', 'Arial'].map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </label>
          </div>

          {/* Row 3: Business Information & Logo */}
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 12 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#A0957B', flex: 1 }}>
              Business Name
              <input
                type="text"
                value={config.name}
                onChange={(e) => updateConfig('name', e.target.value)}
                style={{
                  background: '#0D0C0A',
                  color: '#F2EBD8',
                  border: '1px solid #2D2920',
                  borderRadius: 8,
                  padding: '6px 10px',
                }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#A0957B', flex: 1 }}>
              Tagline
              <input
                type="text"
                value={config.tag}
                onChange={(e) => updateConfig('tag', e.target.value)}
                style={{
                  background: '#0D0C0A',
                  color: '#F2EBD8',
                  border: '1px solid #2D2920',
                  borderRadius: 8,
                  padding: '6px 10px',
                }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#A0957B', flex: 1.5 }}>
              Footer Note
              <input
                type="text"
                value={config.note}
                onChange={(e) => updateConfig('note', e.target.value)}
                style={{
                  background: '#0D0C0A',
                  color: '#F2EBD8',
                  border: '1px solid #2D2920',
                  borderRadius: 8,
                  padding: '6px 10px',
                }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#A0957B' }}>
              Upload Logo
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleLogoUpload(f);
                }}
                style={{ fontSize: 12, color: '#F2EBD8' }}
              />
            </label>

            {/* Section 1: Logo Alignment & Controls */}
            {config.logo && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  background: 'rgba(255,255,255,0.06)',
                  padding: '6px 12px',
                  borderRadius: 8,
                  border: '1px solid rgba(255,255,255,0.12)',
                }}
              >
                <span style={{ fontSize: 11, color: '#C4B5FD', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <ImageIcon size={13} /> Logo Align:
                </span>
                {(['left', 'center', 'right'] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => {
                      updateConfig('logoAlign', pos);
                      message.success(`Logo aligned to ${pos.toUpperCase()}`);
                    }}
                    style={{
                      background: (config.logoAlign || 'left') === pos ? '#2563EB' : '#1F2937',
                      color: '#F9FAFB',
                      border: (config.logoAlign || 'left') === pos ? '1px solid #3B82F6' : '1px solid #374151',
                      borderRadius: 4,
                      fontSize: 11,
                      padding: '2px 8px',
                      cursor: 'pointer',
                      fontWeight: (config.logoAlign || 'left') === pos ? 700 : 500,
                      textTransform: 'capitalize',
                    }}
                  >
                    {pos}
                  </button>
                ))}
                <span style={{ color: '#6B7280', fontSize: 11 }}>|</span>
                <span style={{ fontSize: 11, color: '#C4B5FD' }}>Size:</span>
                <button
                  type="button"
                  onClick={() => {
                    const current = Number(config.logoSize || 55);
                    const newSize = Math.max(30, current - 10);
                    updateConfig('logoSize', newSize);
                  }}
                  style={{
                    background: '#1F2937',
                    color: '#F9FAFB',
                    border: '1px solid #374151',
                    borderRadius: 4,
                    fontSize: 11,
                    padding: '2px 6px',
                    cursor: 'pointer',
                  }}
                  title="Smaller"
                >
                  -
                </button>
                <span style={{ fontSize: 11, color: '#F9FAFB', fontWeight: 700 }}>{config.logoSize || 55}px</span>
                <button
                  type="button"
                  onClick={() => {
                    const current = Number(config.logoSize || 55);
                    const newSize = Math.min(120, current + 10);
                    updateConfig('logoSize', newSize);
                  }}
                  style={{
                    background: '#1F2937',
                    color: '#F9FAFB',
                    border: '1px solid #374151',
                    borderRadius: 4,
                    fontSize: 11,
                    padding: '2px 6px',
                    cursor: 'pointer',
                  }}
                  title="Larger"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateConfig('logo', '');
                    message.info('Logo removed.');
                  }}
                  style={{
                    background: '#7F1D1D',
                    color: '#FECACA',
                    border: '1px solid #991B1B',
                    borderRadius: 4,
                    fontSize: 10,
                    padding: '2px 6px',
                    cursor: 'pointer',
                    marginLeft: 6,
                  }}
                >
                  Remove
                </button>
              </div>
            )}

            {/* Section 2: Signature Management Card */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 12,
                background: 'rgba(255,255,255,0.05)',
                padding: '8px 14px',
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.12)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span style={{ fontSize: 11, color: '#C4B5FD', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                  ✍️ Authorised Signature
                </span>
                <input
                  type="file"
                  id="signature-file-upload"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleSignatureUpload(f);
                  }}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  onClick={() => document.getElementById('signature-file-upload')?.click()}
                  style={{
                    background: '#2563EB',
                    color: '#FFFFFF',
                    border: '1px solid #3B82F6',
                    borderRadius: 6,
                    padding: '5px 12px',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <UploadIcon size={13} />
                  {config.signatureImg ? 'Change Signature Image' : 'Upload Signature'}
                </button>
              </div>

              {config.signatureImg && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    background: '#0F172A',
                    padding: '4px 8px',
                    borderRadius: 6,
                    border: '1px solid #334155',
                  }}
                >
                  <img
                    src={config.signatureImg}
                    alt="Signature Preview"
                    style={{ maxHeight: 26, maxWidth: 80, objectFit: 'contain', background: '#FFFFFF', borderRadius: 3, padding: '2px' }}
                  />
                  <span style={{ fontSize: 11, color: '#34D399', fontWeight: 600 }}>Active</span>
                  <button
                    type="button"
                    onClick={() => {
                      updateConfig('signatureImg', '');
                      message.info('Signature removed.');
                    }}
                    style={{
                      background: '#7F1D1D',
                      color: '#FECACA',
                      border: '1px solid #991B1B',
                      borderRadius: 4,
                      fontSize: 10,
                      padding: '2px 6px',
                      cursor: 'pointer',
                    }}
                    title="Remove Signature"
                  >
                    Remove
                  </button>
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 11, color: '#94A3B8' }}>
                  Signatory Title
                  <input
                    type="text"
                    value={config.signTitle || ''}
                    placeholder="Authorised Signatory"
                    onChange={(e) => updateConfig('signTitle', e.target.value)}
                    style={{
                      background: '#0D0C0A',
                      color: '#F2EBD8',
                      border: '1px solid #2D2920',
                      borderRadius: 6,
                      padding: '4px 8px',
                      fontSize: 11,
                      width: 140,
                    }}
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 11, color: '#94A3B8' }}>
                  Signatory Entity
                  <input
                    type="text"
                    value={config.signCompany || ''}
                    placeholder="For Sri Thillai Traders"
                    onChange={(e) => updateConfig('signCompany', e.target.value)}
                    style={{
                      background: '#0D0C0A',
                      color: '#F2EBD8',
                      border: '1px solid #2D2920',
                      borderRadius: 6,
                      padding: '4px 8px',
                      fontSize: 11,
                      width: 160,
                    }}
                  />
                </label>

                {config.logo && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      background: '#1E293B',
                      padding: '4px 8px',
                      borderRadius: 6,
                      border: '1px solid #334155',
                      marginLeft: 4,
                    }}
                  >
                    <span style={{ fontSize: 11, color: '#93C5FD', fontWeight: 600 }}>Logo next to sign:</span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = (config.signLogoSide || 'left') === 'left' ? 'right' : 'left';
                        updateConfig('signLogoSide', next);
                      }}
                      style={{
                        background: '#3B82F6',
                        color: '#FFFFFF',
                        border: 0,
                        borderRadius: 4,
                        fontSize: 10,
                        padding: '2px 6px',
                        cursor: 'pointer',
                        fontWeight: 600,
                      }}
                      title="Toggle Side"
                    >
                      {(config.signLogoSide || 'left').toUpperCase()}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateConfig('signLogoOffsetX', 0);
                        updateConfig('signLogoOffsetY', 0);
                        message.info('Signature logo position reset');
                      }}
                      style={{
                        background: '#334155',
                        color: '#E2E8F0',
                        border: 0,
                        borderRadius: 4,
                        fontSize: 10,
                        padding: '2px 6px',
                        cursor: 'pointer',
                      }}
                      title="Reset Drag Position"
                    >
                      Reset Pos
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Row 4: Visibility Checkboxes */}
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#C4B5FD' }}>Show Sections:</span>
            {[
              { k: 'hsn', l: 'HSN' },
              { k: 'mrp', l: 'MRP' },
              { k: 'disc', l: 'Discount' },
              { k: 'tax', l: 'GST Summary' },
              { k: 'words', l: 'Amount in Words' },
              { k: 'bank', l: 'Bank & UPI' },
              { k: 'sign', l: 'Signature' },
            ].map(({ k, l }) => (
              <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={config[k] === 1}
                  onChange={(e) => updateConfig(k, e.target.checked ? 1 : 0)}
                />
                {l}
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Sheet Preview Container */}
      <div style={{ overflowX: 'auto', padding: '20px 10px', display: 'flex', justifyContent: 'center' }}>
        <div id="template-paper-container">
          {selectedTemplate === 'pos'
            ? renderPosReceipt(activeInvoiceData)
            : renderA4Sheet(activeInvoiceData, selectedTemplate)}
        </div>
      </div>
    </div>
  );
};

export default InvoiceTemplatesPage;