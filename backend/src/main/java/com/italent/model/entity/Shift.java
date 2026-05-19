package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "shifts")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Shift {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "time_start", length = 10)
    private String timeStart;

    @Column(name = "time_end", length = 10)
    private String timeEnd;

    @Column(name = "break_start", length = 10)
    private String breakStart;

    @Column(name = "break_end", length = 10)
    private String breakEnd;

    @Column(name = "work_hours")
    private Double workHours;

    @Column(length = 20)
    private String type;

    @Column(length = 200)
    private String description;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist protected void onCreate() { createdAt = LocalDateTime.now(); }
}
