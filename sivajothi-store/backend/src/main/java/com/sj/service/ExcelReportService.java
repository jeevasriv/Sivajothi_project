package com.sj.service;

import com.sj.dto.MonthlyReport;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

@Service
public class ExcelReportService {
  public byte[] generate(MonthlyReport r){try(Workbook book=new XSSFWorkbook();ByteArrayOutputStream out=new ByteArrayOutputStream()){Sheet s=book.createSheet("Monthly report");String[][] data={{"Sivajothi Packagings - Monthly Report",r.year()+"-"+String.format("%02d",r.month())},{"Total orders",Long.toString(r.totalOrders())},{"Completed orders",Long.toString(r.completedOrders())},{"Pending orders",Long.toString(r.pendingOrders())},{"Cancelled orders",Long.toString(r.cancelledOrders())},{"Total sales",r.totalSales().toPlainString()},{"Payments received",r.paymentsReceived().toPlainString()},{"Pending payments",r.pendingPayments().toPlainString()},{"Enquiries",Long.toString(r.totalEnquiries())},{"Quotations",Long.toString(r.totalQuotations())}};int row=0;for(String[] a:data){Row x=s.createRow(row++);x.createCell(0).setCellValue(a[0]);x.createCell(1).setCellValue(a[1]);}row++;Row h=s.createRow(row++);h.createCell(0).setCellValue("Top product");h.createCell(1).setCellValue("Quantity");h.createCell(2).setCellValue("Sales");for(var p:r.topProducts()){Row x=s.createRow(row++);x.createCell(0).setCellValue(p.product());x.createCell(1).setCellValue(p.quantity());x.createCell(2).setCellValue(p.sales().doubleValue());}s.autoSizeColumn(0);s.autoSizeColumn(1);s.autoSizeColumn(2);book.write(out);return out.toByteArray();}catch(IOException ex){throw new IllegalStateException("Excel generation failed.",ex);}}
}
