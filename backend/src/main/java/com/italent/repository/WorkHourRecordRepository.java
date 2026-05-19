package com.italent.repository;

import com.italent.model.entity.WorkHourRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface WorkHourRecordRepository extends JpaRepository<WorkHourRecord, Long> {
    List<WorkHourRecord> findByDepartment(String department);
    List<WorkHourRecord> findByDate(java.time.LocalDate date);
}
