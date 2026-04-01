package com.mobylab.springbackend.mapper;

import com.mobylab.springbackend.entity.Company;
import com.mobylab.springbackend.entity.Feedback;
import com.mobylab.springbackend.entity.User;
import com.mobylab.springbackend.service.dto.FeedbackDto;
import com.mobylab.springbackend.service.dto.FeedbackResponseDto;
import org.springframework.stereotype.Component;

import java.sql.Timestamp;
import java.time.Instant;

@Component
public class FeedbackMapper {

    public FeedbackResponseDto toResponseDto(Feedback feedback) {
        return new FeedbackResponseDto()
                .setId(feedback.getId())
                .setCompanyId(feedback.getCompany().getId())
                .setCompanyName(feedback.getCompany().getName())
                .setUserId(feedback.getUser().getId())
                .setUserName(feedback.getUser().getUsername())
                .setRating(feedback.getRating())
                .setCategory(feedback.getCategory())
                .setComment(feedback.getComment())
                .setWouldRecommend(feedback.getWouldRecommend())
                .setCreatedAt(feedback.getCreatedAt());
    }

    public Feedback toEntity(FeedbackDto dto, Company company, User user) {
        return new Feedback()
                .setCompany(company)
                .setUser(user)
                .setRating(dto.getRating())
                .setCategory(dto.getCategory())
                .setComment(dto.getComment())
                .setWouldRecommend(dto.getWouldRecommend())
                .setCreatedAt(Timestamp.from(Instant.now()));
    }
}
