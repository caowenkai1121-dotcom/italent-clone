package com.italent.repository;

import com.italent.model.entity.OnboardingTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OnboardingTaskRepository extends JpaRepository<OnboardingTask, Long> {
    List<OnboardingTask> findByEmployeeIdOrderByDueDateAsc(Long employeeId);
    List<OnboardingTask> findByStatusOrderByDueDateAsc(String status);
}
