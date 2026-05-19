package com.italent.repository;

import com.italent.model.entity.MealSubsidyRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MealSubsidyRecordRepository extends JpaRepository<MealSubsidyRecord, Long> {
    List<MealSubsidyRecord> findByMonth(String month);
    List<MealSubsidyRecord> findByDepartment(String department);
}
