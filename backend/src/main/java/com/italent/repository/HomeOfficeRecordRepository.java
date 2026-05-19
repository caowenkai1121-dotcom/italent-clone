package com.italent.repository;

import com.italent.model.entity.HomeOfficeRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface HomeOfficeRecordRepository extends JpaRepository<HomeOfficeRecord, Long> {
    List<HomeOfficeRecord> findByStatus(String status);
    List<HomeOfficeRecord> findByDepartment(String department);
}
