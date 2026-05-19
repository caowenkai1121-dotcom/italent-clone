package com.italent.repository;

import com.italent.model.entity.Contract;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface ContractRepository extends JpaRepository<Contract, Long> {
    List<Contract> findByEmployeeId(Long employeeId);
    List<Contract> findByEndDateBetween(LocalDate start, LocalDate end);
    List<Contract> findByStatus(String status);

    @org.springframework.data.jpa.repository.Query("SELECT COUNT(c) FROM Contract c WHERE c.status = ?1")
    long countByStatus(String status);
}
