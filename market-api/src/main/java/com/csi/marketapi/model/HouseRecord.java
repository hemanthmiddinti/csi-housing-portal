package com.csi.marketapi.model;

public record HouseRecord(
    int id,
    double squareFootage,
    int bedrooms,
    double bathrooms,
    int yearBuilt,
    double lotSize,
    double distanceToCityCenter,
    double schoolRating,
    double price
) {}
