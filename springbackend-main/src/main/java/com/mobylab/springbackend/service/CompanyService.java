package com.mobylab.springbackend.service;

import com.mobylab.springbackend.entity.Company;
import com.mobylab.springbackend.exception.ResourceNotFoundException;
import com.mobylab.springbackend.mapper.CompanyMapper;
import com.mobylab.springbackend.repository.CompanyRepository;
import com.mobylab.springbackend.repository.DonationRepository;
import com.mobylab.springbackend.repository.FeedbackRepository;
import com.mobylab.springbackend.service.dto.CompanyDto;
import com.mobylab.springbackend.service.dto.CompanyResponseDto;
import com.mobylab.springbackend.service.dto.PageResponseDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class CompanyService {

    @Autowired
    private CompanyRepository companyRepository;
    @Autowired
    private DonationRepository donationRepository;
    @Autowired
    private FeedbackRepository feedbackRepository;
    @Autowired
    private CompanyMapper companyMapper;

    public PageResponseDto<CompanyResponseDto> getCompanies(int page, int pageSize, String search) {
        Pageable pageable = PageRequest.of(page, pageSize, Sort.by("name").ascending());
        Page<Company> companyPage;

        if (search != null && !search.isBlank()) {
            companyPage = companyRepository.searchCompanies(search, pageable);
        } else {
            companyPage = companyRepository.findAll(pageable);
        }

        var content = companyPage.getContent().stream()
                .map(c -> {
                    BigDecimal totalDonated = donationRepository.getTotalDonatedByCompany(c.getId());
                    Double avgRating = feedbackRepository.findAverageRatingByCompanyId(c.getId());
                    return companyMapper.toResponseDto(c, totalDonated, avgRating);
                })
                .collect(Collectors.toList());

        return new PageResponseDto<CompanyResponseDto>()
                .setContent(content)
                .setPage(companyPage.getNumber())
                .setPageSize(companyPage.getSize())
                .setTotalElements(companyPage.getTotalElements())
                .setTotalPages(companyPage.getTotalPages());
    }

    public CompanyResponseDto getCompanyById(UUID id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company with id " + id + " not found"));
        BigDecimal totalDonated = donationRepository.getTotalDonatedByCompany(id);
        Double avgRating = feedbackRepository.findAverageRatingByCompanyId(id);
        return companyMapper.toResponseDto(company, totalDonated, avgRating);
    }

    public CompanyResponseDto createCompany(CompanyDto dto) {
        Company company = companyMapper.toEntity(dto);
        company = companyRepository.save(company);
        return companyMapper.toResponseDto(company, BigDecimal.ZERO, null);
    }

    public CompanyResponseDto updateCompany(UUID id, CompanyDto dto) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company with id " + id + " not found"));
        companyMapper.updateEntity(company, dto);
        company = companyRepository.save(company);
        BigDecimal totalDonated = donationRepository.getTotalDonatedByCompany(id);
        Double avgRating = feedbackRepository.findAverageRatingByCompanyId(id);
        return companyMapper.toResponseDto(company, totalDonated, avgRating);
    }

    public void deleteCompany(UUID id) {
        if (!companyRepository.existsById(id)) {
            throw new ResourceNotFoundException("Company with id " + id + " not found");
        }
        companyRepository.deleteById(id);
    }
}
