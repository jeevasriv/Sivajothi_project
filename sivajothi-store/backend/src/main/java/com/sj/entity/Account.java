package com.sj.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.springframework.data.domain.Persistable;

@Entity
@Table(name = "account")
public class Account implements Persistable<String> {
  @Id public String email;
  public String name;
  public String passwordHash;
  public String phone;
  public String address;
  public String customerGstin;
  public Boolean active = true;

  @Override public String getId() { return email; }
  @Override public boolean isNew() { return true; }
}
