package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "swap_requests")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SwapRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(length = 100)
    private String applicantName;
    @Column(length = 200)
    private String originalSchedule;
    @Column(length = 200)
    private String targetSchedule;
    @Column(name = "requester_id")
    private Long requesterId;
    @Column(name = "target_id")
    private Long targetId;
    @Column(name = "swap_date")
    private LocalDate swapDate;
    private LocalDate date;
    @Column(length = 500)
    private String reason;
    @Column(length = 50)
    private String status;
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
