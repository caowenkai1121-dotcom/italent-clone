package com.italent.repository;

import com.italent.model.entity.EmployeeInfoChange;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EmployeeInfoChangeRepository extends JpaRepository<EmployeeInfoChange, Long> {
    List<EmployeeInfoChange> findByEmployeeIdOrderByCreatedAtDesc(Long employeeId);
    List<EmployeeInfoChange> findByStatusOrderByCreatedAtDesc(String status);
    List<EmployeeInfoChange> findByApplicantIdOrderByCreatedAtDesc(Long applicantId);
    List<EmployeeInfoChange> findByOrderByCreatedAtDesc();
}
