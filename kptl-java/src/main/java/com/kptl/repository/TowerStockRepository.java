package com.kptl.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.kptl.entity.TowerStock;

@Repository
public interface TowerStockRepository extends JpaRepository<TowerStock, UUID> {

    @Query("""
            SELECT ts FROM TowerStock ts
            WHERE ts.deletedDate IS NULL
              AND (:projectId IS NULL OR ts.projectMaster.projectId = :projectId)
              AND (:towerType IS NULL OR :towerType = '' OR LOWER(ts.towerType) = LOWER(:towerType))
              AND (:plant IS NULL OR :plant = '' OR LOWER(ts.plant) = LOWER(:plant))
              AND (:search IS NULL OR :search = ''
                   OR LOWER(ts.structureCode) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(ts.structureDescription) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(ts.towerType) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY ts.createdDate DESC
            """)
    Page<TowerStock> searchTowerStock(
            @Param("projectId") UUID projectId,
            @Param("towerType") String towerType,
            @Param("plant") String plant,
            @Param("search") String search,
            Pageable pageable);

    @Query("SELECT DISTINCT ts.towerType FROM TowerStock ts WHERE ts.deletedDate IS NULL AND ts.towerType IS NOT NULL AND ts.towerType <> '' ORDER BY ts.towerType")
    List<String> findDistinctTowerTypes();

    @Query("SELECT DISTINCT ts.plant FROM TowerStock ts WHERE ts.deletedDate IS NULL AND ts.plant IS NOT NULL AND ts.plant <> '' ORDER BY ts.plant")
    List<String> findDistinctPlants();

    @Query("SELECT DISTINCT tm.towerType FROM TowerMaster tm WHERE tm.towerType IS NOT NULL AND tm.towerType <> '' ORDER BY tm.towerType")
    List<String> findMasterTowerTypes();
}
