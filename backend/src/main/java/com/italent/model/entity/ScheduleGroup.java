package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "schedule_groups")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScheduleGroup {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 100)
    @NotBlank
    private String name;
    @Column(length = 100)
    private String groupName;
    @Column(length = 500)
    private String description;
    @Column(length = 100)
    private String departmentName;
    @Column(length = 100)
    private String leader;
    private Integer scheduleCount;
    private Integer memberCount;
    @Column(length = 100)
    private String shiftName;
    @Column(name = "effective_date", length = 50)
    private String effectiveDate;
    @Column(length = 50)
    private String status;
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
