package com.sj.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "document_record")
public class DocumentRecord {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
  @Column(nullable = false, length = 180) public String originalName;
  @Column(nullable = false, unique = true, length = 100) public String storageName;
  @Column(nullable = false, length = 120) public String contentType;
  @Column(nullable = false) public long sizeBytes;
  @Column(nullable = false, length = 80) public String category;
  public String customerEmail;
  public Long orderId;
  public boolean deleted;
  public Instant uploadedAt;
  public String uploadedBy;
}
