package com.sj.repository;

import com.sj.entity.AdminActivity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminActivityRepository extends JpaRepository<AdminActivity, Long> {
  List<AdminActivity> findTop8ByOrderByCreatedAtDesc();
}
