package com.sj.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.math.BigDecimal;

@Entity
@Table(name = "product")
public class Product {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
  public String name;
  public int stock;
  public int reserved;
  public int reorderLevel;
  @Version public int version;
  public String imagePath;
  public String description;
  public String category;
  public BigDecimal price;
  public String hsnCode;
  public Boolean active = true;
}
