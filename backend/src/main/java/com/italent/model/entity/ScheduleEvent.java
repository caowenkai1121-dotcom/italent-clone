package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "schedule_events")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScheduleEvent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 100)
    @NotBlank
    private String title;
    private LocalDate date;
    @Column(length = 20)
    private String time;
    @Column(length = 200)
    private String location;
    @Column(length = 50)
    private String type;
    @Column(length = 500)
    private String description;
    @Column(name = "employee_id")
    private Long employeeId;
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
