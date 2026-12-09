package com.luis.jobportal.dto;

import com.luis.jobportal.entity.ApplicationStatus;
import com.luis.jobportal.entity.EmploymentType;
import com.luis.jobportal.entity.JobStatus;
import com.luis.jobportal.entity.WorkMode;
import java.time.Instant;

public record ApplicationResponse(
        Long id,
        Long jobId,
        String jobTitle,
        String companyName,
        String jobLocation,
        EmploymentType employmentType,
        WorkMode workMode,
        JobStatus jobStatus,
        Long applicantId,
        String applicantName,
        String applicantEmail,
        String applicantHeadline,
        String applicantSkills,
        String applicantLocation,
        String coverLetter,
        String resumeUrl,
        ApplicationStatus status,
        Instant appliedAt,
        Instant updatedAt
) {
}
