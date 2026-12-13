package com.kptl.serviceimpl;

import java.util.ArrayList;
import java.time.Instant;
import java.util.List;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.kptl.entity.SectionMaster;
import com.kptl.entity.SectionTower;
import com.kptl.entity.TowerMaster;
import com.kptl.exception.BadRequestException;
import com.kptl.exception.DuplicateResourceException;
import com.kptl.exception.ResourceNotFoundException;
import com.kptl.repository.SectionMasterRepository;
import com.kptl.repository.SectionTowerRepository;
import com.kptl.repository.TowerMasterRepository;
import com.kptl.request.dto.AddSectionTowersDto;
import com.kptl.request.dto.AddSectionTowersDto.SectionTowerItemDto;
import com.kptl.mapper.TowerMapper;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.response.dto.PagedResponseDto;
import com.kptl.response.dto.SectionTowerResponseDto;
import com.kptl.service.SectionTowerService;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class SectionTowerServiceImpl implements SectionTowerService {

	private final SectionMasterRepository sectionMasterRepository;

	private final TowerMasterRepository towerMasterRepository;

	private final SectionTowerRepository sectionTowerRepository;
	private final TowerMapper towerMapper;

	@Override
	@Transactional
	public ResponseEntity<ApiResponseDto> addSectionTowers(
			HttpServletRequest request,
			AddSectionTowersDto addSectionTowersDto) {

		if (addSectionTowersDto.getTowers() == null || addSectionTowersDto.getTowers().isEmpty()) {
			throw new BadRequestException("Towers list cannot be empty");
		}

		SectionMaster sectionMaster = sectionMasterRepository.findById(addSectionTowersDto.getSectionId())
				.orElseThrow(() -> new ResourceNotFoundException("Section not found"));

		List<TowerMaster> towersToSave = new ArrayList<>();
		List<SectionTower> sectionTowers = new ArrayList<>();
		int nextSeq = 1;

		for (SectionTowerItemDto item : addSectionTowersDto.getTowers()) {
			TowerMaster towerMaster = new TowerMaster();
			towerMaster.setProjectMaster(sectionMaster.getProjectMaster());
			towerMaster.setTowerNumber(item.getTowerNumber());
			towerMaster.setTowerName(item.getTowerName());
			towerMaster.setTowerType(item.getTowerType());
			towerMaster.setTowerCategory(item.getTowerCategory());
			towerMaster.setIsAnglePoint(Boolean.TRUE.equals(item.getIsAnglePoint()));
			towerMaster.setAnglePointNumber(item.getAnglePointNumber());
			towerMaster.setDeviationAngle(item.getDeviationAngle());
			towerMaster.setRouteSequence(item.getRouteSequence());
			towerMaster.setLatitude(item.getLatitude());
			towerMaster.setLongitude(item.getLongitude());
			towerMaster.setElevationM(item.getElevationM());
			towerMaster.setChainageKm(item.getChainageKm());
			towerMaster.setTowerHeightM(item.getTowerHeightM());
			towerMaster.setFoundationType(item.getFoundationType());
			towerMaster.setVillage(item.getVillage());
			towerMaster.setDistrict(item.getDistrict());
			towerMaster.setAccessStatus(item.getAccessStatus());
			towerMaster.setRowClearanceStatus(item.getRowClearanceStatus());
			towerMaster.setMaterialAvailability(item.getMaterialAvailability());
			towerMaster.setRemarks(item.getRemarks());
			towersToSave.add(towerMaster);

			SectionTower sectionTower = new SectionTower();
			sectionTower.setSectionMaster(sectionMaster);
			sectionTower.setTowerMaster(towerMaster);
			sectionTower.setSequenceNumber(item.getSequenceNumber() != null ? item.getSequenceNumber() : nextSeq);
			sectionTower.setIsStartAp(Boolean.TRUE.equals(item.getIsStartAp()));
			sectionTower.setIsEndAp(Boolean.TRUE.equals(item.getIsEndAp()));

			sectionTowers.add(sectionTower);
			nextSeq++;
		}

		towerMasterRepository.saveAll(towersToSave);

		boolean sectionUpdated = false;

		if (sectionMaster.getFromApId() == null) {
			SectionTower startTower = sectionTowers.stream()
					.filter(st -> Boolean.TRUE.equals(st.getIsStartAp()))
					.findFirst()
					.orElse(sectionTowers.get(0));
			startTower.setIsStartAp(true);
			sectionMaster.setFromApId(startTower.getTowerMaster().getTowerId());
			sectionUpdated = true;
		}

		if (sectionMaster.getToApId() == null) {
			SectionTower endTower = sectionTowers.stream()
					.filter(st -> Boolean.TRUE.equals(st.getIsEndAp()))
					.findFirst()
					.orElse(sectionTowers.get(sectionTowers.size() - 1));
			endTower.setIsEndAp(true);
			sectionMaster.setToApId(endTower.getTowerMaster().getTowerId());
			sectionUpdated = true;
		}

		if (sectionUpdated) {
			sectionMasterRepository.save(sectionMaster);
		}

		sectionTowerRepository.saveAll(sectionTowers);

		ApiResponseDto response = ApiResponseDto.builder()
				.success(true)
				.message("Section towers added successfully")
				.build();

		return ResponseEntity.status(HttpStatus.CREATED).body(response);
	}

	@Override
	public ResponseEntity<ApiResponseDto> getSectionTowers(UUID sectionId, int page, int size) {
		Pageable pageable = PageRequest.of(page, size, Sort.by("sequenceNumber").ascending());
		Page<SectionTower> towerPage = (sectionId != null)
				? sectionTowerRepository.findBySectionMasterSectionIdAndDeletedDateIsNull(sectionId, pageable)
				: sectionTowerRepository.findByDeletedDateIsNull(pageable);

		List<SectionTowerResponseDto> content = towerPage.getContent().stream()
				.map(towerMapper::toSectionTowerResponseDto)
				.collect(Collectors.toList());

		PagedResponseDto<SectionTowerResponseDto> pagedResponse = PagedResponseDto.<SectionTowerResponseDto>builder()
				.content(content)
				.page(towerPage.getNumber())
				.size(towerPage.getSize())
				.totalElements(towerPage.getTotalElements())
				.totalPages(towerPage.getTotalPages())
				.last(towerPage.isLast())
				.build();

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Section towers fetched successfully")
				.data(pagedResponse)
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> deleteSectionTower(UUID mappingId) {
		SectionTower st = sectionTowerRepository.findById(mappingId)
				.orElseThrow(() -> new com.kptl.exception.ResourceNotFoundException("Section tower not found with id: " + mappingId));
		st.setDeletedDate(Instant.now());
		sectionTowerRepository.save(st);

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Tower removed from section successfully")
				.build());
	}

}
