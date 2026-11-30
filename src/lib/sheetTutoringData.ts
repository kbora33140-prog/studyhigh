import part0 from "@/data/sheet-preview/part-0.json";
import part1 from "@/data/sheet-preview/part-1.json";
import part2 from "@/data/sheet-preview/part-2.json";
import part3 from "@/data/sheet-preview/part-3.json";
import part4 from "@/data/sheet-preview/part-4.json";
import part5 from "@/data/sheet-preview/part-5.json";
import part6 from "@/data/sheet-preview/part-6.json";
import part7 from "@/data/sheet-preview/part-7.json";
import part8 from "@/data/sheet-preview/part-8.json";

export const sheetTutoringRows = [part0, part1, part2, part3, part4, part5, part6, part7, part8].flat();
export const sheetTutoringPaths = sheetTutoringRows.map(row => row[0]);
