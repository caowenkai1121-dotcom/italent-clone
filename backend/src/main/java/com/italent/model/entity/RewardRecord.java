package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "reward_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RewardRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "from_employee_id", nullable = false)
    private Long fromEmployeeId;

    @Column(name = "from_employee_name", length = 100)
    private String fromEmployeeName;

    @Column(name = "to_employee_id", nullable = false)
    private Long toEmployeeId;

    @Column(name = "to_employee_name", length = 100)
    private String toEmployeeName;

    private int amount;

    @Column(length = 500)
    private String reason;

    @Column(name = "reward_time")
    private LocalDateTime rewardTime;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }
}
