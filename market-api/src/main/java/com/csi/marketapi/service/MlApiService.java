package com.csi.marketapi.service;

import com.csi.marketapi.model.MlPredictRequest;
import com.csi.marketapi.model.MlPredictRequest.MlHouseFeature;
import com.csi.marketapi.model.WhatIfRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class MlApiService {

    private final RestTemplate restTemplate = new RestTemplate();
    private final String mlApiUrl;

    public MlApiService(@Value("${ml.api.url}") String mlApiUrl) {
        this.mlApiUrl = mlApiUrl;
    }

    @Cacheable("modelInfo")
    public Map<?, ?> getModelInfo() {
        return restTemplate.getForObject(mlApiUrl + "/model-info", Map.class);
    }

    public double predict(WhatIfRequest req) {
        MlPredictRequest payload = new MlPredictRequest(
            List.of(new MlHouseFeature(
                req.squareFootage(),
                req.bedrooms(),
                req.bathrooms(),
                req.yearBuilt(),
                req.lotSize(),
                req.distanceToCityCenter(),
                req.schoolRating()
            ))
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<MlPredictRequest> entity = new HttpEntity<>(payload, headers);

        ResponseEntity<Map> response = restTemplate.postForEntity(
            mlApiUrl + "/predict", entity, Map.class);

        List<?> predictions = (List<?>) response.getBody().get("predictions");
        Map<?, ?> first = (Map<?, ?>) predictions.get(0);
        return ((Number) first.get("predicted_price")).doubleValue();
    }
}
