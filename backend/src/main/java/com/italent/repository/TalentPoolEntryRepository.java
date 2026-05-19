package com.italent.repository;

import com.italent.model.entity.TalentPoolEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TalentPoolEntryRepository extends JpaRepository<TalentPoolEntry, Long> {
    List<TalentPoolEntry> findByStatus(String status);
}
