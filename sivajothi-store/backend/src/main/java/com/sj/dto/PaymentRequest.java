package com.sj.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record PaymentRequest(@DecimalMin(value="0.01") BigDecimal amount,
    @NotBlank String method, @Size(max=200) String reference) {}
