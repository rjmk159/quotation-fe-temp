import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}


// Very simple Indian numbering conversion (you can refine later)
export function numberToIndianWords(amount: number): string {
  if (isNaN(amount)) return "";

  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];

  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  const numToWords999 = (n: number): string => {
    let str = "";
    if (n > 99) {
      str += ones[Math.floor(n / 100)] + " Hundred ";
      n = n % 100;
    }
    if (n > 19) {
      str += tens[Math.floor(n / 10)] + " ";
      n = n % 10;
    }
    if (n > 0) {
      str += ones[n] + " ";
    }
    return str.trim();
  };

  if (amount === 0) return "Zero Rupees Only";

  const n = Math.floor(amount);
  const paise = Math.round((amount - n) * 100);

  let result = "";
  let val = n;

  const crore = Math.floor(val / 10000000);
  if (crore) {
    result += numToWords999(crore) + " Crore ";
    val = val % 10000000;
  }

  const lakh = Math.floor(val / 100000);
  if (lakh) {
    result += numToWords999(lakh) + " Lakh ";
    val = val % 100000;
  }

  const thousand = Math.floor(val / 1000);
  if (thousand) {
    result += numToWords999(thousand) + " Thousand ";
    val = val % 1000;
  }

  if (val) {
    result += numToWords999(val) + " ";
  }

  result = result.trim() + " Rupees";

  if (paise > 0) {
    result += " and " + numToWords999(paise) + " Paise";
  }

  return result + " Only";
}


export function addOrdinalSuffix(num: number ): string {
  const n = Math.floor(num);

  // handle 11, 12, 13 as special cases
  if (n % 100 >= 11 && n % 100 <= 13) {
    return n + "th";
  }

  switch (n % 10) {
    case 1: return n + "st";
    case 2: return n + "nd";
    case 3: return n + "rd";
    default: return n + "th";
  }
}
