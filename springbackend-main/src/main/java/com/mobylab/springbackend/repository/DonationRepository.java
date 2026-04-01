package com.mobylab.springbackend.repository;

import com.mobylab.springbackend.entity.Donation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface DonationRepository extends JpaRepository<Donation, UUID> {

    Page<Donation> findByProjectId(UUID projectId, Pageable pageable);

    Page<Donation> findByCompanyId(UUID companyId, Pageable pageable);

    @Query("SELECT COALESCE(SUM(d.amount), 0) FROM Donation d WHERE d.project.id = :projectId")
    BigDecimal getTotalRaisedByProject(@Param("projectId") UUID projectId);

    @Query("SELECT COALESCE(SUM(d.amount), 0) FROM Donation d WHERE d.company.id = :companyId")
    BigDecimal getTotalDonatedByCompany(@Param("companyId") UUID companyId);

    @Query("SELECT FUNCTION('DATE_TRUNC', 'month', d.donationDate) as month, " +
           "SUM(d.amount) as total FROM Donation d " +
           "WHERE d.donationDate BETWEEN :start AND :end " +
           "GROUP BY FUNCTION('DATE_TRUNC', 'month', d.donationDate) " +
           "ORDER BY month")
    List<Object[]> findMonthlyDonations(@Param("start") LocalDate start, @Param("end") LocalDate end);

    @Query("SELECT d.company.id, d.company.name, COALESCE(SUM(d.amount), 0) as total " +
           "FROM Donation d GROUP BY d.company.id, d.company.name ORDER BY total DESC")
    List<Object[]> findTopCompaniesByDonations(Pageable pageable);
}
