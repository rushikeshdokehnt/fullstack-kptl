package com.kptl.serviceimpl;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.kptl.entity.SectionMaster;
import com.kptl.entity.SectionTower;
import com.kptl.enums.ActivityStatus;
import com.kptl.enums.ActivityType;
import com.kptl.mapper.ApToApStringingMapper;
import com.kptl.repository.SectionMasterRepository;
import com.kptl.repository.SectionTowerRepository;
import com.kptl.repository.TowerActivityRepository;
import com.kptl.response.dto.ApToApStringingResponseDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.response.dto.PagedResponseDto;
import com.kptl.service.ApToApStringingService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ApToApStringingServiceImpl implements ApToApStringingService {

	private final SectionMasterRepository sectionMasterRepository;
	private final SectionTowerRepository sectionTowerRepository;
	private final TowerActivityRepository towerActivityRepository;
	private final ApToApStringingMapper apToApStringingMapper;

	@Override
	public ResponseEntity<ApiResponseDto> getApToApSections(
			UUID projectId, Boolean readyOnly, int page, int size) {
		Pageable pageable = PageRequest.of(page, size, Sort.by("sectionNumber").ascending());
		Page<SectionMaster> sectionPage = (projectId != null)
				? sectionMasterRepository.findByProjectMasterProjectIdAndDeletedDateIsNull(projectId, pageable)
				: sectionMasterRepository.findByDeletedDateIsNull(pageable);

		List<ApToApStringingResponseDto> content = sectionPage.getContent().stream()
				.map(this::mapWithCounts)
				.filter(dto -> !Boolean.TRUE.equals(readyOnly) || dto.isReadyForStringing())
				.collect(Collectors.toList());

		PagedResponseDto<ApToApStringingResponseDto> paged = PagedResponseDto.<ApToApStringingResponseDto>builder()
				.content(content)
				.page(sectionPage.getNumber())
				.size(sectionPage.getSize())
				.totalElements(sectionPage.getTotalElements())
				.totalPages(sectionPage.getTotalPages())
				.last(sectionPage.isLast())
				.build();

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("AP-to-AP stringing sections fetched successfully")
				.data(paged)
				.build());
	}

	private ApToApStringingResponseDto mapWithCounts(SectionMaster section) {
		ApToApStringingResponseDto dto = apToApStringingMapper.toResponseDto(section);
		List<SectionTower> towers = sectionTowerRepository
				.findBySectionMasterSectionIdAndDeletedDateIsNull(section.getSectionId());

		int total = towers.size();
		int foundationPending = 0;
		int erectionPending = 0;

		for (SectionTower st : towers) {
			UUID towerId = st.getTowerMaster().getTowerId();
			boolean fdnDone = towerActivityRepository
					.findByTowerMasterTowerIdAndActivityTypeAndDeletedDateIsNull(towerId, ActivityType.FOUNDATION)
					.map(a -> a.getActivityStatus() == ActivityStatus.COMPLETED)
					.orElse(false);
			if (!fdnDone) foundationPending++;

			boolean erecDone = towerActivityRepository
					.findByTowerMasterTowerIdAndActivityTypeAndDeletedDateIsNull(towerId, ActivityType.TOWER_ERECTION)
					.map(a -> a.getActivityStatus() == ActivityStatus.COMPLETED)
					.orElse(false);
			if (!erecDone) erectionPending++;
		}

		dto.setTotalTowers(total);
		dto.setFoundationPending(foundationPending);
		dto.setErectionPending(erectionPending);
		dto.setReadyForStringing(total > 0 && erectionPending == 0);
		return dto;
	}
}
