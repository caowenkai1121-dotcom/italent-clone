package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "feed_channels")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FeedChannel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    @NotBlank
    private String name;

    @Column(name = "sort_order")
    private int sortOrder;

    private LocalDateTime createdAt;

    public FeedChannel(String name, int sortOrder) {
        this.name = name;
        this.sortOrder = sortOrder;
        this.createdAt = LocalDateTime.now();
    }
}
