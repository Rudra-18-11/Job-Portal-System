package com.luis.jobportal.dto;

import com.luis.jobportal.entity.JobStatus;
import jakarta.validation.constraints.NotNull;

public record JobStatusUpdateRequest(
        @NotNull(message = "Job status is required")
        JobStatus status
) {
}
