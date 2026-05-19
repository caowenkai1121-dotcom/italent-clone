package com.italent.repository;

import com.italent.model.entity.PunchRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface PunchRecordRepository extends JpaRepository<PunchRecord, Long> {
    List<PunchRecord> findByEmployeeId(Long employeeId);
    List<PunchRecord> findByPunchDateBetween(LocalDate start, LocalDate end);
    List<PunchRecord> findByEmployeeIdAndPunchDateBetween(Long employeeId, LocalDate start, LocalDate end);

    @Query("SELECT pr.punchDate, pr.status, COUNT(pr) FROM PunchRecord pr WHERE pr.punchDate BETWEEN :start AND :end GROUP BY pr.punchDate, pr.status ORDER BY pr.punchDate")
    List<Object[]> statsByDateRange(@Param("start") LocalDate start, @Param("end") LocalDate end);

    @Query("SELECT pr.departmentName, pr.status, COUNT(pr) FROM PunchRecord pr WHERE pr.punchDate BETWEEN :start AND :end GROUP BY pr.departmentName, pr.status")
    List<Object[]> statsByDepartment(@Param("start") LocalDate start, @Param("end") LocalDate end);

    @Query("SELECT COUNT(pr) FROM PunchRecord pr WHERE pr.punchDate = :date AND pr.status = :status")
    long countByDateAndStatus(@Param("date") LocalDate date, @Param("status") String status);

    long countByPunchDate(LocalDate date);
}
