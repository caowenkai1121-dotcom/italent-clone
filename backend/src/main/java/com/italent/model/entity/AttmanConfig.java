package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "attman_config")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttmanConfig {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String category;

    @Column(nullable = false)
    private String label;

    @Column(name = "sort_order")
    private int sortOrder;

    private LocalDateTime createdAt;

    public AttmanConfig(String category, String label, int sortOrder) {
        this.category = category;
        this.label = label;
        this.sortOrder = sortOrder;
        this.createdAt = LocalDateTime.now();
    }
}
