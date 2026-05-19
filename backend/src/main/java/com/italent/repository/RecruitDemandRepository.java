package com.italent.repository;

import com.italent.model.entity.RecruitDemand;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RecruitDemandRepository extends JpaRepository<RecruitDemand, Long> {
    List<RecruitDemand> findByEmployeeId(Long employeeId);
    List<RecruitDemand> findByStatus(String status);
}
