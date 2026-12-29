package com.sj.repository;

import com.sj.entity.EnquiryNote;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnquiryNoteRepository extends JpaRepository<EnquiryNote, Long> {
  List<EnquiryNote> findByEnquiryIdOrderByCreatedAtDesc(Long enquiryId);
}
