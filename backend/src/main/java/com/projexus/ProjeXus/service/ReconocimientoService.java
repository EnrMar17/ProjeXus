package com.projexus.ProjeXus.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.lowagie.text.*;
import com.lowagie.text.pdf.BaseFont;
import com.lowagie.text.pdf.PdfContentByte;
import com.lowagie.text.pdf.PdfWriter;
import com.projexus.ProjeXus.model.Reconocimiento;
import org.springframework.stereotype.Service;
import java.awt.Color;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.*;
import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.Locale;

@Service
public class ReconocimientoService {

        public void generarReconocimientoPDF(Reconocimiento r)
                        throws IOException, DocumentException, WriterException {
                // String qrContenido = "https://projeXus.com/verificar/" + r.getClaveUnica();
                // Pa produccion esta madre
                // String qrContenido = "http://localhost:3000/verificar/" + r.getClaveUnica();
                String qrContenido = "http://192.168.1.74:3000/verificar/" + r.getClaveUnica(); // Prueba para red
                                                                                                // local
                String archivoNombre = "reconocimientos/RECONOCIMIENTO_" + r.getUsuario().getNombres().replace(" ", "_")
                                + ".pdf";

                BufferedImage qrImage = generarQR(qrContenido, 170, 170);

                // Tamaño carta horizontal
                Rectangle pageSize = new Rectangle(792f, 612f);
                Document document = new Document(pageSize);
                PdfWriter writer = PdfWriter.getInstance(document, new FileOutputStream(archivoNombre));
                document.open();

                PdfContentByte canvas = writer.getDirectContentUnder();
                Image fondo = Image.getInstance("reconocimientos/resources/fondo.png");
                fondo.setAbsolutePosition(0, 0);
                fondo.scaleAbsolute(pageSize.getWidth(), pageSize.getHeight());
                canvas.addImage(fondo);

                // Logos
                Image logo1 = Image.getInstance("reconocimientos/resources/icti.png");
                logo1.setAbsolutePosition(58, 530);
                logo1.scaleAbsolute(90, 50);
                document.add(logo1);

                Image logo2 = Image.getInstance("reconocimientos/resources/logo-mich-mejor.png");
                logo2.setAbsolutePosition(168, 530);
                logo2.scaleAbsolute(180, 70);
                document.add(logo2);

                Image logo3 = Image.getInstance("reconocimientos/resources/logo.png");
                logo3.setAbsolutePosition(365, 524);
                logo3.scaleAbsolute(68, 68);
                document.add(logo3);

                // Fuentes
                BaseFont lato = BaseFont.createFont("reconocimientos/resources/Lato-Regular.ttf", BaseFont.IDENTITY_H,
                                BaseFont.EMBEDDED);
                BaseFont openSans = BaseFont.createFont("reconocimientos/resources/OpenSans-Regular.ttf",
                                BaseFont.IDENTITY_H,
                                BaseFont.EMBEDDED);
                BaseFont openSansBold = BaseFont.createFont("reconocimientos/resources/OpenSans-Bold.ttf",
                                BaseFont.IDENTITY_H,
                                BaseFont.EMBEDDED);

                PdfContentByte cb = writer.getDirectContent();

                // Texto
                cb.beginText();
                cb.setFontAndSize(lato, 21.4f);
                cb.showTextAligned(Element.ALIGN_CENTER, "El Instituto de Ciencia, Tecnología e Innovación del", 396,
                                480, 0);
                cb.showTextAligned(Element.ALIGN_CENTER, "Estado de Michoacán", 396, 450, 0);

                cb.setFontAndSize(lato, 12.3f);
                cb.showTextAligned(Element.ALIGN_CENTER, "Otorga el Presente", 396, 420, 0);

                cb.setFontAndSize(openSansBold, 41.5f);
                cb.showTextAligned(Element.ALIGN_CENTER, "R E C O N O C I M I E N T O", 396, 370, 0);

                cb.setFontAndSize(lato, 12.3f);
                cb.showTextAligned(Element.ALIGN_CENTER, "para", 396, 345, 0);

                cb.setFontAndSize(openSans, 29.5f);
                cb.showTextAligned(
                                Element.ALIGN_CENTER,
                                r.getUsuario().getNombres() + " " +
                                                r.getUsuario().getApellidoPaterno() + " " +
                                                r.getUsuario().getApellidoMaterno(),
                                396, 305, 0);
                cb.setFontAndSize(lato, 15);
                cb.showTextAligned(Element.ALIGN_CENTER,
                                "Por su valiosa participación en la convocatoria \"" + r.getConvocatoria().getNombre()
                                                + "\"",
                                396, 270,
                                0);

                java.time.format.DateTimeFormatter formato = java.time.format.DateTimeFormatter
                                .ofPattern("d 'de' MMMM 'de' yyyy", new java.util.Locale("es"));
                cb.showTextAligned(Element.ALIGN_CENTER,
                                "Morelia Michoacán, a " + r.getFechaGeneracion().format(formato), 396, 245, 0);

                // Firma
                cb.setFontAndSize(lato, 15.3f);
                cb.showTextAligned(Element.ALIGN_CENTER, "Cristiano Ronaldo", 396, 115, 0);
                cb.setFontAndSize(lato, 12f);
                cb.showTextAligned(Element.ALIGN_CENTER, "PRESIDENTE MUNICIPAL DE MORELIA", 396, 100, 0);

                cb.endText();

                Image firma = Image.getInstance("reconocimientos/resources/cr7.png");
                firma.setAbsolutePosition(315, 130);
                firma.scaleAbsolute(140, 65);
                document.add(firma);

                // QR
                ByteArrayOutputStream baos = new ByteArrayOutputStream();
                ImageIO.write(qrImage, "png", baos);
                Image qr = Image.getInstance(baos.toByteArray());
                qr.setAbsolutePosition(580, 95);
                qr.scaleAbsolute(150, 150);
                document.add(qr);

                document.close();
                r.setNombreArchivoPDF(archivoNombre);
        }

