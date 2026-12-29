package com.sj.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "blog")
public class Blog {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
  @Column(nullable = false, length = 180) public String title;
  @Column(nullable = false, columnDefinition = "TEXT") public String content;
  @Column(length = 100) public String category;
  @Column(length = 500) public String coverImagePath;
  @Column(nullable = false) public boolean published;
  public Instant publicationDate;
  @Column(nullable = false) public Instant createdAt;
  public Instant updatedAt;
}
