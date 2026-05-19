package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "comp_leave_applications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompLeaveApplication {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "applicant_name", length = 100)
    private String applicantName;

    @Column(length = 100)
    private String department;

    @Column(name = "apply_date")
    private LocalDate applyDate;

    @Column(name = "comp_leave_date")
    private LocalDate compLeaveDate;

    @Builder.Default
    private Double hours = 0.0;

    @Column(length = 50)
    @Builder.Default
    private String status = "待审批";

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }
}
