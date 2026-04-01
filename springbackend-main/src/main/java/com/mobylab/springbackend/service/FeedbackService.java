package com.mobylab.springbackend.service;

import com.mobylab.springbackend.entity.Company;
import com.mobylab.springbackend.entity.Feedback;
import com.mobylab.springbackend.entity.User;
import com.mobylab.springbackend.exception.ForbiddenException;
import com.mobylab.springbackend.exception.ResourceNotFoundException;
import com.mobylab.springbackend.mapper.FeedbackMapper;
import com.mobylab.springbackend.repository.CompanyRepository;
import com.mobylab.springbackend.repository.FeedbackRepository;
import com.mobylab.springbackend.repository.UserRepository;
import com.mobylab.springbackend.service.dto.FeedbackDto;
import com.mobylab.springbackend.service.dto.FeedbackResponseDto;
import com.mobylab.springbackend.service.dto.PageResponseDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class FeedbackService {

    @Autowired
    private FeedbackRepository feedbackRepository;
    @Autowired
    private CompanyRepository companyRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private FeedbackMapper feedbackMapper;

    public PageResponseDto<FeedbackResponseDto> getFeedback(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Feedback> feedbackPage = feedbackRepository.findAll(pageable);
        var content = feedbackPage.getContent().stream()
                .map(feedbackMapper::toResponseDto)
                .collect(Collectors.toList());
        return new PageResponseDto<FeedbackResponseDto>()
                .setContent(content)
                .setPage(feedbackPage.getNumber())
                .setPageSize(feedbackPage.getSize())
                .setTotalElements(feedbackPage.getTotalElements())
                .setTotalPages(feedbackPage.getTotalPages());
    }

    public PageResponseDto<FeedbackResponseDto> getFeedbackByCompany(UUID companyId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Feedback> feedbackPage = feedbackRepository.findByCompanyId(companyId, pageable);
        var content = feedbackPage.getContent().stream()
                .map(feedbackMapper::toResponseDto)
                .collect(Collectors.toList());
        return new PageResponseDto<FeedbackResponseDto>()
                .setContent(content)
                .setPage(feedbackPage.getNumber())
                .setPageSize(feedbackPage.getSize())
                .setTotalElements(feedbackPage.getTotalElements())
                .setTotalPages(feedbackPage.getTotalPages());
    }

    public FeedbackResponseDto submitFeedback(FeedbackDto dto) {
        Company company = companyRepository.findById(dto.getCompanyId())
                .orElseThrow(() -> new ResourceNotFoundException("Company with id " + dto.getCompanyId() + " not found"));
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User user = userRepository.findUserByEmail(userDetails.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Feedback feedback = feedbackMapper.toEntity(dto, company, user);
        feedback = feedbackRepository.save(feedback);
        return feedbackMapper.toResponseDto(feedback);
    }

    public void deleteFeedback(UUID id) {
        Feedback feedback = feedbackRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Feedback with id " + id + " not found"));

        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findUserByEmail(userDetails.getUsername()).orElse(null);

        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ADMIN"));
        boolean isOwner = currentUser != null && currentUser.getId().equals(feedback.getUser().getId());

        if (!isAdmin && !isOwner) {
            throw new ForbiddenException("You can only delete your own feedback");
        }
        feedbackRepository.deleteById(id);
    }
}
