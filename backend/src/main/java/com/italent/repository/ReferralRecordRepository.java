package com.italent.repository;

import com.italent.model.entity.ReferralRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReferralRecordRepository extends JpaRepository<ReferralRecord, Long> {
    List<ReferralRecord> findByEmployeeId(Long employeeId);
}
