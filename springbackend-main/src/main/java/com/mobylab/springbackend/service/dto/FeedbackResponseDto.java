package com.mobylab.springbackend.service.dto;

import com.mobylab.springbackend.enums.FeedbackCategory;

import java.sql.Timestamp;
import java.util.UUID;

public class FeedbackResponseDto {

    private UUID id;
    private UUID companyId;
    private String companyName;
    private UUID userId;
    private String userName;
    private Integer rating;
    private FeedbackCategory category;
    private String comment;
    private Boolean wouldRecommend;
    private Timestamp createdAt;

    public UUID getId() { return id; }
    public FeedbackResponseDto setId(UUID id) { this.id = id; return this; }

    public UUID getCompanyId() { return companyId; }
    public FeedbackResponseDto setCompanyId(UUID companyId) { this.companyId = companyId; return this; }

    public String getCompanyName() { return companyName; }
    public FeedbackResponseDto setCompanyName(String companyName) { this.companyName = companyName; return this; }

    public UUID getUserId() { return userId; }
    public FeedbackResponseDto setUserId(UUID userId) { this.userId = userId; return this; }

    public String getUserName() { return userName; }
    public FeedbackResponseDto setUserName(String userName) { this.userName = userName; return this; }

    public Integer getRating() { return rating; }
    public FeedbackResponseDto setRating(Integer rating) { this.rating = rating; return this; }

    public FeedbackCategory getCategory() { return category; }
    public FeedbackResponseDto setCategory(FeedbackCategory category) { this.category = category; return this; }

    public String getComment() { return comment; }
    public FeedbackResponseDto setComment(String comment) { this.comment = comment; return this; }

    public Boolean getWouldRecommend() { return wouldRecommend; }
    public FeedbackResponseDto setWouldRecommend(Boolean wouldRecommend) { this.wouldRecommend = wouldRecommend; return this; }

    public Timestamp getCreatedAt() { return createdAt; }
    public FeedbackResponseDto setCreatedAt(Timestamp createdAt) { this.createdAt = createdAt; return this; }
}
