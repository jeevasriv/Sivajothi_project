package com.sj.service;

import com.sj.dto.MonthlyReport;
import com.sj.entity.Invoice;
import com.sj.entity.Quotation;
import com.sj.entity.QuotationItem;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.*;
import org.apache.pdfbox.pdmodel.*;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class PdfService {
  @Value("${company.name:Sivajothi Packagings}") String company;
  @Value("${company.address:}") String address;
  @Value("${company.gstin:}") String gstin;
  public byte[] invoice(Invoice i){List<String> lines=List.of(company,address,"GSTIN: "+(gstin.isBlank()?"Not configured":gstin),"GST TAX INVOICE", "Invoice: "+i.invoiceNumber,"Date: "+i.invoiceDate,"Bill to: "+i.customerName,"Address: "+(i.customerAddress==null||i.customerAddress.isBlank()?"Not provided":i.customerAddress),"Customer email: "+i.customerEmail,"Customer GSTIN: "+(i.customerGstin==null||i.customerGstin.isBlank()?"Not provided":i.customerGstin),"Item: "+(i.productDescription==null?"Order "+i.orderId:i.productDescription),"HSN: "+(i.hsnCode==null||i.hsnCode.isBlank()?"Not provided":i.hsnCode),"Quantity: "+i.quantity,"Unit rate: INR "+i.unitRate,"Taxable amount: INR "+i.taxableAmount,"GST rate: "+i.gstRate+"%","GST amount: INR "+i.gstAmount,"Total: INR "+i.totalAmount,"Payment status: "+i.paymentStatus);return render(lines);}
  public byte[] quotation(Quotation q,List<QuotationItem> items){List<String> lines=new ArrayList<>(List.of(company,"QUOTATION Q-"+q.id,"Customer: "+q.name,"Company: "+q.company,"Phone: "+q.phone,"Product request: "+q.product,"Valid until: "+q.validUntil,"Items:"));for(QuotationItem i:items)lines.add(i.description+" | "+i.quantity+" x INR "+i.rate+" = INR "+i.amount);lines.add("Subtotal: INR "+q.subtotal);lines.add("GST ("+q.gstRate+"%): INR "+q.gstAmount);lines.add("Total: INR "+q.totalAmount);lines.add("Terms: "+q.terms);return render(lines);}
  public byte[] report(MonthlyReport r){List<String> lines=new ArrayList<>(List.of(company,"Monthly report: "+r.year()+"-"+String.format("%02d",r.month()),"Orders: "+r.totalOrders(),"Completed: "+r.completedOrders(),"Pending: "+r.pendingOrders(),"Cancelled: "+r.cancelledOrders(),"Sales: INR "+r.totalSales(),"Payments received: INR "+r.paymentsReceived(),"Outstanding: INR "+r.pendingPayments(),"Enquiries: "+r.totalEnquiries(),"Quotations: "+r.totalQuotations(),"Top products:"));for(var p:r.topProducts())lines.add(p.product()+" | qty "+p.quantity()+" | INR "+p.sales());return render(lines);}
  private byte[] render(List<String> lines){try(PDDocument d=new PDDocument();ByteArrayOutputStream out=new ByteArrayOutputStream()){PDPage page=new PDPage(PDRectangle.A4);d.addPage(page);try(PDPageContentStream s=new PDPageContentStream(d,page)){s.beginText();s.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA),11);s.newLineAtOffset(48,790);for(String line:lines){String safe=line.replaceAll("[^\\x20-\\x7E]","?");s.showText(safe.length()>110?safe.substring(0,110):safe);s.newLineAtOffset(0,-20);}s.endText();}d.save(out);return out.toByteArray();}catch(IOException ex){throw new IllegalStateException("PDF generation failed.",ex);}}
}
