package com.sj.controller;

import com.sj.service.SecureFileStorage;
import java.nio.file.Files;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/media")
public class MediaController {
  private final SecureFileStorage storage;public MediaController(SecureFileStorage s){storage=s;}
  @GetMapping("/{name}") public ResponseEntity<FileSystemResource> media(@PathVariable String name){var path=storage.mediaPath(name);if(!Files.isRegularFile(path))return ResponseEntity.notFound().build();String type=name.endsWith(".png")?"image/png":"image/jpeg";return ResponseEntity.ok().contentType(MediaType.parseMediaType(type)).cacheControl(CacheControl.noCache()).body(new FileSystemResource(path));}
}
