package com.italent.repository;

import com.italent.model.entity.OutingRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OutingRecordRepository extends JpaRepository<OutingRecord, Long> {
    List<OutingRecord> findByStatus(String status);
    List<OutingRecord> findByDepartment(String department);
}
