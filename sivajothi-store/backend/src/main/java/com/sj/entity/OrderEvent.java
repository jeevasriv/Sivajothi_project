package com.sj.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.Instant;

@Entity(name = "OrderEvent")
@jakarta.persistence.Table(name = "order_event")
public class OrderEvent {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
  public Long orderId;
  @Enumerated(EnumType.STRING) public OrderStatus status;
  public String changedBy;
  public Instant createdAt;
}
