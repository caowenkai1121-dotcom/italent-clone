package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "blessing_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BlessingRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id", nullable = false)
    private Long employeeId;

    @Column(name = "employee_name", length = 100)
    private String employeeName;

    @Column(length = 100)
    private String event;

    @Column(length = 50)
    private String type;

    @Column(length = 500)
    private String message;

    @Column(name = "event_date")
    private LocalDateTime eventDate;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
