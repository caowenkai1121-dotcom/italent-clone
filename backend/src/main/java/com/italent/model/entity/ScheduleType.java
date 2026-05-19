package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "schedule_types")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScheduleType {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String label;

    @Column(name = "sort_order")
    private int sortOrder;

    private LocalDateTime createdAt;

    public ScheduleType(String label, int sortOrder) {
        this.label = label;
        this.sortOrder = sortOrder;
        this.createdAt = LocalDateTime.now();
    }
}
