package com.italent.repository;

import com.italent.model.entity.Employee;
import com.italent.model.entity.Employee;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long>, JpaSpecificationExecutor<Employee> {
    List<Employee> findByDepartmentId(Long departmentId);
    List<Employee> findByEmployeeStatus(String status);
    List<Employee> findByDepartmentIdAndEmployeeStatus(Long departmentId, String status);

    @Query("SELECT COUNT(e) FROM Employee e WHERE e.employeeStatus = ?1")
    long countByStatus(String status);

    @Query("SELECT COUNT(e) FROM Employee e WHERE e.hireDate >= ?1")
    long countByHireDateAfter(java.time.LocalDate date);

    @Query("SELECT COUNT(e) FROM Employee e WHERE e.departmentId = ?1")
    long countByDepartmentId(Long departmentId);

    @Query("SELECT e.departmentId, COUNT(e) FROM Employee e GROUP BY e.departmentId")
    List<Object[]> countByDepartment();

    @Query("SELECT e.employmentType, COUNT(e) FROM Employee e GROUP BY e.employmentType")
    List<Object[]> countByEmploymentType();

    @Query("SELECT DISTINCT e.employmentType FROM Employee e WHERE e.employmentType IS NOT NULL AND e.employmentType <> ''")
    List<String> findDistinctEmploymentTypes();

    @Query("SELECT DISTINCT e.employeeStatus FROM Employee e WHERE e.employeeStatus IS NOT NULL AND e.employeeStatus <> ''")
    List<String> findDistinctEmployeeStatuses();

    @Query("SELECT DISTINCT e.workLocation FROM Employee e WHERE e.workLocation IS NOT NULL AND e.workLocation <> ''")
    List<String> findDistinctWorkLocations();

    @Query("SELECT DISTINCT e.jobCategory FROM Employee e WHERE e.jobCategory IS NOT NULL AND e.jobCategory <> ''")
    List<String> findDistinctJobCategories();

    @Query("SELECT DISTINCT e.personnelType FROM Employee e WHERE e.personnelType IS NOT NULL AND e.personnelType <> ''")
    List<String> findDistinctPersonnelTypes();

    Page<Employee> findByEmploymentTypeIn(List<String> types, Pageable pageable);

    @Query("SELECT e FROM Employee e WHERE e.employmentType IN ?1 AND (" +
        "LOWER(e.realName) LIKE LOWER(CONCAT('%', ?2, '%')) OR " +
        "LOWER(e.nickname) LIKE LOWER(CONCAT('%', ?2, '%')) OR " +
        "LOWER(e.email) LIKE LOWER(CONCAT('%', ?2, '%')))")
    Page<Employee> findExternalBySearch(List<String> types, String search, Pageable pageable);
}
