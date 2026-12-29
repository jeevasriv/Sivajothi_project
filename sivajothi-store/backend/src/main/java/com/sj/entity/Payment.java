package com.sj.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity @Table(name = "payment")
public class Payment {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
  @Column(nullable = false) public Long invoiceId;
  @Column(nullable = false, precision = 12, scale = 2) public BigDecimal amount;
  @Column(nullable = false, length = 20) public String method;
  @Column(length = 200) public String reference;
  @Column(nullable = false) public Instant recordedAt;
  @Column(nullable = false, length = 100) public String recordedBy;
  public boolean cancelled;
  public Instant cancelledAt;
  public String cancelledBy;
}
