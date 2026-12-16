package com.kptl.serviceimpl;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import javax.xml.parsers.SAXParserFactory;

import jakarta.persistence.EntityManager;

import org.apache.poi.openxml4j.opc.OPCPackage;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.eventusermodel.XSSFReader;
import org.apache.poi.xssf.model.SharedStrings;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.xml.sax.Attributes;
import org.xml.sax.InputSource;
import org.xml.sax.XMLReader;
import org.xml.sax.helpers.DefaultHandler;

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
	private final EntityManager entityManager;

	private static final int BATCH_SIZE = 1000;

	private static final String[] TOWER_TEMPLATE_HEADERS = {
			"Tower Number", "Tower Name", "Tower Type", "Tower Category",
			"Is Angle Point", "Angle Point Number", "Deviation Angle", "Route Sequence",
			"Latitude", "Longitude", "Elevation (m)", "Chainage (km)", "Tower Height (m)",
			"Foundation Type", "Village", "District", "Soil Type", "Span (m)",
			"Location Characteristics", "Wind Zone", "Terrain Type", "Coastal Type",
			"Sequence Number", "Is Start AP", "Is End AP", "Remarks"
	};

	private static final String INSERT_TOWER_SQL = """
			INSERT INTO towers (
				tower_id, project_id, tower_number, tower_name, tower_type, tower_category,
				is_angle_point, angle_point_number, deviation_angle, route_sequence,
				latitude, longitude, elevationm, chainage_km, tower_heightm,
				foundation_type, village, district, soil_type, spanm,
				location_characteristics, wind_zone, terrain_type, coastal_type,
				survey_status, is_critical, remarks, created_date, updated_date
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			""";

	private static final String INSERT_SECTION_TOWER_SQL = """
			INSERT INTO section_towers (
				mapping_id, section_id, tower_id, sequence_number, is_start_ap, is_end_ap,
				created_date, updated_date
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
			""";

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

		if (addSectionTowersDto.getProjectId() != null
				&& !addSectionTowersDto.getProjectId().equals(sectionMaster.getProjectMaster().getProjectId())) {
			throw new BadRequestException("Selected section does not belong to the selected project");
		}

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
			towerMaster.setSoilType(item.getSoilType());
			towerMaster.setSpanM(item.getSpanM());
			towerMaster.setLocationCharacteristics(item.getLocationCharacteristics());
			towerMaster.setWindZone(item.getWindZone());
			towerMaster.setTerrainType(item.getTerrainType());
			towerMaster.setCoastalType(item.getCoastalType());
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

	@Override
	public ResponseEntity<byte[]> downloadTowerTemplate() {
		try (XSSFWorkbook workbook = new XSSFWorkbook();
			 ByteArrayOutputStream out = new ByteArrayOutputStream()) {

			Sheet sheet = workbook.createSheet("SectionTowers");
			Font headerFont = workbook.createFont();
			headerFont.setBold(true);
			CellStyle headerStyle = workbook.createCellStyle();
			headerStyle.setFont(headerFont);

			Row headerRow = sheet.createRow(0);
			for (int i = 0; i < TOWER_TEMPLATE_HEADERS.length; i++) {
				Cell cell = headerRow.createCell(i);
				cell.setCellValue(TOWER_TEMPLATE_HEADERS[i]);
				cell.setCellStyle(headerStyle);
				sheet.setColumnWidth(i, 4500);
			}

			Row sample = sheet.createRow(1);
			sample.createCell(0).setCellValue("T-001");
			sample.createCell(1).setCellValue("Tower 1");
			sample.createCell(2).setCellValue("DA");
			sample.createCell(3).setCellValue("Suspension");
			sample.createCell(4).setCellValue("false");
			sample.createCell(5).setCellValue("AP-01");
			sample.createCell(6).setCellValue(0);
			sample.createCell(7).setCellValue(1);
			sample.createCell(8).setCellValue(23.0225);
			sample.createCell(9).setCellValue(72.5714);
			sample.createCell(10).setCellValue(55);
			sample.createCell(11).setCellValue(0.35);
			sample.createCell(12).setCellValue(32);
			sample.createCell(13).setCellValue("Open Cast");
			sample.createCell(14).setCellValue("Sample Village");
			sample.createCell(15).setCellValue("Sample District");
			sample.createCell(16).setCellValue("Normal Dry");
			sample.createCell(17).setCellValue(350);
			sample.createCell(18).setCellValue("Plain Agricultural");
			sample.createCell(19).setCellValue("Zone-3");
			sample.createCell(20).setCellValue("Category-2");
			sample.createCell(21).setCellValue("Non-Coastal");
			sample.createCell(22).setCellValue(1);
			sample.createCell(23).setCellValue("true");
			sample.createCell(24).setCellValue("false");
			sample.createCell(25).setCellValue("Sample row");

			workbook.write(out);
			HttpHeaders headers = new HttpHeaders();
			headers.setContentType(MediaType.parseMediaType(
					"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
			headers.setContentDispositionFormData("attachment", "section_towers_template.xlsx");
			return new ResponseEntity<>(out.toByteArray(), headers, HttpStatus.OK);
		} catch (Exception e) {
			log.error("Failed to generate SectionTowers template", e);
			throw new RuntimeException("Failed to generate Excel template: " + e.getMessage(), e);
		}
	}

	@Override
	@Transactional(rollbackFor = Exception.class)
	public ResponseEntity<ApiResponseDto> bulkImportSectionTowers(
			HttpServletRequest request, UUID projectId, UUID sectionId, MultipartFile file) {
		long startTime = System.currentTimeMillis();

		if (projectId == null || sectionId == null) {
			throw new BadRequestException("Both Project ID and Section ID are required");
		}
		if (file == null || file.isEmpty()) {
			throw new BadRequestException("Uploaded file is empty");
		}

		SectionMaster sectionMaster = sectionMasterRepository.findById(sectionId)
				.orElseThrow(() -> new ResourceNotFoundException("Section not found: " + sectionId));

		if (!projectId.equals(sectionMaster.getProjectMaster().getProjectId())) {
			throw new BadRequestException("Selected section does not belong to the selected project");
		}

		String filename = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
		long totalProcessed;
		if (filename.endsWith(".csv")) {
			totalProcessed = importTowersCsvStreaming(sectionMaster, file);
		} else if (filename.endsWith(".xlsx")) {
			totalProcessed = importTowersXlsxStreaming(sectionMaster, file);
		} else {
			throw new BadRequestException("Unsupported file format. Please upload .xlsx or .csv");
		}

		long durationMs = System.currentTimeMillis() - startTime;
		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Successfully imported " + totalProcessed + " towers into section in " + durationMs + " ms")
				.data(totalProcessed)
				.build());
	}

	private long importTowersCsvStreaming(SectionMaster sectionMaster, MultipartFile file) {
		List<TowerMaster> towerBatch = new ArrayList<>(BATCH_SIZE);
		List<SectionTower> mappingBatch = new ArrayList<>(BATCH_SIZE);
		long rowCount = 0;

		try (BufferedReader reader = new BufferedReader(
				new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
			String line;
			int lineNum = 0;
			while ((line = reader.readLine()) != null) {
				lineNum++;
				if (lineNum == 1 || line.isBlank()) {
					continue;
				}
				String[] cols = line.split(",", -1);
				rowCount++;
				addRowToJpaBatches(sectionMaster, cols, lineNum, (int) rowCount, towerBatch, mappingBatch);
				if (towerBatch.size() >= BATCH_SIZE) {
					flushJpaBatches(towerBatch, mappingBatch);
				}
			}
			if (!towerBatch.isEmpty()) {
				flushJpaBatches(towerBatch, mappingBatch);
			}
		} catch (BadRequestException e) {
			throw e;
		} catch (Exception e) {
			String detail = e.getCause() != null ? e.getCause().getMessage() : e.getMessage();
			throw new RuntimeException("CSV import failed (all changes rolled back): " + detail, e);
		}
		return rowCount;
	}

	private long importTowersXlsxStreaming(SectionMaster sectionMaster, MultipartFile file) {
		List<TowerMaster> towerBatch = new ArrayList<>(BATCH_SIZE);
		List<SectionTower> mappingBatch = new ArrayList<>(BATCH_SIZE);
		final long[] rowCount = {0};

		try (InputStream is = file.getInputStream();
			 OPCPackage pkg = OPCPackage.open(is)) {
			XSSFReader reader = new XSSFReader(pkg);
			SharedStrings sst = reader.getSharedStringsTable();
			SAXParserFactory saxFactory = SAXParserFactory.newInstance();
			saxFactory.setNamespaceAware(true);
			XMLReader parser = saxFactory.newSAXParser().getXMLReader();

			parser.setContentHandler(new DefaultHandler() {
				private final List<String> currentRow = new ArrayList<>();
				private final StringBuilder cellValue = new StringBuilder();
				private boolean isSharedString;
				private boolean inValue;
				private int currentColIndex = -1;
				private int excelRowNum = 0;

				@Override
				public void startElement(String uri, String localName, String qName, Attributes attributes) {
					if ("row".equals(localName)) {
						currentRow.clear();
						String rAttr = attributes.getValue("r");
						excelRowNum = rAttr != null ? Integer.parseInt(rAttr) : excelRowNum + 1;
					} else if ("c".equals(localName)) {
						String ref = attributes.getValue("r");
						currentColIndex = ref != null ? columnIndexFromRef(ref) : currentRow.size();
						while (currentRow.size() <= currentColIndex) {
							currentRow.add("");
						}
						isSharedString = "s".equals(attributes.getValue("t"));
						cellValue.setLength(0);
					} else if ("v".equals(localName) || "t".equals(localName)) {
						inValue = true;
						cellValue.setLength(0);
					}
				}

				@Override
				public void characters(char[] ch, int start, int length) {
					if (inValue) {
						cellValue.append(ch, start, length);
					}
				}

				@Override
				public void endElement(String uri, String localName, String qName) {
					if ("v".equals(localName) || "t".equals(localName)) {
						inValue = false;
						String val = cellValue.toString();
						if (isSharedString && !val.isEmpty()) {
							val = sst.getItemAt(Integer.parseInt(val)).getString();
						}
						if (currentColIndex >= 0 && currentColIndex < currentRow.size()) {
							currentRow.set(currentColIndex, val);
						}
					} else if ("row".equals(localName)) {
						if (excelRowNum == 1 || currentRow.stream().allMatch(String::isBlank)) {
							return;
						}
						rowCount[0]++;
						addRowToJpaBatches(sectionMaster, currentRow.toArray(new String[0]),
								excelRowNum, (int) rowCount[0], towerBatch, mappingBatch);
						if (towerBatch.size() >= BATCH_SIZE) {
							flushJpaBatches(towerBatch, mappingBatch);
						}
					}
				}
			});

			XSSFReader.SheetIterator sheets = (XSSFReader.SheetIterator) reader.getSheetsData();
			if (sheets.hasNext()) {
				try (InputStream sheetStream = sheets.next()) {
					parser.parse(new InputSource(sheetStream));
				}
			}
			if (!towerBatch.isEmpty()) {
				flushJpaBatches(towerBatch, mappingBatch);
			}
		} catch (BadRequestException e) {
			throw e;
		} catch (Exception e) {
			String detail = e.getCause() != null ? e.getCause().getMessage() : e.getMessage();
			throw new RuntimeException("Excel import failed (all changes rolled back): " + detail, e);
		}
		return rowCount[0];
	}

	private void addRowToJpaBatches(
			SectionMaster sectionMaster, String[] cols, int rowNum, int defaultSeq,
			List<TowerMaster> towerBatch, List<SectionTower> mappingBatch) {
		String towerNumber = getCol(cols, 0);
		if (towerNumber == null) {
			throw new BadRequestException("Row " + rowNum + ": Tower Number is required. All changes rolled back.");
		}
		Integer seqNum = parseInteger(getCol(cols, 22), rowNum, "Sequence Number");
		if (seqNum == null) {
			seqNum = defaultSeq;
		}

		TowerMaster tower = new TowerMaster();
		tower.setProjectMaster(sectionMaster.getProjectMaster());
		tower.setTowerNumber(towerNumber);
		tower.setTowerName(getCol(cols, 1));
		tower.setTowerType(getCol(cols, 2));
		tower.setTowerCategory(getCol(cols, 3));
		tower.setIsAnglePoint(parseBoolean(getCol(cols, 4)));
		tower.setAnglePointNumber(getCol(cols, 5));
		tower.setDeviationAngle(parseDecimal(getCol(cols, 6), rowNum, "Deviation Angle"));
		tower.setRouteSequence(parseInteger(getCol(cols, 7), rowNum, "Route Sequence"));
		tower.setLatitude(parseDecimal(getCol(cols, 8), rowNum, "Latitude"));
		tower.setLongitude(parseDecimal(getCol(cols, 9), rowNum, "Longitude"));
		tower.setElevationM(parseDecimal(getCol(cols, 10), rowNum, "Elevation (m)"));
		tower.setChainageKm(parseDecimal(getCol(cols, 11), rowNum, "Chainage (km)"));
		tower.setTowerHeightM(parseDecimal(getCol(cols, 12), rowNum, "Tower Height (m)"));
		tower.setFoundationType(getCol(cols, 13));
		tower.setVillage(getCol(cols, 14));
		tower.setDistrict(getCol(cols, 15));
		tower.setSoilType(getCol(cols, 16));
		tower.setSpanM(parseDecimal(getCol(cols, 17), rowNum, "Span (m)"));
		tower.setLocationCharacteristics(getCol(cols, 18));
		tower.setWindZone(getCol(cols, 19));
		tower.setTerrainType(getCol(cols, 20));
		tower.setCoastalType(getCol(cols, 21));
		tower.setRemarks(getCol(cols, 25));
		towerBatch.add(tower);

		SectionTower mapping = new SectionTower();
		mapping.setSectionMaster(sectionMaster);
		mapping.setTowerMaster(tower);
		mapping.setSequenceNumber(seqNum);
		mapping.setIsStartAp(parseBoolean(getCol(cols, 23)));
		mapping.setIsEndAp(parseBoolean(getCol(cols, 24)));
		mappingBatch.add(mapping);
	}

	private void flushJpaBatches(List<TowerMaster> towerBatch, List<SectionTower> mappingBatch) {
		towerMasterRepository.saveAll(towerBatch);
		sectionTowerRepository.saveAll(mappingBatch);
		entityManager.flush();
		entityManager.clear();
		towerBatch.clear();
		mappingBatch.clear();
	}

	private String getCol(String[] cols, int index) {
		if (index >= cols.length || cols[index] == null) return null;
		String t = cols[index].trim();
		return t.isEmpty() ? null : t;
	}

	private BigDecimal parseDecimal(String val, int rowNum, String field) {
		if (val == null || val.isBlank()) return null;
		try {
			return new BigDecimal(val.trim().replace(",", ""));
		} catch (NumberFormatException e) {
			throw new BadRequestException("Row " + rowNum + ": Invalid number '" + val + "' for " + field);
		}
	}

	private Integer parseInteger(String val, int rowNum, String field) {
		if (val == null || val.isBlank()) return null;
		try {
			return (int) Double.parseDouble(val.trim());
		} catch (NumberFormatException e) {
			throw new BadRequestException("Row " + rowNum + ": Invalid integer '" + val + "' for " + field);
		}
	}

	private boolean parseBoolean(String val) {
		return val != null && (val.equalsIgnoreCase("true") || val.equalsIgnoreCase("yes") || val.equals("1"));
	}

	private int columnIndexFromRef(String ref) {
		int col = 0;
		for (int i = 0; i < ref.length(); i++) {
			char c = ref.charAt(i);
			if (Character.isLetter(c)) {
				col = col * 26 + (Character.toUpperCase(c) - 'A' + 1);
			} else {
				break;
			}
		}
		return col - 1;
	}

}
