import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const formatCOP = (amount) => {
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(safeAmount);
};

const getLocalDateISO = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatTypeLabel = (type) => {
  switch (type) {
    case 'CORTE':
      return 'Corte';
    case 'TRENZA_PEINADO':
      return 'Peinado / Trenzas';
    case 'VITRINA':
      return 'Vitrina';
    case 'GASTO_LOCAL':
      return 'Gasto Operativo';
    default:
      return type ? String(type).replace(/_/g, ' ') : 'General';
  }
};

/**
 * Genera y descarga el reporte PDF de cierre de caja diario de DavesApp.
 * @param {Object} params
 * @param {Array} params.transactions - Transacciones correspondientes a la jornada actual.
 * @param {Date} [params.reportDate] - Fecha de la jornada (por defecto hoy).
 * @param {number|null} [params.baseInicial] - Base inicial de caja si existe.
 * @param {string} [params.responsable] - Nombre del responsable en turno.
 */
export function generarCierreCajaPDF({
  transactions = [],
  reportDate = new Date(),
  baseInicial = null,
  responsable = '',
} = {}) {
  const safeTransactions = Array.isArray(transactions) ? transactions : [];
  const now = new Date();
  const dateObj = reportDate instanceof Date && !Number.isNaN(reportDate.getTime()) ? reportDate : now;

  // Separación de movimientos
  const ingresosList = safeTransactions.filter((tx) => tx?.type !== 'GASTO_LOCAL');
  const gastosList = safeTransactions.filter((tx) => tx?.type === 'GASTO_LOCAL');

  // Totales financieros
  const ingresosServicios = ingresosList
    .filter((tx) => tx?.type === 'CORTE' || tx?.type === 'TRENZA_PEINADO')
    .reduce((acc, tx) => acc + (Number(tx?.amount) || 0), 0);

  const ingresosVitrina = ingresosList
    .filter((tx) => tx?.type === 'VITRINA')
    .reduce((acc, tx) => acc + (Number(tx?.amount) || 0), 0);

  const otrosIngresos = ingresosList
    .filter((tx) => tx?.type !== 'CORTE' && tx?.type !== 'TRENZA_PEINADO' && tx?.type !== 'VITRINA')
    .reduce((acc, tx) => acc + (Number(tx?.amount) || 0), 0);

  const totalIngresos = ingresosServicios + ingresosVitrina + otrosIngresos;
  const totalGastos = gastosList.reduce((acc, tx) => acc + (Number(tx?.amount) || 0), 0);
  const baseValue = baseInicial !== null && baseInicial !== undefined ? Number(baseInicial) || 0 : 0;
  const balanceNeto = baseValue + totalIngresos - totalGastos;

  // Configuración del documento (A4, fondo blanco para impresión/archivo)
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2;

  // Paleta limpia sobre fondo blanco
  const colors = {
    dark: [24, 24, 27],        // Zinc 900
    muted: [82, 82, 91],       // Zinc 600
    lightText: [113, 113, 122],// Zinc 500
    accent: [226, 149, 71],    // #E29547
    accentDark: [180, 105, 35],
    softBg: [248, 246, 243],
    border: [228, 228, 231],   // Zinc 200
    emerald: [5, 122, 85],
    rose: [190, 18, 60],
  };

  // Barra superior de acento
  doc.setFillColor(...colors.accent);
  doc.rect(0, 0, pageWidth, 4, 'F');

  // a) ENCABEZADO
  let cursorY = 16;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(...colors.dark);
  doc.text('SALÓN DE BELLEZA DAVES — Cierre de Caja Diario', marginX, cursorY);

  cursorY += 6;
  const fechaJornada = dateObj.toLocaleDateString('es-CO', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const horaEmision = now.toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...colors.muted);
  doc.text(`Fecha de la jornada: ${fechaJornada.charAt(0).toUpperCase() + fechaJornada.slice(1)}`, marginX, cursorY);

  cursorY += 5;
  const metaLine = responsable
    ? `Hora exacta de emisión: ${horaEmision}   |   Responsable: ${responsable}`
    : `Hora exacta de emisión: ${horaEmision}`;
  doc.text(metaLine, marginX, cursorY);

  cursorY += 4;
  doc.setDrawColor(...colors.border);
  doc.setLineWidth(0.4);
  doc.line(marginX, cursorY, pageWidth - marginX, cursorY);

  // b) RESUMEN FINANCIERO DEL DÍA
  cursorY += 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...colors.dark);
  doc.text('Resumen Financiero del Día', marginX, cursorY);

  cursorY += 4;
  const summaryRows = [];
  if (baseInicial !== null && baseInicial !== undefined) {
    summaryRows.push(['Base Inicial de Caja', formatCOP(baseValue)]);
  }
  summaryRows.push(
    ['Ingresos por Servicios / Cortes', formatCOP(ingresosServicios)],
    ['Ingresos por Vitrina', formatCOP(ingresosVitrina)]
  );
  if (otrosIngresos > 0) {
    summaryRows.push(['Otros Ingresos', formatCOP(otrosIngresos)]);
  }
  summaryRows.push(
    ['Total Ingresos', formatCOP(totalIngresos)],
    ['Total Gastos Operativos', `- ${formatCOP(totalGastos)}`]
  );

  autoTable(doc, {
    startY: cursorY,
    margin: { left: marginX, right: marginX },
    head: [['Concepto', 'Valor (COP)']],
    body: summaryRows,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 9.5,
      textColor: colors.dark,
      lineColor: colors.border,
      lineWidth: 0.25,
      cellPadding: 3,
    },
    headStyles: {
      fillColor: colors.dark,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { cellWidth: contentWidth * 0.68 },
      1: { cellWidth: contentWidth * 0.32, halign: 'right', fontStyle: 'bold' },
    },
    didParseCell: (data) => {
      if (data.section === 'body') {
        const label = String(data.row.raw[0] || '');
        if (label === 'Total Ingresos') {
          data.cell.styles.fillColor = colors.softBg;
          data.cell.styles.fontStyle = 'bold';
          if (data.column.index === 1) data.cell.styles.textColor = colors.emerald;
        } else if (label === 'Total Gastos Operativos') {
          data.cell.styles.fillColor = colors.softBg;
          data.cell.styles.fontStyle = 'bold';
          if (data.column.index === 1) data.cell.styles.textColor = colors.rose;
        }
      }
    },
  });

  cursorY = (doc.lastAutoTable?.finalY || cursorY) + 4;

  // Caja resaltada de Balance Neto Final
  doc.setFillColor(...colors.softBg);
  doc.setDrawColor(...colors.accent);
  doc.setLineWidth(0.7);
  doc.roundedRect(marginX, cursorY, contentWidth, 13, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...colors.dark);
  doc.text('BALANCE NETO FINAL EN CAJA', marginX + 4, cursorY + 8.2);

  doc.setFontSize(13);
  doc.setTextColor(...(balanceNeto >= 0 ? colors.accentDark : colors.rose));
  doc.text(formatCOP(balanceNeto), pageWidth - marginX - 4, cursorY + 8.4, { align: 'right' });

  cursorY += 21;

  // c.1) TABLA DE MOVIMIENTOS DEL DÍA (INGRESOS)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...colors.dark);
  doc.text(`Detalle de Ingresos del Día (${ingresosList.length})`, marginX, cursorY);

  cursorY += 4;
  const ingresosBody =
    ingresosList.length > 0
      ? ingresosList.map((tx) => {
          const hora = tx?.createdAt
            ? new Date(tx.createdAt).toLocaleTimeString('es-CO', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              })
            : '--:--';
          return [
            hora,
            tx?.description || 'Servicio / Producto',
            formatTypeLabel(tx?.type),
            tx?.paymentMethod || 'Efectivo',
            formatCOP(tx?.amount || 0),
          ];
        })
      : [['--', 'Sin ingresos registrados en la jornada', '--', '--', formatCOP(0)]];

  autoTable(doc, {
    startY: cursorY,
    margin: { left: marginX, right: marginX },
    head: [['Hora', 'Servicio / Producto', 'Tipo', 'Método de Pago', 'Valor']],
    body: ingresosBody,
    theme: 'striped',
    styles: {
      font: 'helvetica',
      fontSize: 8.8,
      textColor: colors.dark,
      lineColor: colors.border,
      lineWidth: 0.2,
      cellPadding: 2.8,
    },
    headStyles: {
      fillColor: colors.accent,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [250, 250, 250],
    },
    columnStyles: {
      0: { cellWidth: 22 },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 28 },
      3: { cellWidth: 26 },
      4: { cellWidth: 28, halign: 'right', fontStyle: 'bold' },
    },
  });

  cursorY = (doc.lastAutoTable?.finalY || cursorY) + 10;

  // c.2) TABLA DE GASTOS REGISTRADOS
  if (cursorY > pageHeight - 55) {
    doc.addPage();
    cursorY = 18;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...colors.dark);
  doc.text(`Detalle de Gastos Operativos (${gastosList.length})`, marginX, cursorY);

  cursorY += 4;
  const gastosBody =
    gastosList.length > 0
      ? gastosList.map((tx) => {
          const hora = tx?.createdAt
            ? new Date(tx.createdAt).toLocaleTimeString('es-CO', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              })
            : '--:--';
          return [
            hora,
            tx?.category || 'Gasto Operativo',
            tx?.description || 'Salida de caja',
            `- ${formatCOP(tx?.amount || 0)}`,
          ];
        })
      : [['--', '--', 'Sin gastos operativos registrados en la jornada', formatCOP(0)]];

  autoTable(doc, {
    startY: cursorY,
    margin: { left: marginX, right: marginX },
    head: [['Hora', 'Categoría', 'Concepto / Descripción', 'Monto']],
    body: gastosBody,
    theme: 'striped',
    styles: {
      font: 'helvetica',
      fontSize: 8.8,
      textColor: colors.dark,
      lineColor: colors.border,
      lineWidth: 0.2,
      cellPadding: 2.8,
    },
    headStyles: {
      fillColor: [63, 63, 70], // Zinc 700
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [250, 250, 250],
    },
    columnStyles: {
      0: { cellWidth: 22 },
      1: { cellWidth: 34 },
      2: { cellWidth: 'auto' },
      3: { cellWidth: 28, halign: 'right', fontStyle: 'bold', textColor: colors.rose },
    },
  });

  cursorY = (doc.lastAutoTable?.finalY || cursorY) + 18;

  // d) ESPACIO PARA FIRMA DE CONFORMIDAD / CIERRE DE TURNO
  if (cursorY > pageHeight - 42) {
    doc.addPage();
    cursorY = 30;
  }

  doc.setDrawColor(...colors.border);
  doc.setLineWidth(0.3);
  doc.line(marginX, cursorY - 4, pageWidth - marginX, cursorY - 4);

  const sigWidth = (contentWidth - 16) / 2;
  const sigY = cursorY + 16;

  // Firma 1: Responsable de Caja
  doc.setDrawColor(...colors.muted);
  doc.setLineWidth(0.4);
  doc.line(marginX, sigY, marginX + sigWidth, sigY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...colors.dark);
  doc.text('Firma de Conformidad / Cierre de Turno', marginX + sigWidth / 2, sigY + 5, {
    align: 'center',
  });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...colors.lightText);
  doc.text(responsable || 'Administradora / Responsable de Caja', marginX + sigWidth / 2, sigY + 9.5, {
    align: 'center',
  });

  // Firma 2: Verificación / Recibido
  const sig2X = marginX + sigWidth + 16;
  doc.setDrawColor(...colors.muted);
  doc.line(sig2X, sigY, sig2X + sigWidth, sigY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...colors.dark);
  doc.text('Verificación / Recibido Conforme', sig2X + sigWidth / 2, sigY + 5, {
    align: 'center',
  });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...colors.lightText);
  doc.text('Nombre, CC y Fecha', sig2X + sigWidth / 2, sigY + 9.5, {
    align: 'center',
  });

  // Pie de página con numeración
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...colors.lightText);
    doc.text(
      `DavesApp — Reporte de Cierre de Caja Diario   |   Página ${i} de ${totalPages}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }

  const fileName = `Cierre_Caja_DAVES_${getLocalDateISO(dateObj)}.pdf`;
  doc.save(fileName);
  return fileName;
}
