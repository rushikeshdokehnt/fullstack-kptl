package com.kptl.serviceimpl;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

import javax.xml.parsers.SAXParserFactory;

import org.apache.poi.openxml4j.opc.OPCPackage;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.eventusermodel.XSSFReader;
import org.apache.poi.xssf.model.SharedStrings;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.xml.sax.Attributes;
import org.xml.sax.InputSource;
import org.xml.sax.XMLReader;
import org.xml.sax.helpers.DefaultHandler;

import com.kptl.entity.BaselineErection;
import com.kptl.entity.BaselineFoundation;
import com.kptl.exception.BadRequestException;
import com.kptl.repository.BaselineErectionRepository;
import com.kptl.repository.BaselineFoundationRepository;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.ExcelFileImportService;

import jakarta.persistence.EntityManager;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ExcelFileImportServiceImpl implements ExcelFileImportService {

    private static final int BATCH_SIZE = 1000;

    private final BaselineFoundationRepository baselineFoundationRepository;
    private final BaselineErectionRepository baselineErectionRepository;
    private final EntityManager entityManager;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<ApiResponseDto> importBaselineData(
            HttpServletRequest request, String activityType, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Uploaded file is empty");
        }
        String type = activityType != null ? activityType.trim().toUpperCase() : "";
        if (!"FOUNDATION".equals(type) && !"ERECTION".equals(type)) {
            throw new BadRequestException("Unsupported activityType. Use FOUNDATION or ERECTION");
        }

        String filename = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
        long count;
        if (filename.endsWith(".csv")) {
            count = importCsv(type, file);
        } else if (filename.endsWith(".xlsx")) {
            count = importXlsx(type, file);
        } else {
            throw new BadRequestException("Unsupported file format. Please upload .xlsx or .csv");
        }

        return ResponseEntity.ok(ApiResponseDto.builder()
                .success(true)
                .message("Successfully imported " + count + " " + type + " baseline records")
                .data(count)
                .build());
    }

    @Override
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponseDto> getBaselineData(String activityType) {
        String type = activityType != null ? activityType.trim().toUpperCase() : "FOUNDATION";
        Object data = "ERECTION".equals(type)
                ? baselineErectionRepository.findAll()
                : baselineFoundationRepository.findAll();

        return ResponseEntity.ok(ApiResponseDto.builder()
                .success(true)
                .message("Baseline data fetched successfully")
                .data(data)
                .build());
    }

    @Override
    public ResponseEntity<byte[]> downloadBaselineTemplate(String activityType) {
        String type = activityType != null ? activityType.trim().toUpperCase() : "FOUNDATION";
        String[] headers = "ERECTION".equals(type)
                ? new String[] { "activity_id", "terrain_id", "tower_id", "tower_extension_id", "no_of_days_per_gang_per_location", "terrain", "tower", "tower extension" }
                : new String[] { "activity_id", "terrain_id", "soil_id", "tower_id", "no_of_days_per_gang_per_location", "terrain", "soil", "tower" };

        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet(type);
            Font font = workbook.createFont();
            font.setBold(true);
            CellStyle style = workbook.createCellStyle();
            style.setFont(font);

            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(style);
                sheet.setColumnWidth(i, 4800);
            }

            Row sample = sheet.createRow(1);
            if ("ERECTION".equals(type)) {
                sample.createCell(0).setCellValue(3);
                sample.createCell(1).setCellValue(1);
                sample.createCell(2).setCellValue(1);
                sample.createCell(3).setCellValue(1);
                sample.createCell(4).setCellValue(7);
                sample.createCell(5).setCellValue("plain");
                sample.createCell(6).setCellValue("A");
                sample.createCell(7).setCellValue("-1.5");
            } else {
                sample.createCell(0).setCellValue(1);
                sample.createCell(1).setCellValue(1);
                sample.createCell(2).setCellValue(1);
                sample.createCell(3).setCellValue(1);
                sample.createCell(4).setCellValue(7);
                sample.createCell(5).setCellValue("plain");
                sample.createCell(6).setCellValue("Sandy Soil");
                sample.createCell(7).setCellValue("A");
            }

            workbook.write(out);
            HttpHeaders respHeaders = new HttpHeaders();
            respHeaders.setContentType(MediaType.parseMediaType(
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
            respHeaders.setContentDispositionFormData(
                    "attachment", "baseline_" + type.toLowerCase() + "_template.xlsx");
            return new ResponseEntity<>(out.toByteArray(), respHeaders, HttpStatus.OK);
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate baseline template: " + e.getMessage(), e);
        }
    }

    private long importCsv(String type, MultipartFile file) {
        List<BaselineFoundation> fBatch = new ArrayList<>(BATCH_SIZE);
        List<BaselineErection> eBatch = new ArrayList<>(BATCH_SIZE);
        long count = 0;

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
                addRow(type, cols, lineNum, fBatch, eBatch);
                count++;
                if (fBatch.size() >= BATCH_SIZE || eBatch.size() >= BATCH_SIZE) {
                    flushBatches(fBatch, eBatch);
                }
            }
            if (!fBatch.isEmpty() || !eBatch.isEmpty()) {
                flushBatches(fBatch, eBatch);
            }
        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("CSV import failed (all changes rolled back): " + e.getMessage(), e);
        }
        return count;
    }

    private long importXlsx(String type, MultipartFile file) {
        List<BaselineFoundation> fBatch = new ArrayList<>(BATCH_SIZE);
        List<BaselineErection> eBatch = new ArrayList<>(BATCH_SIZE);
        final long[] count = {0};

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
                        addRow(type, currentRow.toArray(new String[0]), excelRowNum, fBatch, eBatch);
                        count[0]++;
                        if (fBatch.size() >= BATCH_SIZE || eBatch.size() >= BATCH_SIZE) {
                            flushBatches(fBatch, eBatch);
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
            if (!fBatch.isEmpty() || !eBatch.isEmpty()) {
                flushBatches(fBatch, eBatch);
            }
        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Excel import failed (all changes rolled back): " + e.getMessage(), e);
        }
        return count[0];
    }

    private void addRow(
            String type, String[] cols, int rowNum,
            List<BaselineFoundation> fBatch, List<BaselineErection> eBatch) {
        if ("FOUNDATION".equals(type)) {
            // activity_id,terrain_id,soil_id,tower_id,no_of_days_per_gang_per_location,terrain,soil,tower
            fBatch.add(BaselineFoundation.builder()
                    .activityId(parseLong(getCol(cols, 0), rowNum, "activity_id"))
                    .terrainId(parseLong(getCol(cols, 1), rowNum, "terrain_id"))
                    .soilId(parseLong(getCol(cols, 2), rowNum, "soil_id"))
                    .towerId(parseLong(getCol(cols, 3), rowNum, "tower_id"))
                    .noOfDaysPerGangPerLocation(parseInt(getCol(cols, 4), rowNum, "no_of_days_per_gang_per_location"))
                    .terrain(getCol(cols, 5))
                    .soil(getCol(cols, 6))
                    .tower(getCol(cols, 7))
                    .build());
        } else {
            // activity_id,terrain_id,tower_id,tower_extension_id,no_of_days_per_gang_per_location,terrain,tower,tower extension
            eBatch.add(BaselineErection.builder()
                    .activityId(parseLong(getCol(cols, 0), rowNum, "activity_id"))
                    .terrainId(parseLong(getCol(cols, 1), rowNum, "terrain_id"))
                    .towerId(parseLong(getCol(cols, 2), rowNum, "tower_id"))
                    .towerExtensionId(parseLong(getCol(cols, 3), rowNum, "tower_extension_id"))
                    .noOfDaysPerGangPerLocation(parseInt(getCol(cols, 4), rowNum, "no_of_days_per_gang_per_location"))
                    .terrain(getCol(cols, 5))
                    .tower(getCol(cols, 6))
                    .towerExtension(getCol(cols, 7))
                    .build());
        }
    }

    private void flushBatches(List<BaselineFoundation> fBatch, List<BaselineErection> eBatch) {
        if (!fBatch.isEmpty()) {
            baselineFoundationRepository.saveAll(fBatch);
            fBatch.clear();
        }
        if (!eBatch.isEmpty()) {
            baselineErectionRepository.saveAll(eBatch);
            eBatch.clear();
        }
        entityManager.flush();
        entityManager.clear();
    }

    private String getCol(String[] cols, int index) {
        if (index >= cols.length || cols[index] == null) return null;
        String t = cols[index].trim();
        return t.isEmpty() ? null : t;
    }

    private Long parseLong(String val, int rowNum, String field) {
        if (val == null) {
            throw new BadRequestException("Row " + rowNum + ": Missing " + field);
        }
        try {
            return (long) Double.parseDouble(val);
        } catch (NumberFormatException e) {
            throw new BadRequestException("Row " + rowNum + ": Invalid number '" + val + "' for " + field);
        }
    }

    private Integer parseInt(String val, int rowNum, String field) {
        if (val == null) {
            throw new BadRequestException("Row " + rowNum + ": Missing " + field);
        }
        try {
            return (int) Double.parseDouble(val);
        } catch (NumberFormatException e) {
            throw new BadRequestException("Row " + rowNum + ": Invalid integer '" + val + "' for " + field);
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
}
