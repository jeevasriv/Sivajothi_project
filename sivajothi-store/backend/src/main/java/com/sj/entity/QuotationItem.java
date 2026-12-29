package com.sj.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity @Table(name = "quotation_item")
public class QuotationItem {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
  @Column(nullable = false) public Long quotationId;
  public Long productId;
  @Column(nullable = false, length = 180) public String description;
  @Column(nullable = false) public int quantity;
  @Column(nullable = false, precision = 12, scale = 2) public BigDecimal rate;
  @Column(nullable = false, precision = 12, scale = 2) public BigDecimal amount;
}
