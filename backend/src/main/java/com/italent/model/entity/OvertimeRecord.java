package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(name = "overtime_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OvertimeRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "applicant_name", length = 100)
    private String applicantName;

    @Column(length = 100)
    private String department;

    @Column(name = "overtime_date")
    private LocalDate overtimeDate;

    @Column(name = "start_time")
    private LocalTime startTime;

    @Column(name = "end_time")
    private LocalTime endTime;

    @Column(name = "hours")
    @Builder.Default
    private Double hours = 0.0;

    @Column(name = "overtime_type", length = 50)
    private String overtimeType;

    @Column(length = 50)
    @Builder.Default
    private String status = "待审批";

    @Column(length = 500)
    private String reason;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
