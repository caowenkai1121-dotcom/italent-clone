package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "feed_posts")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FeedPost {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String author;
    private String dept;
    private String avatar;
    @Column(length = 2000)
    private String content;
    @Column(name = "time_str")
    private String timeStr;
    private int likes;
    private int comments;
    private String type;
}
