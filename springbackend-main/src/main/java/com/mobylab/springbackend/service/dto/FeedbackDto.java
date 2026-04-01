package com.mobylab.springbackend.service.dto;

import com.mobylab.springbackend.enums.FeedbackCategory;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public class FeedbackDto {

    @NotNull(message = "Company ID is required")
    private UUID companyId;
    @NotNull(message = "Rating is required")
    @Min(value = 1, message = "Rating must be at least 1")
    @Max(value = 5, message = "Rating must be at most 5")
    private Integer rating;
    @NotNull(message = "Category is required")
    private FeedbackCategory category;
    private String comment;
    @NotNull(message = "Would recommend field is required")
    private Boolean wouldRecommend;

    public UUID getCompanyId() { return companyId; }
    public FeedbackDto setCompanyId(UUID companyId) { this.companyId = companyId; return this; }

    public Integer getRating() { return rating; }
    public FeedbackDto setRating(Integer rating) { this.rating = rating; return this; }

    public FeedbackCategory getCategory() { return category; }
    public FeedbackDto setCategory(FeedbackCategory category) { this.category = category; return this; }

    public String getComment() { return comment; }
    public FeedbackDto setComment(String comment) { this.comment = comment; return this; }

    public Boolean getWouldRecommend() { return wouldRecommend; }
    public FeedbackDto setWouldRecommend(Boolean wouldRecommend) { this.wouldRecommend = wouldRecommend; return this; }
}
