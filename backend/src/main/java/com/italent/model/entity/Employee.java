package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Email;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "employees")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Employee {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_number", length = 50, unique = true)
    private String employeeNumber;

    @Column(name = "real_name", nullable = false, length = 100)
    private String realName;

    @Column(length = 100)
    private String nickname;

    @Column(length = 10)
    private String gender;

    @Column(length = 100)
    @Email
    @NotBlank
    private String email;

    @Column(length = 20)
    private String phone;

    @Column(name = "id_type", length = 20)
    private String idType;

    @Column(name = "id_number", length = 50)
    private String idNumber;

    private LocalDate birthday;

    @Column(name = "department_id")
    private Long departmentId;

    @Column(name = "position_id")
    private Long positionId;

    @Column(name = "employment_type", length = 20)
    private String employmentType;

    @Column(name = "employee_status", length = 20)
    private String employeeStatus;

    @Column(name = "hire_date")
    private LocalDate hireDate;

    @Column(name = "leave_date")
    private LocalDate leaveDate;

    @Column(name = "work_location", length = 100)
    private String workLocation;

    @Column(length = 50)
    private String education;

    @Column(name = "job_category", length = 50)
    private String jobCategory;

    @Column(name = "personnel_type", length = 50)
    private String personnelType;

    @Column(length = 500)
    private String photo;

    @Transient
    private String department;

    @Transient
    private String position;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
