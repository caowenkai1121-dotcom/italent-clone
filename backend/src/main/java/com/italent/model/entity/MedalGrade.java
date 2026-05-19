package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "medal_grades")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MedalGrade {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String label;

    @Column(name = "sort_order")
    private int sortOrder;

    private LocalDateTime createdAt;

    public MedalGrade(String label, int sortOrder) {
        this.label = label;
        this.sortOrder = sortOrder;
        this.createdAt = LocalDateTime.now();
    }
}
