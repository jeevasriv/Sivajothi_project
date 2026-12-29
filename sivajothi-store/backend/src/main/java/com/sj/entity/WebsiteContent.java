package com.sj.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "website_content")
public class WebsiteContent {
  @Id @Column(length = 100) public String contentKey;
  @Column(nullable = false, columnDefinition = "TEXT") public String contentValue;
  public String updatedBy;
  public Instant updatedAt;
}
