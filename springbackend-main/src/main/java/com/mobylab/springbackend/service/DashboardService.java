package com.mobylab.springbackend.service;

import com.mobylab.springbackend.repository.CompanyRepository;
import com.mobylab.springbackend.repository.DonationRepository;
import com.mobylab.springbackend.repository.ProjectRepository;
import com.mobylab.springbackend.service.dto.DashboardResponseDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class DashboardService {

    @Autowired
    private ProjectRepository projectRepository;
    @Autowired
    private CompanyRepository companyRepository;
    @Autowired
    private DonationRepository donationRepository;

    public DashboardResponseDto getStats() {
        long totalProjects = projectRepository.count();
        long totalCompanies = companyRepository.count();
        long totalDonations = donationRepository.count();

        List<Object[]> allDonations = donationRepository.findTopCompaniesByDonations(PageRequest.of(0, Integer.MAX_VALUE));
        BigDecimal totalRaised = allDonations.stream()
                .map(row -> (BigDecimal) row[2])
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalBudget = projectRepository.sumBudgets();
        BigDecimal profit = totalRaised.subtract(totalBudget);

        return new DashboardResponseDto()
                .setTotalProjects(totalProjects)
                .setTotalCompanies(totalCompanies)
                .setTotalRaised(totalRaised)
                .setTotalDonations(totalDonations)
                .setTotalBudget(totalBudget)
                .setProfit(profit);
    }

    public List<DashboardResponseDto.TopProjectDto> getTopProjects(int limit) {
        return projectRepository.findTopProjectsByDonations(PageRequest.of(0, limit)).stream()
                .map(row -> new DashboardResponseDto.TopProjectDto()
                        .setId((UUID) row[0])
                        .setName((String) row[1])
                        .setTotalRaised((BigDecimal) row[2]))
                .collect(Collectors.toList());
    }

    public List<DashboardResponseDto.TopCompanyDto> getTopCompanies(int limit) {
        return donationRepository.findTopCompaniesByDonations(PageRequest.of(0, limit)).stream()
                .map(row -> new DashboardResponseDto.TopCompanyDto()
                        .setId((UUID) row[0])
                        .setName((String) row[1])
                        .setTotalDonated((BigDecimal) row[2]))
                .collect(Collectors.toList());
    }

    public List<DashboardResponseDto.MonthlyDonationDto> getMonthlyDonations() {
        LocalDate end = LocalDate.now();
        LocalDate start = end.minusMonths(12);
        return donationRepository.findMonthlyDonations(start, end).stream()
                .map(row -> new DashboardResponseDto.MonthlyDonationDto()
                        .setMonth(row[0].toString())
                        .setTotal((BigDecimal) row[1]))
                .collect(Collectors.toList());
    }
}
