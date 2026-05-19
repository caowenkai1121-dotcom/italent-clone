package com.italent.repository;

import com.italent.model.entity.Dictionary;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DictionaryRepository extends JpaRepository<Dictionary, Long> {
    List<Dictionary> findByCategoryOrderBySortOrderAsc(String category);
}
