package com.sj.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "enquiry_note")
public class EnquiryNote {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
  @Column(nullable = false) public Long enquiryId;
  @Column(nullable = false, length = 1000) public String note;
  @Column(nullable = false, length = 100) public String createdBy;
  @Column(nullable = false) public Instant createdAt;
}
