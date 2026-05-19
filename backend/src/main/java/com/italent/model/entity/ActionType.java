package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "action_types")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ActionType {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String label;

    private String color;

    private LocalDateTime createdAt;

    public ActionType(String label, String color) {
        this.label = label;
        this.color = color;
        this.createdAt = LocalDateTime.now();
    }
}
