package com.italent.repository;

import com.italent.model.entity.BusinessTrip;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BusinessTripRepository extends JpaRepository<BusinessTrip, Long> {
    List<BusinessTrip> findByStatus(String status);
    List<BusinessTrip> findByDepartment(String department);
}
