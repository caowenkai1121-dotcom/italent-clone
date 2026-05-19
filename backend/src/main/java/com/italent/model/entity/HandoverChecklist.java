package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "handover_checklist")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HandoverChecklist {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String label;

    @Column(name = "sort_order")
    private int sortOrder;

    private LocalDateTime createdAt;

    public HandoverChecklist(String label, int sortOrder) {
        this.label = label;
        this.sortOrder = sortOrder;
        this.createdAt = LocalDateTime.now();
    }
}
