package com.italent.repository;

import com.italent.model.entity.SignRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SignRecordRepository extends JpaRepository<SignRecord, Long> {
    List<SignRecord> findByEmployeeId(Long employeeId);
    List<SignRecord> findByStatus(String status);
}
