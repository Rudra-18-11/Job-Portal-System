package com.luis.jobportal.service;

import com.luis.jobportal.dto.JobRequest;
import com.luis.jobportal.dto.JobResponse;
import com.luis.jobportal.dto.PagedResponse;
import com.luis.jobportal.entity.EmploymentType;
import com.luis.jobportal.entity.ExperienceLevel;
import com.luis.jobportal.entity.Job;
import com.luis.jobportal.entity.JobStatus;
import com.luis.jobportal.entity.Role;
import com.luis.jobportal.entity.User;
import com.luis.jobportal.entity.WorkMode;
import com.luis.jobportal.exception.BadRequestException;
import com.luis.jobportal.exception.ForbiddenActionException;
import com.luis.jobportal.exception.ResourceNotFoundException;
import com.luis.jobportal.repository.ApplicationRepository;
import com.luis.jobportal.repository.JobRepository;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final CurrentUserService currentUserService;

    public JobService(
            JobRepository jobRepository,
            ApplicationRepository applicationRepository,
            CurrentUserService currentUserService
    ) {
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public PagedResponse<JobResponse> browseJobs(
            String q,
            String location,
            EmploymentType employmentType,
            WorkMode workMode,
            ExperienceLevel experienceLevel,
            JobStatus status,
            int page,
            int size
    ) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 50);
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));

        JobStatus targetStatus = status != null ? status : JobStatus.OPEN;
        Specification<Job> spec = buildSearchSpec(q, location, employmentType, workMode, experienceLevel, targetStatus);
        Page<Job> jobPage = jobRepository.findAll(spec, pageable);

        List<Job> jobs = jobPage.getContent();
        List<JobResponse> content = mapJobsWithMetadata(jobs);

        return new PagedResponse<>(
                content,
                jobPage.getNumber(),
                jobPage.getSize(),
                jobPage.getTotalElements(),
                jobPage.getTotalPages(),
                jobPage.isLast()
        );
    }

    @Transactional(readOnly = true)
    public JobResponse getJobById(Long id) {
        Job job = findJobOrThrow(id);
        long count = applicationRepository.countByJobId(id);
        boolean hasApplied = currentUserService.getOptionalCurrentUser()
                .filter(u -> u.getRole() == Role.JOB_SEEKER)
                .map(u -> applicationRepository.existsByJobIdAndApplicantId(id, u.getId()))
                .orElse(false);

        return DtoMapper.toJobResponse(job, count, hasApplied);
    }

    @Transactional(readOnly = true)
    public List<JobResponse> getMyPostedJobs() {
        User recruiter = requireRecruiter();
        List<Job> jobs = jobRepository.findByRecruiterIdOrderByCreatedAtDesc(recruiter.getId());
        return mapJobsWithMetadata(jobs);
    }

    @Transactional
    public JobResponse createJob(JobRequest request) {
        User recruiter = requireRecruiter();
        validateSalaryRange(request.salaryMin(), request.salaryMax());

        String companyName = resolveCompanyName(request.companyName(), recruiter);

        Job job = new Job();
        job.setRecruiter(recruiter);
        job.setTitle(request.title().trim());
        job.setCompanyName(companyName);
        job.setLocation(request.location().trim());
        job.setEmploymentType(request.employmentType());
        job.setWorkMode(request.workMode());
        job.setExperienceLevel(request.experienceLevel());
        job.setSalaryMin(request.salaryMin());
        job.setSalaryMax(request.salaryMax());
        job.setSkillsRequired(trimToNull(request.skillsRequired()));
        job.setDescription(request.description().trim());
        job.setStatus(request.status() != null ? request.status() : JobStatus.OPEN);

        Job saved = jobRepository.save(job);
        return DtoMapper.toJobResponse(saved, 0L, false);
    }

    @Transactional
    public JobResponse updateJob(Long id, JobRequest request) {
        User recruiter = requireRecruiter();
        Job job = findJobOrThrow(id);
        verifyOwnership(job, recruiter);
        validateSalaryRange(request.salaryMin(), request.salaryMax());

        String companyName = resolveCompanyName(request.companyName(), recruiter);

        job.setTitle(request.title().trim());
        job.setCompanyName(companyName);
        job.setLocation(request.location().trim());
        job.setEmploymentType(request.employmentType());
        job.setWorkMode(request.workMode());
        job.setExperienceLevel(request.experienceLevel());
        job.setSalaryMin(request.salaryMin());
        job.setSalaryMax(request.salaryMax());
        job.setSkillsRequired(trimToNull(request.skillsRequired()));
        job.setDescription(request.description().trim());
        if (request.status() != null) {
            job.setStatus(request.status());
        }

        Job updated = jobRepository.save(job);
        long count = applicationRepository.countByJobId(updated.getId());
        return DtoMapper.toJobResponse(updated, count, false);
    }

    @Transactional
    public JobResponse updateJobStatus(Long id, JobStatus status) {
        User recruiter = requireRecruiter();
        Job job = findJobOrThrow(id);
        verifyOwnership(job, recruiter);

        job.setStatus(status);
        Job updated = jobRepository.save(job);
        long count = applicationRepository.countByJobId(updated.getId());
        return DtoMapper.toJobResponse(updated, count, false);
    }

    @Transactional
    public void deleteJob(Long id) {
        User recruiter = requireRecruiter();
        Job job = findJobOrThrow(id);
        verifyOwnership(job, recruiter);
        jobRepository.delete(job);
    }

    public Job findJobOrThrow(Long id) {
        return jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + id));
    }

    public void verifyOwnership(Job job, User recruiter) {
        if (!job.getRecruiter().getId().equals(recruiter.getId())) {
            throw new ForbiddenActionException("You can only manage jobs that you posted");
        }
    }

    private User requireRecruiter() {
        User user = currentUserService.getRequiredCurrentUser();
        if (user.getRole() != Role.RECRUITER) {
            throw new ForbiddenActionException("Only recruiter accounts can perform this action");
        }
        return user;
    }

    private List<JobResponse> mapJobsWithMetadata(List<Job> jobs) {
        if (jobs.isEmpty()) {
            return List.of();
        }
        List<Long> jobIds = jobs.stream().map(Job::getId).toList();

        Map<Long, Long> counts = new HashMap<>();
        for (Object[] row : applicationRepository.countApplicationsByJobIds(jobIds)) {
            counts.put((Long) row[0], (Long) row[1]);
        }

        Optional<User> currentUser = currentUserService.getOptionalCurrentUser();
        Set<Long> appliedIds = new HashSet<>();
        if (currentUser.isPresent() && currentUser.get().getRole() == Role.JOB_SEEKER) {
            appliedIds.addAll(applicationRepository.findAppliedJobIds(currentUser.get().getId(), jobIds));
        }

        return jobs.stream()
                .map(job -> DtoMapper.toJobResponse(
                        job,
                        counts.getOrDefault(job.getId(), 0L),
                        appliedIds.contains(job.getId())
                ))
                .toList();
    }

    private Specification<Job> buildSearchSpec(
            String q,
            String location,
            EmploymentType employmentType,
            WorkMode workMode,
            ExperienceLevel experienceLevel,
            JobStatus status
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("status"), status));

            if (q != null && !q.isBlank()) {
                String pattern = "%" + q.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(root.get("companyName")), pattern),
                        cb.like(cb.lower(cb.coalesce(root.get("skillsRequired"), "")), pattern),
                        cb.like(cb.lower(root.get("description")), pattern)
                ));
            }

            if (location != null && !location.isBlank()) {
                String locPattern = "%" + location.trim().toLowerCase() + "%";
                predicates.add(cb.like(cb.lower(root.get("location")), locPattern));
            }

            if (employmentType != null) {
                predicates.add(cb.equal(root.get("employmentType"), employmentType));
            }

            if (workMode != null) {
                predicates.add(cb.equal(root.get("workMode"), workMode));
            }

            if (experienceLevel != null) {
                predicates.add(cb.equal(root.get("experienceLevel"), experienceLevel));
            }

            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }

    private static void validateSalaryRange(Integer salaryMin, Integer salaryMax) {
        if (salaryMin != null && salaryMax != null && salaryMin > salaryMax) {
            throw new BadRequestException("Minimum salary cannot exceed maximum salary");
        }
    }

    private static String resolveCompanyName(String requestedCompany, User recruiter) {
        if (requestedCompany != null && !requestedCompany.isBlank()) {
            return requestedCompany.trim();
        }
        if (recruiter.getCompanyName() != null && !recruiter.getCompanyName().isBlank()) {
            return recruiter.getCompanyName().trim();
        }
        throw new BadRequestException("Company name is required");
    }

    private static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
