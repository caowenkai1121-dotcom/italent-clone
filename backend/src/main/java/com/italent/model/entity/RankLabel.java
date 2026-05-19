package com.italent.model.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "rank_labels")
public class RankLabel {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "rank_level")
    private int rankLevel;
    private String label;
    private LocalDateTime createdAt;

    public RankLabel() {}
    public RankLabel(int rankLevel, String label) {
        this.rankLevel = rankLevel; this.label = label;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public int getRankLevel() { return rankLevel; }
    public void setRankLevel(int rankLevel) { this.rankLevel = rankLevel; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
