package com.italent.repository;

import com.italent.model.entity.OnboardingProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OnboardingProgressRepository extends JpaRepository<OnboardingProgress, Long> {
    List<OnboardingProgress> findByEmployeeIdOrderByStepNumberAsc(Long employeeId);
}
