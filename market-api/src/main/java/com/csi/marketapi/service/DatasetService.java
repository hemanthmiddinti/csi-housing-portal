package com.csi.marketapi.service;

import com.csi.marketapi.model.HouseRecord;
import com.opencsv.CSVReader;
import com.opencsv.exceptions.CsvValidationException;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.io.FileReader;
import java.io.IOException;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DatasetService {

    private static final Logger log = LoggerFactory.getLogger(DatasetService.class);

    @Value("${data.csv.path}")
    private String csvPath;

    private final List<HouseRecord> records = new ArrayList<>();

    @PostConstruct
    public void load() throws IOException, CsvValidationException {
        log.info("Loading dataset from {}", csvPath);
        try (CSVReader reader = new CSVReader(new FileReader(csvPath))) {
            reader.readNext(); // skip header
            String[] line;
            while ((line = reader.readNext()) != null) {
                records.add(new HouseRecord(
                    Integer.parseInt(line[0].trim()),
                    Double.parseDouble(line[1].trim()),
                    Integer.parseInt(line[2].trim()),
                    Double.parseDouble(line[3].trim()),
                    Integer.parseInt(line[4].trim()),
                    Double.parseDouble(line[5].trim()),
                    Double.parseDouble(line[6].trim()),
                    Double.parseDouble(line[7].trim()),
                    Double.parseDouble(line[8].trim())
                ));
            }
        }
        log.info("Dataset loaded — {} records", records.size());
    }

    public List<HouseRecord> getAll() {
        return Collections.unmodifiableList(records);
    }

    @Cacheable("stats")
    public Map<String, Object> getStats() {
        log.debug("Computing dataset stats");
        DoubleSummaryStatistics priceStats = records.stream()
            .mapToDouble(HouseRecord::price).summaryStatistics();
        DoubleSummaryStatistics sqftStats = records.stream()
            .mapToDouble(HouseRecord::squareFootage).summaryStatistics();

        return Map.of(
            "totalRecords", records.size(),
            "price", Map.of(
                "min", priceStats.getMin(),
                "max", priceStats.getMax(),
                "avg", Math.round(priceStats.getAverage() * 100.0) / 100.0,
                "sum", priceStats.getSum()
            ),
            "squareFootage", Map.of(
                "min", sqftStats.getMin(),
                "max", sqftStats.getMax(),
                "avg", Math.round(sqftStats.getAverage() * 100.0) / 100.0
            ),
            "avgBedrooms",     records.stream().mapToInt(HouseRecord::bedrooms).average().orElse(0),
            "avgSchoolRating", records.stream().mapToDouble(HouseRecord::schoolRating).average().orElse(0)
        );
    }

    @Cacheable("segments")
    public Map<String, Object> getSegments() {
        log.debug("Computing market segments");
        Map<Integer, List<HouseRecord>> byBedrooms = records.stream()
            .collect(Collectors.groupingBy(HouseRecord::bedrooms));

        Map<String, Object> bedroomSegments = new LinkedHashMap<>();
        byBedrooms.entrySet().stream()
            .sorted(Map.Entry.comparingByKey())
            .forEach(e -> bedroomSegments.put(
                e.getKey() + " bed",
                Map.of(
                    "count", e.getValue().size(),
                    "avgPrice", Math.round(e.getValue().stream()
                        .mapToDouble(HouseRecord::price).average().orElse(0) * 100.0) / 100.0
                )
            ));

        Map<String, Long> priceBrackets = new LinkedHashMap<>();
        priceBrackets.put("< $200k",      records.stream().filter(r -> r.price() < 200_000).count());
        priceBrackets.put("$200k–$300k",  records.stream().filter(r -> r.price() >= 200_000 && r.price() < 300_000).count());
        priceBrackets.put("$300k–$400k",  records.stream().filter(r -> r.price() >= 300_000 && r.price() < 400_000).count());
        priceBrackets.put("> $400k",      records.stream().filter(r -> r.price() >= 400_000).count());

        return Map.of("byBedrooms", bedroomSegments, "byPriceBracket", priceBrackets);
    }

    public List<HouseRecord> filter(Integer bedrooms, Double minPrice, Double maxPrice,
                                     Integer minYear, Integer maxYear) {
        log.debug("Filtering records — bedrooms={} minPrice={} maxPrice={} minYear={} maxYear={}",
            bedrooms, minPrice, maxPrice, minYear, maxYear);
        return records.stream()
            .filter(r -> bedrooms  == null || r.bedrooms()   == bedrooms)
            .filter(r -> minPrice  == null || r.price()      >= minPrice)
            .filter(r -> maxPrice  == null || r.price()      <= maxPrice)
            .filter(r -> minYear   == null || r.yearBuilt()  >= minYear)
            .filter(r -> maxYear   == null || r.yearBuilt()  <= maxYear)
            .toList();
    }
}
