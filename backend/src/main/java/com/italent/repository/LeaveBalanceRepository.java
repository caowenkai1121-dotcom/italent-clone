package com.italent.repository;

import com.italent.model.entity.LeaveBalance;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LeaveBalanceRepository extends JpaRepository<LeaveBalance, Long> {
    List<LeaveBalance> findByEmployeeId(Long employeeId);
}
