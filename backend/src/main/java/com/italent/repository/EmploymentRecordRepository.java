package com.italent.repository;

import com.italent.model.entity.EmploymentRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EmploymentRecordRepository extends JpaRepository<EmploymentRecord, Long> {
    List<EmploymentRecord> findByEmployeeIdOrderByEffectiveDateDesc(Long employeeId);
    List<EmploymentRecord> findByTypeOrderByCreatedAtDesc(String type);
}
