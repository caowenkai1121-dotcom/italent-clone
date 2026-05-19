package com.italent.repository;

import com.italent.model.entity.CompLeaveApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CompLeaveApplicationRepository extends JpaRepository<CompLeaveApplication, Long> {
    List<CompLeaveApplication> findByStatus(String status);
}
