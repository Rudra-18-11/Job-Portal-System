package com.luis.jobportal.config;

import com.luis.jobportal.entity.Application;
import com.luis.jobportal.entity.ApplicationStatus;
import com.luis.jobportal.entity.EmploymentType;
import com.luis.jobportal.entity.ExperienceLevel;
import com.luis.jobportal.entity.Job;
import com.luis.jobportal.entity.JobStatus;
import com.luis.jobportal.entity.Role;
import com.luis.jobportal.entity.User;
import com.luis.jobportal.entity.WorkMode;
import com.luis.jobportal.repository.ApplicationRepository;
import com.luis.jobportal.repository.JobRepository;
import com.luis.jobportal.repository.UserRepository;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Profile("!test")
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserRepository userRepository,
            JobRepository jobRepository,
            ApplicationRepository applicationRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        User recruiter1 = new User();
        recruiter1.setFullName("Elena Vance");
        recruiter1.setEmail("recruiter@acme.dev");
        recruiter1.setPasswordHash(passwordEncoder.encode("Password123!"));
        recruiter1.setRole(Role.RECRUITER);
        recruiter1.setCompanyName("Acme Cloud Systems");
        recruiter1.setHeadline("Technical Talent Lead at Acme Cloud");
        recruiter1.setLocation("Bengaluru, India");
        recruiter1 = userRepository.save(recruiter1);

        User recruiter2 = new User();
        recruiter2.setFullName("Marcus Chen");
        recruiter2.setEmail("talent@novafin.dev");
        recruiter2.setPasswordHash(passwordEncoder.encode("Password123!"));
        recruiter2.setRole(Role.RECRUITER);
        recruiter2.setCompanyName("NovaFin Technologies");
        recruiter2.setHeadline("Engineering Hiring Partner");
        recruiter2.setLocation("Remote");
        recruiter2 = userRepository.save(recruiter2);

        User seeker = new User();
        seeker.setFullName("Aarav Sharma");
        seeker.setEmail("seeker@demo.dev");
        seeker.setPasswordHash(passwordEncoder.encode("Password123!"));
        seeker.setRole(Role.JOB_SEEKER);
        seeker.setHeadline("Full-Stack Java & React Engineer");
        seeker.setSkills("Java, Spring Boot, React, MySQL, REST APIs, Docker");
        seeker.setLocation("Hyderabad, India");
        seeker = userRepository.save(seeker);

        Job j1 = createJob(
                recruiter1,
                "Senior Java Spring Boot Engineer",
                "Acme Cloud Systems",
                "Bengaluru, India",
                EmploymentType.FULL_TIME,
                WorkMode.HYBRID,
                ExperienceLevel.SENIOR,
                2200000,
                3400000,
                "Java, Spring Boot, MySQL, JPA, REST APIs, Microservices",
                """
                We are looking for a Senior Java Spring Boot Engineer to design and scale core platform APIs.

                Responsibilities:
                - Architect resilient REST services with Java 21+, Spring Boot, and Spring Security.
                - Optimize MySQL schemas, indexes, and JPA queries for high-throughput workloads.
                - Collaborate with React frontend engineers on clean API contracts and observability.

                Requirements:
                - 4+ years building production Java/Spring Boot backends.
                - Strong relational database design experience with MySQL or PostgreSQL.
                """
        );

        Job j2 = createJob(
                recruiter1,
                "Frontend React Developer",
                "Acme Cloud Systems",
                "Bengaluru, India",
                EmploymentType.FULL_TIME,
                WorkMode.REMOTE,
                ExperienceLevel.MID,
                1400000,
                2200000,
                "React, TypeScript, CSS Grid, REST APIs, Accessibility",
                """
                Join our product engineering team to build fast, accessible web workflows for enterprise hiring teams.

                Responsibilities:
                - Build modular React interfaces backed by Spring Boot REST APIs.
                - Champion semantic HTML, keyboard accessibility, and responsive CSS architecture.
                - Partner with designers to refine search, filtering, and dashboard experiences.
                """
        );

        Job j3 = createJob(
                recruiter2,
                "Full Stack Engineer (Spring Boot + React)",
                "NovaFin Technologies",
                "Pune, India",
                EmploymentType.FULL_TIME,
                WorkMode.HYBRID,
                ExperienceLevel.MID,
                1600000,
                2600000,
                "Java, Spring Boot, React, MySQL, JWT, Git",
                """
                NovaFin is expanding our payments and merchant onboarding suite.

                What you will do:
                - Deliver end-to-end features across Spring Boot microservices and React SPAs.
                - Design secure JWT authentication flows and role-based access controls.
                - Write thorough integration tests using JUnit and MockMvc.
                """
        );

        Job j4 = createJob(
                recruiter2,
                "Backend Engineering Intern",
                "NovaFin Technologies",
                "Remote",
                EmploymentType.INTERNSHIP,
                WorkMode.REMOTE,
                ExperienceLevel.ENTRY,
                360000,
                480000,
                "Java, Spring Boot, SQL, REST, Unit Testing",
                """
                A 6-month hands-on internship working directly with senior backend engineers on RESTful APIs and MySQL data pipelines.
                Strong fundamentals in Java, OOP, HTTP, and SQL required.
                """
        );

        List<Job> savedJobs = jobRepository.saveAll(List.of(j1, j2, j3, j4));

        Application sampleApp = new Application();
        sampleApp.setJob(savedJobs.get(2));
        sampleApp.setApplicant(seeker);
        sampleApp.setCoverLetter(
                "I have 3 years of experience building RESTful services with Java, Spring Boot, and MySQL alongside React frontends."
        );
        sampleApp.setResumeUrl("https://example.com/resumes/aarav-sharma.pdf");
        sampleApp.setStatus(ApplicationStatus.REVIEWING);
        applicationRepository.save(sampleApp);
    }

    private static Job createJob(
            User recruiter,
            String title,
            String companyName,
            String location,
            EmploymentType employmentType,
            WorkMode workMode,
            ExperienceLevel experienceLevel,
            Integer salaryMin,
            Integer salaryMax,
            String skillsRequired,
            String description
    ) {
        Job job = new Job();
        job.setRecruiter(recruiter);
        job.setTitle(title);
        job.setCompanyName(companyName);
        job.setLocation(location);
        job.setEmploymentType(employmentType);
        job.setWorkMode(workMode);
        job.setExperienceLevel(experienceLevel);
        job.setSalaryMin(salaryMin);
        job.setSalaryMax(salaryMax);
        job.setSkillsRequired(skillsRequired);
        job.setDescription(description.trim());
        job.setStatus(JobStatus.OPEN);
        return job;
    }
}
