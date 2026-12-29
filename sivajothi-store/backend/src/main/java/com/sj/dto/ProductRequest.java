package com.sj.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ProductRequest(
    @NotBlank @Size(max = 100) String name,
    @Min(0) int stock,
    @Min(0) int reorderLevel,
    @Size(max = 500) String imagePath,
    @Size(max = 4000) String description,
    @Size(max = 100) String category,
    @DecimalMin("0.00") BigDecimal price,
    @Size(max = 30) String hsnCode) {}
