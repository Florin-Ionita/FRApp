package com.mobylab.springbackend.repository;

import com.mobylab.springbackend.entity.Feedback;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface FeedbackRepository extends JpaRepository<Feedback, UUID> {

    Page<Feedback> findByCompanyId(UUID companyId, Pageable pageable);

    @Query("SELECT AVG(f.rating) FROM Feedback f WHERE f.company.id = :companyId")
    Double findAverageRatingByCompanyId(@Param("companyId") UUID companyId);

    long countByCompanyId(UUID companyId);
}
