package com.luis.jobportal.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ApplicationRequest(
        @NotBlank(message = "Cover letter is required")
        @Size(min = 10, max = 5000, message = "Cover letter must be between 10 and 5,000 characters")
        String coverLetter,

        @Size(max = 500, message = "Resume URL must be at most 500 characters")
        String resumeUrl
) {
}
