package com.sj.service;

import com.sj.dto.DashboardSummary;
import com.sj.dto.ProductRequest;
import com.sj.entity.Order;
import com.sj.entity.Enquiry;
import com.sj.entity.OrderEvent;
import com.sj.entity.OrderStatus;
import com.sj.entity.Product;
import com.sj.entity.Quotation;
import com.sj.repository.AccountRepository;
import com.sj.repository.OrderEventRepository;
import com.sj.repository.OrderRepository;
import com.sj.repository.ProductRepository;
import com.sj.repository.QuotationRepository;
import com.sj.repository.EnquiryRepository;
import com.sj.repository.InvoiceRepository;
import com.sj.repository.PaymentRepository;
import com.sj.repository.AdminActivityRepository;
import com.sj.entity.Invoice;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Arrays;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class StoreService {
  private final ProductRepository products;
  private final OrderRepository orders;
  private final OrderEventRepository events;
  private final QuotationRepository quotations;
  private final AccountRepository accounts;
  private final EnquiryRepository enquiries;
  private final InvoiceRepository invoices;
  private final PaymentRepository payments;
  private final AdminActivityRepository activities;

  public StoreService(ProductRepository products, OrderRepository orders, OrderEventRepository events,
      QuotationRepository quotations, AccountRepository accounts, EnquiryRepository enquiries,
      InvoiceRepository invoices, PaymentRepository payments, AdminActivityRepository activities) {
    this.products = products; this.orders = orders; this.events = events;
    this.quotations = quotations; this.accounts = accounts; this.enquiries=enquiries;
    this.invoices=invoices;this.payments=payments;this.activities=activities;
  }

  @Transactional(readOnly = true)
  public List<Product> publicProducts() {
    return products.findAll().stream().filter(p -> (p.active == null || p.active)
        && p.imagePath != null && !p.imagePath.isBlank()).toList();
  }

  @Transactional(readOnly = true)
  public Product publicProduct(long id) {
    Product p = product(id);
    if ((p.active != null && !p.active) || p.imagePath == null || p.imagePath.isBlank())
      throw missing("Product");
    return p;
  }

  @Transactional(readOnly = true)
  public List<Product> managedProducts() { return products.findAll(); }

  @Transactional
  public Product createProduct(ProductRequest in) {
    Product p = new Product(); apply(p, in); p.active = true;
    return products.save(p);
  }

  @Transactional
  public Product updateProduct(long id, ProductRequest in) {
    Product p = product(id); apply(p, in); return p;
  }

  @Transactional
  public void hideProduct(long id) { product(id).active = false; }

  @Transactional
  public Product restock(long id, int qty) {
    if (qty < 1) throw bad("Restock quantity must be at least 1.");
    Product p = product(id); p.stock = Math.addExact(p.stock, qty); return p;
  }

  @Transactional
  public Order placeOrder(long productId, int quantity, String customer) {
    Product p = product(productId);
    if (p.active == null || !p.active) throw bad("This product is unavailable.");
    if (quantity < 1 || quantity > p.stock - p.reserved) throw bad("Not enough stock is available.");
    p.reserved += quantity;
    Order o = new Order(); o.customer = customer; o.productId = p.id; o.productNameSnapshot = p.name;
    o.quantity = quantity; o.status = OrderStatus.PLACED; o.createdAt = Instant.now();
    o.unitPriceSnapshot = p.price == null ? BigDecimal.ZERO : p.price;
    o.totalAmount = p.price == null ? BigDecimal.ZERO : p.price.multiply(BigDecimal.valueOf(quantity));
    o = orders.save(o); log(o, customer); return o;
  }

  @Transactional(readOnly = true)
  public List<Order> customerOrders(String username) {
    return withPriceFallback(username.equals("admin") || username.equals("staff") ? orders.findAll() : orders.findByCustomerOrderByIdDesc(username));
  }

  @Transactional(readOnly = true)
  public List<Order> allOrders() { return withPriceFallback(orders.findAll()); }

  @Transactional
  public Order changeOrderStatus(long id, OrderStatus next, String administrator) {
    Order o = orders.findById(id).orElseThrow(() -> missing("Order"));
    OrderStatus old = o.status;
    if (old == null || old == next) throw bad("Choose a different order status.");
    if (old == OrderStatus.CANCELLED || old == OrderStatus.DELIVERED)
      throw bad("A delivered or cancelled order cannot be changed.");
    if (next != OrderStatus.CANCELLED && next.ordinal() != old.ordinal() + 1)
      throw bad("Move the order forward one stage at a time, or cancel it.");
    Product p = products.findById(o.productId).orElse(null);
    if (next == OrderStatus.CANCELLED) {
      if (old.ordinal() < OrderStatus.DISPATCHED.ordinal() && p != null) p.reserved = Math.max(0, p.reserved - o.quantity);
    } else if (next == OrderStatus.DISPATCHED && old.ordinal() < OrderStatus.DISPATCHED.ordinal()) {
      if (p != null) { p.stock = Math.max(0, p.stock - o.quantity); p.reserved = Math.max(0, p.reserved - o.quantity); }
    }
    o.status = next; log(o, administrator); return o;
  }

  @Transactional(readOnly = true)
  public List<Quotation> allQuotations() { return quotations.findAll(); }

  @Transactional
  public Quotation updateQuotation(long id, String status) {
    if (!List.of("NEW", "DRAFT", "SENT", "ACCEPTED", "REJECTED", "EXPIRED").contains(status))
      throw bad("Unsupported quotation status.");
    Quotation q = quotations.findById(id).orElseThrow(() -> missing("Quotation"));
    q.status = status; return q;
  }

  @Transactional(readOnly = true)
  public DashboardSummary dashboard() {
    List<Product> allProducts = products.findAll().stream().filter(p -> p.active == null || p.active).toList();
    List<Product> low = allProducts.stream().filter(p -> p.stock - p.reserved <= p.reorderLevel).toList();
    List<Order> allOrders = orders.findAll();
    Instant start = YearMonth.now(ZoneOffset.UTC).atDay(1).atStartOfDay().toInstant(ZoneOffset.UTC);
    Instant end = YearMonth.now(ZoneOffset.UTC).plusMonths(1).atDay(1).atStartOfDay().toInstant(ZoneOffset.UTC);
    BigDecimal revenue = allOrders.stream().filter(o -> o.createdAt != null && !o.createdAt.isBefore(start)
        && o.createdAt.isBefore(end) && o.status != OrderStatus.CANCELLED)
        .map(this::effectiveAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
    long pending = allOrders.stream().filter(o -> o.status != OrderStatus.DELIVERED && o.status != OrderStatus.CANCELLED).count();
    Map<String, Long> statusCounts = Arrays.stream(OrderStatus.values()).collect(Collectors.toMap(
        Enum::name, stage -> allOrders.stream().filter(o -> o.status == stage).count()));
    long unpaid=invoices.findAll().stream().filter(i->!i.cancelled&&"UNPAID".equals(i.paymentStatus)||!i.cancelled&&"PARTIAL".equals(i.paymentStatus)).count();
    return new DashboardSummary(allOrders.size(), pending, enquiries.countByStatus("NEW"), revenue, unpaid, low.size(), statusCounts,
        withPriceFallback(orders.findTop8ByOrderByIdDesc()), enquiries.findAll().stream().sorted((a,b)->b.createdAt.compareTo(a.createdAt)).limit(8).toList(), low.stream().limit(8).toList(), activities.findTop8ByOrderByCreatedAtDesc());
  }

  public Product product(long id) { return products.findById(id).orElseThrow(() -> missing("Product")); }
  public List<com.sj.entity.Account> customers() { return accounts.findAll(); }

  private List<Order> withPriceFallback(List<Order> list){for(Order o:list){if((o.totalAmount==null||o.totalAmount.signum()==0)&&o.unitPriceSnapshot==null&&o.productId!=null){Product p=products.findById(o.productId).orElse(null);if(p!=null&&p.price!=null)o.totalAmount=p.price.multiply(BigDecimal.valueOf(o.quantity));}}return list;}
  private BigDecimal effectiveAmount(Order o){if(o.totalAmount!=null&&o.totalAmount.signum()!=0)return o.totalAmount;if(o.unitPriceSnapshot!=null)return o.unitPriceSnapshot.multiply(BigDecimal.valueOf(o.quantity));if(o.productId==null)return BigDecimal.ZERO;Product p=products.findById(o.productId).orElse(null);return p==null||p.price==null?BigDecimal.ZERO:p.price.multiply(BigDecimal.valueOf(o.quantity));}

  private void apply(Product p, ProductRequest in) {
    p.name = in.name().trim(); p.stock = in.stock(); p.reorderLevel = in.reorderLevel();
    p.imagePath = in.imagePath(); p.description = in.description(); p.category = in.category();
    p.price = in.price(); p.hsnCode = in.hsnCode();
  }
  private void log(Order o, String who) {
    OrderEvent event = new OrderEvent(); event.orderId = o.id; event.status = o.status;
    event.changedBy = who; event.createdAt = Instant.now(); events.save(event);
  }
  private static ResponseStatusException missing(String thing) { return new ResponseStatusException(HttpStatus.NOT_FOUND, thing + " not found."); }
  private static ResponseStatusException bad(String message) { return new ResponseStatusException(HttpStatus.BAD_REQUEST, message); }
}
