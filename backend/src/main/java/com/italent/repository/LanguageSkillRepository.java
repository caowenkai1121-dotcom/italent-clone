package com.italent.repository;

import com.italent.model.entity.LanguageSkill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface LanguageSkillRepository extends JpaRepository<LanguageSkill, Long> {
    List<LanguageSkill> findByEmployeeIdOrderByCreatedAtDesc(Long employeeId);
}
