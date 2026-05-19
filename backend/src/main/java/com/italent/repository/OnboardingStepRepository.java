package com.italent.repository;

import com.italent.model.entity.OnboardingStep;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OnboardingStepRepository extends JpaRepository<OnboardingStep, Long> {
    List<OnboardingStep> findAllByOrderBySortOrderAsc();
}
