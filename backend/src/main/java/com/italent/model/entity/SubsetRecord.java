package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "subset_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SubsetRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id")
    private Long employeeId;

    @Column(name = "subset_type", length = 30)
    private String subsetType;

    @Column(length = 200)
    private String name;

    @Column(name = "field1", length = 200)
    private String field1;

    @Column(name = "field2", length = 200)
    private String field2;

    @Column(name = "field3", length = 200)
    private String field3;

    @Column(name = "field4", length = 200)
    private String field4;

    @Column(name = "field5", length = 200)
    private String field5;

    @Column(name = "date1")
    private LocalDate date1;

    @Column(name = "date2")
    private LocalDate date2;

    @Column(length = 500)
    private String description;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }
}
