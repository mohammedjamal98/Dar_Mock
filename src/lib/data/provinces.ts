/** Slice C — the eighteen governorates (`geographic-location/provinces`). */

export interface Province {
  id: string;
  name: string;
}

export const provinces: Province[] = [
  { id: "pv-baghdad", name: "بغداد" },
  { id: "pv-basra", name: "البصرة" },
  { id: "pv-nineveh", name: "نينوى" },
  { id: "pv-erbil", name: "أربيل" },
  { id: "pv-sulaymaniyah", name: "السليمانية" },
  { id: "pv-duhok", name: "دهوك" },
  { id: "pv-kirkuk", name: "كركوك" },
  { id: "pv-diyala", name: "ديالى" },
  { id: "pv-anbar", name: "الأنبار" },
  { id: "pv-salahaddin", name: "صلاح الدين" },
  { id: "pv-babylon", name: "بابل" },
  { id: "pv-karbala", name: "كربلاء" },
  { id: "pv-najaf", name: "النجف" },
  { id: "pv-qadisiyah", name: "القادسية" },
  { id: "pv-wasit", name: "واسط" },
  { id: "pv-maysan", name: "ميسان" },
  { id: "pv-dhiqar", name: "ذي قار" },
  { id: "pv-muthanna", name: "المثنى" },
];

export const getProvince = (id?: string | null) => provinces.find((p) => p.id === id);

