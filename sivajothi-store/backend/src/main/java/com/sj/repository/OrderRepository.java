package com.sj.repository;

import com.sj.entity.Order;
import java.util.List;
import java.time.Instant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, Long> {
  List<Order> findByCustomerOrderByIdDesc(String customer);
  List<Order> findTop8ByOrderByIdDesc();
  long countByStatus(com.sj.entity.OrderStatus status);
  List<Order> findByCreatedAtGreaterThanEqualAndCreatedAtLessThan(Instant from, Instant to);
}
