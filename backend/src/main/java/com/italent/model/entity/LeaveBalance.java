package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "leave_balances")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class LeaveBalance {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id", nullable = false)
    private Long employeeId;

    @Column(name = "employee_name", length = 100)
    private String employeeName;

    @Column(length = 100)
    private String department;

    @Column(name = "leave_type", length = 50)
    private String leaveType;

    @Column(name = "total_quota")
    @Builder.Default
    private Double totalQuota = 0.0;

    @Builder.Default
    private Double used = 0.0;

    @Builder.Default
    private Double remaining = 0.0;

    @Column(name = "annual_leave")
    @Builder.Default
    private Integer annualLeave = 10;

    @Column(name = "personal_leave")
    @Builder.Default
    private Integer personalLeave = 5;

    @Column(name = "sick_leave")
    @Builder.Default
    private Integer sickLeave = 12;

    @Column(name = "compensatory_leave")
    @Builder.Default
    private Integer compensatoryLeave = 3;

    @Column(name = "`year`")
    private Integer year;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
