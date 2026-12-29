package com.sj.repository;

import com.sj.entity.OrderEvent;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderEventRepository extends JpaRepository<OrderEvent, Long> {
  List<OrderEvent> findByOrderIdOrderById(Long orderId);
}
