package com.sj.repository;

import com.sj.entity.QuotationItem;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuotationItemRepository extends JpaRepository<QuotationItem, Long> {
  List<QuotationItem> findByQuotationIdOrderById(Long quotationId);
}
