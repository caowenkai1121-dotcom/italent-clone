package com.italent.repository;

import com.italent.model.entity.ChangeRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChangeRecordRepository extends JpaRepository<ChangeRecord, Long> {
    List<ChangeRecord> findByHeadcountPlanIdOrderByChangeDateDesc(Long headcountPlanId);
}
