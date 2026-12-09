package com.luis.jobportal.service;

import com.luis.jobportal.dto.ApplicationResponse;
import com.luis.jobportal.dto.JobResponse;
import com.luis.jobportal.dto.UserProfileResponse;
import com.luis.jobportal.entity.Application;
import com.luis.jobportal.entity.Job;
import com.luis.jobportal.entity.User;

public final class DtoMapper {

    private DtoMapper() {
    }

    public static UserProfileResponse toUserProfile(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getCompanyName(),
                user.getHeadline(),
                user.getSkills(),
                user.getLocation(),
                user.getCreatedAt()
        );
    }

    public static JobResponse toJobResponse(Job job, long applicationCount, boolean hasApplied) {
        return new JobResponse(
                job.getId(),
                job.getRecruiter().getId(),
                job.getRecruiter().getFullName(),
                job.getTitle(),
                job.getCompanyName(),
                job.getLocation(),
                job.getEmploymentType(),
                job.getWorkMode(),
                job.getExperienceLevel(),
                job.getSalaryMin(),
                job.getSalaryMax(),
                job.getSkillsRequired(),
                job.getDescription(),
                job.getStatus(),
                applicationCount,
                hasApplied,
                job.getCreatedAt(),
                job.getUpdatedAt()
        );
    }

    public static ApplicationResponse toApplicationResponse(Application application) {
        Job job = application.getJob();
        User applicant = application.getApplicant();
        return new ApplicationResponse(
                application.getId(),
                job.getId(),
                job.getTitle(),
                job.getCompanyName(),
                job.getLocation(),
                job.getEmploymentType(),
                job.getWorkMode(),
                job.getStatus(),
                applicant.getId(),
                applicant.getFullName(),
                applicant.getEmail(),
                applicant.getHeadline(),
                applicant.getSkills(),
                applicant.getLocation(),
                application.getCoverLetter(),
                application.getResumeUrl(),
                application.getStatus(),
                application.getAppliedAt(),
                application.getUpdatedAt()
        );
    }
}