        private BufferedImage generarQR(String texto, int ancho, int alto) throws WriterException {
                QRCodeWriter qrWriter = new QRCodeWriter();
                BitMatrix matrix = qrWriter.encode(texto, BarcodeFormat.QR_CODE, ancho, alto);
                return MatrixToImageWriter.toBufferedImage(matrix);
        }

        public void generarReconocimientoPDFConTextoExtra(Reconocimiento r, String extraTexto)
                        throws IOException, DocumentException, WriterException {
                // String qrContenido = "http://localhost:3000/verificar/" + r.getClaveUnica();
                String qrContenido = "http://192.168.159.1:3000/verificar/" + r.getClaveUnica(); // Prueba para red
                                                                                                 // local
                String archivoNombre = "reconocimientos/" + r.getClaveUnica() + ".pdf";

                BufferedImage qrImage = generarQR(qrContenido, 150, 150);

                Document document = new Document(PageSize.A4);
                PdfWriter.getInstance(document, new FileOutputStream(archivoNombre));
                document.open();

                document.add(new Paragraph("Reconocimiento", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20)));
                document.add(new Paragraph("Otorgado a: " + r.getUsuario().getNombres()));
                document.add(new Paragraph("Por su participación en: " + r.getConvocatoria().getNombre()));
                document.add(new Paragraph("Tipo: " + r.getTipo()));
                document.add(new Paragraph("Fecha: " + LocalDate.now()));
                if (extraTexto != null && !extraTexto.isEmpty()) {
                        document.add(new Paragraph(extraTexto));
                }
                document.add(Chunk.NEWLINE);

                ByteArrayOutputStream baos = new ByteArrayOutputStream();
                ImageIO.write(qrImage, "png", baos);
                Image qr = Image.getInstance(baos.toByteArray());
                document.add(qr);

                document.close();
                r.setNombreArchivoPDF(archivoNombre);
        }

}
