package com.sj.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "admin_activity")
public class AdminActivity {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
  @Column(nullable = false, length = 100) public String administrator;
  @Column(nullable = false, length = 80) public String action;
  @Column(nullable = false, length = 180) public String target;
  @Column(nullable = false) public Instant createdAt;
}
