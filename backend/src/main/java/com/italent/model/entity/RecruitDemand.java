package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "recruit_demands")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class RecruitDemand {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "employee_id") private Long employeeId;
    @Column(name = "department_name", length = 100) private String departmentName;
    @Column(name = "position_name", length = 100) private String positionName;
    private Integer count;
    @Column(length = 20) private String status;
    @Column(length = 20) private String urgency;
    private LocalDate deadline;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @Transient private String realName;
    @PrePersist protected void onCreate() { createdAt = LocalDateTime.now(); if(status==null||status.isBlank())status="审批中"; }
}
