package com.kptl.serviceimpl;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.sql.PreparedStatement;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import javax.xml.parsers.SAXParserFactory;

import org.apache.poi.openxml4j.opc.OPCPackage;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.DataValidation;
import org.apache.poi.ss.usermodel.DataValidationConstraint;
import org.apache.poi.ss.usermodel.DataValidationHelper;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.util.CellRangeAddressList;
import org.apache.poi.xssf.eventusermodel.XSSFReader;
import org.apache.poi.xssf.model.SharedStrings;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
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

import com.kptl.entity.ProjectMaster;
import com.kptl.entity.TowerStock;
import com.kptl.repository.ProjectMasterRepository;
import com.kptl.repository.TowerStockRepository;
import com.kptl.request.dto.TowerStockRequestDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.response.dto.TowerStockImportResultDto;
import com.kptl.response.dto.TowerStockLookupDto;
import com.kptl.response.dto.TowerStockResponseDto;
import com.kptl.service.TowerStockService;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class TowerStockServiceImpl implements TowerStockService {

    private static final int BATCH_SIZE = 2000;

    private static final String[] TEMPLATE_HEADERS = {
            "Plant", "Tower Type", "Structure Code", "Structure Description",
            "Req Qty", "Planning Qty", "Dispatch Qty", "Foundation Qty",
            "Erection Qty", "Erection WIP Qty", "Stock Qty", "Net Req Qty", "Balance Stock"
    };

    private static final String INSERT_SQL = """
            INSERT INTO tower_stock (
                tower_stock_id, project_id, plant, tower_type, structure_code, structure_description,
                req_qty, planning_qty, dispatch_qty, foundation_qty, erection_qty,
                erection_wip_qty, stock_qty, net_req_qty, balance_stock,
                created_date, updated_date
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """;

    private final TowerStockRepository towerStockRepository;
    private final ProjectMasterRepository projectMasterRepository;
    private final JdbcTemplate jdbcTemplate;

    @Override
    public ResponseEntity<ApiResponseDto> getTowerStocks(
            UUID projectId, String towerType, String plant, String search, int page, int size) {
        Page<TowerStock> result = towerStockRepository.searchTowerStock(
                projectId, towerType, plant, search, PageRequest.of(page, size));
        Page<TowerStockResponseDto> dtoPage = result.map(this::toDto);
        return ResponseEntity.ok(ApiResponseDto.builder()
                .success(true)
                .message("Tower stock records fetched successfully")
                .data(dtoPage)
                .build());
    }

    @Override
    public ResponseEntity<ApiResponseDto> getLookups() {
        Set<String> towerTypes = new LinkedHashSet<>();
        towerTypes.addAll(towerStockRepository.findMasterTowerTypes());
        towerTypes.addAll(towerStockRepository.findDistinctTowerTypes());

        List<String> plants = towerStockRepository.findDistinctPlants();

        TowerStockLookupDto lookup = TowerStockLookupDto.builder()
                .towerTypes(new ArrayList<>(towerTypes))
                .plants(plants)
                .build();

        return ResponseEntity.ok(ApiResponseDto.builder()
                .success(true)
                .message("Lookups fetched successfully")
                .data(lookup)
                .build());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<ApiResponseDto> createTowerStock(HttpServletRequest request, TowerStockRequestDto dto) {
        if (dto.getProjectId() == null) {
            return ResponseEntity.badRequest().body(ApiResponseDto.builder()
                    .success(false)
                    .message("Project is required")
                    .build());
        }
        ProjectMaster project = projectMasterRepository.findById(dto.getProjectId())
                .orElseThrow(() -> new IllegalArgumentException("Project not found: " + dto.getProjectId()));

        TowerStock entity = TowerStock.builder()
                .projectMaster(project)
                .plant(trimOrNull(dto.getPlant()))
                .towerType(trimOrNull(dto.getTowerType()))
                .structureCode(trimOrNull(dto.getStructureCode()))
                .structureDescription(trimOrNull(dto.getStructureDescription()))
                .reqQty(defaultZero(dto.getReqQty()))
                .planningQty(defaultZero(dto.getPlanningQty()))
                .dispatchQty(defaultZero(dto.getDispatchQty()))
                .foundationQty(defaultZero(dto.getFoundationQty()))
                .erectionQty(defaultZero(dto.getErectionQty()))
                .erectionWipQty(defaultZero(dto.getErectionWipQty()))
                .stockQty(defaultZero(dto.getStockQty()))
                .netReqQty(defaultZero(dto.getNetReqQty()))
                .balanceStock(defaultZero(dto.getBalanceStock()))
                .build();

        TowerStock saved = towerStockRepository.save(entity);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseDto.builder()
                .success(true)
                .message("Tower stock created successfully")
                .data(toDto(saved))
                .build());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<ApiResponseDto> updateTowerStock(HttpServletRequest request, UUID id, TowerStockRequestDto dto) {
        TowerStock entity = towerStockRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Tower stock not found: " + id));

        if (dto.getProjectId() != null && !dto.getProjectId().equals(entity.getProjectMaster().getProjectId())) {
            ProjectMaster project = projectMasterRepository.findById(dto.getProjectId())
                    .orElseThrow(() -> new IllegalArgumentException("Project not found: " + dto.getProjectId()));
            entity.setProjectMaster(project);
        }

        entity.setPlant(trimOrNull(dto.getPlant()));
        entity.setTowerType(trimOrNull(dto.getTowerType()));
        entity.setStructureCode(trimOrNull(dto.getStructureCode()));
        entity.setStructureDescription(trimOrNull(dto.getStructureDescription()));
        entity.setReqQty(defaultZero(dto.getReqQty()));
        entity.setPlanningQty(defaultZero(dto.getPlanningQty()));
        entity.setDispatchQty(defaultZero(dto.getDispatchQty()));
        entity.setFoundationQty(defaultZero(dto.getFoundationQty()));
        entity.setErectionQty(defaultZero(dto.getErectionQty()));
        entity.setErectionWipQty(defaultZero(dto.getErectionWipQty()));
        entity.setStockQty(defaultZero(dto.getStockQty()));
        entity.setNetReqQty(defaultZero(dto.getNetReqQty()));
        entity.setBalanceStock(defaultZero(dto.getBalanceStock()));

        TowerStock saved = towerStockRepository.save(entity);
        return ResponseEntity.ok(ApiResponseDto.builder()
                .success(true)
                .message("Tower stock updated successfully")
                .data(toDto(saved))
                .build());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<ApiResponseDto> deleteTowerStock(HttpServletRequest request, UUID id) {
        TowerStock entity = towerStockRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Tower stock not found: " + id));
        entity.setDeletedDate(Instant.now());
        towerStockRepository.save(entity);
        return ResponseEntity.ok(ApiResponseDto.builder()
                .success(true)
                .message("Tower stock deleted successfully")
                .build());
    }

    @Override
    public ResponseEntity<byte[]> downloadTemplate() {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("TowerStock");
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            CellStyle headerStyle = workbook.createCellStyle();
            headerStyle.setFont(headerFont);

            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < TEMPLATE_HEADERS.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(TEMPLATE_HEADERS[i]);
                cell.setCellStyle(headerStyle);
                sheet.setColumnWidth(i, 4800);
            }

            // Sample row so users see the expected format
            Row sample = sheet.createRow(1);
            sample.createCell(0).setCellValue("PLANT-01");
            sample.createCell(1).setCellValue("DA");
            sample.createCell(2).setCellValue("STR-001");
            sample.createCell(3).setCellValue("Sample Tower Structure");
            for (int i = 4; i < TEMPLATE_HEADERS.length; i++) {
                sample.createCell(i).setCellValue(0);
            }

            // Add Excel dropdown validation for Tower Type (column B, index 1)
            Set<String> towerTypes = new LinkedHashSet<>();
            towerTypes.addAll(towerStockRepository.findMasterTowerTypes());
            towerTypes.addAll(towerStockRepository.findDistinctTowerTypes());
            if (!towerTypes.isEmpty()) {
                String[] options = towerTypes.stream().limit(50).toArray(String[]::new);
                DataValidationHelper dvHelper = sheet.getDataValidationHelper();
                DataValidationConstraint dvConstraint = dvHelper.createExplicitListConstraint(options);
                CellRangeAddressList addressList = new CellRangeAddressList(1, 5000, 1, 1);
                DataValidation validation = dvHelper.createValidation(dvConstraint, addressList);
                validation.setShowErrorBox(false);
                sheet.addValidationData(validation);
            }

            workbook.write(out);
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.parseMediaType(
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
            headers.setContentDispositionFormData("attachment", "tower_stock_template.xlsx");
            return new ResponseEntity<>(out.toByteArray(), headers, HttpStatus.OK);
        } catch (Exception e) {
            log.error("Failed to generate TowerStock template", e);
            throw new RuntimeException("Failed to generate Excel template: " + e.getMessage(), e);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<ApiResponseDto> bulkImport(
            HttpServletRequest request, UUID projectId, MultipartFile file) {
        long startTime = System.currentTimeMillis();

        if (projectId == null) {
            throw new IllegalArgumentException("Project ID is required for bulk import");
        }
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded file is empty");
        }
        if (!projectMasterRepository.existsById(projectId)) {
            throw new IllegalArgumentException("Project not found: " + projectId);
        }

        String filename = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
        long totalProcessed;
        if (filename.endsWith(".csv")) {
            totalProcessed = importCsvStreaming(projectId, file);
        } else if (filename.endsWith(".xlsx")) {
            totalProcessed = importXlsxStreaming(projectId, file);
        } else {
            throw new IllegalArgumentException("Unsupported file format. Please upload .xlsx or .csv");
        }

        long durationMs = System.currentTimeMillis() - startTime;
        TowerStockImportResultDto result = TowerStockImportResultDto.builder()
                .totalRowsProcessed(totalProcessed)
                .insertedRows(totalProcessed)
                .durationMs(durationMs)
                .message("Successfully imported " + totalProcessed + " tower stock records in " + durationMs + " ms")
                .build();

        return ResponseEntity.ok(ApiResponseDto.builder()
                .success(true)
                .message(result.getMessage())
                .data(result)
                .build());
    }

    private long importCsvStreaming(UUID projectId, MultipartFile file) {
        List<Object[]> batch = new ArrayList<>(BATCH_SIZE);
        long rowCount = 0;
        Timestamp now = Timestamp.from(Instant.now());

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            int lineNum = 0;
            while ((line = reader.readLine()) != null) {
                lineNum++;
                if (lineNum == 1) {
                    continue; // Skip header
                }
                if (line.isBlank()) {
                    continue;
                }
                String[] cols = line.split(",", -1);
                batch.add(buildRowParams(projectId, cols, lineNum, now));
                rowCount++;

                if (batch.size() >= BATCH_SIZE) {
                    flushBatch(batch);
                }
            }
            if (!batch.isEmpty()) {
                flushBatch(batch);
            }
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("CSV import failed (all changes rolled back): " + e.getMessage(), e);
        }
        return rowCount;
    }

    private long importXlsxStreaming(UUID projectId, MultipartFile file) {
        List<Object[]> batch = new ArrayList<>(BATCH_SIZE);
        final long[] rowCount = {0};
        Timestamp now = Timestamp.from(Instant.now());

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
                        String type = attributes.getValue("t");
                        isSharedString = "s".equals(type);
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
                            int idx = Integer.parseInt(val);
                            val = sst.getItemAt(idx).getString();
                        }
                        if (currentColIndex >= 0 && currentColIndex < currentRow.size()) {
                            currentRow.set(currentColIndex, val);
                        }
                    } else if ("row".equals(localName)) {
                        if (excelRowNum == 1) {
                            return; // Skip header row
                        }
                        boolean allEmpty = currentRow.stream().allMatch(String::isBlank);
                        if (allEmpty) {
                            return;
                        }
                        String[] cols = currentRow.toArray(new String[0]);
                        batch.add(buildRowParams(projectId, cols, excelRowNum, now));
                        rowCount[0]++;
                        if (batch.size() >= BATCH_SIZE) {
                            flushBatch(batch);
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
            if (!batch.isEmpty()) {
                flushBatch(batch);
            }
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Excel import failed (all changes rolled back): " + e.getMessage(), e);
        }
        return rowCount[0];
    }

    private void flushBatch(List<Object[]> batch) {
        jdbcTemplate.batchUpdate(INSERT_SQL, batch, new int[] {
                java.sql.Types.OTHER, java.sql.Types.OTHER,
                java.sql.Types.VARCHAR, java.sql.Types.VARCHAR, java.sql.Types.VARCHAR, java.sql.Types.VARCHAR,
                java.sql.Types.NUMERIC, java.sql.Types.NUMERIC, java.sql.Types.NUMERIC, java.sql.Types.NUMERIC,
                java.sql.Types.NUMERIC, java.sql.Types.NUMERIC, java.sql.Types.NUMERIC, java.sql.Types.NUMERIC,
                java.sql.Types.NUMERIC, java.sql.Types.TIMESTAMP, java.sql.Types.TIMESTAMP
        });
        batch.clear();
    }

    private Object[] buildRowParams(UUID projectId, String[] cols, int rowNum, Timestamp now) {
        String plant = getCol(cols, 0);
        String towerType = getCol(cols, 1);
        String structureCode = getCol(cols, 2);
        String structureDesc = getCol(cols, 3);

        if ((towerType == null || towerType.isBlank()) && (structureCode == null || structureCode.isBlank())) {
            throw new IllegalArgumentException(
                    "Row " + rowNum + ": Tower Type or Structure Code is required. All changes rolled back.");
        }

        return new Object[] {
                UUID.randomUUID(),
                projectId,
                plant,
                towerType,
                structureCode,
                structureDesc,
                parseDecimal(getCol(cols, 4), rowNum, "Req Qty"),
                parseDecimal(getCol(cols, 5), rowNum, "Planning Qty"),
                parseDecimal(getCol(cols, 6), rowNum, "Dispatch Qty"),
                parseDecimal(getCol(cols, 7), rowNum, "Foundation Qty"),
                parseDecimal(getCol(cols, 8), rowNum, "Erection Qty"),
                parseDecimal(getCol(cols, 9), rowNum, "Erection WIP Qty"),
                parseDecimal(getCol(cols, 10), rowNum, "Stock Qty"),
                parseDecimal(getCol(cols, 11), rowNum, "Net Req Qty"),
                parseDecimal(getCol(cols, 12), rowNum, "Balance Stock"),
                now,
                now
        };
    }

    private String getCol(String[] cols, int index) {
        if (index >= cols.length || cols[index] == null) {
            return null;
        }
        String trimmed = cols[index].trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private BigDecimal parseDecimal(String val, int rowNum, String fieldName) {
        if (val == null || val.isBlank()) {
            return BigDecimal.ZERO;
        }
        try {
            return new BigDecimal(val.trim().replace(",", ""));
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException(
                    "Row " + rowNum + ": Invalid number '" + val + "' for " + fieldName + ". All changes rolled back.");
        }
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

    private String trimOrNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private BigDecimal defaultZero(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }

    private TowerStockResponseDto toDto(TowerStock ts) {
        return TowerStockResponseDto.builder()
                .towerStockId(ts.getTowerStockId())
                .projectId(ts.getProjectMaster().getProjectId())
                .projectName(ts.getProjectMaster().getProjectName())
                .plant(ts.getPlant())
                .towerType(ts.getTowerType())
                .structureCode(ts.getStructureCode())
                .structureDescription(ts.getStructureDescription())
                .reqQty(ts.getReqQty())
                .planningQty(ts.getPlanningQty())
                .dispatchQty(ts.getDispatchQty())
                .foundationQty(ts.getFoundationQty())
                .erectionQty(ts.getErectionQty())
                .erectionWipQty(ts.getErectionWipQty())
                .stockQty(ts.getStockQty())
                .netReqQty(ts.getNetReqQty())
                .balanceStock(ts.getBalanceStock())
                .createdDate(ts.getCreatedDate())
                .build();
    }
}
