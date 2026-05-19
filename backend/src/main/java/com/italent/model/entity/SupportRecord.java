package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "support_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SupportRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id")
    private Long employeeId;

    @Column(length = 100)
    private String applicant;

    @Column(name = "original_dept", length = 100)
    private String originalDept;

    @Column(name = "target_dept", length = 100)
    private String targetDept;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(length = 500)
    private String content;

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
