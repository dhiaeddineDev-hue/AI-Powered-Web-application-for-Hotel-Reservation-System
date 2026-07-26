export const countries = [
  { name: "Algeria", code: "dz", dial: "+213" },
  { name: "Tunisia", code: "tn", dial: "+216" },
  { name: "Morocco", code: "ma", dial: "+212" },
  { name: "Egypt", code: "eg", dial: "+20" },
  { name: "Saudi Arabia", code: "sa", dial: "+966" },
  { name: "United Arab Emirates", code: "ae", dial: "+971" },
  { name: "Qatar", code: "qa", dial: "+974" },
  { name: "Kuwait", code: "kw", dial: "+965" },
  { name: "Bahrain", code: "bh", dial: "+973" },
  { name: "Oman", code: "om", dial: "+968" },
  { name: "Jordan", code: "jo", dial: "+962" },
  { name: "Lebanon", code: "lb", dial: "+961" },
  { name: "Libya", code: "ly", dial: "+218" },
  { name: "France", code: "fr", dial: "+33" },
  { name: "Spain", code: "es", dial: "+34" },
  { name: "Italy", code: "it", dial: "+39" },
  { name: "Germany", code: "de", dial: "+49" },
  { name: "United Kingdom", code: "gb", dial: "+44" },
  { name: "United States", code: "us", dial: "+1" },
  { name: "Canada", code: "ca", dial: "+1" },
  { name: "Turkey", code: "tr", dial: "+90" },
  { name: "Netherlands", code: "nl", dial: "+31" },
  { name: "Belgium", code: "be", dial: "+32" },
  { name: "Switzerland", code: "ch", dial: "+41" },
  { name: "Sweden", code: "se", dial: "+46" },
  { name: "Portugal", code: "pt", dial: "+351" },
  { name: "Greece", code: "gr", dial: "+30" },
  { name: "China", code: "cn", dial: "+86" },
  { name: "Japan", code: "jp", dial: "+81" },
  { name: "India", code: "in", dial: "+91" },
  { name: "Brazil", code: "br", dial: "+55" },
  { name: "South Africa", code: "za", dial: "+27" },
  { name: "Nigeria", code: "ng", dial: "+234" },
  { name: "Senegal", code: "sn", dial: "+221" },
  { name: "Mauritania", code: "mr", dial: "+222" },
];

export const DEFAULT_COUNTRY = countries[0];

export const flagUrl = (code) => `https://flagcdn.com/w40/${code}.png`;

export const flagUrl2x = (code) => `https://flagcdn.com/w80/${code}.png`;

export const findCountryByDial = (dial) =>
  countries.find((c) => c.dial === dial) || DEFAULT_COUNTRY;

export const findCountryByName = (name) =>
  countries.find((c) => c.name === name) || null;
