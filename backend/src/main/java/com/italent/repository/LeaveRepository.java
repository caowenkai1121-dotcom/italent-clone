package com.italent.repository;

import com.italent.model.entity.LeaveRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface LeaveRepository extends JpaRepository<LeaveRecord, Long> {
    List<LeaveRecord> findByEmployeeId(Long employeeId);
    List<LeaveRecord> findByStatus(String status);
    List<LeaveRecord> findByApproverId(Long approverId);
}
