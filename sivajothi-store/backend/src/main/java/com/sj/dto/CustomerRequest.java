package com.sj.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CustomerRequest(@NotBlank @Size(max=100) String name, @Size(max=30) String phone,
    @Size(max=500) String address, boolean active) {}
