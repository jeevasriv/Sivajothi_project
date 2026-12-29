package com.sj.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "enquiry")
public class Enquiry {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
  @Column(nullable = false, length = 100) public String name;
  public String company;
  public String email;
  @Column(nullable = false, length = 30) public String phone;
  @Column(nullable = false, length = 4000) public String description;
  @Column(length = 2000) public String requirements;
  @Column(nullable = false, length = 20) public String status = "NEW";
  public Instant createdAt;
  public Instant updatedAt;
}
