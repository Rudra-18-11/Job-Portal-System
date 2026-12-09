package com.luis.jobportal.dto;

import com.luis.jobportal.entity.EmploymentType;
import com.luis.jobportal.entity.ExperienceLevel;
import com.luis.jobportal.entity.JobStatus;
import com.luis.jobportal.entity.WorkMode;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record JobRequest(
        @NotBlank(message = "Job title is required")
        @Size(min = 3, max = 160, message = "Title must be between 3 and 160 characters")
        String title,

        @Size(max = 150, message = "Company name must be at most 150 characters")
        String companyName,

        @NotBlank(message = "Location is required")
        @Size(max = 120, message = "Location must be at most 120 characters")
        String location,

        @NotNull(message = "Employment type is required")
        EmploymentType employmentType,

        @NotNull(message = "Work mode is required")
        WorkMode workMode,

        @NotNull(message = "Experience level is required")
        ExperienceLevel experienceLevel,

        @Min(value = 0, message = "Minimum salary cannot be negative")
        Integer salaryMin,

        @Min(value = 0, message = "Maximum salary cannot be negative")
        Integer salaryMax,

        @Size(max = 500, message = "Skills list must be at most 500 characters")
        String skillsRequired,

        @NotBlank(message = "Job description is required")
        @Size(min = 20, max = 10000, message = "Description must be between 20 and 10,000 characters")
        String description,

        JobStatus status
) {
}
