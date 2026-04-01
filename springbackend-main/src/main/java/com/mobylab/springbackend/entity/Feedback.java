package com.mobylab.springbackend.entity;

import com.mobylab.springbackend.enums.FeedbackCategory;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.sql.Timestamp;
import java.util.UUID;

@Entity
@Table(name = "feedback", schema = "project")
public class Feedback {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id")
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "rating", nullable = false)
    private Integer rating;

    @Enumerated(EnumType.STRING)
    @Column(name = "category", nullable = false)
    private FeedbackCategory category;

    @Column(name = "comment", columnDefinition = "TEXT")
    private String comment;

    @Column(name = "would_recommend", nullable = false)
    private Boolean wouldRecommend;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Timestamp createdAt;

    public UUID getId() {
        return id;
    }

    public Feedback setId(UUID id) {
        this.id = id;
        return this;
    }

    public Company getCompany() {
        return company;
    }

    public Feedback setCompany(Company company) {
        this.company = company;
        return this;
    }

    public User getUser() {
        return user;
    }

    public Feedback setUser(User user) {
        this.user = user;
        return this;
    }

    public Integer getRating() {
        return rating;
    }

    public Feedback setRating(Integer rating) {
        this.rating = rating;
        return this;
    }

    public FeedbackCategory getCategory() {
        return category;
    }

    public Feedback setCategory(FeedbackCategory category) {
        this.category = category;
        return this;
    }

    public String getComment() {
        return comment;
    }

    public Feedback setComment(String comment) {
        this.comment = comment;
        return this;
    }

    public Boolean getWouldRecommend() {
        return wouldRecommend;
    }

    public Feedback setWouldRecommend(Boolean wouldRecommend) {
        this.wouldRecommend = wouldRecommend;
        return this;
    }

    public Timestamp getCreatedAt() {
        return createdAt;
    }

    public Feedback setCreatedAt(Timestamp createdAt) {
        this.createdAt = createdAt;
        return this;
    }
}
