package com.italent.repository;

import com.italent.model.entity.SalaryRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SalaryRecordRepository extends JpaRepository<SalaryRecord, Long> {
    List<SalaryRecord> findByEmployeeIdOrderByMonthDesc(Long employeeId);
    List<SalaryRecord> findByEmployeeIdAndMonthStartingWithOrderByMonthDesc(Long employeeId, String yearPrefix);
}
