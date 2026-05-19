package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "salary_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SalaryRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "`month`", nullable = false, length = 7)
    private String month;

    @Column(precision = 12, scale = 2)
    private BigDecimal gross;

    @Column(precision = 12, scale = 2)
    private BigDecimal net;

    @Column(precision = 10, scale = 2)
    private BigDecimal base;

    @Column(precision = 10, scale = 2)
    private BigDecimal bonus;

    @Column(precision = 10, scale = 2)
    private BigDecimal allowance;

    @Column(precision = 10, scale = 2)
    private BigDecimal insurance;

    @Column(precision = 10, scale = 2)
    private BigDecimal tax;

    @Column(name = "employee_id")
    private Long employeeId;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }
}
