package com.italent.repository;

import com.italent.model.entity.CompLeaveDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CompLeaveDetailRepository extends JpaRepository<CompLeaveDetail, Long> {
    List<CompLeaveDetail> findByStatus(String status);
    List<CompLeaveDetail> findByDepartment(String department);
}
