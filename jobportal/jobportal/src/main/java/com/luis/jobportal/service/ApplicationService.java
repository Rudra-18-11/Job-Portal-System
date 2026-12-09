package com.luis.jobportal.service;

import com.luis.jobportal.dto.ApplicationRequest;
import com.luis.jobportal.dto.ApplicationResponse;
import com.luis.jobportal.entity.Application;
import com.luis.jobportal.entity.ApplicationStatus;
import com.luis.jobportal.entity.Job;
import com.luis.jobportal.entity.JobStatus;
import com.luis.jobportal.entity.Role;
import com.luis.jobportal.entity.User;
import com.luis.jobportal.exception.BadRequestException;
import com.luis.jobportal.exception.DuplicateResourceException;
import com.luis.jobportal.exception.ForbiddenActionException;
import com.luis.jobportal.exception.ResourceNotFoundException;
import com.luis.jobportal.repository.ApplicationRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobService jobService;
    private final CurrentUserService currentUserService;

    public ApplicationService(
            ApplicationRepository applicationRepository,
            JobService jobService,
            CurrentUserService currentUserService
    ) {
        this.applicationRepository = applicationRepository;
        this.jobService = jobService;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public ApplicationResponse applyToJob(Long jobId, ApplicationRequest request) {
        User applicant = requireJobSeeker();
        Job job = jobService.findJobOrThrow(jobId);

        if (job.getStatus() != JobStatus.OPEN) {
            throw new BadRequestException("This job opening is no longer accepting applications");
        }

        if (applicationRepository.existsByJobIdAndApplicantId(jobId, applicant.getId())) {
            throw new DuplicateResourceException("You have already applied to this job");
        }

        Application application = new Application();
        application.setJob(job);
        application.setApplicant(applicant);
        application.setCoverLetter(request.coverLetter().trim());
        application.setResumeUrl(trimToNull(request.resumeUrl()));
        application.setStatus(ApplicationStatus.APPLIED);

        Application saved = applicationRepository.save(application);
        return DtoMapper.toApplicationResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getMyApplications() {
        User applicant = requireJobSeeker();
        return applicationRepository.findByApplicantIdWithJobOrderByAppliedAtDesc(applicant.getId())
                .stream()
                .map(DtoMapper::toApplicationResponse)
                .toList();
    }

    @Transactional
    public void withdrawApplication(Long applicationId) {
        User applicant = requireJobSeeker();
        Application application = findApplicationOrThrow(applicationId);

        if (!application.getApplicant().getId().equals(applicant.getId())) {
            throw new ForbiddenActionException("You can only withdraw your own applications");
        }
        if (application.getStatus() == ApplicationStatus.HIRED) {
            throw new BadRequestException("Cannot withdraw an application that has been marked as HIRED");
        }

        applicationRepository.delete(application);
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getApplicationsForJob(Long jobId) {
        User recruiter = requireRecruiter();
        Job job = jobService.findJobOrThrow(jobId);
        jobService.verifyOwnership(job, recruiter);

        return applicationRepository.findByJobIdWithApplicantOrderByAppliedAtDesc(jobId)
                .stream()
                .map(DtoMapper::toApplicationResponse)
                .toList();
    }

    @Transactional
    public ApplicationResponse updateApplicationStatus(Long applicationId, ApplicationStatus newStatus) {
        User recruiter = requireRecruiter();
        Application application = findApplicationOrThrow(applicationId);
        jobService.verifyOwnership(application.getJob(), recruiter);

        application.setStatus(newStatus);
        Application updated = applicationRepository.save(application);
        return DtoMapper.toApplicationResponse(updated);
    }

    private Application findApplicationOrThrow(Long applicationId) {
        return applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + applicationId));
    }

    private User requireJobSeeker() {
        User user = currentUserService.getRequiredCurrentUser();
        if (user.getRole() != Role.JOB_SEEKER) {
            throw new ForbiddenActionException("Only job seeker accounts can perform this action");
        }
        return user;
    }

    private User requireRecruiter() {
        User user = currentUserService.getRequiredCurrentUser();
        if (user.getRole() != Role.RECRUITER) {
            throw new ForbiddenActionException("Only recruiter accounts can perform this action");
        }
        return user;
    }

    private static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
