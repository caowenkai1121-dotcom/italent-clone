package com.italent.repository;

import com.italent.model.entity.OvertimeRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OvertimeRecordRepository extends JpaRepository<OvertimeRecord, Long> {
    List<OvertimeRecord> findByStatus(String status);
    List<OvertimeRecord> findByDepartment(String department);
    List<OvertimeRecord> findByApplicantName(String applicantName);
    List<OvertimeRecord> findByApplicantNameAndOvertimeDateBetween(
            String applicantName, java.time.LocalDate start, java.time.LocalDate end);
}
