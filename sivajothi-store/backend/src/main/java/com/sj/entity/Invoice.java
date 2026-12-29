package com.sj.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity @Table(name = "invoice", uniqueConstraints = @UniqueConstraint(columnNames = "invoiceNumber"))
public class Invoice {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
  @Column(nullable = false, unique = true, length = 40) public String invoiceNumber;
  public Long orderId;
  @Column(nullable = false, length = 100) public String customerEmail;
  @Column(nullable = false, length = 180) public String customerName;
  @Column(length = 500) public String customerAddress;
  @Column(length = 30) public String customerGstin;
  @Column(length = 180) public String productDescription;
  @Column(length = 30) public String hsnCode;
  public int quantity;
  @Column(precision = 12, scale = 2) public BigDecimal unitRate;
  @Column(precision = 6, scale = 3) public BigDecimal gstRate;
  @Column(nullable = false) public LocalDate invoiceDate;
  @Column(nullable = false, precision = 12, scale = 2) public BigDecimal taxableAmount;
  @Column(nullable = false, precision = 12, scale = 2) public BigDecimal gstAmount;
  @Column(nullable = false, precision = 12, scale = 2) public BigDecimal totalAmount;
  @Column(nullable = false, length = 20) public String paymentStatus;
  @Column(nullable = false) public boolean cancelled;
  public Instant createdAt;
}
