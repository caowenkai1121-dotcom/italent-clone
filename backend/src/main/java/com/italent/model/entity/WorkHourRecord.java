package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "work_hour_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkHourRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_name", length = 100)
    private String employeeName;

    @Column(length = 100)
    private String department;

    private LocalDate date;

    @Column(name = "expected_hours")
    @Builder.Default
    private Double expectedHours = 8.0;

    @Column(name = "actual_hours")
    @Builder.Default
    private Double actualHours = 8.0;

    @Column(name = "overtime_hours")
    @Builder.Default
    private Double overtimeHours = 0.0;

    @Builder.Default
    private Double difference = 0.0;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
