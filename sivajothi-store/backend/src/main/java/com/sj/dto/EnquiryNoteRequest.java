package com.sj.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EnquiryNoteRequest(@NotBlank @Size(max=1000) String note) {}
