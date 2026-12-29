package com.sj.repository;

import com.sj.entity.Invoice;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
  List<Invoice> findByCustomerEmailOrderByInvoiceDateDesc(String email);
  List<Invoice> findByInvoiceDateBetween(LocalDate start, LocalDate end);
}
