package com.sj.controller;

import com.sj.dto.DashboardSummary;
import com.sj.dto.ProductRequest;
import com.sj.entity.Account;
import com.sj.entity.Order;
import com.sj.entity.OrderStatus;
import com.sj.entity.Product;
import com.sj.entity.Quotation;
import com.sj.service.StoreService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
  private final StoreService store;
  public AdminController(StoreService store) { this.store = store; }

  @GetMapping("/dashboard") public DashboardSummary dashboard() { return store.dashboard(); }
  @GetMapping("/products") public List<Product> products() { return store.managedProducts(); }
  @PostMapping("/products") @ResponseStatus(HttpStatus.CREATED)
  public Product addProduct(@Valid @RequestBody ProductRequest in) { return store.createProduct(in); }
  @PutMapping("/products/{id}") public Product updateProduct(@PathVariable long id, @Valid @RequestBody ProductRequest in) { return store.updateProduct(id, in); }
  @DeleteMapping("/products/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
  public void hideProduct(@PathVariable long id) { store.hideProduct(id); }
  @PatchMapping("/products/{id}/restock") public Product restock(@PathVariable long id, @RequestParam int qty) { return store.restock(id, qty); }
  @GetMapping("/orders") public List<Order> orders() { return store.allOrders(); }
  record StatusUpdate(@jakarta.validation.constraints.NotNull OrderStatus status) {}
  @PatchMapping("/orders/{id}/status") public Order status(@PathVariable long id, @Valid @RequestBody StatusUpdate in, Authentication auth) {
    return store.changeOrderStatus(id, in.status(), auth.getName());
  }
  @GetMapping("/quotations") public List<Quotation> quotations() { return store.allQuotations(); }
  record QuotationUpdate(String status) {}
  @PatchMapping("/quotations/{id}") public Quotation quotation(@PathVariable long id, @RequestBody QuotationUpdate in) { return store.updateQuotation(id, in.status()); }
  record CustomerView(String email, String name, String phone, String address, boolean active) {}
  @GetMapping("/customers") public List<CustomerView> customers() {
    return store.customers().stream().map(c -> new CustomerView(c.email, c.name, c.phone, c.address, !Boolean.FALSE.equals(c.active))).toList();
  }
}
