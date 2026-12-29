package com.sj.controller;

import com.sj.entity.Order;
import com.sj.entity.Product;
import com.sj.entity.Quotation;
import com.sj.repository.OrderEventRepository;
import com.sj.repository.OrderRepository;
import com.sj.repository.QuotationRepository;
import com.sj.service.StoreService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import com.sj.entity.Account;
import com.sj.repository.AccountRepository;

@RestController
@RequestMapping("/api")
public class PublicController {
  private final StoreService store;
  private final OrderRepository orders;
  private final OrderEventRepository events;
  private final QuotationRepository quotations;
  private final AccountRepository accounts;
  private final PasswordEncoder passwords;

  public PublicController(StoreService store, OrderRepository orders, OrderEventRepository events,
      QuotationRepository quotations, AccountRepository accounts, PasswordEncoder passwords) {
    this.store = store; this.orders = orders; this.events = events; this.quotations = quotations;
    this.accounts = accounts; this.passwords = passwords;
  }

  @GetMapping("/products") public List<Product> products() { return store.publicProducts(); }
  @GetMapping("/products/{id}") public Product product(@PathVariable long id) { return store.publicProduct(id); }
  record NewOrder(Long productId, int quantity) {}
  @GetMapping("/orders") public List<Order> orders(Authentication auth) { return store.customerOrders(auth.getName()); }
  @PostMapping("/orders") @ResponseStatus(HttpStatus.CREATED)
  public Order place(@Valid @RequestBody NewOrder in, Authentication auth) {
    if (in.productId() == null || in.quantity() < 1) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select a product and a positive quantity.");
    return store.placeOrder(in.productId(), in.quantity(), auth.getName());
  }
  @GetMapping("/orders/{id}/events") public List<?> track(@PathVariable long id, Authentication auth) {
    Order order = orders.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (auth.getAuthorities().stream().noneMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_STORE") || order.customer.equals(auth.getName())))
      throw new ResponseStatusException(HttpStatus.FORBIDDEN);
    return events.findByOrderIdOrderById(id);
  }
  @PostMapping("/quotations") @ResponseStatus(HttpStatus.CREATED)
  public Long addQuotation(@Valid @RequestBody Quotation q) {
    q.id = null; q.status = "NEW"; q.createdAt = Instant.now(); return quotations.save(q).id;
  }
  record Register(@NotBlank @Size(max = 100) String name, @NotBlank @Email @Size(max = 100) String email,
      @NotNull @Size(min = 8, max = 72) String password) {}
  @PostMapping("/register") @ResponseStatus(HttpStatus.CREATED) @Transactional
  public void register(@Valid @RequestBody Register in) {
    String email = in.email().toLowerCase();
    if (accounts.existsById(email)) throw new ResponseStatusException(HttpStatus.CONFLICT);
    Account account = new Account(); account.email = email; account.name = in.name(); account.passwordHash = passwords.encode(in.password());
    accounts.save(account);
  }
}
