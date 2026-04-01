package com.mobylab.springbackend.service;

import com.mobylab.springbackend.entity.Company;
import com.mobylab.springbackend.entity.Donation;
import com.mobylab.springbackend.entity.Project;
import com.mobylab.springbackend.exception.ResourceNotFoundException;
import com.mobylab.springbackend.mapper.DonationMapper;
import com.mobylab.springbackend.repository.CompanyRepository;
import com.mobylab.springbackend.repository.DonationRepository;
import com.mobylab.springbackend.repository.ProjectRepository;
import com.mobylab.springbackend.service.dto.DonationDto;
import com.mobylab.springbackend.service.dto.DonationResponseDto;
import com.mobylab.springbackend.service.dto.PageResponseDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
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
public class DonationService {

    private static final Logger logger = LoggerFactory.getLogger(DonationService.class);

    @Autowired
    private DonationRepository donationRepository;
    @Autowired
    private CompanyRepository companyRepository;
    @Autowired
    private ProjectRepository projectRepository;
    @Autowired
    private DonationMapper donationMapper;
    @Autowired
    private EmailService emailService;

    public PageResponseDto<DonationResponseDto> getDonations(int page, int pageSize) {
        Pageable pageable = PageRequest.of(page, pageSize, Sort.by("donationDate").descending());
        Page<Donation> donationPage = donationRepository.findAll(pageable);

        var content = donationPage.getContent().stream()
                .map(donationMapper::toResponseDto)
                .collect(Collectors.toList());

        return new PageResponseDto<DonationResponseDto>()
                .setContent(content)
                .setPage(donationPage.getNumber())
                .setPageSize(donationPage.getSize())
                .setTotalElements(donationPage.getTotalElements())
                .setTotalPages(donationPage.getTotalPages());
    }

    public DonationResponseDto getDonationById(UUID id) {
        Donation donation = donationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Donation with id " + id + " not found"));
        return donationMapper.toResponseDto(donation);
    }

    public DonationResponseDto createDonation(DonationDto dto) {
        Company company = companyRepository.findById(dto.getCompanyId())
                .orElseThrow(() -> new ResourceNotFoundException("Company with id " + dto.getCompanyId() + " not found"));
        Project project = projectRepository.findById(dto.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project with id " + dto.getProjectId() + " not found"));

        Donation donation = donationMapper.toEntity(dto, company, project);
        donation = donationRepository.save(donation);

        // Check if project passed 50% threshold
        BigDecimal totalRaised = donationRepository.getTotalRaisedByProject(project.getId());
        BigDecimal halfGoal = project.getGoalAmount().divide(BigDecimal.valueOf(2), 2, java.math.RoundingMode.HALF_UP);
        BigDecimal previousTotal = totalRaised.subtract(dto.getAmount());

        if (previousTotal.compareTo(halfGoal) < 0 && totalRaised.compareTo(halfGoal) >= 0) {
            if (project.getManager() != null && project.getManager().getEmail() != null) {
                logger.info("Project {} passed 50% goal, sending notification", project.getName());
                emailService.sendDonationThresholdEmail(
                        project.getManager().getEmail(),
                        project.getName(),
                        company.getName(),
                        dto.getAmount(),
                        totalRaised,
                        project.getGoalAmount());
            }
        }

        return donationMapper.toResponseDto(donation);
    }

    public DonationResponseDto updateDonation(UUID id, DonationDto dto) {
        Donation donation = donationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Donation with id " + id + " not found"));
        Company company = companyRepository.findById(dto.getCompanyId())
                .orElseThrow(() -> new ResourceNotFoundException("Company with id " + dto.getCompanyId() + " not found"));
        Project project = projectRepository.findById(dto.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project with id " + dto.getProjectId() + " not found"));

        donation.setCompany(company)
                .setProject(project)
                .setAmount(dto.getAmount())
                .setDonationDate(dto.getDonationDate())
                .setNotes(dto.getNotes());
        donation = donationRepository.save(donation);
        return donationMapper.toResponseDto(donation);
    }

    public void deleteDonation(UUID id) {
        if (!donationRepository.existsById(id)) {
            throw new ResourceNotFoundException("Donation with id " + id + " not found");
        }
        donationRepository.deleteById(id);
    }

    public PageResponseDto<DonationResponseDto> getDonationsByProject(UUID projectId, int page, int pageSize) {
        Pageable pageable = PageRequest.of(page, pageSize, Sort.by("donationDate").descending());
        Page<Donation> donationPage = donationRepository.findByProjectId(projectId, pageable);
        var content = donationPage.getContent().stream()
                .map(donationMapper::toResponseDto)
                .collect(Collectors.toList());
        return new PageResponseDto<DonationResponseDto>()
                .setContent(content)
                .setPage(donationPage.getNumber())
                .setPageSize(donationPage.getSize())
                .setTotalElements(donationPage.getTotalElements())
                .setTotalPages(donationPage.getTotalPages());
    }

    public PageResponseDto<DonationResponseDto> getDonationsByCompany(UUID companyId, int page, int pageSize) {
        Pageable pageable = PageRequest.of(page, pageSize, Sort.by("donationDate").descending());
        Page<Donation> donationPage = donationRepository.findByCompanyId(companyId, pageable);
        var content = donationPage.getContent().stream()
                .map(donationMapper::toResponseDto)
                .collect(Collectors.toList());
        return new PageResponseDto<DonationResponseDto>()
                .setContent(content)
                .setPage(donationPage.getNumber())
                .setPageSize(donationPage.getSize())
                .setTotalElements(donationPage.getTotalElements())
                .setTotalPages(donationPage.getTotalPages());
    }
}
