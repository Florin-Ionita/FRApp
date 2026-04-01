package com.mobylab.springbackend.controller;

import com.mobylab.springbackend.service.FeedbackService;
import com.mobylab.springbackend.service.dto.FeedbackDto;
import com.mobylab.springbackend.service.dto.FeedbackResponseDto;
import com.mobylab.springbackend.service.dto.PageResponseDto;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/feedback")
public class FeedbackController implements SecuredRestController {

    private static final Logger logger = LoggerFactory.getLogger(FeedbackController.class);

    @Autowired
    private FeedbackService feedbackService;

    @GetMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<PageResponseDto<FeedbackResponseDto>> getFeedback(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        logger.info("Request to get feedback, page={}, size={}", page, size);
        return ResponseEntity.ok(feedbackService.getFeedback(page, size));
    }

    @GetMapping("/by-company/{companyId}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<PageResponseDto<FeedbackResponseDto>> getFeedbackByCompany(
            @PathVariable UUID companyId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        logger.info("Request to get feedback for company {}", companyId);
        return ResponseEntity.ok(feedbackService.getFeedbackByCompany(companyId, page, size));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<FeedbackResponseDto> submitFeedback(@Valid @RequestBody FeedbackDto feedbackDto) {
        logger.info("Request to submit feedback for company {}", feedbackDto.getCompanyId());
        return new ResponseEntity<>(feedbackService.submitFeedback(feedbackDto), HttpStatus.CREATED);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<Void> deleteFeedback(@PathVariable UUID id) {
        logger.info("Request to delete feedback with id {}", id);
        feedbackService.deleteFeedback(id);
        return ResponseEntity.noContent().build();
    }
}
