package com.italent.repository;

import com.italent.model.entity.IntegrationTask;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IntegrationTaskRepository extends JpaRepository<IntegrationTask, Long> {
    List<IntegrationTask> findByEmployeeId(Long employeeId);
    List<IntegrationTask> findByStatus(String status);
    List<IntegrationTask> findByCategory(String category);
}
