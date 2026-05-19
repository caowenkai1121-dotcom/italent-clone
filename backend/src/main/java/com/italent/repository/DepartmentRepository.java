package com.italent.repository;

import com.italent.model.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Long> {
    List<Department> findByParentId(Long parentId);
    List<Department> findByParentIdIsNull();
    List<Department> findByOrderBySortOrderAsc();
    List<Department> findByName(String name);
}
