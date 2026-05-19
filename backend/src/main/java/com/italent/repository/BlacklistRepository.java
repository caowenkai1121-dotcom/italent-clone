package com.italent.repository;

import com.italent.model.entity.Blacklist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface BlacklistRepository extends JpaRepository<Blacklist, Long> {
    List<Blacklist> findByEmployeeIdOrderByCreatedAtDesc(Long employeeId);
    Optional<Blacklist> findByEmployeeId(Long employeeId);
    boolean existsByEmployeeId(Long employeeId);
    void deleteByEmployeeId(Long employeeId);
}
