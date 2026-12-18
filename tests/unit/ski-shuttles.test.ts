import { describe, expect, it } from "vitest";
import { getShuttleRegions, getShuttleStopsForDirection, getSkiShuttleCoverage, getSkiShuttleRoutes, isConfirmedShuttleRoute, searchShuttleRoutes, skiShuttleOperators, skiShuttleRoutes2526, skiShuttleRoutes2627, skiShuttleSeasons, skiShuttleStops } from "@/data/ski-shuttles";
import { resorts } from "@/data/resorts";

describe("ski shuttle data", () => {
  it("recognizes legacy and season-neutral confirmed route states", () => {
    const route = skiShuttleRoutes2526[0];

    expect(isConfirmedShuttleRoute(route)).toBe(true);
    expect(isConfirmedShuttleRoute({ ...route, dataStatus: "confirmed", season: "26/27" })).toBe(true);
    expect(isConfirmedShuttleRoute({ ...route, dataStatus: "route_only", season: "26/27" })).toBe(false);
  });

  it("covers the confirmed High1 operating networks", () => {
    const routes = getSkiShuttleRoutes("high1", "25/26");
    const operators = new Set(routes.map(route => route.operator));
    expect(operators).toEqual(new Set(["대원관광", "오성고속관광", "부산은성관광", "대원여행사", "가람관광여행사"]));
    expect(routes.every(route => route.sourceUrl && route.bookingUrl && route.stops.length > 0)).toBe(true);
    expect(routes.every(route => route.returnService && getShuttleStopsForDirection(route, "return").length > 0)).toBe(true);
  });

  it("covers the confirmed 26/27 High1 shuttle routes", () => {
    const routes = getSkiShuttleRoutes("high1", "26/27");
    expect(routes).toHaveLength(22);
    expect(routes.every(route => route.season === "26/27" && route.dataStatus === "confirmed" && route.service?.period)).toBe(true);
    expect(routes.every(route => route.returnService && getShuttleStopsForDirection(route, "return").length > 0)).toBe(true);
    expect(new Set(routes.map(route => route.operator))).toEqual(new Set(["대원관광", "가람관광여행사", "부산은성관광·새부산관광", "신동아관광", "오성고속관광"]));
    expect(routes.find(route => route.id === "kd-sadang-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["05:35", "05:50", "05:52", "05:55", "06:20"]);
    expect(routes.find(route => route.id === "kd-sadang-26-27")).toMatchObject({ fare: { type: "season_pass", seasonPassAdult: 315000, oneWayAdult: 22000, roundTripAdult: 38000 } });
    expect(routes.find(route => route.id === "kd-wirye-26-27")?.stops.map(stop => stop.name)).toEqual(["감일", "위례", "종합운동장"]);
    expect(routes.find(route => route.id === "kd-sadang-am-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["09:00", "09:20", "09:25", "09:30", "10:00"]);
    expect(routes.find(route => route.id === "kd-nowon-am-26-27")?.service?.days).toBe("성수기 토·일");
    expect(routes.find(route => route.id === "kd-anyang-26-27")).toMatchObject({ name: "안양선", replacementKey: "high1|대원관광|산본·안양선" });
    expect(routes.find(route => route.id === "kd-anyang-26-27")?.stops.map(stop => stop.name)).toEqual(["범계역", "평촌역", "인덕원역", "판교", "서현역"]);
    expect(routes.some(route => ["kd-suwon-26-27", "kd-ilsan-26-27", "kd-incheon-26-27", "kd-cheongnyangni-26-27"].includes(route.id))).toBe(false);
    expect(routes.find(route => route.id === "garam-pohang-1-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["04:20", "04:30", "04:40", "04:50", "05:00", "05:05", "05:10", "05:20"]);
    expect(routes.find(route => route.id === "garam-pohang-1-26-27")).toMatchObject({ fare: { type: "single_ride", oneWayAdult: 51000, roundTripAdult: 60000 } });
    expect(routes.find(route => route.id === "garam-ulsan-3-26-27")).toMatchObject({ fare: { type: "single_ride", oneWayAdult: 61000, roundTripAdult: 70000 }, returnService: { departureName: "하이원 하늘주차장", departureTime: "16:30", stopOrder: "reverse" } });
    expect(routes.find(route => route.id === "busan-dongnae-26-27")).toMatchObject({ fare: { type: "single_ride", oneWayAdult: 45000, roundTripAdult: 60000 }, returnTime: "16:30" });
    expect(routes.find(route => route.id === "gyeongnam-seomasan-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["04:40"]);
    expect(routes.find(route => route.id === "shindonga-daegu-26-27")).toMatchObject({ fare: { type: "single_ride", roundTripAdult: 50000 }, returnTime: "16:30" });
    expect(routes.find(route => route.id === "shindonga-daegu-26-27")?.fare?.oneWayAdult).toBeUndefined();
    expect(routes.filter(route => route.operator === "오성고속관광")).toHaveLength(3);
    expect(routes.find(route => route.id === "osung-daegu-1-26-27")?.stops[0]).toMatchObject({ name: "임당역", departureTime: "04:25" });
    expect(routes.find(route => route.id === "osung-daegu-1-26-27")?.fare?.type).toBe("unknown");
  });

  it("covers the confirmed 26/27 Yongpyong shuttle routes", () => {
    const routes = getSkiShuttleRoutes("yongpyong", "26/27");
    expect(routes).toHaveLength(47);
    expect(routes.every(route => route.season === "26/27" && route.dataStatus === "confirmed" && route.service?.period)).toBe(true);
    expect(new Set(routes.map(route => route.operator))).toEqual(new Set(["대원관광", "모나용평"]));
    expect(routes.filter(route => route.directions?.includes("outbound"))).toHaveLength(29);
    expect(routes.filter(route => route.directions?.includes("return"))).toHaveLength(18);
    expect(routes.filter(route => route.directions?.includes("return")).every(route => route.returnService && getShuttleStopsForDirection(route, "return").length > 0)).toBe(true);
    expect(routes.filter(route => route.operator === "대원관광").every(route => route.arrivalName === "용평 블리스힐스테이 1층 버스전용주차장")).toBe(true);
    expect(routes.filter(route => route.operator === "모나용평")).toHaveLength(18);
    expect(routes.filter(route => route.operator === "모나용평").every(route => route.fare?.type === "free")).toBe(true);
    expect(routes.find(route => route.id === "yongpyong-gangneung-sinhanjeon2-1120-26-27")?.service?.period).toBe("2026-12-12 ~ 2027-03-02");
    expect(routes.find(route => route.id === "yongpyong-return-gangneung-0030-26-27")?.returnTime).toBe("00:30");
    expect(routes.find(route => route.id === "yongpyong-kd-sadang-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["05:35", "05:50", "05:52", "05:55", "06:20"]);
    expect(routes.find(route => route.id === "yongpyong-kd-sadang-26-27")).toMatchObject({ fare: { type: "season_pass", seasonPassAdult: 305000, oneWayAdult: 20000, roundTripAdult: 36000 } });
    expect(routes.find(route => route.id === "yongpyong-kd-anyang-26-27")).toMatchObject({ replacementKey: "yongpyong|대원관광|산본·안양선" });
    expect(routes.find(route => route.id === "yongpyong-kd-anyang-26-27")?.stops.map(stop => stop.name)).toEqual(["범계역", "평촌역", "인덕원역", "판교", "서현역"]);
    expect(routes.find(route => route.id === "yongpyong-kd-ilsan-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["05:15", "05:20", "05:25", "05:30", "06:10"]);
    expect(routes.find(route => route.id === "yongpyong-kd-wirye-26-27")?.stops.map(stop => stop.name)).toEqual(["감일", "위례", "종합운동장"]);
    expect(routes.find(route => route.id === "yongpyong-kd-dongtan-26-27")?.stops.map(stop => stop.name)).toEqual(["동탄역", "동탄라마다", "영통역"]);
    expect(routes.find(route => route.id === "yongpyong-airport-26-27")).toMatchObject({ fare: { type: "unknown" } });
    expect(routes.find(route => route.id === "yongpyong-return-1700-dongtan-26-27")?.stops.map(stop => stop.name)).toEqual(["영통", "동탄라마다", "동탄역"]);
    expect(routes.some(route => ["yongpyong-kd-cheongnyangni-26-27", "yongpyong-kd-suwon-26-27", "yongpyong-return-1700-sillim-26-27"].includes(route.id))).toBe(false);
  });

  it("covers the confirmed 26/27 Phoenix shuttle routes", () => {
    const routes = getSkiShuttleRoutes("phoenix", "26/27");
    expect(routes).toHaveLength(28);
    expect(routes.every(route => route.season === "26/27" && route.dataStatus === "confirmed" && route.service?.period)).toBe(true);
    expect(new Set(routes.map(route => route.operator))).toEqual(new Set(["대원관광"]));
    expect(routes.filter(route => route.directions?.includes("outbound"))).toHaveLength(18);
    expect(routes.filter(route => route.directions?.includes("return"))).toHaveLength(10);
    expect(routes.filter(route => route.directions?.includes("return")).every(route => route.returnService && getShuttleStopsForDirection(route, "return").length > 0)).toBe(true);
    expect(routes.every(route => route.arrivalName === "스키하우스 앞 대형버스 주차장")).toBe(true);
    expect(routes.every(route => route.sourceUrl === "https://skibus.purplebus.co.kr/Pp/")).toBe(true);
    expect(routes.find(route => route.id === "phoenix-kd-sadang-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["05:55", "06:10", "06:12", "06:15", "06:40"]);
    expect(routes.find(route => route.id === "phoenix-kd-sadang-26-27")).toMatchObject({ fare: { type: "season_pass", seasonPassAdult: 290000, oneWayAdult: 19000, roundTripAdult: 34000 } });
    expect(routes.find(route => route.id === "phoenix-kd-anyang-26-27")).toMatchObject({ replacementKey: "phoenix|대원관광|산본·안양선" });
    expect(routes.find(route => route.id === "phoenix-kd-anyang-26-27")?.stops.map(stop => stop.name)).toEqual(["범계역", "평촌역", "인덕원역", "판교", "서현역"]);
    expect(routes.find(route => route.id === "phoenix-kd-ilsan-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["05:15", "05:20", "05:25", "05:30", "06:10"]);
    expect(routes.find(route => route.id === "phoenix-kd-wirye-26-27")?.stops.map(stop => stop.name)).toEqual(["감일", "위례", "종합운동장"]);
    expect(routes.find(route => route.id === "phoenix-kd-dongtan-26-27")?.stops.map(stop => stop.name)).toEqual(["동탄역", "동탄라마다", "영통역"]);
    expect(routes.find(route => route.id === "phoenix-kd-sadang-am-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["09:00", "09:20", "09:25", "09:30", "10:00"]);
    expect(routes.find(route => route.id === "phoenix-kd-nowon-26-27")?.service?.days).toBe("성수기 토·일 · 비수기 토·일");
    expect(routes.find(route => route.id === "phoenix-return-1700-dongtan-26-27")?.stops.map(stop => stop.name)).toEqual(["영통", "동탄라마다", "동탄역"]);
    expect(routes.some(route => ["phoenix-kd-cheongnyangni-26-27", "phoenix-kd-suwon-26-27", "phoenix-return-2130-jamsil-26-27", "phoenix-return-1700-hongdae-26-27"].includes(route.id))).toBe(false);
  });

  it("covers the confirmed 26/27 Vivaldi shuttle routes", () => {
    const routes = getSkiShuttleRoutes("vivaldi", "26/27");
    expect(routes).toHaveLength(40);
    expect(routes.every(route => route.season === "26/27" && route.dataStatus === "confirmed" && route.service?.period)).toBe(true);
    expect(new Set(routes.map(route => route.operator))).toEqual(new Set(["라이더스(그레이스트래블)", "대명투어"]));
    expect(routes.filter(route => route.directions?.includes("outbound"))).toHaveLength(21);
    expect(routes.filter(route => route.directions?.includes("return"))).toHaveLength(19);
    expect(routes.filter(route => route.directions?.includes("return")).every(route => route.returnService && getShuttleStopsForDirection(route, "return").length > 0)).toBe(true);
    expect(routes.every(route => route.arrivalName === "비발디파크")).toBe(true);
    expect(routes.find(route => route.id === "vivaldi-domestic-sinchon-early-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["06:10", "06:30", "06:40", "06:50", "07:05"]);
    expect(routes.find(route => route.id === "vivaldi-domestic-sinchon-night-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["19:00", "19:30", "19:50", "20:20"]);
    expect(routes.find(route => route.id === "vivaldi-domestic-foreign-hongdae-morning-26-27")?.stops.map(stop => stop.name)).toEqual(["홍대입구역", "명동 롯데호텔", "CALT"]);
    expect(routes.find(route => route.id === "vivaldi-domestic-sinchon-early-26-27")).toMatchObject({ fare: { type: "single_ride", oneWayAdult: 10000, roundTripAdult: 20000 } });
    expect(routes.find(route => route.id === "vivaldi-foreign-hongdae-0630-26-27")).toMatchObject({ fare: { type: "single_ride", oneWayAdult: 10000, roundTripAdult: 20000 } });
    expect(routes.find(route => route.id === "vivaldi-foreign-hongdae-0900-26-27")?.service?.period).toBe("2026-12-05 ~ 2027-02-21");
    expect(routes.find(route => route.id === "vivaldi-foreign-return-1300-hongdae-26-27")?.service?.period).toBe("2026-12-25 ~ 2027-02-06");
    expect(routes.find(route => route.id === "vivaldi-foreign-return-1700-hongdae-26-27")?.stops.map(stop => stop.name)).toEqual(["건대입구역", "동대문역사문화공원역", "홍대입구역"]);
  });

  it("covers the confirmed 26/27 Welli Hilli shuttle routes", () => {
    const routes = getSkiShuttleRoutes("wellihilli", "26/27");
    expect(routes).toHaveLength(48);
    expect(routes.every(route => route.season === "26/27" && route.dataStatus === "confirmed" && route.service?.period)).toBe(true);
    expect(new Set(routes.map(route => route.operator))).toEqual(new Set(["대원관광", "웰리힐리파크"]));
    expect(routes.filter(route => route.directions?.includes("outbound"))).toHaveLength(30);
    expect(routes.filter(route => route.directions?.includes("return"))).toHaveLength(18);
    expect(routes.filter(route => route.directions?.includes("return")).every(route => route.returnService && getShuttleStopsForDirection(route, "return").length > 0)).toBe(true);
    expect(routes.filter(route => route.operator === "대원관광").every(route => route.arrivalName === "서관 앞 주차장" && route.sourceUrl === "https://skibus.purplebus.co.kr/Wh/")).toBe(true);
    expect(routes.filter(route => route.operator === "웰리힐리파크")).toHaveLength(28);
    expect(routes.filter(route => route.operator === "웰리힐리파크").every(route => route.fare?.type === "free" && route.service?.period === "2026-12-11 ~ 2027-02-28")).toBe(true);
    expect(routes.find(route => route.id === "wellihilli-wonju-0725-26-27")?.stops).toHaveLength(16);
    expect(routes.find(route => route.id === "wellihilli-dunnae-0720-26-27")?.stops[0]).toMatchObject({ name: "KTX 둔내역", departureTime: "07:20" });
    expect(routes.find(route => route.id === "wellihilli-return-dunnae-2155-26-27")?.returnTime).toBe("21:55");
    expect(routes.find(route => route.id === "wellihilli-kd-sadang-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["05:55", "06:10", "06:12", "06:15", "06:40"]);
    expect(routes.find(route => route.id === "wellihilli-kd-sadang-26-27")).toMatchObject({ fare: { type: "season_pass", seasonPassAdult: 265000, oneWayAdult: 18000, roundTripAdult: 32000 } });
    expect(routes.find(route => route.id === "wellihilli-kd-anyang-26-27")).toMatchObject({ replacementKey: "wellihilli|대원관광|산본·안양선" });
    expect(routes.find(route => route.id === "wellihilli-kd-anyang-26-27")?.stops.map(stop => stop.name)).toEqual(["범계역", "평촌역", "인덕원역", "판교", "서현역"]);
    expect(routes.find(route => route.id === "wellihilli-kd-ilsan-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["05:15", "05:20", "05:25", "05:30", "06:10"]);
    expect(routes.find(route => route.id === "wellihilli-kd-wirye-26-27")?.stops.map(stop => stop.name)).toEqual(["감일", "위례", "종합운동장"]);
    expect(routes.find(route => route.id === "wellihilli-return-1300-central-26-27")?.stops.map(stop => stop.name)).toEqual(["잠실역", "종합운동장역", "명동역", "신촌역", "홍대입구"]);
    expect(routes.some(route => ["wellihilli-kd-cheongnyangni-26-27"].includes(route.id))).toBe(false);
  });

  it("covers the confirmed 26/27 Alpensia shuttle routes", () => {
    const routes = getSkiShuttleRoutes("alpensia", "26/27");
    expect(routes).toHaveLength(33);
    expect(routes.every(route => route.season === "26/27" && route.dataStatus === "confirmed" && route.service?.period)).toBe(true);
    expect(new Set(routes.map(route => route.operator))).toEqual(new Set(["경기대원고속관광", "알펜시아 리조트"]));
    expect(routes.filter(route => route.directions?.includes("outbound"))).toHaveLength(21);
    expect(routes.filter(route => route.directions?.includes("return"))).toHaveLength(12);
    expect(routes.filter(route => route.directions?.includes("return")).every(route => route.returnService && getShuttleStopsForDirection(route, "return").length > 0)).toBe(true);
    expect(routes.every(route => route.arrivalName === "알펜시아 웰컴센터 앞")).toBe(true);
    expect(routes.find(route => route.id === "alpensia-kd-myeongdong-morning-26-27")).toMatchObject({ replacementKey: "alpensia|경기대원고속관광|명동·종합운동장 정기노선" });
    expect(routes.find(route => route.id === "alpensia-kd-myeongdong-morning-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["08:45", "08:55", "09:25", "10:00"]);
    expect(routes.find(route => route.id === "alpensia-kd-myeongdong-morning-26-27")).toMatchObject({ fare: { type: "season_pass", seasonPassAdult: 305000, oneWayAdult: 20000, roundTripAdult: 36000 } });
    expect(routes.find(route => route.id === "alpensia-kd-airport-26-27")).toMatchObject({ fare: { type: "single_ride", oneWayAdult: 40000, roundTripAdult: 80000 } });
    expect(routes.find(route => route.id === "alpensia-kd-airport-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["09:00", "09:30"]);
    expect(routes.find(route => route.id === "alpensia-jinbu-1100-26-27")).toMatchObject({ fare: { type: "free", roundTripAdult: 0 } });
    expect(routes.find(route => route.id === "alpensia-jinbu-1410-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["14:10"]);
    expect(routes.some(route => route.id === "alpensia-kd-return-1310-26-27")).toBe(false);
  });

  it("covers the confirmed 26/27 O2 shuttle routes", () => {
    const routes = getSkiShuttleRoutes("o2", "26/27");
    expect(routes).toHaveLength(8);
    expect(routes.every(route => route.season === "26/27" && route.dataStatus === "confirmed" && route.service?.period)).toBe(true);
    expect(new Set(routes.map(route => route.operator))).toEqual(new Set(["오투리조트"]));
    expect(routes.filter(route => route.directions?.includes("outbound"))).toHaveLength(4);
    expect(routes.filter(route => route.directions?.includes("return"))).toHaveLength(4);
    expect(routes.filter(route => route.directions?.includes("return")).every(route => route.returnService && getShuttleStopsForDirection(route, "return").length > 0)).toBe(true);
    expect(routes.every(route => route.arrivalName === "오투리조트 스키하우스")).toBe(true);
    expect(routes.filter(route => route.directions?.includes("outbound")).map(route => route.stops[0]?.departureTime)).toEqual(["11:30", "13:30", "16:05", "17:10"]);
    expect(routes.every(route => route.sourceUrl.includes("seq=6325"))).toBe(true);
    expect(routes.find(route => route.id === "o2-return-taebaek-1645-26-27")).toMatchObject({ returnTime: "16:45", fare: { type: "unknown" } });
  });

  it("covers the confirmed 26/27 Oak Valley shuttle routes", () => {
    const routes = getSkiShuttleRoutes("oakvalley", "26/27");
    expect(routes).toHaveLength(14);
    expect(routes.every(route => route.season === "26/27" && route.dataStatus === "confirmed" && route.service?.period)).toBe(true);
    expect(new Set(routes.map(route => route.operator))).toEqual(new Set(["오크밸리"]));
    expect(routes.filter(route => route.directions?.includes("outbound"))).toHaveLength(7);
    expect(routes.filter(route => route.directions?.includes("return"))).toHaveLength(7);
    expect(routes.filter(route => route.directions?.includes("return")).every(route => route.returnService && getShuttleStopsForDirection(route, "return").length > 0)).toBe(true);
    expect(routes.every(route => route.sourceUrl === "https://oakvalley.co.kr/overview/location")).toBe(true);
    expect(routes.find(route => route.id === "oakvalley-manjong-1-outbound-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["07:40", "07:55", "08:15"]);
    expect(routes.find(route => route.id === "oakvalley-manjong-2-outbound-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["14:10", "14:25", "14:45", "14:55"]);
    expect(routes.find(route => route.id === "oakvalley-manjong-1-return-26-27")).toMatchObject({ returnTime: "18:45", fare: { type: "unknown" } });
    expect(routes.find(route => route.id === "oakvalley-circulator-a-1-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["10:27", "10:32", "10:40", "10:50", "10:52", "10:55"]);
    expect(routes.find(route => route.id === "oakvalley-circulator-b-5-26-27")).toMatchObject({ returnTime: "21:15" });
  });

  it("covers the confirmed 26/27 Muju shuttle routes", () => {
    const routes = getSkiShuttleRoutes("muju", "26/27");
    expect(routes).toHaveLength(12);
    expect(routes.every(route => route.season === "26/27" && route.dataStatus === "confirmed" && route.service?.period)).toBe(true);
    expect(new Set(routes.map(route => route.operator))).toEqual(new Set(["무주레져투어", "무주덕유산리조트"]));
    expect(routes.filter(route => route.directions?.includes("outbound"))).toHaveLength(6);
    expect(routes.filter(route => route.directions?.includes("return"))).toHaveLength(6);
    expect(routes.filter(route => route.directions?.includes("return")).every(route => route.returnService && getShuttleStopsForDirection(route, "return").length > 0)).toBe(true);
    expect(routes.filter(route => route.operator === "무주레져투어").every(route => route.arrivalName === "무주 덕유산리조트 설천하우스")).toBe(true);
    expect(routes.filter(route => route.operator === "무주덕유산리조트")).toHaveLength(8);
    expect(routes.filter(route => route.operator === "무주덕유산리조트").every(route => route.fare?.type === "free")).toBe(true);
    expect(routes.filter(route => route.operator === "무주레져투어").every(route => route.sourceUrl === "http://www.mujuro.co.kr/costbus/03_costbus_05.php")).toBe(true);
    expect(routes.find(route => route.id === "muju-mujuro-early-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["06:00", "06:30", "07:20", "07:22", "07:30", "07:35"]);
    expect(routes.find(route => route.id === "muju-mujuro-morning-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["09:45", "09:50", "09:57", "10:00"]);
    expect(routes.find(route => route.id === "muju-mujuro-early-26-27")?.stops[0]).toMatchObject({ oneWayFareAdult: 32000, roundTripFareAdult: 64000 });
    expect(routes.find(route => route.id === "muju-mujuro-return-1300-26-27")).toMatchObject({ returnTime: "13:00", fare: { type: "single_ride" } });
    expect(routes.find(route => route.id === "muju-mujuro-return-1630-26-27")).toMatchObject({ returnTime: "16:30" });
  });

  it("covers the confirmed 26/27 Elysian shuttle routes", () => {
    const routes = getSkiShuttleRoutes("elysian", "26/27");
    expect(routes).toHaveLength(20);
    expect(routes.every(route => route.season === "26/27" && route.dataStatus === "confirmed" && route.service?.period)).toBe(true);
    expect(new Set(routes.map(route => route.operator))).toEqual(new Set(["(유)하늘교육여행사", "엘리시안 강촌"]));
    expect(routes.filter(route => route.directions?.includes("outbound"))).toHaveLength(10);
    expect(routes.filter(route => route.directions?.includes("return"))).toHaveLength(10);
    expect(routes.filter(route => route.directions?.includes("return")).every(route => route.returnService && getShuttleStopsForDirection(route, "return").length > 0)).toBe(true);
    const metro = routes.filter(route => route.operator === "(유)하늘교육여행사");
    expect(metro).toHaveLength(18);
    expect(metro.every(route => route.fare?.type === "single_ride")).toBe(true);
    expect(routes.find(route => route.id === "elysian-metro-gangnam-offpeak-26-27")?.stops.map(stop => stop.departureTime)).toEqual(["06:05", "06:23", "06:45", "07:02", "07:20"]);
    expect(routes.find(route => route.id === "elysian-metro-gangbuk-offpeak-26-27")?.stops.map(stop => stop.name)).toContain("별내역 6번 출구 맞은편");
    expect(routes.find(route => route.id === "elysian-metro-gochon-hwajeong-26-27")).toMatchObject({ replacementKey: "elysian|엘리시안 강촌|성수기 새벽 부천·김포·일산선" });
    expect(routes.find(route => route.id === "elysian-metro-deokgye-maseok-26-27")).toMatchObject({ replacementKey: "elysian|엘리시안 강촌|성수기 새벽 의정부선" });
    expect(routes.find(route => route.id === "elysian-return-gangnam-offpeak-26-27")).toMatchObject({ returnTime: "17:30" });
    expect(routes.find(route => route.id === "elysian-baegyangri-26-27")).toMatchObject({ fare: { type: "free" }, name: "백양리역 무료 순환선" });
    expect(routes.find(route => route.id === "elysian-return-baegyangri-26-27")).toMatchObject({ fare: { type: "free" } });
  });

  it("models High1 return trips separately from outbound pickup times", () => {
    const osung = getSkiShuttleRoutes("high1", "25/26").find(route => route.id === "osung-daegu-3");
    expect(osung).toMatchObject({ returnService: { departureName: "하이원 밸리 스키하우스 주차장", departureTime: "16:30", stopOrder: "reverse" } });
    expect(getShuttleStopsForDirection(osung!, "return").map(stop => stop.name)).toEqual(["칠곡IC 신전뮤지엄", "월성네거리 월성2주공 버스정류장", "상인역 7번 출구", "범물역 3번 출구"]);

    const honam = getSkiShuttleRoutes("high1", "25/26").find(route => route.id === "daewon-honam");
    expect(honam?.stops.map(stop => [stop.city, stop.oneWayFareAdult, stop.roundTripFareAdult])).toEqual([
      ["광주", 70000, 120000], ["광주", 70000, 120000], ["전주", 60000, 100000], ["대전", 50000, 80000]
    ]);
    expect(searchShuttleRoutes([honam!], "광주", "all", "return")).toHaveLength(1);
  });

  it("separates Phoenix outbound and return schedules by selectable departure", () => {
    const routes = getSkiShuttleRoutes("phoenix", "25/26");
    const outbound = searchShuttleRoutes(routes, "", "all", "outbound");
    const returning = searchShuttleRoutes(routes, "", "all", "return");
    expect(outbound).toHaveLength(14);
    expect(returning).toHaveLength(11);
    expect(new Set(routes.map(route => route.operator))).toEqual(new Set(["대원관광"]));
    expect(routes.every(route => route.dataStatus === "confirmed_25_26" && route.priceLabel === "휘닉스 교통시즌권 27.5만원")).toBe(true);
    expect(searchShuttleRoutes(routes, "수원", "all", "outbound").map(route => route.id)).toContain("phoenix-kd-suwon");
    expect(routes.find(route => route.id === "phoenix-kd-sadang")?.stops.map(stop => stop.departureTime)).toEqual(["05:55", "06:10", "06:12", "06:15", "06:40"]);
    expect(searchShuttleRoutes(routes, "목동", "all", "return").map(route => route.id)).toEqual(["phoenix-return-1700-mokdong"]);
    expect(routes.find(route => route.id === "phoenix-return-2130-jamsil")).toMatchObject({ directions: ["return"], returnService: { departureTime: "21:30" } });
  });

  it("separates Jisan's four outbound and four return paid shuttle choices", () => {
    const routes = getSkiShuttleRoutes("jisan", "25/26");
    expect(searchShuttleRoutes(routes, "", "all", "outbound")).toHaveLength(4);
    expect(searchShuttleRoutes(routes, "", "all", "return")).toHaveLength(4);
    expect(routes.every(route => route.operator === "투어윈도우글로벌" && route.priceLabel === "편도 2만원 · 왕복 3.8만원")).toBe(true);
    expect(searchShuttleRoutes(routes, "종합운동장", "all", "outbound").map(route => route.id)).toEqual(["jisan-jamsil", "jisan-jamsil-1330"]);
    expect(searchShuttleRoutes(routes, "시청", "all", "return").map(route => route.id)).toEqual(["jisan-return-cityhall-1200", "jisan-return-cityhall-1800"]);
    expect(routes.find(route => route.id === "jisan-cityhall")).toMatchObject({ directions: ["outbound"], fare: { type: "single_ride", oneWayAdult: 20000, roundTripAdult: 38000 }, service: { bookingRequirement: "온라인 또는 전화 사전 예약" } });
    expect(routes.find(route => route.id === "jisan-return-jamsil-1800")).toMatchObject({ directions: ["return"], returnService: { departureTime: "18:00" } });
  });

  it("separates Welli Hilli's 16 outbound and 4 return schedule choices", () => {
    const routes = getSkiShuttleRoutes("wellihilli", "25/26");
    expect(searchShuttleRoutes(routes, "", "all", "outbound")).toHaveLength(16);
    expect(searchShuttleRoutes(routes, "", "all", "return")).toHaveLength(4);
    expect(routes.every(route => route.operator === "대원관광" && route.priceLabel === "웰리힐리 교통시즌권 25만원")).toBe(true);
    expect(routes.find(route => route.id === "wellihilli-kd-sadang")?.stops.map(stop => stop.departureTime)).toEqual(["05:55", "06:10", "06:12", "06:15", "06:40"]);
    expect(routes.find(route => route.id === "wellihilli-kd-sadang-morning")?.stops.map(stop => stop.departureTime)).toEqual(["09:00", "09:20", "09:25", "09:30", "10:00"]);
    expect(searchShuttleRoutes(routes, "인덕원", "all", "outbound").map(route => route.id)).toEqual(["wellihilli-kd-anyang"]);
    expect(searchShuttleRoutes(routes, "송내", "all", "return").map(route => route.id)).toEqual(["wellihilli-return-1700-gyeonggi"]);
    expect(routes.find(route => route.id === "wellihilli-return-1100-jamsil")).toMatchObject({ directions: ["return"], returnService: { departureTime: "11:00" } });
    expect(routes.some(route => route.id === "wellihilli-kd-suwon")).toBe(false);
  });

  it("separates O2's two Taebaek Station departures and returns", () => {
    const routes = getSkiShuttleRoutes("o2", "25/26");
    expect(searchShuttleRoutes(routes, "", "all", "outbound").map(route => route.id)).toEqual(["o2-taebaek-station", "o2-taebaek-station-1255"]);
    expect(searchShuttleRoutes(routes, "", "all", "return").map(route => route.id)).toEqual(["o2-return-taebaek-1245", "o2-return-taebaek-2150"]);
    expect(routes.every(route => route.operator === "오투리조트" && route.dataStatus === "confirmed_25_26")).toBe(true);
    expect(routes.find(route => route.id === "o2-taebaek-station")?.stops[0]).toMatchObject({ name: "태백역 앞 시티투어 버스정류장", departureTime: "09:00" });
    expect(routes.find(route => route.id === "o2-taebaek-station-1255")?.stops[0].departureTime).toBe("12:55");
    expect(routes.find(route => route.id === "o2-return-taebaek-1245")).toMatchObject({ directions: ["return"], returnService: { departureName: "오투리조트 스키하우스 정문 도로변", departureTime: "12:45" } });
    expect(routes.find(route => route.id === "o2-return-taebaek-2150")).toMatchObject({ returnService: { departureTime: "21:50" }, service: { days: "야간 스키 운영일만" } });
    expect(routes.every(route => route.fare?.type === "free" && route.fare.roundTripAdult === 0)).toBe(true);
  });

  it("separates Muju Leisure Tour's two outbound and two return reservation shuttles", () => {
    const routes = getSkiShuttleRoutes("muju", "25/26");
    expect(searchShuttleRoutes(routes, "", "all", "outbound").map(route => route.id)).toEqual(["muju-mujuro-early", "muju-mujuro-morning"]);
    expect(searchShuttleRoutes(routes, "", "all", "return").map(route => route.id)).toEqual(["muju-mujuro-return-1300", "muju-mujuro-return-1630"]);
    expect(routes.every(route => route.operator === "무주레져투어" && route.dataStatus === "confirmed_25_26")).toBe(true);
    expect(routes.find(route => route.id === "muju-mujuro-early")?.stops.map(stop => [stop.city, stop.departureTime, stop.oneWayFareAdult, stop.roundTripFareAdult])).toEqual([
      ["군산", "06:00", 32000, 64000],
      ["익산", "06:30", 26000, 52000],
      ["전주", "07:20", 20000, 40000],
      ["전주", "07:22", 20000, 40000],
      ["전주", "07:30", 20000, 40000],
      ["전주", "07:35", 20000, 40000]
    ]);
    expect(routes.find(route => route.id === "muju-mujuro-morning")?.stops.map(stop => stop.departureTime)).toEqual(["09:45", "09:50", "09:57", "10:00"]);
    expect(routes.find(route => route.id === "muju-mujuro-return-1300")).toMatchObject({ directions: ["return"], returnService: { departureName: "무주 덕유산리조트 설천하우스", departureTime: "13:00" } });
    expect(routes.find(route => route.id === "muju-mujuro-return-1630")).toMatchObject({ returnService: { departureTime: "16:30" }, service: { period: "25/26 동계시즌" } });
    expect(searchShuttleRoutes(routes, "군산", "all", "return").map(route => route.id)).toEqual(["muju-mujuro-return-1300", "muju-mujuro-return-1630"]);
  });

  it("separates Oak Valley's two outbound and two return weekend shuttles", () => {
    const routes = getSkiShuttleRoutes("oakvalley", "25/26");
    expect(searchShuttleRoutes(routes, "", "all", "outbound").map(route => route.id)).toEqual(["oakvalley-wonju-weekend", "oakvalley-wonju-weekend-afternoon"]);
    expect(searchShuttleRoutes(routes, "", "all", "return").map(route => route.id)).toEqual(["oakvalley-return-morning", "oakvalley-return-evening"]);
    expect(routes[0]).toMatchObject({ operator: "오크밸리", directions: ["outbound"], priceLabel: "25/26 주말 무료 고객 셔틀" });
    expect(routes[0].stops.map(stop => stop.departureTime)).toEqual(["08:00", "08:10", "08:20"]);
    expect(getShuttleStopsForDirection(routes.find(route => route.id === "oakvalley-return-evening")!, "return").map(stop => stop.name)).toEqual(["만종역", "원주종합버스터미널", "원주역"]);
    expect(routes.find(route => route.id === "oakvalley-return-evening")).toMatchObject({ fare: { type: "free", roundTripAdult: 0 }, service: { days: "토·일" }, returnService: { departureTime: "17:35" } });
  });

  it("separates Elysian's 11 metropolitan and station shuttles by direction", () => {
    const routes = getSkiShuttleRoutes("elysian", "25/26");
    expect(searchShuttleRoutes(routes, "", "all", "outbound")).toHaveLength(12);
    expect(searchShuttleRoutes(routes, "", "all", "return")).toHaveLength(12);
    expect(routes.every(route => route.operator === "엘리시안 강촌" && route.priceLabel === "무료 셔틀" && route.dataStatus === "confirmed_25_26")).toBe(true);
    expect(routes.find(route => route.id === "elysian-metro-peak-dawn-gangnam1")?.stops.map(stop => stop.departureTime)).toEqual(["06:30", "06:50", "06:57", "07:05", "07:15", "07:20", "07:25"]);
    expect(searchShuttleRoutes(routes, "삼송", "all", "outbound").map(route => route.id)).toEqual(["elysian-metro-peak-dawn-hapjeong"]);
    expect(searchShuttleRoutes(routes, "철산", "all", "return").map(route => route.id)).toEqual(["elysian-return-peak-dawn-gangnam1"]);
    expect(routes.find(route => route.id === "elysian-return-peak-morning-gangbuk")).toMatchObject({ directions: ["return"], returnService: { departureTime: "13:30", stopOrder: "reverse" } });
    expect(searchShuttleRoutes(routes, "백양리역", "all", "outbound").map(route => route.id)).toEqual(["elysian-baegyangri"]);
    expect(searchShuttleRoutes(routes, "백양리역", "all", "return").map(route => route.id)).toEqual(["elysian-return-baegyangri"]);
  });

  it("separates Eden Valley's route-only official corridor and sold-out winter tour by direction", () => {
    const routes = getSkiShuttleRoutes("edenvalley", "25/26");
    expect(searchShuttleRoutes(routes, "", "all", "outbound").map(route => route.id)).toEqual(["edenvalley-nopo-yangsan", "edenvalley-daegu-tour"]);
    expect(searchShuttleRoutes(routes, "", "all", "return").map(route => route.id)).toEqual(["edenvalley-return-nopo-yangsan", "edenvalley-daegu-tour-return"]);
    expect(routes.every(route => route.dataStatus === "route_only_25_26")).toBe(true);
    expect(routes.find(route => route.id === "edenvalley-nopo-yangsan")?.stops.map(stop => stop.name)).toEqual(["노포역", "양산역", "새양산병원", "영광복국", "삼성파크빌"]);
    const officialReturn = routes.find(route => route.id === "edenvalley-return-nopo-yangsan");
    expect(officialReturn).toMatchObject({ returnService: { departureName: "에덴밸리리조트 정기버스 승차장" } });
    expect(officialReturn?.returnService?.departureTime).toBeUndefined();
    expect(routes.find(route => route.id === "edenvalley-daegu-tour")?.stops.map(stop => stop.departureTime)).toEqual(["08:30", "09:00"]);
    expect(routes.find(route => route.id === "edenvalley-daegu-tour-return")).toMatchObject({ returnTime: "대구 약 19:30 · 부산 약 19:20 도착", priceLabel: "왕복 교통만 선택 가능 · 현재 매진" });
    expect(searchShuttleRoutes(routes, "부산", "all", "return").map(route => route.id)).toEqual(["edenvalley-return-nopo-yangsan", "edenvalley-daegu-tour-return"]);
    expect(searchShuttleRoutes(routes, "반월당").map(route => route.id)).toEqual(["edenvalley-daegu-tour"]);
  });

  it("uses Alpensia's official direct and Jinbu Station schedules instead of copied Yongpyong routes", () => {
    const routes = getSkiShuttleRoutes("alpensia", "25/26");
    expect(searchShuttleRoutes(routes, "", "all", "outbound")).toHaveLength(3);
    expect(searchShuttleRoutes(routes, "", "all", "return")).toHaveLength(3);
    expect(routes.every(route => route.arrivalName === "알펜시아 웰컴센터 앞" && route.dataStatus === "confirmed_25_26")).toBe(true);
    expect(routes.find(route => route.id === "alpensia-kd-myeongdong")).toMatchObject({ operator: "경기대원고속관광", fare: { roundTripAdult: 34000 }, directions: ["outbound"] });
    expect(routes.find(route => route.id === "alpensia-kd-myeongdong")?.stops.map(stop => stop.departureTime)).toEqual(["09:30", "10:00"]);
    expect(routes.find(route => route.id === "alpensia-kd-return-1310")).toMatchObject({ returnService: { departureTime: "13:10" } });
    expect(routes.find(route => route.id === "alpensia-jinbu-1410")).toMatchObject({ fare: { type: "free", roundTripAdult: 0 } });
    expect(searchShuttleRoutes(routes, "진부", "all", "return").map(route => route.id)).toEqual(["alpensia-return-jinbu-1030", "alpensia-return-jinbu-1340"]);
    expect(searchShuttleRoutes(routes, "수원역")).toHaveLength(0);
  });

  it("separates Yongpyong's 18 outbound and 10 return schedule choices", () => {
    const routes = getSkiShuttleRoutes("yongpyong", "25/26");
    expect(searchShuttleRoutes(routes, "", "all", "outbound")).toHaveLength(18);
    expect(searchShuttleRoutes(routes, "", "all", "return")).toHaveLength(10);
    expect(routes.find(route => route.id === "yongpyong-kd-sadang-morning")?.stops.map(stop => stop.departureTime)).toEqual(["09:00", "09:20", "09:25", "09:30", "10:00"]);
    expect(searchShuttleRoutes(routes, "범계", "all", "return").map(route => route.id)).toEqual(["yongpyong-return-1700-west-gyeonggi"]);
    expect(routes.find(route => route.id === "yongpyong-return-1420-jamsil")).toMatchObject({ directions: ["return"], returnService: { departureTime: "14:20" }, fare: { seasonPassAdult: 290000 } });
  });

  it("separates Vivaldi domestic and foreign outbound and return schedules", () => {
    const routes = getSkiShuttleRoutes("vivaldi", "25/26");
    expect(searchShuttleRoutes(routes, "", "all", "outbound")).toHaveLength(20);
    expect(searchShuttleRoutes(routes, "", "all", "return")).toHaveLength(19);
    expect(routes.every(route => route.dataStatus === "confirmed_25_26")).toBe(true);
    expect(routes.find(route => route.id === "vivaldi-domestic-sinchon-early")?.stops.map(stop => stop.departureTime)).toEqual(["06:10", "06:30", "06:40", "06:50", "07:05"]);
    expect(searchShuttleRoutes(routes, "03시", "all", "return").map(route => route.id)).toEqual(["vivaldi-domestic-return-0300"]);
    expect(routes.find(route => route.id === "vivaldi-hongdae")).toMatchObject({ directions: ["outbound"], fare: { oneWayAdult: 10000, roundTripAdult: 20000 } });
    expect(routes.find(route => route.id === "vivaldi-foreign-return-1700-hongdae")).toMatchObject({ returnService: { departureTime: "17:00" } });
  });

  it("does not turn Konjiam's public transit or event buses into a 25/26 affiliate shuttle", () => {
    expect(getSkiShuttleRoutes("konjiam")).toEqual([]);
  });

  it("builds normalized season, operator, and stop catalogs from the route source", () => {
    expect(skiShuttleSeasons).toEqual(["25/26", "26/27"]);
    expect(skiShuttleOperators.find(operator => operator.name === "대원관광")?.resortIds).toEqual(expect.arrayContaining(["high1", "phoenix", "wellihilli", "yongpyong"]));
    expect(skiShuttleOperators.find(operator => operator.name === "경기대원고속관광")?.resortIds).toEqual(["alpensia"]);
    expect(skiShuttleStops).toHaveLength(skiShuttleRoutes2526.reduce((count, route) => count + route.stops.length, 0) + skiShuttleRoutes2627.reduce((count, route) => count + route.stops.length, 0));
    expect(skiShuttleStops.find(stop => stop.name === "동래역 3번 출구")).toMatchObject({ resortId: "high1", season: "25/26" });
    expect(skiShuttleRoutes2526.every(route => route.fare && route.service)).toBe(true);
  });

  it("summarizes confirmed, recheck, and no-service coverage explicitly", () => {
    const high1Routes = getSkiShuttleRoutes("high1", "26/27");
    expect(getSkiShuttleCoverage({ id: "high1", shuttleUrl: "https://example.com", lastCheckedAt: "2026-08-10" }, high1Routes)).toMatchObject({ status: "confirmed_schedule", confirmedRouteCount: 22, recheckRouteCount: 0, totalRouteCount: 22 });
    // 배지 숫자는 가는 편 노선만 세고 전체 노선 수와는 다르다. 알펜시아와
    // 비발디는 가는 편이 우연히 둘 다 21개이고 전체는 33개·40개다.
    expect(getSkiShuttleCoverage({ id: "alpensia", shuttleUrl: "https://example.com", lastCheckedAt: "2026-08-10" }, getSkiShuttleRoutes("alpensia", "26/27"))).toMatchObject({ status: "confirmed_schedule", confirmedRouteCount: 21, recheckRouteCount: 0, totalRouteCount: 33 });
    expect(getSkiShuttleCoverage({ id: "vivaldi", shuttleUrl: "https://example.com", lastCheckedAt: "2026-08-10" }, getSkiShuttleRoutes("vivaldi", "26/27"))).toMatchObject({ status: "confirmed_schedule", confirmedRouteCount: 21, recheckRouteCount: 0, totalRouteCount: 40 });
    // 26/27 노선이 아직 확인되지 않은 리조트는 보류 상태다. 지산은 25/26에
    // 제휴 셔틀이 있었지만 26/27 운행 공지가 확인되지 않았다.
    expect(getSkiShuttleCoverage({ id: "jisan", shuttleUrl: "https://example.com", lastCheckedAt: "2026-07-17" }, getSkiShuttleRoutes("jisan", "26/27"))).toMatchObject({ status: "on_hold", confirmedRouteCount: 0, recheckRouteCount: 0, lastCheckedAt: "2026-12-18" });
    expect(getSkiShuttleCoverage({ id: "muju", shuttleUrl: "https://example.com", lastCheckedAt: "2026-07-17" }, getSkiShuttleRoutes("muju", "26/27"))).toMatchObject({ status: "confirmed_schedule", confirmedRouteCount: 6, recheckRouteCount: 0 });
    expect(getSkiShuttleCoverage({ id: "konjiam", shuttleUrl: "https://example.com", lastCheckedAt: "2026-05-13" }, [])).toMatchObject({ status: "no_affiliate_service", confirmedRouteCount: 0, recheckRouteCount: 0, lastCheckedAt: "2026-12-18" });
    // 재확인 상태는 현재 시즌 노선 중 일부가 아직 확정 상태가 아닐 때다.
    expect(getSkiShuttleCoverage({ id: "high1", shuttleUrl: "https://example.com", lastCheckedAt: "2026-08-10" }, [{ ...high1Routes[0], dataStatus: "route_only" }])).toMatchObject({ status: "needs_recheck", confirmedRouteCount: 0, recheckRouteCount: 1 });
  });

  it("assigns an explicit shuttle coverage state to every registered resort", () => {
    const coverage = resorts.map(resort => getSkiShuttleCoverage(resort, getSkiShuttleRoutes(resort.id)));
    expect(coverage).toHaveLength(resorts.length);
    expect(coverage.filter(item => item.status === "no_affiliate_service").map(item => item.resortId)).toEqual(["konjiam"]);
    expect(coverage.filter(item => item.status === "on_hold").map(item => item.resortId)).toEqual(["jisan", "edenvalley"]);
    expect(coverage.every(item => item.status === "no_affiliate_service" || item.status === "on_hold" || item.confirmedRouteCount + item.recheckRouteCount > 0)).toBe(true);
  });

  it("finds routes by city and stop name", () => {
    expect(searchShuttleRoutes(skiShuttleRoutes2526, "동래").map(route => route.id)).toEqual(["eunsung-busan"]);
    expect(searchShuttleRoutes(skiShuttleRoutes2526, "수원").map(route => route.id)).toContain("kd-suwon");
    expect(searchShuttleRoutes(skiShuttleRoutes2526, "월드컵경기장").map(route => route.id)).toContain("daewon-honam");
  });

  it("filters by operating region without losing search", () => {
    const regions = getShuttleRegions(skiShuttleRoutes2526);
    expect(regions).toContain("부산·경남");
    expect(searchShuttleRoutes(skiShuttleRoutes2526, "대구", "대구·경북")).toHaveLength(3);
    expect(searchShuttleRoutes(skiShuttleRoutes2526, "대구", "서울")).toHaveLength(0);
  });
});
