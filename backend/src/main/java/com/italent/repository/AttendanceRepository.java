package com.italent.repository;

import com.italent.model.entity.AttendanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface AttendanceRepository extends JpaRepository<AttendanceRecord, Long> {
    List<AttendanceRecord> findByEmployeeIdAndDateBetween(Long employeeId, LocalDate start, LocalDate end);
    List<AttendanceRecord> findByDateBetween(LocalDate start, LocalDate end);
    List<AttendanceRecord> findByDate(LocalDate date);
    List<AttendanceRecord> findByEmployeeId(Long employeeId);
    List<AttendanceRecord> findByEmployeeIdAndDate(Long employeeId, LocalDate date);

    @Query(value = "SELECT a.employee_id, COUNT(*), " +
           "SUM(CASE WHEN a.status = 'normal' THEN 1 ELSE 0 END), " +
           "SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END), " +
           "SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) " +
           "FROM attendance_records a WHERE a.date BETWEEN ?1 AND ?2 GROUP BY a.employee_id", nativeQuery = true)
    List<Object[]> getMonthlyStats(LocalDate start, LocalDate end);

    @Query("SELECT COUNT(a) FROM AttendanceRecord a WHERE a.status = ?1")
    long countByStatus(String status);

    @Query(value = "SELECT e.department_id, COUNT(*), " +
           "SUM(CASE WHEN a.status = 'normal' THEN 1 ELSE 0 END), " +
           "SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) " +
           "FROM attendance_records a JOIN employees e ON a.employee_id = e.id " +
           "WHERE a.date = ?1 GROUP BY e.department_id", nativeQuery = true)
    List<Object[]> getDepartmentDailyStats(LocalDate date);
}
