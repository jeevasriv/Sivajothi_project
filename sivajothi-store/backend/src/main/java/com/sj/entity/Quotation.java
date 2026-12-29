package com.sj.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.LocalDate;
import java.math.BigDecimal;

@Entity
@Table(name = "quotation")
public class Quotation {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
  @NotBlank @Size(max = 100) public String name;
  @Size(max = 100) public String email;
  @Size(max = 100) public String company;
  @NotBlank @Pattern(regexp = "[0-9+ ]{8,20}") public String phone;
  @NotBlank @Size(max = 100) public String product;
  @Size(max = 60) public String size;
  @Size(max = 10) public String flute;
  @Min(1) public int quantity;
  @Size(max = 1000) public String details;
  public String status = "NEW";
  public Instant createdAt;
  public BigDecimal subtotal = BigDecimal.ZERO;
  public BigDecimal gstRate = BigDecimal.ZERO;
  public BigDecimal gstAmount = BigDecimal.ZERO;
  public BigDecimal totalAmount = BigDecimal.ZERO;
  public LocalDate validUntil;
  @Size(max = 4000) public String terms;
  public Long sourceEnquiryId;
  public Long convertedOrderId;
}
