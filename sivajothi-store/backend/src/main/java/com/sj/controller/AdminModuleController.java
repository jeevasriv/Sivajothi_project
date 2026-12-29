package com.sj.controller;

import com.sj.dto.*;
import com.sj.entity.*;
import com.sj.repository.*;
import com.sj.service.*;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.nio.file.Path;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin")
public class AdminModuleController {
  private final AdminModuleService modules;private final ReportService reports;private final PdfService pdf;private final ExcelReportService excel;private final SecureFileStorage storage;private final DocumentRepository documents;private final ProductRepository products;private final BlogRepository blogs;
  @Value("${company.default-gst-rate:18}") BigDecimal defaultGst;
  public AdminModuleController(AdminModuleService m,ReportService r,PdfService p,ExcelReportService x,SecureFileStorage s,DocumentRepository d,ProductRepository products,BlogRepository blogs){modules=m;reports=r;pdf=p;excel=x;storage=s;documents=d;this.products=products;this.blogs=blogs;}

  @GetMapping("/blogs") public List<Blog> blogs(){return modules.allBlogs();}
  @PostMapping("/blogs") public Blog addBlog(@Valid @RequestBody BlogRequest in,Authentication a){return modules.saveBlog(null,in,a.getName());}
  @PutMapping("/blogs/{id}") public Blog editBlog(@PathVariable long id,@Valid @RequestBody BlogRequest in,Authentication a){return modules.saveBlog(id,in,a.getName());}
  @DeleteMapping("/blogs/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void hideBlog(@PathVariable long id,Authentication a){modules.deleteBlog(id,a.getName());}
  @PostMapping(value="/blogs/{id}/cover",consumes=MediaType.MULTIPART_FORM_DATA_VALUE) public Blog blogCover(@PathVariable long id,@RequestPart("file") MultipartFile file,Authentication a){var saved=storage.saveImage(file);Blog b=modules.allBlogs().stream().filter(x->x.id==id).findFirst().orElseThrow();return modules.saveBlog(id,new BlogRequest(b.title,b.content,b.category,"/api/media/"+saved.name(),b.published,b.publicationDate),a.getName());}
  @PostMapping(value="/products/{id}/image",consumes=MediaType.MULTIPART_FORM_DATA_VALUE) public Product productImage(@PathVariable long id,@RequestPart("file") MultipartFile file){var saved=storage.saveImage(file);Product p=products.findById(id).orElseThrow();p.imagePath="/api/media/"+saved.name();return products.save(p);}
  @GetMapping("/website") public Map<String,String> website(){return modules.websiteContent();}
  @PutMapping("/website") public WebsiteContent updateWebsite(@Valid @RequestBody ContentRequest in,Authentication a){return modules.saveContent(in,a.getName());}
  @DeleteMapping("/website/{key}") @ResponseStatus(HttpStatus.NO_CONTENT) public void deleteWebsiteField(@PathVariable String key,Authentication a){modules.deleteContent(key,a.getName());}
  @PostMapping(value="/website/media",consumes=MediaType.MULTIPART_FORM_DATA_VALUE) public Map<String,String> websiteMedia(@RequestPart("file") MultipartFile file){var saved=storage.saveImage(file);return Map.of("url","/api/media/"+saved.name());}

  @GetMapping("/customers/{email}/orders") public List<Order> customerOrders(@PathVariable String email){return modules.customerOrders(email);}
  @GetMapping("/customers/{email}/invoices") public List<Invoice> customerInvoices(@PathVariable String email){return modules.customerInvoices(email);}
  @GetMapping("/customers/{email}/payments") public List<Payment> customerPayments(@PathVariable String email){return modules.customerPayments(email);}
  @PutMapping("/customers/{email}") public Map<String,Object> customer(@PathVariable String email,@Valid @RequestBody CustomerRequest in,Authentication a){Account c=modules.updateCustomer(email,in,a.getName());return Map.of("email",c.email,"name",c.name,"phone",c.phone==null?"":c.phone,"address",c.address==null?"":c.address,"active",!Boolean.FALSE.equals(c.active));}

  @GetMapping("/enquiries") public List<Enquiry> enquiries(){return modules.allEnquiries();}
  record EnquiryUpdate(String status){}
  @PatchMapping("/enquiries/{id}") public Enquiry enquiryStatus(@PathVariable long id,@RequestBody EnquiryUpdate in,Authentication a){return modules.updateEnquiry(id,in.status(),a.getName());}
  @DeleteMapping("/enquiries/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void closeEnquiry(@PathVariable long id,Authentication a){modules.closeEnquiry(id,a.getName());}
  @GetMapping("/enquiries/{id}/notes") public List<EnquiryNote> notes(@PathVariable long id){return modules.enquiryNotes(id);}
  @PostMapping("/enquiries/{id}/notes") public EnquiryNote note(@PathVariable long id,@Valid @RequestBody EnquiryNoteRequest in,Authentication a){return modules.addNote(id,in.note(),a.getName());}
  record QuoteFromEnquiry(BigDecimal gstRate,String terms){}
  @PostMapping("/quotations/from-enquiry/{id}") public Quotation quoteFromEnquiry(@PathVariable long id,@RequestBody QuoteFromEnquiry in,Authentication a){return modules.createQuoteFromEnquiry(id,in.gstRate()==null?defaultGst:in.gstRate(),in.terms(),a.getName());}
  @GetMapping("/quotations/{id}/items") public List<QuotationItem> quoteItems(@PathVariable long id){return modules.quoteItems(id);}
  @PostMapping("/quotations/{id}/items") public QuotationItem addQuoteItem(@PathVariable long id,@Valid @RequestBody QuotationItemRequest in,Authentication a){return modules.addQuoteItem(id,in,a.getName());}
  @PutMapping("/quotations/{id}/items/{itemId}") public QuotationItem updateQuoteItem(@PathVariable long id,@PathVariable long itemId,@Valid @RequestBody QuotationItemRequest in,Authentication a){return modules.updateQuoteItem(id,itemId,in,a.getName());}
  @DeleteMapping("/quotations/{id}/items/{itemId}") @ResponseStatus(HttpStatus.NO_CONTENT) public void deleteQuoteItem(@PathVariable long id,@PathVariable long itemId,Authentication a){modules.deleteQuoteItem(id,itemId,a.getName());}
  @DeleteMapping("/quotations/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void deleteQuotation(@PathVariable long id,Authentication a){modules.deleteQuote(id,a.getName());}
  @PostMapping("/quotations/{id}/convert-order") public Order convertQuote(@PathVariable long id,Authentication a){return modules.convertQuote(id,a.getName());}
  @GetMapping("/quotations/{id}/pdf") public ResponseEntity<byte[]> quotationPdf(@PathVariable long id){Quotation q=modules.allQuotations().stream().filter(x->x.id==id).findFirst().orElseThrow();return pdfResponse(pdf.quotation(q,modules.quoteItems(id)),"quotation-"+id+".pdf");}

  record InvoiceCreate(@jakarta.validation.constraints.NotNull Long orderId,@jakarta.validation.constraints.DecimalMin("0.00") @jakarta.validation.constraints.DecimalMax("100.00") BigDecimal gstRate){}
  @PostMapping("/invoices") public Invoice createInvoice(@Valid @RequestBody InvoiceCreate in){return modules.createInvoice(in.orderId(),in.gstRate()==null?defaultGst:in.gstRate());}
  @GetMapping("/invoices") public List<Invoice> invoices(){return modules.allInvoices();}
  @GetMapping("/invoices/{id}/payments") public List<Payment> payments(@PathVariable long id){return modules.invoicePayments(id);}
  @PostMapping("/invoices/{id}/payments") public Payment addPayment(@PathVariable long id,@Valid @RequestBody PaymentRequest in,Authentication a){return modules.addPayment(id,in,a.getName());}
  @PatchMapping("/payments/{id}/cancel") public Payment cancelPayment(@PathVariable long id,Authentication a){return modules.cancelPayment(id,a.getName());}
  @PatchMapping("/invoices/{id}/cancel") public Invoice cancelInvoice(@PathVariable long id,Authentication a){return modules.cancelInvoice(id,a.getName());}
  @GetMapping("/invoices/{id}/pdf") public ResponseEntity<byte[]> invoicePdf(@PathVariable long id){Invoice i=modules.allInvoices().stream().filter(x->x.id==id).findFirst().orElseThrow();return pdfResponse(pdf.invoice(i),"invoice-"+i.invoiceNumber.replace('/','-')+".pdf");}

  @GetMapping("/documents") public List<DocumentRecord> documents(){return documents.findByDeletedFalseOrderByUploadedAtDesc();}
  @PostMapping(value="/documents",consumes=MediaType.MULTIPART_FORM_DATA_VALUE) public DocumentRecord uploadDocument(@RequestPart("file") MultipartFile file,@RequestParam(defaultValue="General") String category,@RequestParam(required=false) String customerEmail,@RequestParam(required=false) Long orderId,Authentication a){var saved=storage.saveDocument(file);DocumentRecord d=new DocumentRecord();d.originalName=saved.originalName();d.storageName=saved.name();d.contentType=saved.contentType();d.sizeBytes=saved.size();d.category=category;d.customerEmail=customerEmail;d.orderId=orderId;d.uploadedAt=Instant.now();d.uploadedBy=a.getName();return documents.save(d);}
  @GetMapping("/documents/{id}/download") public ResponseEntity<FileSystemResource> download(@PathVariable long id){DocumentRecord d=documents.findById(id).filter(x->!x.deleted).orElseThrow();return ResponseEntity.ok().contentType(MediaType.parseMediaType(d.contentType)).header(HttpHeaders.CONTENT_DISPOSITION,ContentDisposition.attachment().filename(d.originalName).build().toString()).body(new FileSystemResource(storage.documentPath(d.storageName)));}
  @DeleteMapping("/documents/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void deleteDocument(@PathVariable long id){DocumentRecord d=documents.findById(id).orElseThrow();if(!d.deleted){storage.deleteDocument(d.storageName);d.deleted=true;documents.save(d);}}

  @GetMapping("/reports/monthly") public MonthlyReport monthly(@RequestParam int year,@RequestParam int month){return reports.month(year,month);}
  @GetMapping("/reports/monthly/pdf") public ResponseEntity<byte[]> monthlyPdf(@RequestParam int year,@RequestParam int month){return pdfResponse(pdf.report(reports.month(year,month)),"monthly-report-"+year+"-"+month+".pdf");}
  @GetMapping("/reports/monthly/excel") public ResponseEntity<byte[]> monthlyExcel(@RequestParam int year,@RequestParam int month){return ResponseEntity.ok().contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")).header(HttpHeaders.CONTENT_DISPOSITION,"attachment; filename=monthly-report-"+year+"-"+month+".xlsx").body(excel.generate(reports.month(year,month)));}
  private static ResponseEntity<byte[]> pdfResponse(byte[] b,String filename){return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF).header(HttpHeaders.CONTENT_DISPOSITION,"attachment; filename=\""+filename+"\"").body(b);}
}
