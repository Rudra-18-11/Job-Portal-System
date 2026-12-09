package com.luis.jobportal.repository;

import com.luis.jobportal.entity.Application;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ApplicationRepository extends JpaRepository<Application, Long> {

    boolean existsByJobIdAndApplicantId(Long jobId, Long applicantId);

    Optional<Application> findByJobIdAndApplicantId(Long jobId, Long applicantId);

    @Query("""
            SELECT a FROM Application a
            JOIN FETCH a.job j
            JOIN FETCH j.recruiter
            WHERE a.applicant.id = :applicantId
            ORDER BY a.appliedAt DESC
            """)
    List<Application> findByApplicantIdWithJobOrderByAppliedAtDesc(@Param("applicantId") Long applicantId);

    @Query("""
            SELECT a FROM Application a
            JOIN FETCH a.applicant
            JOIN FETCH a.job j
            WHERE j.id = :jobId
            ORDER BY a.appliedAt DESC
            """)
    List<Application> findByJobIdWithApplicantOrderByAppliedAtDesc(@Param("jobId") Long jobId);

    long countByJobId(Long jobId);

    @Query("""
            SELECT a.job.id, COUNT(a) FROM Application a
            WHERE a.job.id IN :jobIds
            GROUP BY a.job.id
            """)
    List<Object[]> countApplicationsByJobIds(@Param("jobIds") Collection<Long> jobIds);

    @Query("""
            SELECT a.job.id FROM Application a
            WHERE a.applicant.id = :applicantId AND a.job.id IN :jobIds
            """)
    List<Long> findAppliedJobIds(@Param("applicantId") Long applicantId, @Param("jobIds") Collection<Long> jobIds);
}
