package com.sj.repository;

import com.sj.entity.Blog;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BlogRepository extends JpaRepository<Blog, Long> {
  List<Blog> findByPublishedTrueOrderByPublicationDateDesc();
}
