export interface ColorItem {
  name: string;
  hex: string;
}

export interface ShapeItem {
  name: string;
  emoji: string;
  color: string;
}

export const COLORS: ColorItem[] = [
  { name: "Red", hex: "#FF6B6B" },
  { name: "Blue", hex: "#4D96FF" },
  { name: "Green", hex: "#6BCB77" },
  { name: "Yellow", hex: "#FFD93D" },
  { name: "Orange", hex: "#FF8F56" },
  { name: "Purple", hex: "#9575CD" },
  { name: "Pink", hex: "#FD72AF" },
  { name: "Brown", hex: "#A0522D" },
  { name: "Black", hex: "#333333" },
  { name: "White", hex: "#F5F5F5" },
  { name: "Gray", hex: "#90A4AE" },
  { name: "Cyan", hex: "#4DB6AC" },
];

export const SHAPES: ShapeItem[] = [
  { name: "Circle", emoji: "🔴", color: "#FF6B6B" },
  { name: "Square", emoji: "🟧", color: "#FF8F56" },
  { name: "Triangle", emoji: "🔺", color: "#FFD93D" },
  { name: "Star", emoji: "⭐", color: "#FFD93D" },
  { name: "Heart", emoji: "❤️", color: "#FD72AF" },
  { name: "Diamond", emoji: "🔷", color: "#4D96FF" },
  { name: "Rectangle", emoji: "🟩", color: "#6BCB77" },
  { name: "Oval", emoji: "🥚", color: "#F5F5F5" },
];
