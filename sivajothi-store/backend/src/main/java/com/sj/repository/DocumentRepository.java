package com.sj.repository;

import com.sj.entity.DocumentRecord;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentRepository extends JpaRepository<DocumentRecord, Long> {
  List<DocumentRecord> findByDeletedFalseOrderByUploadedAtDesc();
}
