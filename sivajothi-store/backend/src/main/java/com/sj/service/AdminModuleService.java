package com.sj.service;

import com.sj.dto.*;
import com.sj.entity.*;
import com.sj.repository.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.*;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminModuleService {
  private final BlogRepository blogs; private final WebsiteContentRepository content;
  private final EnquiryRepository enquiries; private final EnquiryNoteRepository notes;
  private final AccountRepository accounts; private final QuotationRepository quotes;
  private final QuotationItemRepository quoteItems; private final OrderRepository orders;
  private final ProductRepository products; private final InvoiceRepository invoices;
  private final PaymentRepository payments; private final AdminActivityRepository activities;

  public AdminModuleService(BlogRepository blogs, WebsiteContentRepository content, EnquiryRepository enquiries,
      EnquiryNoteRepository notes, AccountRepository accounts, QuotationRepository quotes,
      QuotationItemRepository quoteItems, OrderRepository orders, ProductRepository products,
      InvoiceRepository invoices, PaymentRepository payments, AdminActivityRepository activities) {
    this.blogs=blogs; this.content=content; this.enquiries=enquiries; this.notes=notes; this.accounts=accounts;
    this.quotes=quotes; this.quoteItems=quoteItems; this.orders=orders; this.products=products;
    this.invoices=invoices; this.payments=payments; this.activities=activities;
  }

  @Transactional(readOnly=true) public List<Blog> allBlogs(){return blogs.findAll();}
  @Transactional public Blog saveBlog(Long id, BlogRequest in, String who){
    Blog b=id==null?new Blog():blogs.findById(id).orElseThrow(()->missing("Blog"));
    b.title=in.title().trim(); b.content=in.content(); b.category=in.category(); b.coverImagePath=in.coverImagePath();
    b.published=in.published(); b.publicationDate=in.publicationDate()==null?(in.published()?Instant.now():null):in.publicationDate();
    if(b.createdAt==null)b.createdAt=Instant.now(); b.updatedAt=Instant.now(); activity(who,id==null?"blog.created":"blog.updated",b.title); return blogs.save(b);
  }
  @Transactional public void deleteBlog(long id,String who){Blog b=blog(id);b.published=false;b.updatedAt=Instant.now();activity(who,"blog.unpublished",b.title);}
  @Transactional(readOnly=true) public Map<String,String> websiteContent(){return content.findAll().stream().collect(Collectors.toMap(c->c.contentKey,c->c.contentValue));}
  @Transactional public WebsiteContent saveContent(ContentRequest in,String who){WebsiteContent c=content.findById(in.key()).orElseGet(WebsiteContent::new);c.contentKey=in.key();c.contentValue=in.value();c.updatedBy=who;c.updatedAt=Instant.now();activity(who,"content.updated",in.key());return content.save(c);}
  @Transactional public void deleteContent(String key,String who){if(content.existsById(key)){content.deleteById(key);activity(who,"content.deleted",key);}}

  @Transactional public Enquiry addEnquiry(EnquiryRequest in){Enquiry e=new Enquiry();e.name=in.name().trim();e.company=in.company();e.email=in.email();e.phone=in.phone();e.description=in.description();e.requirements=in.requirements();e.status="NEW";e.createdAt=Instant.now();return enquiries.save(e);}
  @Transactional(readOnly=true) public List<Enquiry> allEnquiries(){return enquiries.findAll();}
  @Transactional public Enquiry updateEnquiry(long id,String status,String who){if(!List.of("NEW","CONTACTED","QUOTED","CLOSED").contains(status))throw bad("Invalid enquiry status.");Enquiry e=enquiry(id);e.status=status;e.updatedAt=Instant.now();activity(who,"enquiry.status",id+":"+status);return e;}
  @Transactional public void closeEnquiry(long id,String who){Enquiry e=enquiry(id);e.status="CLOSED";e.updatedAt=Instant.now();activity(who,"enquiry.closed",Long.toString(id));}
  @Transactional public EnquiryNote addNote(long id,String note,String who){enquiry(id);EnquiryNote n=new EnquiryNote();n.enquiryId=id;n.note=note;n.createdBy=who;n.createdAt=Instant.now();activity(who,"enquiry.note",Long.toString(id));return notes.save(n);}
  @Transactional(readOnly=true) public List<EnquiryNote> enquiryNotes(long id){enquiry(id);return notes.findByEnquiryIdOrderByCreatedAtDesc(id);}

  @Transactional(readOnly=true) public List<Account> customers(){return accounts.findAll();}
  @Transactional public Account updateCustomer(String email,CustomerRequest in,String who){Account a=accounts.findById(email.toLowerCase()).orElseThrow(()->missing("Customer"));a.name=in.name().trim();a.phone=in.phone();a.address=in.address();a.active=in.active();activity(who,"customer.updated",a.email);return a;}
  @Transactional(readOnly=true) public List<Order> customerOrders(String email){return orders.findByCustomerOrderByIdDesc(email.toLowerCase());}
  @Transactional(readOnly=true) public List<Invoice> customerInvoices(String email){return invoices.findByCustomerEmailOrderByInvoiceDateDesc(email.toLowerCase());}
  @Transactional(readOnly=true) public List<Payment> customerPayments(String email){return customerInvoices(email).stream().flatMap(i->payments.findByInvoiceIdOrderByRecordedAtDesc(i.id).stream()).toList();}

  @Transactional public Quotation createQuoteFromEnquiry(long enquiryId,BigDecimal gstRate,String terms,String who){Enquiry e=enquiry(enquiryId);Quotation q=new Quotation();q.name=e.name;q.email=e.email;q.company=e.company;q.phone=e.phone;q.product=e.requirements==null?e.description:e.requirements;q.quantity=1;q.details=e.description;q.status="DRAFT";q.createdAt=Instant.now();q.sourceEnquiryId=e.id;q.gstRate=gstRate;q.terms=terms;q.validUntil=LocalDate.now().plusDays(30);quotes.save(q);updateQuoteTotals(q);e.status="QUOTED";activity(who,"quotation.created",q.id.toString());return q;}
  @Transactional public QuotationItem addQuoteItem(long id,QuotationItemRequest in,String who){Quotation q=quote(id);QuotationItem i=new QuotationItem();i.quotationId=id;i.productId=in.productId();i.description=in.description();i.quantity=in.quantity();i.rate=in.rate();i.amount=in.rate().multiply(BigDecimal.valueOf(in.quantity())).setScale(2,RoundingMode.HALF_UP);quoteItems.save(i);updateQuoteTotals(q);activity(who,"quotation.item.added",Long.toString(id));return i;}
  @Transactional public Quotation updateQuoteStatus(long id,String status,String who){if(!List.of("DRAFT","SENT","ACCEPTED","REJECTED","EXPIRED").contains(status))throw bad("Invalid quotation status.");Quotation q=quote(id);q.status=status;activity(who,"quotation.status",id+":"+status);return q;}
  @Transactional(readOnly=true) public List<Quotation> allQuotations(){return quotes.findAll();}
  @Transactional(readOnly=true) public List<QuotationItem> quoteItems(long id){quote(id);return quoteItems.findByQuotationIdOrderById(id);}
  @Transactional public QuotationItem updateQuoteItem(long quoteId,long itemId,QuotationItemRequest in,String who){
    Quotation q=quote(quoteId);if(q.convertedOrderId!=null)throw bad("Converted quotation items are read-only.");QuotationItem item=quoteItems.findById(itemId).filter(x->Objects.equals(x.quotationId,quoteId)).orElseThrow(()->missing("Quotation item"));
    item.productId=in.productId();item.description=in.description();item.quantity=in.quantity();item.rate=in.rate();item.amount=in.rate().multiply(BigDecimal.valueOf(in.quantity())).setScale(2,RoundingMode.HALF_UP);updateQuoteTotals(q);activity(who,"quotation.item.updated",quoteId+":"+itemId);return item;
  }
  @Transactional public void deleteQuoteItem(long quoteId,long itemId,String who){Quotation q=quote(quoteId);if(q.convertedOrderId!=null)throw bad("Converted quotation items are read-only.");QuotationItem item=quoteItems.findById(itemId).filter(x->Objects.equals(x.quotationId,quoteId)).orElseThrow(()->missing("Quotation item"));quoteItems.delete(item);updateQuoteTotals(q);activity(who,"quotation.item.deleted",quoteId+":"+itemId);}
  @Transactional public void deleteQuote(long id,String who){Quotation q=quote(id);if(q.convertedOrderId!=null)throw bad("A converted quotation is retained with its order.");quoteItems.deleteAll(quoteItems.findByQuotationIdOrderById(id));quotes.delete(q);activity(who,"quotation.deleted",Long.toString(id));}
  @Transactional public Order convertQuote(long id,String who){Quotation q=quote(id);if(!"ACCEPTED".equals(q.status))throw bad("Only accepted quotations can be converted.");if(q.convertedOrderId!=null)return orders.findById(q.convertedOrderId).orElseThrow(()->missing("Order"));List<QuotationItem> items=quoteItems.findByQuotationIdOrderById(id);if(items.size()!=1)throw bad("Convert one catalog-linked quotation item at a time.");QuotationItem item=items.get(0);if(item.productId==null)throw bad("Choose a catalog product for the quotation item before converting it.");Product product=products.findById(item.productId).orElseThrow(()->missing("Product"));if(product.active!=null&&!product.active)throw bad("The selected product is inactive.");if(item.quantity<1||item.quantity>product.stock-product.reserved)throw bad("Not enough stock is available for the quotation item.");product.reserved+=item.quantity;Order o=new Order();o.customer=q.email==null||q.email.isBlank()?q.name:q.email;o.productId=product.id;o.productNameSnapshot=item.description;o.quantity=item.quantity;o.totalAmount=q.subtotal==null?BigDecimal.ZERO:q.subtotal;o.unitPriceSnapshot=item.rate;o.status=OrderStatus.PLACED;o.createdAt=Instant.now();orders.save(o);q.convertedOrderId=o.id;activity(who,"quotation.converted",q.id+"->"+o.id);return o;}
  private void updateQuoteTotals(Quotation q){BigDecimal subtotal=quoteItems.findByQuotationIdOrderById(q.id).stream().map(x->x.amount).reduce(BigDecimal.ZERO,BigDecimal::add);q.subtotal=subtotal;q.gstAmount=subtotal.multiply(q.gstRate==null?BigDecimal.ZERO:q.gstRate).divide(BigDecimal.valueOf(100),2,RoundingMode.HALF_UP);q.totalAmount=subtotal.add(q.gstAmount);}

  @Transactional public Invoice createInvoice(long orderId,BigDecimal gstRate){Order o=orders.findById(orderId).orElseThrow(()->missing("Order"));if(invoices.findAll().stream().anyMatch(i->Objects.equals(i.orderId,orderId)&&!i.cancelled))throw bad("This order already has an active invoice.");BigDecimal taxable=o.totalAmount==null?BigDecimal.ZERO:o.totalAmount;if(taxable.signum()==0&&o.unitPriceSnapshot==null&&o.productId!=null){Product p=products.findById(o.productId).orElse(null);if(p!=null&&p.price!=null)taxable=p.price.multiply(BigDecimal.valueOf(o.quantity));}BigDecimal rate=gstRate==null?BigDecimal.ZERO:gstRate;Account account=accounts.findById(o.customer.toLowerCase()).orElse(null);Product product=o.productId==null?null:products.findById(o.productId).orElse(null);Invoice i=new Invoice();i.orderId=o.id;i.customerEmail=o.customer;i.customerName=account==null?o.customer:account.name;i.customerAddress=account==null?null:account.address;i.customerGstin=account==null?null:account.customerGstin;i.productDescription=o.productNameSnapshot;i.hsnCode=product==null?null:product.hsnCode;i.quantity=o.quantity;i.unitRate=taxable.divide(BigDecimal.valueOf(Math.max(1,o.quantity)),2,RoundingMode.HALF_UP);i.gstRate=rate;i.invoiceDate=LocalDate.now();i.taxableAmount=taxable;i.gstAmount=taxable.multiply(rate).divide(BigDecimal.valueOf(100),2,RoundingMode.HALF_UP);i.totalAmount=taxable.add(i.gstAmount);i.paymentStatus="UNPAID";i.createdAt=Instant.now();i.invoiceNumber="TMP-"+UUID.randomUUID();invoices.saveAndFlush(i);i.invoiceNumber="SJ/"+i.invoiceDate.getYear()+"/"+String.format("%06d",i.id);return i;}
  @Transactional(readOnly=true) public List<Invoice> allInvoices(){return invoices.findAll();}
  @Transactional public Payment addPayment(long invoiceId,PaymentRequest in,String who){Invoice i=invoice(invoiceId);if(i.cancelled)throw bad("Cannot pay a cancelled invoice.");if(!List.of("CASH","UPI","BANK_TRANSFER").contains(in.method()))throw bad("Choose cash, UPI, or bank transfer.");BigDecimal due=i.totalAmount.subtract(received(invoiceId));if(in.amount().compareTo(due)>0)throw bad("Payment cannot exceed the outstanding amount.");Payment p=new Payment();p.invoiceId=invoiceId;p.amount=in.amount();p.method=in.method();p.reference=in.reference();p.recordedAt=Instant.now();p.recordedBy=who;payments.save(p);refreshPaymentStatus(i);activity(who,"payment.recorded",i.invoiceNumber);return p;}
  @Transactional public Payment cancelPayment(long id,String who){Payment p=payments.findById(id).orElseThrow(()->missing("Payment"));if(p.cancelled)throw bad("Payment is already cancelled.");p.cancelled=true;p.cancelledAt=Instant.now();p.cancelledBy=who;refreshPaymentStatus(invoice(p.invoiceId));activity(who,"payment.cancelled",p.id.toString());return p;}
  @Transactional public Invoice cancelInvoice(long id,String who){Invoice i=invoice(id);if(i.cancelled)throw bad("Invoice already cancelled.");i.cancelled=true;i.paymentStatus="CANCELLED";activity(who,"invoice.cancelled",i.invoiceNumber);return i;}
  @Transactional(readOnly=true) public List<Payment> invoicePayments(long id){invoice(id);return payments.findByInvoiceIdOrderByRecordedAtDesc(id);}
  private BigDecimal received(long id){return payments.findByInvoiceIdOrderByRecordedAtDesc(id).stream().filter(p->!p.cancelled).map(p->p.amount).reduce(BigDecimal.ZERO,BigDecimal::add);}
  private void refreshPaymentStatus(Invoice i){BigDecimal paid=received(i.id);i.paymentStatus=paid.compareTo(BigDecimal.ZERO)<=0?"UNPAID":paid.compareTo(i.totalAmount)>=0?"PAID":"PARTIAL";}

  public List<AdminActivity> recentActivity(){return activities.findTop8ByOrderByCreatedAtDesc();}
  private void activity(String who,String action,String target){AdminActivity a=new AdminActivity();a.administrator=who;a.action=action;a.target=target;a.createdAt=Instant.now();activities.save(a);}
  private Blog blog(long id){return blogs.findById(id).orElseThrow(()->missing("Blog"));}
  private Enquiry enquiry(long id){return enquiries.findById(id).orElseThrow(()->missing("Enquiry"));}
  private Quotation quote(long id){return quotes.findById(id).orElseThrow(()->missing("Quotation"));}
  private Invoice invoice(long id){return invoices.findById(id).orElseThrow(()->missing("Invoice"));}
  private static ResponseStatusException missing(String what){return new ResponseStatusException(HttpStatus.NOT_FOUND,what+" not found.");}
  private static ResponseStatusException bad(String what){return new ResponseStatusException(HttpStatus.BAD_REQUEST,what);}
}
