package com.sj.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "orders")
public class Order {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
  public String customer;
  public Long productId;
  public String productNameSnapshot;
  public int quantity;
  public BigDecimal unitPriceSnapshot;
  public BigDecimal totalAmount = BigDecimal.ZERO;
  @Enumerated(EnumType.STRING) public OrderStatus status;
  public Instant createdAt;
  @Version public int version;
}
