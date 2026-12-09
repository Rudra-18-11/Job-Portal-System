package com.luis.jobportal;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.luis.jobportal.dto.ApplicationRequest;
import com.luis.jobportal.dto.ApplicationStatusUpdateRequest;
import com.luis.jobportal.dto.AuthLoginRequest;
import com.luis.jobportal.dto.AuthRegisterRequest;
import com.luis.jobportal.dto.JobRequest;
import com.luis.jobportal.dto.JobStatusUpdateRequest;
import com.luis.jobportal.entity.ApplicationStatus;
import com.luis.jobportal.entity.EmploymentType;
import com.luis.jobportal.entity.ExperienceLevel;
import com.luis.jobportal.entity.JobStatus;
import com.luis.jobportal.entity.Role;
import com.luis.jobportal.entity.WorkMode;
import com.luis.jobportal.repository.ApplicationRepository;
import com.luis.jobportal.repository.JobRepository;
import com.luis.jobportal.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class JobPortalIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private UserRepository userRepository;

    @BeforeEach
    void cleanDatabase() {
        applicationRepository.deleteAll();
        jobRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void endToEndRecruiterAndJobSeekerWorkflow() throws Exception {
        String recruiterToken = registerAndGetToken(new AuthRegisterRequest(
                "Priya Nair",
                "priya@techcorp.io",
                "Secret123!",
                Role.RECRUITER,
                "TechCorp",
                "Engineering Manager",
                null,
                "Bengaluru"
        ));

        String otherRecruiterToken = registerAndGetToken(new AuthRegisterRequest(
                "Samir Rao",
                "samir@othercorp.io",
                "Secret123!",
                Role.RECRUITER,
                "OtherCorp",
                "Talent Lead",
                null,
                "Mumbai"
        ));

        String seekerToken = registerAndGetToken(new AuthRegisterRequest(
                "Rohan Verma",
                "rohan@devmail.io",
                "Secret123!",
                Role.JOB_SEEKER,
                null,
                "Java & React Developer",
                "Java, Spring Boot, React, MySQL",
                "Pune"
        ));

        // Job seeker cannot create a job posting (403)
        JobRequest jobRequest = new JobRequest(
                "Backend Java Developer",
                "TechCorp",
                "Bengaluru, India",
                EmploymentType.FULL_TIME,
                WorkMode.HYBRID,
                ExperienceLevel.MID,
                1500000,
                2400000,
                "Java, Spring Boot, MySQL",
                "Build scalable REST APIs using Java, Spring Boot, and MySQL.",
                JobStatus.OPEN
        );

        mockMvc.perform(post("/api/jobs")
                        .header("Authorization", "Bearer " + seekerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(jobRequest)))
                .andExpect(status().isForbidden());

        // Recruiter creates a job posting (201)
        MvcResult createJobResult = mockMvc.perform(post("/api/jobs")
                        .header("Authorization", "Bearer " + recruiterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(jobRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title", is("Backend Java Developer")))
                .andExpect(jsonPath("$.companyName", is("TechCorp")))
                .andExpect(jsonPath("$.status", is("OPEN")))
                .andReturn();

        long jobId = readId(createJobResult);

        // Public browse & keyword filter finds the posted job
        mockMvc.perform(get("/api/jobs")
                        .param("q", "Spring Boot")
                        .param("workMode", "HYBRID"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements", is(1)))
                .andExpect(jsonPath("$.content[0].title", is("Backend Java Developer")));

        // Another recruiter cannot edit or delete someone else's job (403)
        mockMvc.perform(put("/api/jobs/{id}", jobId)
                        .header("Authorization", "Bearer " + otherRecruiterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(jobRequest)))
                .andExpect(status().isForbidden());

        // Recruiter cannot apply to a job (403)
        ApplicationRequest applyRequest = new ApplicationRequest(
                "I have 3 years of Spring Boot and MySQL experience building REST services.",
                "https://example.com/rohan-cv.pdf"
        );

        mockMvc.perform(post("/api/jobs/{jobId}/applications", jobId)
                        .header("Authorization", "Bearer " + recruiterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(applyRequest)))
                .andExpect(status().isForbidden());

        // Job seeker applies successfully (201)
        MvcResult applyResult = mockMvc.perform(post("/api/jobs/{jobId}/applications", jobId)
                        .header("Authorization", "Bearer " + seekerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(applyRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status", is("APPLIED")))
                .andExpect(jsonPath("$.applicantName", is("Rohan Verma")))
                .andReturn();

        long applicationId = readId(applyResult);

        // Duplicate application is rejected with 409 Conflict
        mockMvc.perform(post("/api/jobs/{jobId}/applications", jobId)
                        .header("Authorization", "Bearer " + seekerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(applyRequest)))
                .andExpect(status().isConflict());

        // Authenticated job seeker sees hasApplied = true when viewing job
        mockMvc.perform(get("/api/jobs/{id}", jobId)
                        .header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hasApplied", is(true)))
                .andExpect(jsonPath("$.applicationCount", is(1)));

        // Recruiter views applicants and shortlists the candidate
        mockMvc.perform(get("/api/jobs/{jobId}/applications", jobId)
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].applicantEmail", is("rohan@devmail.io")));

        mockMvc.perform(patch("/api/applications/{id}/status", applicationId)
                        .header("Authorization", "Bearer " + recruiterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new ApplicationStatusUpdateRequest(ApplicationStatus.SHORTLISTED))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("SHORTLISTED")));

        // Job seeker sees updated SHORTLISTED status in My Applications
        mockMvc.perform(get("/api/applications/me")
                        .header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].status", is("SHORTLISTED")));

        // Recruiter closes the job
        mockMvc.perform(patch("/api/jobs/{id}/status", jobId)
                        .header("Authorization", "Bearer " + recruiterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new JobStatusUpdateRequest(JobStatus.CLOSED))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("CLOSED")));

        // Closed job no longer appears in default OPEN browse results
        mockMvc.perform(get("/api/jobs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements", is(0)));

        // Job seeker withdraws application
        mockMvc.perform(delete("/api/applications/{id}", applicationId)
                        .header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isNoContent());

        // Login endpoint works with existing credentials
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new AuthLoginRequest("priya@techcorp.io", "Secret123!"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role", is("RECRUITER")));
    }

    private String registerAndGetToken(AuthRegisterRequest request) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asString();
    }

    private long readId(MvcResult result) throws Exception {
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("id").asLong();
    }
}
