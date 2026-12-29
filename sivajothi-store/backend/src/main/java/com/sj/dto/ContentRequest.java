package com.sj.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ContentRequest(@NotBlank @Size(max=100) String key, @NotBlank @Size(max=30000) String value) {}
