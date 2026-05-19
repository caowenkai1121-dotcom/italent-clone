package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "punch_records")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class PunchRecord {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id", nullable = false)
    private Long employeeId;

    @Column(name = "employee_name", length = 100)
    private String employeeName;

    @Column(name = "department_name", length = 100)
    private String departmentName;

    @Column(name = "punch_date", nullable = false)
    private LocalDate punchDate;

    @Column(name = "time_in", length = 20)
    private String timeIn;

    @Column(name = "time_out", length = 20)
    private String timeOut;

    @Column(length = 30)
    private String status;

    @Column(length = 10)
    private String source;

    @Column(length = 200)
    private String location;

    @Column(length = 200)
    private String remark;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist protected void onCreate() { createdAt = LocalDateTime.now(); }
}
