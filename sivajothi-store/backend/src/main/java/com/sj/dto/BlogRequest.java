package com.sj.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public record BlogRequest(@NotBlank @Size(max=180) String title, @NotBlank @Size(max=30000) String content,
    @Size(max=100) String category, @Size(max=500) String coverImagePath,
    boolean published, Instant publicationDate) {}
