package com.mobylab.springbackend.service.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public class DashboardResponseDto {

    private Long totalProjects;
    private Long totalCompanies;
    private BigDecimal totalRaised;
    private Long totalDonations;
    private BigDecimal totalBudget;
    private BigDecimal profit;
    private List<TopProjectDto> topProjects;
    private List<TopCompanyDto> topCompanies;
    private List<MonthlyDonationDto> monthlyDonations;

    public Long getTotalProjects() { return totalProjects; }
    public DashboardResponseDto setTotalProjects(Long totalProjects) { this.totalProjects = totalProjects; return this; }

    public Long getTotalCompanies() { return totalCompanies; }
    public DashboardResponseDto setTotalCompanies(Long totalCompanies) { this.totalCompanies = totalCompanies; return this; }

    public BigDecimal getTotalRaised() { return totalRaised; }
    public DashboardResponseDto setTotalRaised(BigDecimal totalRaised) { this.totalRaised = totalRaised; return this; }

    public Long getTotalDonations() { return totalDonations; }
    public DashboardResponseDto setTotalDonations(Long totalDonations) { this.totalDonations = totalDonations; return this; }

    public BigDecimal getTotalBudget() { return totalBudget; }
    public DashboardResponseDto setTotalBudget(BigDecimal totalBudget) { this.totalBudget = totalBudget; return this; }

    public BigDecimal getProfit() { return profit; }
    public DashboardResponseDto setProfit(BigDecimal profit) { this.profit = profit; return this; }

    public List<TopProjectDto> getTopProjects() { return topProjects; }
    public DashboardResponseDto setTopProjects(List<TopProjectDto> topProjects) { this.topProjects = topProjects; return this; }

    public List<TopCompanyDto> getTopCompanies() { return topCompanies; }
    public DashboardResponseDto setTopCompanies(List<TopCompanyDto> topCompanies) { this.topCompanies = topCompanies; return this; }

    public List<MonthlyDonationDto> getMonthlyDonations() { return monthlyDonations; }
    public DashboardResponseDto setMonthlyDonations(List<MonthlyDonationDto> monthlyDonations) { this.monthlyDonations = monthlyDonations; return this; }

    public static class TopProjectDto {
        private UUID id;
        private String name;
        private BigDecimal totalRaised;

        public UUID getId() { return id; }
        public TopProjectDto setId(UUID id) { this.id = id; return this; }
        public String getName() { return name; }
        public TopProjectDto setName(String name) { this.name = name; return this; }
        public BigDecimal getTotalRaised() { return totalRaised; }
        public TopProjectDto setTotalRaised(BigDecimal totalRaised) { this.totalRaised = totalRaised; return this; }
    }

    public static class TopCompanyDto {
        private UUID id;
        private String name;
        private BigDecimal totalDonated;

        public UUID getId() { return id; }
        public TopCompanyDto setId(UUID id) { this.id = id; return this; }
        public String getName() { return name; }
        public TopCompanyDto setName(String name) { this.name = name; return this; }
        public BigDecimal getTotalDonated() { return totalDonated; }
        public TopCompanyDto setTotalDonated(BigDecimal totalDonated) { this.totalDonated = totalDonated; return this; }
    }

    public static class MonthlyDonationDto {
        private String month;
        private BigDecimal total;

        public String getMonth() { return month; }
        public MonthlyDonationDto setMonth(String month) { this.month = month; return this; }
        public BigDecimal getTotal() { return total; }
        public MonthlyDonationDto setTotal(BigDecimal total) { this.total = total; return this; }
    }
}
