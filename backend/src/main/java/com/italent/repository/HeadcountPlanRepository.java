package com.italent.repository;

import com.italent.model.entity.HeadcountPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HeadcountPlanRepository extends JpaRepository<HeadcountPlan, Long> {
    List<HeadcountPlan> findAllByOrderByOrgNameAsc();
    List<HeadcountPlan> findByOrgName(String orgName);
}
