package com.italent.repository;

import com.italent.model.entity.ApplicationRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ApplicationRepository extends JpaRepository<ApplicationRecord, Long> {
    List<ApplicationRecord> findByEmployeeId(Long employeeId);
    List<ApplicationRecord> findByStatus(String status);
    List<ApplicationRecord> findByApplicationType(String applicationType);
}
