package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "meal_subsidy_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MealSubsidyRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id")
    private Long employeeId;

    @Column(name = "employee_name", length = 100)
    private String employeeName;

    @Column(length = 100)
    private String department;

    @Column(name = "attend_days")
    @Builder.Default
    private Integer attendDays = 0;

    @Column(name = "subsidy_amount")
    @Builder.Default
    private Double subsidyAmount = 0.0;

    @Column(length = 50)
    @Builder.Default
    private String status = "待确认";

    @Column(name = "subsidy_month", length = 7)
    private String month;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }
}
