package com.italent.repository;

import com.italent.model.entity.JobPosting;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JobPostingRepository extends JpaRepository<JobPosting, Long> {
    List<JobPosting> findByStatus(String status);
    List<JobPosting> findByEmployeeId(Long employeeId);
}
