const PDFDocument = require('pdfkit');

function generateLaudoPDF(inspection) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const chunks = [];
      doc.on('data', c => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const GREEN = '#15803d';
      const DARK  = '#111827';
      const GRAY  = '#6b7280';
      const LIGHT = '#f0fdf4';

      // ── Header ──────────────────────────────────────────────────────────────
      doc.rect(0, 0, doc.page.width, 80).fill(GREEN);
      doc.fillColor('white').fontSize(22).font('Helvetica-Bold').text('FlexMetal', 50, 22);
      doc.fontSize(10).font('Helvetica').text('Inspeção de Recebimento de Materiais', 50, 48);

      // Número do laudo (direita)
      doc.fontSize(10).text('LAUDO DE INSPEÇÃO', 350, 22, { width: 200, align: 'right' });
      doc.fontSize(14).font('Helvetica-Bold').text(inspection.numero, 350, 38, { width: 200, align: 'right' });

      doc.moveDown(3);

      // ── Status badge ────────────────────────────────────────────────────────
      const statusColors = { aprovado:'#16a34a', reprovado:'#dc2626', liberado:'#0d9488', em_andamento:'#2563eb', aguardando:'#d97706' };
      const statusLabels = { aprovado:'APROVADO', reprovado:'REPROVADO', liberado:'LIBERADO', em_andamento:'EM ANDAMENTO', aguardando:'AGUARDANDO' };
      const sc = statusColors[inspection.status] || GRAY;
      const sl = statusLabels[inspection.status] || inspection.status.toUpperCase();

      doc.roundedRect(50, 95, 120, 26, 5).fill(sc);
      doc.fillColor('white').fontSize(11).font('Helvetica-Bold').text(sl, 50, 102, { width: 120, align: 'center' });

      // Data de emissão
      doc.fillColor(GRAY).fontSize(9).font('Helvetica')
        .text(`Emitido em: ${new Date().toLocaleString('pt-BR')}`, 350, 102, { width: 200, align: 'right' });

      doc.moveDown(2.5);

      // ── Seção: Dados do Material ─────────────────────────────────────────────
      const sectionY = () => doc.y;

      function section(title) {
        doc.rect(50, sectionY(), doc.page.width - 100, 22).fill(LIGHT);
        doc.fillColor(GREEN).fontSize(11).font('Helvetica-Bold').text(title, 58, sectionY() - 18);
        doc.moveDown(0.3);
      }

      function row(label, value, x = 50, w = 240) {
        const y = doc.y;
        doc.fillColor(GRAY).fontSize(9).font('Helvetica').text(label, x, y);
        doc.fillColor(DARK).fontSize(10).font('Helvetica-Bold').text(String(value || '—'), x, y + 12, { width: w });
        doc.moveDown(1.4);
      }

      section('DADOS DO MATERIAL');
      doc.moveDown(0.5);

      // 2 colunas
      const col1 = 50, col2 = 310;
      const yStart = doc.y;

      doc.fillColor(GRAY).fontSize(9).font('Helvetica').text('Material', col1, yStart);
      doc.fillColor(DARK).fontSize(10).font('Helvetica-Bold').text(inspection.material, col1, yStart + 12, { width: 240 });

      doc.fillColor(GRAY).fontSize(9).font('Helvetica').text('Fornecedor', col2, yStart);
      doc.fillColor(DARK).fontSize(10).font('Helvetica-Bold').text(inspection.fornecedor, col2, yStart + 12, { width: 240 });

      doc.moveDown(2.2);
      const y2 = doc.y;

      doc.fillColor(GRAY).fontSize(9).font('Helvetica').text('Nota Fiscal', col1, y2);
      doc.fillColor(DARK).fontSize(10).font('Helvetica-Bold').text(inspection.nf, col1, y2 + 12);

      doc.fillColor(GRAY).fontSize(9).font('Helvetica').text('Ordem de Produção', col2, y2);
      doc.fillColor(DARK).fontSize(10).font('Helvetica-Bold').text(inspection.op || '—', col2, y2 + 12);

      doc.moveDown(2.2);
      const y3 = doc.y;

      doc.fillColor(GRAY).fontSize(9).font('Helvetica').text('Quantidade', col1, y3);
      doc.fillColor(DARK).fontSize(10).font('Helvetica-Bold').text(`${inspection.quantidade} ${inspection.unidade}`, col1, y3 + 12);

      doc.fillColor(GRAY).fontSize(9).font('Helvetica').text('Tipo de Inspeção', col2, y3);
      doc.fillColor(DARK).fontSize(10).font('Helvetica-Bold').text(inspection.tipo === 'obrigatoria' ? 'Obrigatória' : 'Assegurada', col2, y3 + 12);

      doc.moveDown(2.2);
      const y4 = doc.y;

      doc.fillColor(GRAY).fontSize(9).font('Helvetica').text('Data de Recebimento', col1, y4);
      doc.fillColor(DARK).fontSize(10).font('Helvetica-Bold').text(new Date(inspection.data).toLocaleDateString('pt-BR'), col1, y4 + 12);

      doc.fillColor(GRAY).fontSize(9).font('Helvetica').text('Responsável', col2, y4);
      doc.fillColor(DARK).fontSize(10).font('Helvetica-Bold').text(inspection.responsavel, col2, y4 + 12);

      doc.moveDown(2.5);

      // ── Certificado ──────────────────────────────────────────────────────────
      if (inspection.certificado) {
        const y5 = doc.y;
        doc.fillColor(GRAY).fontSize(9).font('Helvetica').text('Certificado de Qualidade', col1, y5);
        doc.fillColor(DARK).fontSize(10).font('Helvetica-Bold').text(inspection.certificado, col1, y5 + 12);
        doc.moveDown(2.2);
      }

      // ── Seção: Resultado ─────────────────────────────────────────────────────
      doc.moveDown(0.5);
      section('RESULTADO DA INSPEÇÃO');
      doc.moveDown(0.8);

      if (inspection.dimensoes) {
        row('Dimensões Verificadas', inspection.dimensoes);
      }

      if (inspection.observacoes) {
        doc.fillColor(GRAY).fontSize(9).font('Helvetica').text('Observações');
        doc.fillColor(DARK).fontSize(10).font('Helvetica').text(inspection.observacoes, { width: doc.page.width - 100 });
        doc.moveDown(1);
      }

      // ── Conclusão ────────────────────────────────────────────────────────────
      doc.moveDown(1);
      doc.rect(50, doc.y, doc.page.width - 100, 50).fill(sc + '22');
      doc.rect(50, doc.y, 4, 50).fill(sc);
      doc.fillColor(sc).fontSize(13).font('Helvetica-Bold')
        .text(`Conclusão: ${sl}`, 62, doc.y - 40);
      if (inspection.laudo_data) {
        doc.fillColor(GRAY).fontSize(9).font('Helvetica')
          .text(`Laudo gerado em ${new Date(inspection.laudo_data).toLocaleString('pt-BR')}`, 62, doc.y - 20);
      }

      doc.moveDown(4);

      // ── Assinatura ───────────────────────────────────────────────────────────
      const sigY = doc.y;
      doc.moveTo(50, sigY).lineTo(250, sigY).stroke(GRAY);
      doc.fillColor(GRAY).fontSize(9).text('Responsável pela Inspeção', 50, sigY + 5);
      doc.fillColor(DARK).fontSize(10).font('Helvetica-Bold').text(inspection.responsavel, 50, sigY + 18);

      doc.moveTo(310, sigY).lineTo(510, sigY).stroke(GRAY);
      doc.fillColor(GRAY).fontSize(9).font('Helvetica').text('Data', 310, sigY + 5);
      doc.fillColor(DARK).fontSize(10).font('Helvetica-Bold').text(new Date(inspection.data).toLocaleDateString('pt-BR'), 310, sigY + 18);

      // ── Footer ───────────────────────────────────────────────────────────────
      doc.rect(0, doc.page.height - 40, doc.page.width, 40).fill(GREEN);
      doc.fillColor('white').fontSize(8).font('Helvetica')
        .text('FlexMetal — Sistema de Inspeção de Recebimento | Documento gerado automaticamente', 50, doc.page.height - 25, { align: 'center', width: doc.page.width - 100 });

      doc.end();
    } catch (e) {
      reject(e);
    }
  });
}

module.exports = { generateLaudoPDF };
