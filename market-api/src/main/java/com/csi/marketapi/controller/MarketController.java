package com.csi.marketapi.controller;

import com.csi.marketapi.model.HouseRecord;
import com.csi.marketapi.model.WhatIfRequest;
import com.csi.marketapi.service.DatasetService;
import com.csi.marketapi.service.MlApiService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class MarketController {

    private final DatasetService datasetService;
    private final MlApiService mlApiService;

    public MarketController(DatasetService datasetService, MlApiService mlApiService) {
        this.datasetService = datasetService;
        this.mlApiService = mlApiService;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok");
    }

    @GetMapping("/stats")
    public Map<String, Object> stats() {
        return datasetService.getStats();
    }

    @GetMapping("/segments")
    public Map<String, Object> segments() {
        return datasetService.getSegments();
    }

    @GetMapping("/records")
    public List<HouseRecord> records(
        @RequestParam(required = false) Integer bedrooms,
        @RequestParam(required = false) Double minPrice,
        @RequestParam(required = false) Double maxPrice,
        @RequestParam(required = false) Integer minYear,
        @RequestParam(required = false) Integer maxYear
    ) {
        return datasetService.filter(bedrooms, minPrice, maxPrice, minYear, maxYear);
    }

    @PostMapping("/whatif")
    public Map<String, Object> whatIf(@RequestBody WhatIfRequest request) {
        double predicted = mlApiService.predict(request);
        return Map.of("predicted_price", Math.round(predicted * 100.0) / 100.0);
    }

    @GetMapping("/model-info")
    public Map<?, ?> modelInfo() {
        return mlApiService.getModelInfo();
    }

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportCsv(
        @RequestParam(required = false) Integer bedrooms,
        @RequestParam(required = false) Double minPrice,
        @RequestParam(required = false) Double maxPrice,
        @RequestParam(required = false) Integer minYear,
        @RequestParam(required = false) Integer maxYear
    ) {
        List<HouseRecord> data = datasetService.filter(bedrooms, minPrice, maxPrice, minYear, maxYear);

        StringBuilder csv = new StringBuilder();
        csv.append("id,square_footage,bedrooms,bathrooms,year_built,lot_size,distance_to_city_center,school_rating,price\n");
        data.forEach(r -> csv.append(String.format("%d,%.1f,%d,%.1f,%d,%.1f,%.1f,%.1f,%.2f%n",
            r.id(), r.squareFootage(), r.bedrooms(), r.bathrooms(),
            r.yearBuilt(), r.lotSize(), r.distanceToCityCenter(),
            r.schoolRating(), r.price())));

        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=housing_data.csv")
            .contentType(MediaType.TEXT_PLAIN)
            .body(csv.toString());
    }
}
