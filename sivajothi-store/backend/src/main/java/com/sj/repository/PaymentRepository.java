package com.sj.repository;

import com.sj.entity.Payment;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
  List<Payment> findByInvoiceIdOrderByRecordedAtDesc(Long invoiceId);
  List<Payment> findByCancelledFalse();
  List<Payment> findByRecordedAtGreaterThanEqualAndRecordedAtLessThanAndCancelledFalse(java.time.Instant from, java.time.Instant to);
}
