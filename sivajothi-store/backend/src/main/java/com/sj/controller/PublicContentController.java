package com.sj.controller;

import com.sj.dto.EnquiryRequest;
import com.sj.entity.Blog;
import com.sj.entity.Enquiry;
import com.sj.repository.BlogRepository;
import com.sj.repository.WebsiteContentRepository;
import com.sj.service.AdminModuleService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
public class PublicContentController {
  private final BlogRepository blogs;private final WebsiteContentRepository content;private final AdminModuleService modules;
  public PublicContentController(BlogRepository b,WebsiteContentRepository c,AdminModuleService m){blogs=b;content=c;modules=m;}
  @GetMapping("/api/blogs") public List<Blog> publishedBlogs(){return blogs.findByPublishedTrueOrderByPublicationDateDesc();}
  @GetMapping("/api/blogs/{id}") public Blog blog(@PathVariable long id){return blogs.findById(id).filter(b->b.published).orElseThrow(()->new org.springframework.web.server.ResponseStatusException(HttpStatus.NOT_FOUND));}
  @GetMapping("/api/content") public Map<String,String> content(){return content.findAll().stream().collect(Collectors.toMap(c->c.contentKey,c->c.contentValue));}
  @PostMapping("/api/enquiries") @ResponseStatus(HttpStatus.CREATED) public Enquiry enquiry(@Valid @RequestBody EnquiryRequest in){return modules.addEnquiry(in);}
}
