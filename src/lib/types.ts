export type OperationStatus =
  | "operating"
  | "season_pending"
  | "temporarily_closed"
  | "closed"
  | "unknown";

export type SkillLevel = "first_time" | "beginner" | "intermediate" | "advanced";
export type RideType = "ski" | "snowboard" | "both";
export type TransportType = "car" | "public_transit";
export type LegacyTransportType = TransportType | "shuttle" | "bus";
export type ShuttleDataStatus =
  | "confirmed"
  | "route_only"
  | "unavailable"
  | "confirmed_25_26"
  | "route_only_25_26";
export type ShuttleFareType = "single_ride" | "season_pass" | "free" | "tour_package" | "unknown";
export type ShuttleDirection = "outbound" | "return";
export type SeasonResearchCategory = "lift" | "rental" | "shuttle";
export type SeasonResearchStatus = "checked_unpublished" | "preliminary" | "published";

export type SeasonResearchRecord = {
  resortId: string;
  targetSeason: string;
  category: SeasonResearchCategory;
  status: SeasonResearchStatus;
  sources: Array<{ name: string; url: string }>;
  lastCheckedAt: string;
  note: string;
  nextCheckAfter: string;
  announcedFacts?: Array<{ label: string; value: string }>;
};

export type SkiShuttleStop = {
  id: string;
  city: string;
  name: string;
  departureTime?: string;
  arrivalTime?: string;
  oneWayFareAdult?: number;
  roundTripFareAdult?: number;
};

export type SkiShuttleReturnService = {
  departureName: string;
  departureTime?: string;
  stopOrder: "reverse" | "listed" | "same_stops";
  stops?: SkiShuttleStop[];
  note?: string;
};

export type SkiShuttleRoute = {
  id: string;
  replacementKey?: string;
  resortId: string;
  season: string;
  operator: string;
  operatorPhone?: string;
  region: string;
  name: string;
  operationNote: string;
  arrivalName: string;
  directions?: ShuttleDirection[];
  returnTime?: string;
  returnService?: SkiShuttleReturnService;
  priceLabel?: string;
  fare?: {
    type: ShuttleFareType;
    oneWayAdult?: number;
    roundTripAdult?: number;
    seasonPassAdult?: number;
    note?: string;
  };
  service?: {
    period?: string;
    days?: string;
    reservationDeadline?: string;
    minimumPassengers?: number;
    bookingRequirement?: string;
  };
  bookingUrl: string;
  sourceUrl: string;
  stops: SkiShuttleStop[];
  dataStatus: ShuttleDataStatus;
  lastCheckedAt: string;
};
export type TripDuration = "same_day" | "overnight";
export type Priority =
  | "close"
  | "cheap"
  | "beginner"
  | "night"
  | "transport"
  | "facilities"
  | "scale"
  | "rental";

export type PriceConfidence =
  | "confirmed"
  | "estimated"
  | "phone_confirmed"
  | "unavailable";

export type PriceSourceType =
  | "official_site"
  | "official_booking"
  | "naver_booking"
  | "smartstore"
  | "travel_agency"
  | "phone"
  /** 운영자가 제공받은 업체 요금표 사진. 출처 URL이 없을 수 있다. */
  | "provided_photo";

export type SkiResort = {
  id: string;
  name: string;
  region: string;
  address: string;
  officialUrl: string;
  slopeStatusUrl: string;
  galleryUrl?: string;
  liftTicketUrl: string;
  rentalUrl?: string;
  shuttleUrl?: string;
  lodgingUrl?: string;
  mapLinks: {
    naver?: string;
    kakao?: string;
  };
  bookingLinks: BookingLink[];
  nightSkiAvailable: boolean;
  beginnerScore: number;
  familyScore: number;
  accessScore: number;
  priceLevel: number;
  resortScaleScore: number;
  transportScore: number;
  rentalConvenienceScore: number;
  tags: string[];
  operationStatus: OperationStatus;
  lastCheckedAt: string;
};

export type BookingLink = {
  id: string;
  resortId: string;
  type:
    | "official"
    | "official_booking"
    | "naver_booking"
    | "travel_agency"
    | "package";
  label: string;
  url: string;
  memo?: string;
  lastCheckedAt: string;
};

export type RentalShop = {
  id: string;
  resortId: string;
  name: string;
  url?: string;
  mapLinks?: {
    naver?: string;
    kakao?: string;
  };
  equipmentRentalAvailable: boolean;
  clothingRentalAvailable: boolean;
  pickupAvailable?: boolean;
  deliveryAvailable?: boolean;
  liftTicketSalesAvailable?: boolean;
  address?: string;
  latitude?: number;
  longitude?: number;
  kakaoPlaceId?: string;
  naverPlaceId?: string;
  locationSource?: "verified_coordinates" | "address_geocoding" | "place_search";
  locationCheckedAt?: string;
  phone?: string;
  dataStatus?: "verified_26_27" | "verified_25_26" | "listed_25_26" | "historical_needs_recheck";
  serviceNote?: string;
  distanceMinutes?: number;
  recommendationTags?: string[];
  sourceUrl?: string;
  lastCheckedAt: string;
};

