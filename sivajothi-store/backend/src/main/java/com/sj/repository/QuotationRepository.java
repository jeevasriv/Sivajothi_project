package com.sj.repository;

import com.sj.entity.Quotation;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuotationRepository extends JpaRepository<Quotation, Long> {
  List<Quotation> findTop8ByOrderByIdDesc();
  long countByStatus(String status);
}
