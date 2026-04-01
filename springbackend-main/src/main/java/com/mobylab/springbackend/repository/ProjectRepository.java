package com.mobylab.springbackend.repository;

import com.mobylab.springbackend.entity.Project;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface ProjectRepository extends JpaRepository<Project, UUID> {

    @Query("SELECT p FROM Project p WHERE " +
           "LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Project> searchProjects(@Param("search") String search, Pageable pageable);

    @Query("SELECT p.id, p.name, COALESCE(SUM(d.amount), 0) as total " +
           "FROM Project p LEFT JOIN p.donations d " +
           "GROUP BY p.id, p.name ORDER BY total DESC")
    List<Object[]> findTopProjectsByDonations(Pageable pageable);

    @Query("SELECT COALESCE(SUM(p.budget), 0) FROM Project p WHERE p.budget IS NOT NULL")
    java.math.BigDecimal sumBudgets();
}
