package com.sj.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record QuotationItemRequest(Long productId, @NotBlank @Size(max=180) String description,
    @Min(1) int quantity, @DecimalMin("0.00") BigDecimal rate) {}
