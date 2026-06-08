package com.csi.marketapi.model;

import com.fasterxml.jackson.annotation.JsonProperty;

public record WhatIfRequest(
    @JsonProperty("squareFootage")        double squareFootage,
    @JsonProperty("bedrooms")             int bedrooms,
    @JsonProperty("bathrooms")            double bathrooms,
    @JsonProperty("yearBuilt")            int yearBuilt,
    @JsonProperty("lotSize")              double lotSize,
    @JsonProperty("distanceToCityCenter") double distanceToCityCenter,
    @JsonProperty("schoolRating")         double schoolRating
) {}
