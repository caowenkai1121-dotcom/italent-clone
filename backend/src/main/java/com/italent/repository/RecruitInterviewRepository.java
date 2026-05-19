package com.italent.repository;

import com.italent.model.entity.RecruitInterview;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RecruitInterviewRepository extends JpaRepository<RecruitInterview, Long> {
    List<RecruitInterview> findByStatus(String status);
    List<RecruitInterview> findByInterviewer(String interviewer);
    List<RecruitInterview> findByEmployeeId(Long employeeId);
}
