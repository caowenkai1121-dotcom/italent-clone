package com.italent.repository;

import com.italent.model.entity.RecruitResume;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RecruitResumeRepository extends JpaRepository<RecruitResume, Long> {
    List<RecruitResume> findByStatus(String status);
    List<RecruitResume> findByCandidateNameContainingOrApplyPositionContaining(String name, String position);
}
