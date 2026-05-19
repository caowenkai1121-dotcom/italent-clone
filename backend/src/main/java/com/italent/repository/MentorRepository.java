package com.italent.repository;

import com.italent.model.entity.Mentor;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MentorRepository extends JpaRepository<Mentor, Long> {
    List<Mentor> findByEmployeeId(Long employeeId);
}
