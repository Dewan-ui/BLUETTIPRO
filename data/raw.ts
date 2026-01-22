
import { InventoryItem, Category } from '../types';

const DATES = [
  "1/12/25", "2/12/25", "3/12/25", "4/12/25", "5/12/25", 
  "8/12/25", "9/12/25", "10/12/25", "11/12/25", "12/12/25", 
  "15/12/25", "16/12/25", "17/12/25", "18/12/25", "19/12/25", 
  "22/12/25", "23/12/25", "31/12/25", "7/1/26", "9/1/26", 
  "16/1/26", "19/1/26"
];

const BRANCHES = ["Main (Lagos)", "Abuja Annex", "Port Harcourt"];

const rawBaseData = [
  { id: 1, name: "E40+12W Panel", category: "Accessory" as Category, values: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
  { id: 2, name: "E60+18W Panel", category: "Accessory" as Category, values: [1545, 1116, 1237, 1237, 1237, 1205, 1202, 1202, 1062, 1062, 1062, 1062, 950, 878, 878, 878, 784, 685, 685, 619, 507, 533] },
  { id: 3, name: "P100", category: "Accessory" as Category, values: [957, 861, 858, 858, 858, 885, 885, 885, 931, 931, 931, 931, 913, 908, 908, 908, 903, 895, 895, 887, 873, 873] },
  { id: 4, name: "PV55W", category: "Accessory" as Category, values: [935, 809, 806, 806, 806, 878, 878, 878, 909, 909, 909, 909, 893, 888, 888, 888, 886, 876, 876, 868, 854, 854] },
  { id: 5, name: "P200", category: "Accessory" as Category, values: [651, 609, 599, 599, 596, 500, 499, 499, 455, 455, 455, 455, 382, 369, 369, 369, 328, 245, 245, 198, 157, 149] },
  { id: 6, name: "PV75W", category: "Accessory" as Category, values: [1240, 914, 947, 947, 922, 955, 951, 950, 906, 906, 906, 896, 762, 731, 731, 731, 663, 525, 524, 428, 333, 330] },
  { id: 7, name: "P350", category: "Accessory" as Category, values: [811, 522, 560, 560, 539, 654, 651, 650, 610, 610, 610, 600, 511, 492, 492, 492, 419, 348, 347, 273, 206, 211] },
  { id: 8, name: "PV110W", category: "Accessory" as Category, values: [242, 238, 233, 233, 233, 223, 223, 223, 179, 179, 179, 179, 150, 149, 149, 149, 111, 93, 93, 71, 58, 58] },
  { id: 9, name: "P80", category: "Accessory" as Category, values: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 9, 9, 5, 5, 5] },
  { id: 13, name: "DC FAN NEW", category: "Accessory" as Category, values: [1209, 1042, 1069, 1069, 1019, 1016, 1114, 1114, 1018, 1018, 1018, 998, 836, 803, 803, 753, 703, 583, 553, 380, 795, 787] },
  { id: 14, name: "DC TV", category: "Accessory" as Category, values: [895, 669, 733, 733, 693, 795, 1011, 1011, 961, 961, 961, 941, 821, 793, 793, 753, 705, 675, 645, 442, 959, 954] },
  { id: 20, name: "EB3A", category: "Power Station" as Category, values: [91, 91, 85, 85, 75, 75, 125, 125, 125, 125, 125, 120, 120, 118, 118, 118, 114, 113, 113, 114, 104, 101] },
  { id: 30, name: "AC180", category: "Power Station" as Category, values: [74, 72, 70, 70, 70, 69, 69, 68, 59, 59, 59, 58, 56, 55, 55, 55, 51, 49, 49, 46, 69, 68] },
  { id: 29, name: "AC70P", category: "Power Station" as Category, values: [37, 37, 37, 37, 37, 66, 66, 66, 66, 66, 66, 66, 66, 65, 65, 65, 65, 65, 63, 63, 62, 61] },
  { id: 36, name: "AC500", category: "Power Station" as Category, values: [8, 8, 8, 8, 8, 8, 8, 6, 5, 5, 5, 4, 4, 4, 4, 4, 4, 3, 3, 3, 8, 8] },
  { id: 38, name: "B300S", category: "Power Station" as Category, values: [13, 13, 13, 13, 13, 13, 13, 11, 10, 10, 10, 10, 10, 10, 10, 10, 10, 9, 8, 8, 22, 22] },
  { id: 48, name: "RADIO", category: "Accessory" as Category, values: [380, 380, 380, 380, 380, 380, 380, 379, 379, 379, 379, 379, 379, 379, 379, 379, 377, 377, 376, 376, 376, 376] },
  { id: 59, name: "LED BULBS 2W", category: "Accessory" as Category, values: [673, 667, 667, 667, 667, 667, 667, 667, 667, 667, 667, 667, 732, 732, 732, 732, 813, 813, 813, 810, 810, 810] }
];

export const RAW_DATA: InventoryItem[] = BRANCHES.flatMap((branch, bIdx) => {
  return rawBaseData.map(item => {
    // Modify values slightly for each branch so they aren't identical
    const multiplier = bIdx === 0 ? 1 : bIdx === 1 ? 0.6 : 0.45;
    const offset = bIdx * 10;
    
    const branchValues = item.values.map(v => Math.floor(v * multiplier) + (v > 0 ? offset : 0));
    
    return {
      id: item.id + (bIdx * 1000), // Unique ID per branch-item combo
      name: item.name,
      category: item.category,
      branch: branch,
      snapshots: DATES.map((date, idx) => ({
        date,
        value: branchValues[idx] || 0
      }))
    };
  });
});

export const DATES_ARRAY = DATES;
