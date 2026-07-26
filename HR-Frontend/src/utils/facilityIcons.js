import {
  MdWifi,
  MdPool,
  MdLocalParking,
  MdRestaurant,
  MdFitnessCenter,
  MdSpa,
  MdAcUnit,
  MdRoomService,
  MdLocalBar,
  MdBusinessCenter,
  MdPets,
  MdSmokeFree,
  MdElevator,
  MdLocalLaundryService,
  MdAirportShuttle,
  MdBeachAccess,
  MdChildCare,
  MdAccessible,
  MdTv,
  MdKitchen,
  MdBalcony,
  MdHotTub,
  MdBreakfastDining,
  MdLocalCafe,
  MdSecurity,
  MdMeetingRoom,
  MdCleaningServices,
  MdEvStation,
  MdGolfCourse,
  MdCasino,
  MdLocalFireDepartment,
  MdAir,
  MdBathtub,
  MdCoffee,
  MdLuggage,
  MdPark,
  MdSmokingRooms,
  MdWater,
  MdRestaurantMenu,
  MdSportsTennis,
  MdSportsBar,
  MdNightlife,
  MdLocalHospital,
  MdDirectionsCar,
  MdStar,
} from "react-icons/md";

const keywordIconRules = [
  { keywords: ["wifi", "internet", "wi-fi"], icon: MdWifi },
  { keywords: ["pool", "swimming"], icon: MdPool },
  { keywords: ["parking", "garage", "valet"], icon: MdLocalParking },
  { keywords: ["breakfast"], icon: MdBreakfastDining },
  { keywords: ["restaurant", "dining"], icon: MdRestaurant },
  { keywords: ["menu", "buffet"], icon: MdRestaurantMenu },
  { keywords: ["gym", "fitness", "workout"], icon: MdFitnessCenter },
  { keywords: ["spa", "massage", "wellness"], icon: MdSpa },
  { keywords: ["sauna", "steam"], icon: MdLocalFireDepartment },
  { keywords: ["jacuzzi", "hot-tub", "hottub"], icon: MdHotTub },
  { keywords: ["bathtub", "bath"], icon: MdBathtub },
  {
    keywords: ["air-conditioning", "air-con", "aircon", "ac", "climate"],
    icon: MdAcUnit,
  },
  { keywords: ["ventilation", "fan"], icon: MdAir },
  { keywords: ["room-service", "roomservice"], icon: MdRoomService },
  {
    keywords: ["housekeeping", "cleaning", "daily-clean"],
    icon: MdCleaningServices,
  },
  {
    keywords: ["laundry", "washing", "dry-clean"],
    icon: MdLocalLaundryService,
  },
  { keywords: ["cocktail", "lounge", "pub"], icon: MdSportsBar },
  { keywords: ["nightclub", "club", "nightlife"], icon: MdNightlife },
  { keywords: ["bar"], icon: MdLocalBar },
  { keywords: ["cafe", "coffee"], icon: MdLocalCafe },
  { keywords: ["espresso", "tea"], icon: MdCoffee },
  { keywords: ["business", "workspace", "office"], icon: MdBusinessCenter },
  { keywords: ["meeting", "conference", "boardroom"], icon: MdMeetingRoom },
  { keywords: ["pet", "dog", "cat", "animal"], icon: MdPets },
  { keywords: ["non-smoking", "no-smoking", "smoke-free"], icon: MdSmokeFree },
  { keywords: ["smoking"], icon: MdSmokingRooms },
  { keywords: ["elevator", "lift"], icon: MdElevator },
  { keywords: ["shuttle", "airport", "transfer"], icon: MdAirportShuttle },
  { keywords: ["beach", "seaside", "oceanfront"], icon: MdBeachAccess },
  { keywords: ["kids", "child", "children", "family"], icon: MdChildCare },
  { keywords: ["accessible", "wheelchair", "disabled"], icon: MdAccessible },
  { keywords: ["tv", "television", "screen", "cable"], icon: MdTv },
  { keywords: ["kitchen", "kitchenette", "cooking"], icon: MdKitchen },
  { keywords: ["balcony", "terrace", "patio"], icon: MdBalcony },
  { keywords: ["garden", "park", "green"], icon: MdPark },
  { keywords: ["security", "safe", "surveillance", "guard"], icon: MdSecurity },
  { keywords: ["ev", "charging", "electric"], icon: MdEvStation },
  { keywords: ["golf"], icon: MdGolfCourse },
  { keywords: ["tennis", "court", "sport"], icon: MdSportsTennis },
  { keywords: ["casino", "gaming"], icon: MdCasino },
  { keywords: ["luggage", "storage", "bag"], icon: MdLuggage },
  { keywords: ["water", "lake", "river"], icon: MdWater },
  {
    keywords: ["medical", "clinic", "first-aid", "hospital"],
    icon: MdLocalHospital,
  },
  { keywords: ["car", "rental", "transport"], icon: MdDirectionsCar },
  { keywords: ["shower"], icon: MdBathtub },
  { keywords: ["desk", "workspace-desk", "writing"], icon: MdBusinessCenter },
  {
    keywords: ["minibar", "mini-bar", "fridge", "refrigerator"],
    icon: MdKitchen,
  },
  { keywords: ["view", "city-view", "sea-view", "window"], icon: MdBalcony },
  { keywords: ["bathroom", "toilet", "ensuite", "wc"], icon: MdBathtub },
  { keywords: ["telephone", "phone"], icon: MdTv },
  { keywords: ["safe", "safety-box"], icon: MdSecurity },
];

const normalize = (slug) =>
  String(slug || "")
    .toLowerCase()
    .replace(/_/g, "-")
    .trim();

export const getFacilityIcon = (input) => {
  const raw =
    typeof input === "string"
      ? input
      : input?.slug ||
        input?.name ||
        input?.facility?.slug ||
        input?.facility?.name;
  const normalized = normalize(raw);
  if (!normalized) return MdStar;

  const tokens = normalized.split("-").filter(Boolean);

  for (const rule of keywordIconRules) {
    for (const keyword of rule.keywords) {
      if (keyword.includes("-")) {
        if (normalized.includes(keyword)) return rule.icon;
      } else if (tokens.includes(keyword)) {
        return rule.icon;
      }
    }
  }

  for (const rule of keywordIconRules) {
    for (const keyword of rule.keywords) {
      if (normalized.includes(keyword)) return rule.icon;
    }
  }

  return MdStar;
};

export default getFacilityIcon;