export type DayType = "weekday" | "friday" | "weekend" | "holiday" | "peak" | "all";
export type TimeSlot = "2h" | "3h" | "4h" | "5h" | "6h" | "7h" | "night" | "full_day" | "all";

export type PriceRule = {
  id: string;
  replacementKey?: string;
  resortId: string;
  season: string;
  itemType: "lift_ticket" | "shuttle_bus";
  label: string;
  validFrom: string;
  validTo: string;
  dayType: DayType;
  timeSlot?: TimeSlot;
  referenceSeason?: string;
  upcomingFallback?: boolean;
  adultPrice?: number;
  childPrice?: number;
  priceMin?: number;
  priceMax?: number;
  sourceType: PriceSourceType;
  sourceName?: string;
  sourceUrl?: string;
  bookingUrl?: string;
  confidence: PriceConfidence;
  lastCheckedAt: string;
  verifiedByHuman: boolean;
  verificationNote?: string;
  memo?: string;
};

export type RentalPriceRule = {
  id: string;
  replacementKey?: string;
  rentalShopId?: string;
  resortId: string;
  providerType: "resort_official" | "external_shop";
  season: string;
  itemType:
    | "equipment"
    | "clothing"
    | "equipment_clothing_package"
    | "helmet"
    | "goggles"
    | "protective_gear"
    | "lift_ticket"
    /** 리프트권과 장비를 묶어서만 파는 상품. 의류 포함 여부는 includesClothing으로 구분한다. */
    | "lift_equipment_package";
  timeSlot?: TimeSlot;
  rideType?: RideType | "all";
  ageGroup?: "adult" | "child" | "all";
  label: string;
  validFrom: string;
  validTo: string;
  dayType: DayType;
  /** lift_equipment_package에 의류가 들어 있는지. */
  includesClothing?: boolean;
  /** 장비와 의류를 모두 빌릴 때만 받을 수 있는 할인 리프트권. */
  requiresFullRental?: boolean;
  /** 업체가 금요일을 주말로 받는 경우, 이 평일 요금을 금요일에는 적용하지 않는다. */
  excludesFriday?: boolean;
  referenceSeason?: string;
  upcomingFallback?: boolean;
  representativePrice?: number;
  /** 소인 요금이 별도로 안내된 리프트 할인권의 소인 판매가. */
  childPrice?: number;
  /** 소인 정상가. */
  childListPrice?: number;
  /** 정상가. 대표 가격(상시 예약가)이 정상가보다 낮을 때만 기록한다. */
  listPrice?: number;
  priceMin?: number;
  priceMax?: number;
  sourceType: PriceSourceType;
  sourceName?: string;
  sourceUrl?: string;
  bookingUrl?: string;
  confidence: PriceConfidence;
  lastCheckedAt: string;
  verifiedByHuman: boolean;
  verificationNote?: string;
  memo?: string;
};

export type DepartureLocation = {
  id: string;
  label: string;
  region: string;
  distances: Record<string, { minutes: number; km: number }>;
};

export type TripInput = {
  visitDate: string;
  endDate?: string;
  departureLocation: string;
  peopleCount: number;
  tripDuration: TripDuration;
  skillLevel: SkillLevel;
  rideType: RideType;
  ownsEquipment: boolean;
  ownsClothing: boolean;
  transportType: LegacyTransportType;
  budgetMin?: number;
  budgetMax?: number;
  priorities: Priority[];
  liftTicketTimeSlot: TimeSlot;
  lodgingCostInput?: number;
};

export type CostEstimate = {
  min: number;
  max: number;
  representative: number;
  confidence: PriceConfidence;
  items: CostItem[];
};

export type CostItem = {
  key: string;
  label: string;
  min?: number;
  max?: number;
  representative?: number;
  confidence: PriceConfidence;
  sourceType?: PriceSourceType;
  sourceName?: string;
  sourceUrl?: string;
  bookingUrl?: string;
  lastCheckedAt?: string;
  verifiedByHuman?: boolean;
  referenceSeason?: string;
  // 합산에는 포함하지 않지만 참고로 보여주는 금액. 자차 교통비의 왕복
  // 거리·연비·유가·통행료 기준 추정치처럼, 총액에서 제외된 참고 금액을 싣는다.
  referenceAmount?: number;
  note?: string;
};

export type Recommendation = {
  resort: SkiResort;
  score: number;
  reasons: string[];
  travelMinutes?: number;
  travelKm?: number;
  cost: CostEstimate;
  /** 비용 계산에 쓴 시간권. 고른 시간권을 팔지 않는 스키장은 판매하는 시간권으로 바뀐다. */
  liftTicketTimeSlot: TimeSlot;
  requiredTasks: string[];
  rentalShops: RentalShop[];
};

export type RecommendationCategory = {
  id: "close" | "cheap" | "beginner" | "rental" | "scale" | "night" | "transport";
  label: string;
  description: string;
  recommendations: Recommendation[];
};
