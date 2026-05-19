package com.italent.repository;

import com.italent.model.entity.SelfServiceItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SelfServiceItemRepository extends JpaRepository<SelfServiceItem, Long> {
    List<SelfServiceItem> findByCategoryOrderByIdAsc(String category);
}
