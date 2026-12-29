package com.sj.service;

import com.sj.dto.MonthlyReport;
import com.sj.entity.*;
import com.sj.repository.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReportService {
  private final OrderRepository orders;private final ProductRepository products;private final InvoiceRepository invoices;private final PaymentRepository payments;private final EnquiryRepository enquiries;private final QuotationRepository quotations;
  public ReportService(OrderRepository o,ProductRepository products,InvoiceRepository i,PaymentRepository p,EnquiryRepository e,QuotationRepository q){orders=o;this.products=products;invoices=i;payments=p;enquiries=e;quotations=q;}
  @Transactional(readOnly=true)
  public MonthlyReport month(int year,int month){YearMonth ym;try{ym=YearMonth.of(year,month);}catch(Exception ex){throw new IllegalArgumentException("Choose a valid month and year.");}Instant from=ym.atDay(1).atStartOfDay(ZoneOffset.UTC).toInstant(),to=ym.plusMonths(1).atDay(1).atStartOfDay(ZoneOffset.UTC).toInstant();List<Order> os=orders.findByCreatedAtGreaterThanEqualAndCreatedAtLessThan(from,to);List<Invoice> is=invoices.findByInvoiceDateBetween(ym.atDay(1),ym.atEndOfMonth()).stream().filter(i->!i.cancelled).toList();BigDecimal sales=os.stream().filter(o->o.status!=OrderStatus.CANCELLED).map(this::effectiveAmount).reduce(BigDecimal.ZERO,BigDecimal::add);BigDecimal received=payments.findByRecordedAtGreaterThanEqualAndRecordedAtLessThanAndCancelledFalse(from,to).stream().map(p->p.amount).reduce(BigDecimal.ZERO,BigDecimal::add);BigDecimal pending=is.stream().map(i->i.totalAmount.subtract(payments.findByInvoiceIdOrderByRecordedAtDesc(i.id).stream().filter(p->!p.cancelled).map(p->p.amount).reduce(BigDecimal.ZERO,BigDecimal::add))).reduce(BigDecimal.ZERO,BigDecimal::add);List<MonthlyReport.ProductTotal> top=os.stream().filter(o->o.status!=OrderStatus.CANCELLED).collect(Collectors.groupingBy(o->o.productNameSnapshot==null?"Product "+o.productId:o.productNameSnapshot,Collectors.toList())).entrySet().stream().map(e->new MonthlyReport.ProductTotal(e.getKey(),e.getValue().stream().mapToLong(o->o.quantity).sum(),e.getValue().stream().map(this::effectiveAmount).reduce(BigDecimal.ZERO,BigDecimal::add))).sorted(Comparator.comparingLong(MonthlyReport.ProductTotal::quantity).reversed()).limit(10).toList();long enq=enquiries.findAll().stream().filter(e->e.createdAt!=null&&!e.createdAt.isBefore(from)&&e.createdAt.isBefore(to)).count();long quote=quotations.findAll().stream().filter(q->q.createdAt!=null&&!q.createdAt.isBefore(from)&&q.createdAt.isBefore(to)).count();return new MonthlyReport(year,month,os.size(),os.stream().filter(o->o.status==OrderStatus.DELIVERED).count(),os.stream().filter(o->o.status!=OrderStatus.DELIVERED&&o.status!=OrderStatus.CANCELLED).count(),os.stream().filter(o->o.status==OrderStatus.CANCELLED).count(),sales,received,pending,enq,quote,top);}
  private BigDecimal effectiveAmount(Order o){if(o.totalAmount!=null&&o.totalAmount.signum()!=0)return o.totalAmount;if(o.unitPriceSnapshot!=null)return o.unitPriceSnapshot.multiply(BigDecimal.valueOf(o.quantity));if(o.productId==null)return BigDecimal.ZERO;Product p=products.findById(o.productId).orElse(null);return p==null||p.price==null?BigDecimal.ZERO:p.price.multiply(BigDecimal.valueOf(o.quantity));}
  private static BigDecimal nz(BigDecimal b){return b==null?BigDecimal.ZERO:b;}
}
