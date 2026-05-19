package com.italent.repository;

import com.italent.model.entity.ScheduleEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface ScheduleEventRepository extends JpaRepository<ScheduleEvent, Long> {
    List<ScheduleEvent> findByEmployeeId(Long employeeId);
    List<ScheduleEvent> findByDateBetweenOrderByDateAsc(LocalDate start, LocalDate end);
}
