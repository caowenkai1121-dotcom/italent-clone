package com.italent.repository;

import com.italent.model.entity.HandoverChecklist;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HandoverChecklistRepository extends JpaRepository<HandoverChecklist, Long> {
    List<HandoverChecklist> findAllByOrderBySortOrderAsc();
}
