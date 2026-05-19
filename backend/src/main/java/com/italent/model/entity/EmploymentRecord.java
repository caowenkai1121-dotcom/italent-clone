package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "employment_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EmploymentRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id")
    private Long employeeId;

    @Column(name = "employee_name", length = 50)
    private String employeeName;

    @Column(length = 50)
    private String nickname;

    @Column(length = 30)
    private String type;

    @Column(name = "from_dept", length = 100)
    private String fromDept;

    @Column(name = "to_dept", length = 100)
    private String toDept;

    @Column(name = "from_position", length = 100)
    private String fromPosition;

    @Column(name = "to_position", length = 100)
    private String toPosition;

    @Column(name = "effective_date")
    private LocalDate effectiveDate;

    @Column(length = 20)
    private String status;

    @Column(length = 500)
    private String remark;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }
}
