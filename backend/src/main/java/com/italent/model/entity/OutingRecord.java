package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "outing_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OutingRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id")
    private Long employeeId;

    @Column(length = 100)
    private String applicant;

    @Column(length = 100)
    private String department;

    @Column(name = "outing_date")
    private LocalDate outingDate;

    @Column(name = "time_slot", length = 50)
    private String timeSlot;

    @Column(length = 200)
    private String destination;

    @Column(length = 500)
    private String reason;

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
