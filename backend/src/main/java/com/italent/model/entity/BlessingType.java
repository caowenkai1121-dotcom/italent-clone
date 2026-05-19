package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "blessing_types")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BlessingType {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String label;

    @Column(name = "sort_order")
    private int sortOrder;

    private LocalDateTime createdAt;

    public BlessingType(String label, int sortOrder) {
        this.label = label;
        this.sortOrder = sortOrder;
        this.createdAt = LocalDateTime.now();
    }
}
