import {
  MdSingleBed,
  MdKingBed,
  MdBed,
  MdHotel,
  MdNightShelter,
  MdWeekend,
} from "react-icons/md";

const bedIconRules = [
  { keywords: ["king", "california"], icon: MdKingBed },
  { keywords: ["queen", "double", "full", "panel"], icon: MdKingBed },
  { keywords: ["single", "twin", "link"], icon: MdSingleBed },
  { keywords: ["sofa"], icon: MdWeekend },
  { keywords: ["platform"], icon: MdNightShelter },
];

const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/_/g, " ")
    .trim();

export const getBedIcon = (bedType) => {
  const normalized = normalize(bedType);
  if (!normalized) return MdBed;
  for (const rule of bedIconRules) {
    for (const keyword of rule.keywords) {
      if (normalized.includes(keyword)) return rule.icon;
    }
  }
  return MdBed;
};

export default getBedIcon;
