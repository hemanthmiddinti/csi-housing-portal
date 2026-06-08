package com.csi.marketapi.service;

import com.csi.marketapi.model.WhatIfRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class MlApiService {

    private final RestClient restClient;

    public MlApiService(@Value("${ml.api.url}") String mlApiUrl) {
        this.restClient = RestClient.builder().baseUrl(mlApiUrl).build();
    }

    @Cacheable("modelInfo")
    public Map<?, ?> getModelInfo() {
        return restClient.get()
            .uri("/model-info")
            .retrieve()
            .body(Map.class);
    }

    public double predict(WhatIfRequest req) {
        Map<String, Object> payload = Map.of(
            "houses", List.of(Map.of(
                "square_footage", req.squareFootage(),
                "bedrooms", req.bedrooms(),
                "bathrooms", req.bathrooms(),
                "year_built", req.yearBuilt(),
                "lot_size", req.lotSize(),
                "distance_to_city_center", req.distanceToCityCenter(),
                "school_rating", req.schoolRating()
            ))
        );

        Map<?, ?> response = restClient.post()
            .uri("/predict")
            .contentType(MediaType.APPLICATION_JSON)
            .body(payload)
            .retrieve()
            .body(Map.class);

        List<?> predictions = (List<?>) response.get("predictions");
        Map<?, ?> first = (Map<?, ?>) predictions.get(0);
        return ((Number) first.get("predicted_price")).doubleValue();
    }
}
