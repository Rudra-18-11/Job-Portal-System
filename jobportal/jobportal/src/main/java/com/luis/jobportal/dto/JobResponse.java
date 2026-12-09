package com.luis.jobportal.dto;

import com.luis.jobportal.entity.EmploymentType;
import com.luis.jobportal.entity.ExperienceLevel;
import com.luis.jobportal.entity.JobStatus;
import com.luis.jobportal.entity.WorkMode;
import java.time.Instant;

public record JobResponse(
        Long id,
        Long recruiterId,
        String recruiterName,
        String title,
        String companyName,
        String location,
        EmploymentType employmentType,
        WorkMode workMode,
        ExperienceLevel experienceLevel,
        Integer salaryMin,
        Integer salaryMax,
        String skillsRequired,
        String description,
        JobStatus status,
        long applicationCount,
        boolean hasApplied,
        Instant createdAt,
        Instant updatedAt
) {
}
