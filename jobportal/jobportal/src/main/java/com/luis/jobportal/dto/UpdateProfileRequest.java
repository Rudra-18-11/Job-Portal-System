package com.luis.jobportal.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 120)
        String fullName,

        @Size(max = 150)
        String companyName,

        @Size(max = 180)
        String headline,

        @Size(max = 500)
        String skills,

        @Size(max = 120)
        String location
) {
}
