package com.csi.marketapi.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public record MlPredictRequest(List<MlHouseFeature> houses) {

    public record MlHouseFeature(
        @JsonProperty("square_footage")     double squareFootage,
        @JsonProperty("bedrooms")           int bedrooms,
        @JsonProperty("bathrooms")          double bathrooms,
        @JsonProperty("year_built")         int yearBuilt,
        @JsonProperty("lot_size")           double lotSize,
        @JsonProperty("distance_to_city_center") double distanceToCityCenter,
        @JsonProperty("school_rating")      double schoolRating
    ) {}
}
