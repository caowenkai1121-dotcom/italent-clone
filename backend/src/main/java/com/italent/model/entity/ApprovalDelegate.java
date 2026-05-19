package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "approval_delegates")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ApprovalDelegate {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(length = 50) private String delegator;
    @Column(length = 50) private String delegate;
    @Column(name = "start_date", length = 20) private String startDate;
    @Column(name = "end_date", length = 20) private String endDate;
    @Column(length = 100) private String types;
    @Column(length = 20) private String status;
    @Column(name = "employee_id") private Long employeeId;
}
