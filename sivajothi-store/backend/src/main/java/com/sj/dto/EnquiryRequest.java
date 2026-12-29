package com.sj.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record EnquiryRequest(@NotBlank @Size(max=100) String name, @Size(max=100) String company,
    @Email @Size(max=100) String email, @NotBlank @Pattern(regexp="[0-9+ ()-]{8,24}") String phone,
    @NotBlank @Size(max=4000) String description, @Size(max=2000) String requirements) {}
