package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "comp_settlement_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompSettlementRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "settle_month", length = 7)
    private String settleMonth;

    @Column(name = "employee_name", length = 100)
    private String employeeName;

    @Column(name = "total_comp_leave")
    @Builder.Default
    private Integer totalCompLeave = 0;

    @Builder.Default
    private Integer settled = 0;

    @Builder.Default
    private Integer remaining = 0;

    @Column(length = 100)
    private String operator;

    @Column(name = "operated_at")
    private LocalDateTime operatedAt;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (operatedAt == null) operatedAt = LocalDateTime.now();
    }
}
