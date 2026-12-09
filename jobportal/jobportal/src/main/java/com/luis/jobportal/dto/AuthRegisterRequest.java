package com.luis.jobportal.dto;

import com.luis.jobportal.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AuthRegisterRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters")
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Please enter a valid email address")
        @Size(max = 180)
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 100, message = "Password must be at least 8 characters")
        String password,

        @NotNull(message = "Role is required")
        Role role,

        @Size(max = 150, message = "Company name must be at most 150 characters")
        String companyName,

        @Size(max = 180, message = "Headline must be at most 180 characters")
        String headline,

        @Size(max = 500, message = "Skills must be at most 500 characters")
        String skills,

        @Size(max = 120, message = "Location must be at most 120 characters")
        String location
) {
}
